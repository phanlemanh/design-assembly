// The scoreboard of spec 0022: its definition and its thresholds carry version numbers, and a
// threshold the owner has not settled never judges a run. Run with `node --test tools/scoreboard_test.mjs`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  definitionProblems,
  fingerprint,
  historyProblems,
  judge,
  judgedProblems,
  runProblems,
  thresholdProblems,
  versionProblems,
} from "./scoreboard.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => JSON.parse(readFileSync(path.join(ROOT, "docs/scoreboard", name), "utf8"));
const definition = () => read("definition.json");
const realThresholds = () => read("thresholds.json");
// The thresholds as they stood before the owner settled them: the rules are tested from there, so
// they keep holding whatever the owner settles.
const thresholds = () => {
  const book = realThresholds();
  book.thresholds = book.thresholds.map((t) => {
    const proposed = { ...t, status: "proposed" };
    delete proposed.settled;
    return proposed;
  });
  return book;
};
const versions = () => read("versions.json");

const settle = (threshold) => ({
  ...threshold,
  status: "settled",
  settled: {
    words: "Chốt",
    on: "2026-12-02",
    question: "Chốt năm ngưỡng theo khuyến nghị?",
  },
});
const allSettled = () => {
  const book = thresholds();
  return { ...book, thresholds: book.thresholds.map(settle) };
};

// Three screens of one run, every cell measured: branch P beats branch C on every threshold.
const cells = () => ({
  screens: [
    {
      id: "list",
      order: 1,
      P: { M1: 2, deviation: 1, M2: 0, M3: 4, "new-tokens": 100 },
      C: { deviation: 6, M2: 1, "new-tokens": 80 },
    },
    {
      id: "create",
      order: 2,
      P: { M1: 3, deviation: 0, M2: 0, M3: 2, "new-tokens": 120 },
      C: { deviation: 5, M2: 2, "new-tokens": 90 },
    },
    {
      id: "edit",
      order: 3,
      P: { M1: 1, deviation: 1, M2: 1, M3: 1, "new-tokens": 90 },
      C: { deviation: 4, M2: 0, "new-tokens": 70 },
    },
  ],
});
const verdictOf = (verdicts, id) => verdicts.find((v) => v.id === id);

test("the definition and the thresholds as they stand are in order", () => {
  assert.deepEqual(definitionProblems(definition()), []);
  assert.deepEqual(thresholdProblems(realThresholds(), definition()), []);
  assert.deepEqual(versionProblems("definition", definition(), versions().definition), []);
  assert.deepEqual(versionProblems("thresholds", realThresholds(), versions().thresholds), []);
});

test("the definition names three key measures, two diagnostics and two guards", () => {
  const kinds = definition().measures.map((m) => `${m.kind}:${m.id}`);
  for (const id of [
    "key:M1",
    "key:M2",
    "key:M3",
    "diagnostic:escapes",
    "diagnostic:false-alarms",
    "guard:new-tokens",
    "guard:time-to-merge",
  ]) {
    assert.ok(kinds.includes(id), `${id} is missing`);
  }
  const broken = definition();
  broken.measures = broken.measures.filter((m) => m.id !== "M3");
  assert.match(definitionProblems(broken).join("\n"), /M3/);
});

test("each measure has a closed list of what it counts, each line saying who counts it", () => {
  const broken = definition();
  broken.measures[0].counts = [];
  assert.match(definitionProblems(broken).join("\n"), /M1 counts nothing/);
  const unknown = definition();
  unknown.measures[0].counts[0].counted_by = "anyone";
  assert.match(definitionProblems(unknown).join("\n"), /counted_by/);
  const twice = definition();
  twice.measures[0].counts.push({ ...twice.measures[0].counts[0] });
  assert.match(definitionProblems(twice).join("\n"), /twice/);
});

test("changing a definition without raising its version is red", () => {
  const changed = definition();
  changed.measures[0].definition += " Thêm một câu.";
  assert.match(
    versionProblems("definition", changed, versions().definition).join("\n"),
    /changed without a new version/,
  );
  const raised = { ...changed, version: changed.version + 1 };
  const recorded = { ...versions().definition, [raised.version]: fingerprint(raised) };
  assert.deepEqual(versionProblems("definition", raised, recorded), []);
});

