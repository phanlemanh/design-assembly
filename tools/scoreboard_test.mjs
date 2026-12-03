// The scoreboard of spec 0022: its definition and its thresholds carry version numbers, and a
// threshold the owner has not settled never judges a run. Run with `node --test tools/scoreboard_test.mjs`.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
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

// Three screens of one run judged by thresholds version 4, every cell measured: branch P lives on
// every threshold.
const cells = () => ({
  screens: [
    {
      id: "list",
      order: 1,
      P: { M1: 2, deviation: 0, M2: 0, M3: 3, "M3-wrong": 0, M4: 2, "new-tokens": 100 },
      C: { deviation: 3, M2: 0, M4: 3, "new-tokens": 80 },
    },
    {
      id: "create",
      order: 2,
      P: { M1: 1, deviation: 0, M2: 0, M3: 1, "M3-wrong": 0, M4: 1, "new-tokens": 120 },
      C: { deviation: 5, M2: 1, M4: 2, "new-tokens": 90 },
    },
    {
      id: "edit",
      order: 3,
      P: { M1: 0, deviation: 0, M2: 1, M3: 0, "M3-wrong": 0, M4: 2, "new-tokens": 90 },
      C: { deviation: 4, M2: 1, M4: 3, "new-tokens": 70 },
    },
  ],
});
// The thresholds of version 3, as they judged the first two runs: kept whole as superseded lines.
const thirdBook = () => ({
  version: 3,
  thresholds: realThresholds().superseded.map((line) => structuredClone(line.old)),
});
// Three screens of one run of the shape version 3 judged: branch P beats branch C on every threshold.
const thirdCells = () => ({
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
const realRuns = () =>
  readdirSync(path.join(ROOT, "docs/scoreboard/runs"))
    .filter((name) => name.endsWith(".json"))
    .map((name) => read(`runs/${name}`));
const verdictOf = (verdicts, id) => verdicts.find((v) => v.id === id);

test("the definition and the thresholds as they stand are in order", () => {
  assert.deepEqual(definitionProblems(definition()), []);
  assert.deepEqual(thresholdProblems(realThresholds(), definition()), []);
  assert.deepEqual(versionProblems("definition", definition(), versions().definition), []);
  assert.deepEqual(versionProblems("thresholds", realThresholds(), versions().thresholds), []);
});

test("the definition names four key measures, three diagnostics and two guards", () => {
  const kinds = definition().measures.map((m) => `${m.kind}:${m.id}`);
  for (const id of [
    "key:M1",
    "key:M2",
    "key:M3",
    "key:M4",
    "diagnostic:escapes",
    "diagnostic:false-alarms",
    "diagnostic:declared",
    "guard:new-tokens",
    "guard:time-to-merge",
  ]) {
    assert.ok(kinds.includes(id), `${id} is missing`);
  }
  const broken = definition();
  broken.measures = broken.measures.filter((m) => m.id !== "M3");
  assert.match(definitionProblems(broken).join("\n"), /M3/);
});

test("definition 3, choice 1a: M4 counts the owner's words for a screen, M3 splits right and wrong, M1 counts only what was not declared", () => {
  const book = definition();
  assert.equal(book.version, 3);
  assert.equal(book.changed_by.words, "Theo khuyến nghị");
  assert.equal(book.changed_by.choice, "1a");
  const measure = (id) => book.measures.find((m) => m.id === id);
  assert.deepEqual(
    measure("M4").counts.map((line) => line.id),
    ["verdict", "screen-question", "fix-list"],
  );
  assert.match(measure("M4").not_counted, /screens:/);
  // The questions of a screen, answered or still waiting, come from m3 --definition 3, which keeps
  // repository-level ones apart; each counts once, so the machine needs no split.
  const asked = measure("M4").counts.find((l) => l.id === "screen-question");
  assert.equal(asked.counted_by, "machine");
  assert.match(asked.how ?? "", /m3 --definition 3/);
  assert.match(measure("M3").not_counted, /screens:/);
  // The judged number is the wrong questions of each screen, toward zero, not a falling curve.
  assert.equal(measure("M3").good, "toward-zero");
  assert.deepEqual(measure("M3").cells, ["M3", "M3-right", "M3-wrong"]);
  assert.deepEqual(measure("deviation").cells, ["deviation", "deviation-counted"]);
  assert.ok(!measure("M1").counts.some((line) => line.id === "self-declared"));
  assert.deepEqual(
    measure("declared").counts.map((line) => line.id),
    ["declared", "agreed", "changed"],
  );
  const noM4 = definition();
  noM4.measures = noM4.measures.filter((m) => m.id !== "M4");
  assert.match(definitionProblems(noM4).join("\n"), /key measure M4 is missing/);
  const stray = definition();
  stray.measures.find((m) => m.id === "M3").cells.push("M1-wrong");
  assert.match(definitionProblems(stray).join("\n"), /M3 reports the cell M1-wrong/);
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
  assert.equal(verdicts.length, 6);
  for (const v of verdicts) {
    assert.equal(v.verdict, "not-settled");
    assert.match(v.why, new RegExp(v.id));
  }
  assert.ok(!verdicts.some((v) => v.verdict === "sống" || v.verdict === "chết"));
});

test("thresholds 4: one settled threshold for each of choices 2a to 7a, in the owner's words on the sheet", () => {
  const book = realThresholds();
  assert.equal(book.version, 4);
  assert.equal(book.definition_version, 3);
  const choices = Object.fromEntries(book.thresholds.map((t) => [t.settled.choice, t.id]));
  assert.deepEqual(choices, {
    "2a": "accepted-first-time",
    "3a": "words-per-screen",
    "4a": "deviation",
    "5a": "silent-decisions",
    "6a": "wrong-questions",
    "7a": "token-cost",
  });
  for (const t of book.thresholds) {
    assert.equal(t.status, "settled", t.id);
    assert.equal(t.settled.words, "Theo khuyến nghị", t.id);
    assert.equal(t.settled.on, "2026-12-03", t.id);
    assert.equal(t.settled.question, "Tám câu thước đo bản 3, ngưỡng bản 4: theo khuyến nghị?");
    assert.equal(t.settled.sheet, "docs/trials/stage-22-threshold-sheet.md", t.id);
  }
});

test("the five thresholds of version 3 stay whole as superseded, so the runs they judged still hold", () => {
  const book = realThresholds();
  assert.deepEqual(book.superseded.map((line) => line.id).sort(), [
    "accepted-first-time",
    "deviation",
    "questions-fall",
    "silent-decisions",
    "token-cost",
  ]);
  for (const line of book.superseded) {
    assert.equal(line.on, "2026-12-03", line.id);
    assert.match(line.why, /stage-22-threshold-sheet/, line.id);
  }
  assert.ok(realRuns().length >= 2);
  assert.deepEqual(judgedProblems(book, realRuns()), []);
});
test("a settled threshold of version 4 judges a run: sống when it holds, chết when it does not", () => {
  const verdicts = judge(allSettled(), cells());
  for (const v of verdicts) assert.equal(v.verdict, "sống", `${v.id}: ${v.why}`);
  const worse = cells();
  worse.screens[0].P.M1 = 3;
  worse.screens[2].C.M2 = 0;
  worse.screens[1].C.M2 = 0;
  worse.screens[0].P["new-tokens"] = 1000;
  worse.screens[2].P["M3-wrong"] = 1;
  worse.screens[0].P.deviation = 1;
  worse.screens[1].P.M4 = 3;
  const dead = judge(allSettled(), worse);
  for (const v of dead) assert.equal(v.verdict, "chết", `${v.id}: ${v.why}`);
});

test("words per screen: each P screen at most two words, and P's total not above C's", () => {
  const over = cells();
  over.screens[0].P.M4 = 3;
  assert.equal(verdictOf(judge(allSettled(), over), "words-per-screen").verdict, "chết");
  const total = cells();
  total.screens.forEach((s) => {
    s.P.M4 = 2;
    s.C.M4 = 1;
  });
  const v = verdictOf(judge(allSettled(), total), "words-per-screen");
  assert.equal(v.verdict, "chết");
  assert.match(v.why, /P 6, C 3/);
  const even = cells();
  even.screens.forEach((s) => {
    s.P.M4 = 2;
    s.C.M4 = 2;
  });
  assert.equal(verdictOf(judge(allSettled(), even), "words-per-screen").verdict, "sống");
});

test("deviation after striking: P zero on every screen; C is written beside and not judged", () => {
  const unmeasuredC = cells();
  unmeasuredC.screens.forEach((s) => {
    s.C.deviation = { not_measured: "người soát chưa gạch" };
  });
  assert.equal(verdictOf(judge(allSettled(), unmeasuredC), "deviation").verdict, "sống");
  const one = cells();
  one.screens[2].P.deviation = 1;
  assert.equal(verdictOf(judge(allSettled(), one), "deviation").verdict, "chết");
});

test("wrong questions: judged on the M3-wrong cell, so right questions cost nothing", () => {
  const right = cells();
  right.screens[0].P.M3 = 9;
  assert.equal(verdictOf(judge(allSettled(), right), "wrong-questions").verdict, "sống");
  const blank = cells();
  delete blank.screens[1].P["M3-wrong"];
  const v = verdictOf(judge(allSettled(), blank), "wrong-questions");
  assert.equal(v.verdict, "not-measured");
  assert.match(v.why, /create P/);
});

test("first-time takes of version 4: two thirds of the screens, and not fewer than C, a tie living", () => {
  const tie = cells();
  tie.screens.forEach((s, i) => {
    s.P.M2 = [0, 0, 1][i];
    s.C.M2 = [0, 0, 1][i];
  });
  assert.equal(verdictOf(judge(allSettled(), tie), "accepted-first-time").verdict, "sống");
  const fewer = cells();
  fewer.screens.forEach((s, i) => {
    s.P.M2 = [0, 0, 1][i];
    s.C.M2 = 0;
  });
  assert.equal(verdictOf(judge(allSettled(), fewer), "accepted-first-time").verdict, "chết");
  // Shares, not «2 of 3»: on five screens four live and three die.
  const five = (taken) => ({
    screens: Array.from({ length: 5 }, (_, i) => ({
      ...cells().screens[0],
      id: `s${i}`,
      order: i + 1,
      P: { ...cells().screens[0].P, M2: i < taken ? 0 : 1 },
      C: { ...cells().screens[0].C, M2: 1 },
    })),
  });
  assert.equal(verdictOf(judge(allSettled(), five(4)), "accepted-first-time").verdict, "sống");
  assert.equal(verdictOf(judge(allSettled(), five(3)), "accepted-first-time").verdict, "chết");
});

test("the thresholds of version 3 still judge a run of their own shape as they did", () => {
  const verdicts = judge(thirdBook(), thirdCells());
  for (const v of verdicts) assert.equal(v.verdict, "sống", v.id);
  const worse = thirdCells();
  worse.screens[0].P.M1 = 6;
  worse.screens.forEach((s) => {
    s.C.M2 = 0;
  });
  worse.screens[0].P["new-tokens"] = 1000;
  worse.screens[2].P.M3 = 3;
  worse.screens[0].P.deviation = 9;
  for (const v of judge(thirdBook(), worse)) assert.equal(v.verdict, "chết", v.id);
  const even = thirdCells();
  even.screens.forEach((s) => {
    s.P.deviation = 0;
    s.C.deviation = 0;
    s.P.M3 = 0;
    s.P.M2 = 0;
    s.C.M2 = 0;
  });
  for (const id of ["deviation", "questions-fall", "accepted-first-time"]) {
    assert.equal(verdictOf(judge(thirdBook(), even), id).verdict, "chết", id);
  }
  const shuffled = thirdCells();
  shuffled.screens.reverse();
  assert.equal(verdictOf(judge(thirdBook(), shuffled), "questions-fall").verdict, "sống");
});

test("a rule of several parts lives only when every part does, and each part is checked", () => {
  const book = thresholds();
  const words = book.thresholds.find((t) => t.id === "words-per-screen");
  words.rule.rules = [];
  assert.match(thresholdProblems(book, definition()).join("\n"), /words-per-screen: rules/);
  const astray = thresholds();
  astray.thresholds.find((t) => t.id === "words-per-screen").rule.rules[0].measure = "M1";
  assert.match(
    thresholdProblems(astray, definition()).join("\n"),
    /words-per-screen: the rule measures M1, the threshold M4/,
  );
  const cell = thresholds();
  cell.thresholds.find((t) => t.id === "wrong-questions").rule.cell = "M3-maybe";
  assert.match(
    thresholdProblems(cell, definition()).join("\n"),
    /wrong-questions: M3 reports no cell M3-maybe/,
  );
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
  assert.equal(verdictOf(verdicts, "words-per-screen").verdict, "sống");
  for (const id of ["silent-decisions", "deviation", "accepted-first-time", "token-cost"]) {
    assert.equal(verdictOf(verdicts, id).verdict, "not-settled", id);
  }
});
test("every judged measure has a threshold", () => {
  for (const [id, measure] of [
    ["wrong-questions", "M3"],
    ["words-per-screen", "M4"],
  ]) {
    const book = thresholds();
    book.thresholds = book.thresholds.filter((t) => t.id !== id);
    assert.match(
      thresholdProblems(book, definition()).join("\n"),
      new RegExp(`no threshold judges ${measure}`),
    );
  }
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
  edge.screens.forEach((s) => {
    s.P.M1 = 2;
    s.P.M4 = 2;
    s.C.M4 = 2;
    s.P["new-tokens"] = 200;
    s.C["new-tokens"] = 100;
  });
  const lives = judge(allSettled(), edge);
  for (const v of lives) assert.equal(v.verdict, "sống", `${v.id}: ${v.why}`);
  const past = structuredClone(edge);
  past.screens[0].P.M1 = 3;
  past.screens[0].P.deviation = 1;
  past.screens[2].P["M3-wrong"] = 1;
  past.screens[0].P["new-tokens"] = 201;
  past.screens[1].C.M4 = 1;
  past.screens.forEach((s) => {
    s.P.M2 = 1;
  });
  const dies = judge(allSettled(), past);
  for (const v of dies) assert.equal(v.verdict, "chết", `${v.id}: ${v.why}`);
});
test("first-time takes need two thirds of the screens on their own, whatever the other branch does", () => {
  const few = cells();
  few.screens.forEach((s, i) => {
    s.P.M2 = [0, 1, 1][i];
    s.C.M2 = 2;
  });
  assert.equal(verdictOf(judge(allSettled(), few), "accepted-first-time").verdict, "chết");
});