test("an older version's fingerprint is never rewritten to fit", () => {
  const book = versions().definition;
  const now = definition().version;
  const behind = { ...book, [now + 1]: "0".repeat(64) };
  assert.match(
    versionProblems("definition", definition(), behind).join("\n"),
    new RegExp(`version ${now + 1} is recorded`),
  );
  const rewritten = { ...book, [now]: "f".repeat(64) };
  assert.match(
    versionProblems("definition", definition(), rewritten).join("\n"),
    /changed without a new version/,
  );
});

test("changing the thresholds without raising their version is red", () => {
  const changed = realThresholds();
  changed.thresholds[0].rule.value = 9;
  assert.match(
    versionProblems("thresholds", changed, versions().thresholds).join("\n"),
    /changed without a new version/,
  );
});

test("a settled threshold carries the owner's words, the day and the question they answered", () => {
  const book = thresholds();
  book.thresholds[0] = { ...book.thresholds[0], status: "settled" };
  assert.match(
    thresholdProblems(book, definition()).join("\n"),
    /silent-decisions is settled with no words/,
  );
  const noDay = allSettled();
  noDay.thresholds[1].settled.on = "hôm nay";
  assert.match(thresholdProblems(noDay, definition()).join("\n"), /deviation .*day/);
  const noQuestion = allSettled();
  delete noQuestion.thresholds[2].settled.question;
  assert.match(
    thresholdProblems(noQuestion, definition()).join("\n"),
    /accepted-first-time .*question/,
  );
  assert.deepEqual(thresholdProblems(allSettled(), definition()), []);
});

test("a proposed threshold carries no settled words, and only known statuses and rules pass", () => {
  const book = thresholds();
  book.thresholds[0] = { ...settle(book.thresholds[0]), status: "proposed" };
  assert.match(thresholdProblems(book, definition()).join("\n"), /proposed .*words/);
  const odd = thresholds();
  odd.thresholds[0].status = "maybe";
  assert.match(thresholdProblems(odd, definition()).join("\n"), /status/);
  const rule = thresholds();
  rule.thresholds[0].rule.type = "feels-right";
  assert.match(thresholdProblems(rule, definition()).join("\n"), /rule/);
  const measure = thresholds();
  measure.thresholds[0].measure = "M9";
  assert.match(thresholdProblems(measure, definition()).join("\n"), /M9/);
});

test("a run refuses to judge with a proposed threshold, and says which one is not settled", () => {
  const verdicts = judge(thresholds(), cells());
  assert.equal(verdicts.length, 5);
  for (const v of verdicts) {
    assert.equal(v.verdict, "not-settled");
    assert.match(v.why, new RegExp(v.id));
  }
  assert.ok(!verdicts.some((v) => v.verdict === "sống" || v.verdict === "chết"));
});

test("a settled threshold judges a run: sống when it holds, chết when it does not", () => {
  const verdicts = judge(allSettled(), cells());
  for (const id of ["silent-decisions", "deviation", "questions-fall", "token-cost"]) {
    assert.equal(verdictOf(verdicts, id).verdict, "sống", id);
  }
  // P is accepted first time on two screens, C on one: it lives.
  assert.equal(verdictOf(verdicts, "accepted-first-time").verdict, "sống");
  const worse = cells();
  worse.screens[0].P.M1 = 6;
  worse.screens[2].C.M2 = 0;
  worse.screens[1].C.M2 = 0;
  worse.screens[0].C.M2 = 0;
  worse.screens[0].P["new-tokens"] = 1000;
  worse.screens[2].P.M3 = 3;
  worse.screens[0].P.deviation = 9;
  const dead = judge(allSettled(), worse);
  for (const id of [
    "silent-decisions",
    "deviation",
    "accepted-first-time",
    "questions-fall",
    "token-cost",
  ]) {
    assert.equal(verdictOf(dead, id).verdict, "chết", id);
  }
});

test("a threshold whose cell is not measured gets no verdict, and the reason is kept", () => {
  const partial = cells();
  partial.screens[1].C["new-tokens"] = { not_measured: "phiên dựng bị cắt" };
  const v = verdictOf(judge(allSettled(), partial), "token-cost");
  assert.equal(v.verdict, "not-measured");
  assert.match(v.why, /phiên dựng bị cắt/);
});

test("a threshold that judged a run is not changed in place: the old one stays as superseded", () => {
  const book = allSettled();
  const run = {
    id: "run-1",
    judged: book.thresholds.map((t) => ({ id: t.id, threshold: fingerprint(t) })),
  };
  assert.deepEqual(judgedProblems(book, [run]), []);
  const changed = structuredClone(book);
  changed.thresholds[0].rule.value = 8;
  assert.match(judgedProblems(changed, [run]).join("\n"), /silent-decisions .*run-1.*superseded/);
  // The words or the status are part of the threshold too.
  const reworded = structuredClone(book);
  reworded.thresholds[1].settled.words = "Lời khác";
  assert.match(judgedProblems(reworded, [run]).join("\n"), /deviation .*run-1/);
  const unsettled = structuredClone(book);
  unsettled.thresholds[2] = thresholds().thresholds[2];
  assert.match(judgedProblems(unsettled, [run]).join("\n"), /accepted-first-time .*run-1/);
  changed.superseded = [
    {
      id: "silent-decisions",
      old: book.thresholds[0],
      status: "superseded",
      on: "2026-12-10",
      why: "Chủ repo đổi sau lượt đo đầu",
    },
  ];
  assert.deepEqual(judgedProblems(changed, [run]), []);
  assert.deepEqual(thresholdProblems(changed, definition()), []);
});

test("a superseded line keeps its day and its reason", () => {
  const book = thresholds();
  book.superseded = [{ id: "deviation", old: book.thresholds[1], status: "superseded" }];
  const found = thresholdProblems(book, definition()).join("\n");
  assert.match(found, /superseded deviation .*day/);
  assert.match(found, /superseded deviation .*reason/);
  const bare = thresholds();
  bare.superseded = [{ id: "deviation", status: "superseded", on: "2026-12-10", why: "đổi" }];
  assert.match(thresholdProblems(bare, definition()).join("\n"), /keep the old threshold whole/);
});

test("a fingerprint on the main branch is never rewritten, even to match an edited definition", () => {
  const edited = definition();
  edited.measures[0].definition += " Sửa tại chỗ.";
  const rewritten = { ...versions().definition, [edited.version]: fingerprint(edited) };
  assert.deepEqual(versionProblems("definition", edited, rewritten), []);
  assert.match(
    historyProblems("definition", rewritten, versions().definition).join("\n"),
    new RegExp(`version ${edited.version} had another fingerprint on the main branch`),
  );
  assert.deepEqual(historyProblems("definition", versions().definition, versions().definition), []);
  assert.deepEqual(historyProblems("definition", versions().definition, undefined), []);
});

test("versions run 1, 2, 3 with none left out", () => {
  const third = { ...definition(), version: 3 };
  const skipped = { 1: versions().definition[1], 3: fingerprint(third) };
  assert.match(
    versionProblems("definition", third, skipped).join("\n"),
    /version 2 has no fingerprint/,
  );
});

test("each run says which definition and threshold versions it was measured by", () => {
  const book = versions();
  assert.deepEqual(
    runProblems([{ id: "run-1", definition_version: 1, thresholds_version: 1 }], book),
    [],
  );
  assert.match(
    runProblems([{ id: "run-1", thresholds_version: 1 }], book).join("\n"),
    /run-1 .*definition version/,
  );
  assert.match(
    runProblems([{ id: "run-1", definition_version: 1, thresholds_version: 7 }], book).join("\n"),
    /thresholds version 7/,
  );
});

test("a threshold marked settled without the owner's words still does not judge", () => {
  const book = thresholds();
  book.thresholds = book.thresholds.map((t) => ({ ...t, status: "settled" }));
  for (const v of judge(book, cells())) assert.equal(v.verdict, "not-settled", v.id);
});

test("a book of settled and proposed thresholds judges only the settled ones", () => {
  const book = thresholds();
  book.thresholds[3] = settle(book.thresholds[3]);
  const verdicts = judge(book, cells());
  assert.equal(verdictOf(verdicts, "questions-fall").verdict, "sống");
  for (const id of ["silent-decisions", "deviation", "accepted-first-time", "token-cost"]) {
    assert.equal(verdictOf(verdicts, id).verdict, "not-settled", id);
  }
});

test("every judged measure has a threshold", () => {
  const book = thresholds();
  book.thresholds = book.thresholds.filter((t) => t.id !== "questions-fall");
  assert.match(thresholdProblems(book, definition()).join("\n"), /no threshold judges M3/);
});

test("a rule's branches are P or C and its values are numbers", () => {
  const book = thresholds();
  book.thresholds[0].rule.branch = "Q";
  book.thresholds[1].rule.value = "0.5";
  delete book.thresholds[2].rule.at_least_share;
  const found = thresholdProblems(book, definition()).join("\n");
  assert.match(found, /silent-decisions: branch is one of P, C/);
  assert.match(found, /deviation: value is a number/);
  assert.match(found, /accepted-first-time: the rule needs at_least_share/);
});

test("a cell that is blank, not a number or below zero is not measured", () => {
  for (const bad of [undefined, Number.NaN, Number.POSITIVE_INFINITY, -1, "3"]) {
    const run = cells();
    run.screens[0].P.M1 = bad;
    assert.equal(
      verdictOf(judge(allSettled(), run), "silent-decisions").verdict,
      "not-measured",
      String(bad),
    );
  }
  assert.equal(
    verdictOf(judge(allSettled(), { screens: [] }), "silent-decisions").verdict,
    "not-measured",
  );
});

test("each threshold lives on its edge and dies just past it, as the spec's lines on dying say", () => {
  const edge = cells();
  edge.screens[0].P.M1 = 5;
  edge.screens.forEach((s, i) => {
    s.P.deviation = [1, 1, 1][i];
    s.C.deviation = [2, 2, 2][i];
    s.P["new-tokens"] = 200;
    s.C["new-tokens"] = 100;
  });
  edge.screens[0].P.M3 = 4;
  edge.screens[2].P.M3 = 2;
  const lives = judge(allSettled(), edge);
  for (const id of ["silent-decisions", "deviation", "questions-fall", "token-cost"]) {
    assert.equal(verdictOf(lives, id).verdict, "sống", id);
  }
  const past = structuredClone(edge);
  past.screens[0].P.M1 = 6;
  past.screens[0].P.deviation = 2;
  past.screens[2].P.M3 = 3;
  past.screens[0].P["new-tokens"] = 201;
  const dies = judge(allSettled(), past);
  for (const id of ["silent-decisions", "deviation", "questions-fall", "token-cost"]) {
    assert.equal(verdictOf(dies, id).verdict, "chết", id);
  }
});

test("equal branches die: no deviation on either, no fall in questions, a tie in first-time takes", () => {
  const even = cells();
  even.screens.forEach((s) => {
    s.P.deviation = 0;
    s.C.deviation = 0;
    s.P.M3 = 0;
    s.P.M2 = 0;
    s.C.M2 = 0;
  });
  const verdicts = judge(allSettled(), even);
  for (const id of ["deviation", "questions-fall", "accepted-first-time"]) {
    assert.equal(verdictOf(verdicts, id).verdict, "chết", id);
  }
});

test("first-time takes need two thirds of the screens on their own, whatever the other branch does", () => {
  const few = cells();
  few.screens.forEach((s, i) => {
    s.P.M2 = [0, 1, 1][i];
    s.C.M2 = 2;
  });
  assert.equal(verdictOf(judge(allSettled(), few), "accepted-first-time").verdict, "chết");
});

test("screens are judged in the order they were built, not the order they are written", () => {
  const shuffled = cells();
  shuffled.screens.reverse();
  assert.equal(verdictOf(judge(allSettled(), shuffled), "questions-fall").verdict, "sống");
});
