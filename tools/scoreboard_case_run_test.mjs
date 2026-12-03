// A run on the case set (item 26.4, docs/trials/stage-26-4-baseline-sheet.md): task set 2 gives each
// case two screens of one kind, the same words on both branches; the run file keeps, per case and
// branch, the seven parts before and after and the setup, and per screen the cells of definition 4;
// case e, with no decider, has no verdict and no measured screen cell (choice 7a); K2 adds up the
// cases with a decider (choice 5a).
// Run with `node --test tools/scoreboard_case_run_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { PARTS, STATES } from "../plugins/design-assembly/scripts/release-parts.mjs";
import { fingerprint } from "./scoreboard.mjs";
import {
  PART_IDS,
  PART_STATES,
  askable,
  caseTaskSetProblems,
  judgedScreenIds,
  labelScreens,
  screensOfTasks,
  takenAtOnce,
} from "./scoreboard_case_run.mjs";
import {
  cellsFor,
  caseCellsFor,
  promptFor,
  runFileProblems,
  sealFingerprint,
  verdictQuestion,
} from "./scoreboard_run.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(path.join(ROOT, file), "utf8"));
const tasks = () => read("docs/scoreboard/tasks/v2.json");
const caseSet = () => read("docs/scoreboard/cases/v1.json");
const CASES = ["a", "b", "c", "d", "e"];

test("the seven parts a run keeps are those audit --parts prints, in order, with its three states", () => {
  assert.deepEqual(
    PART_IDS,
    PARTS.map((part) => part.id),
  );
  assert.deepEqual([...PART_STATES].sort(), Object.values(STATES).sort());
});

test("task set 2 gives each case of the case set two screens of one kind, in order", () => {
  const given = tasks();
  assert.equal(given.version, 2);
  assert.deepEqual(caseTaskSetProblems(given, caseSet()), []);
  assert.deepEqual(
    given.cases.map((one) => one.id),
    CASES,
  );
  for (const one of given.cases) {
    assert.equal(one.screens.length, 2, one.id);
    assert.equal(new Set(one.screens.map((screen) => screen.kind)).size, 1, one.id);
    for (const screen of one.screens) assert.match(screen.id, new RegExp(`^${one.id}-`));
  }
  const all = screensOfTasks(given);
  assert.equal(all.length, 10);
  assert.deepEqual(
    all.map((screen) => screen.order),
    [1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
  );
  assert.ok(all.every((screen) => CASES.includes(screen.case)));
});

test("task set 2 is recorded: its fingerprint is in versions.json", () => {
  assert.equal(read("docs/scoreboard/versions.json").tasks["2"], fingerprint(tasks()));
});

test("task set 2 is read strictly: a case outside the case set, a third screen, two kinds, words for one branch", () => {
  const stranger = tasks();
  stranger.cases[0].id = "z";
  assert.match(
    caseTaskSetProblems(stranger, caseSet()).join("\n"),
    /case z is not in the case set/,
  );
  const missing = tasks();
  missing.cases.pop();
  assert.match(caseTaskSetProblems(missing, caseSet()).join("\n"), /case e has no screens/);
  const three = tasks();
  three.cases[0].screens.push({ ...three.cases[0].screens[0], id: "a-third", order: 3 });
  assert.match(
    caseTaskSetProblems(three, caseSet()).join("\n"),
    /case a has 3 screens: choice 6a builds two screens of one kind/,
  );
  const mixed = tasks();
  mixed.cases[2].screens[1].kind = "list";
  assert.match(caseTaskSetProblems(mixed, caseSet()).join("\n"), /case c builds .* and /);
  const oneSided = tasks();
  oneSided.cases[1].screens[0].prompt_P = "chỉ cho nhánh P";
  assert.match(
    caseTaskSetProblems(oneSided, caseSet()).join("\n"),
    /b-[a-z-]+ has prompt_P: a screen gives both branches the same words/,
  );
  const twice = tasks();
  twice.cases[1].screens[0].id = "a-customers";
  assert.match(caseTaskSetProblems(twice, caseSet()).join("\n"), /a-customers is named twice/);
  const bare = tasks();
  delete bare.copies.cases.c;
  assert.match(caseTaskSetProblems(bare, caseSet()).join("\n"), /case c: copies say nothing/);
});

test("both branches of a case get the very same words for each screen, and a wrong case is refused", () => {
  const given = tasks();
  for (const screen of screensOfTasks(given)) {
    const words = promptFor(given, screen.id, "P", screen.case);
    assert.equal(words, promptFor(given, screen.id, "C", screen.case));
    assert.ok(words.startsWith(screen.prompt));
    assert.ok(words.endsWith(given.closing));
  }
  assert.throws(() => promptFor(given, "c-campaign-sheet", "P", "d"), /not a screen of case d/);
  assert.throws(() => promptFor(given, "z-nothing", "P"), /no screen z-nothing/);
  assert.throws(() => promptFor(given, "a-customers", "X"), /branch is one of P, C/);
});

test("the labels and the questions are for the eight screens of the cases with a decider, never case e", () => {
  const given = tasks();
  const judged = judgedScreenIds(given, caseSet());
  assert.equal(judged.length, 8);
  assert.ok(judged.every((id) => !id.startsWith("e-")));
  assert.deepEqual(labelScreens(given, caseSet(), "judged"), judged);
  assert.deepEqual(labelScreens(given, caseSet(), "a-customers,c-campaign-sheet"), [
    "a-customers",
    "c-campaign-sheet",
  ]);
  assert.throws(
    () => labelScreens(given, caseSet(), "a-customers,e-customers"),
    /e-customers is a screen of case e, which has no decider: choice 7a draws no label for it/,
  );
  assert.throws(() => labelScreens(given, caseSet(), "nothing"), /no screen nothing/);
  assert.equal(askable(given, caseSet(), "d-contacts"), "d-contacts");
  assert.throws(() => askable(given, caseSet(), "e-orders"), /case e, which has no decider/);
});

test("the command line gives the words, the labels and the question per case and screen", () => {
  const cli = (...args) =>
    spawnSync("node", ["tools/scoreboard_run.mjs", ...args], { cwd: ROOT, encoding: "utf8" });
  const p = cli("--prompt", "d-contacts", "--branch", "P", "--version", "2");
  const c = cli("--prompt", "d-contacts", "--branch", "C", "--version", "2", "--case", "d");
  assert.equal(p.status, 0, p.stderr);
  assert.equal(p.stdout, c.stdout);
  assert.equal(
    cli("--prompt", "d-contacts", "--branch", "C", "--version", "2", "--case", "c").status,
    2,
  );
  const labels = cli("--labels", "judged", "--version", "2");
  assert.equal(labels.status, 0, labels.stderr);
  assert.equal(Object.keys(JSON.parse(labels.stdout).labels.screens).length, 8);
  assert.equal(cli("--labels", "e-customers", "--version", "2").status, 2);
  // Without --version 2 the labels are drawn on task set 1, which has no screen of a case.
  const unversioned = cli("--labels", "a-customers");
  assert.equal(unversioned.status, 2);
  assert.match(unversioned.stderr, /a-customers is not a screen of task set 1: .*--version 2/);
  assert.equal(cli("--labels", "judged").status, 2);
  const asked = cli("--question", "b-orders", "--version", "2");
  assert.equal(asked.stdout.trim(), verdictQuestion("b-orders"));
  assert.equal(cli("--question", "e-orders", "--version", "2").status, 2);
});

// ---- the run file of a case run ----

const measured = (value) => Object.fromEntries(cellsFor(4).map((cell) => [cell, value]));
// Cells whose parts add up as definition 3 says; M2 is 0 on P (taken at once), 1 on C.
const screenCells = (value, m2) => ({
  ...measured(value),
  M1: value * 2,
  M3: value * 2,
  declared: value * 2,
  M2: m2,
});
const unmeasured = () =>
  Object.fromEntries(
    cellsFor(4).map((cell) => [cell, { not_measured: "ca e không người quyết (câu 7a)" }]),
  );
const caseCells = () => Object.fromEntries(caseCellsFor(4).map((cell) => [cell, 0]));
const seven = (state) =>
  PART_IDS.map((id) => ({ id, state, reason: `${id} đọc từ audit --parts` }));
const branchOfCase = () => ({
  ...caseCells(),
  parts: { before: seven("chưa tới"), after: seven("tới") },
});
const deciderOf = (id) => caseSet().cases.find((one) => one.id === id).axes.decider;
const runV4 = () => ({
  id: "2026-12-04-baseline",
  day: "2026-12-04",
  plugin_version: "0.118.0",
  task_set_version: 2,
  definition_version: 4,
  thresholds_version: 5,
  method_version: 3,
  repository_words: [],
  cases: CASES.map((id) => ({
    id,
    decider: deciderOf(id),
    P: { ...branchOfCase(), setup: { questions: 2, reruns: 1, commits: 1 } },
    C: branchOfCase(),
  })),
  screens: screensOfTasks(tasks()).map((screen) => ({
    id: screen.id,
    order: screen.order,
    case: screen.case,
    kind: screen.kind,
    ...(screen.case === "e"
      ? { P: unmeasured(), C: unmeasured() }
      : { P: screenCells(1, 0), C: screenCells(2, 1) }),
  })),
});
const problems = (run) => runFileProblems(run, tasks()).join("\n");

test("a case run in order passes", () => {
  assert.equal(problems(runV4()), "");
});

test("each branch of each case keeps the seven parts before and after, as audit --parts says them", () => {
  const none = runV4();
  delete none.cases[0].P.parts;
  assert.match(problems(none), /case a P: parts before and after are missing/);
  const half = runV4();
  delete half.cases[3].C.parts.after;
  assert.match(problems(half), /case d C: the parts after are missing/);
  const six = runV4();
  six.cases[1].P.parts.before.pop();
  assert.match(
    problems(six),
    /case b P: the parts before are P1 to P7 in order, not P1,P2,P3,P4,P5,P6/,
  );
  const odd = runV4();
  odd.cases[2].C.parts.after[2].state = "gần tới";
  assert.match(problems(odd), /case c C: P3 after is tới, lùi or chưa tới, not gần tới/);
  const silent = runV4();
  silent.cases[4].P.parts.before[0].reason = "";
  assert.match(problems(silent), /case e P: P1 before gives no reason/);
  // A copy lost before the line was read keeps its reason instead.
  const lost = runV4();
  lost.cases[4].C.parts.after = { not_measured: "bản sao nhánh C đã gỡ trước khi đọc" };
  assert.equal(problems(lost), "");
});

test("the setup of branch P is kept per case: questions, re-runs and commits (C4)", () => {
  const none = runV4();
  delete none.cases[0].P.setup;
  assert.match(problems(none), /case a P: setup \(C4\) is missing/);
  const empty = runV4();
  delete empty.cases[2].P.setup.reruns;
  assert.match(problems(empty), /case c P setup reruns is empty/);
  const open = runV4();
  open.cases[2].P.setup.commits = { not_measured: "phiên thiết lập không commit" };
  assert.equal(problems(open), "");
});

test("a case run names every case of the task set, each with the decider of the case set", () => {
  const short = runV4();
  short.cases = short.cases.filter((one) => one.id !== "c");
  assert.match(problems(short), /the run has no line for case c/);
  const wrong = runV4();
  wrong.cases[4].decider = "owner";
  assert.match(problems(wrong), /case e: the case set says its decider is none, not owner/);
  const moved = runV4();
  moved.screens[0].kind = "grid";
  assert.match(
    problems(moved),
    /a-customers is a list screen of case a in the task set, not grid of a/,
  );
});

test("case e, with no decider, measures no screen cell and has no verdict and no label (choice 7a)", () => {
  const counted = runV4();
  counted.screens.find((screen) => screen.id === "e-orders").P.M1 = 0;
  assert.match(
    problems(counted),
    /e-orders P M1: case e has no decider, so choice 7a measures no cell of its screens/,
  );
  const judged = runV4();
  judged.verdicts = [
    {
      screen: "e-orders",
      label: "A",
      accepted: true,
      words: "A",
      on: "2026-12-05",
      question: verdictQuestion("e-orders"),
    },
  ];
  judged.labels_hash = "x";
  assert.match(problems(judged), /the verdict on e-orders A: case e has no decider/);
  const labelled = runV4();
  const ids = [...judgedScreenIds(tasks(), caseSet()), "e-orders"];
  labelled.labels = {
    salt: "s".repeat(32),
    screens: Object.fromEntries(ids.map((id) => [id, { A: "P", B: "C" }])),
  };
  labelled.labels_hash = sealFingerprint(labelled.labels, labelled);
  assert.match(problems(labelled), /the labels name .*e-orders.*, the run judges /);
  const fair = runV4();
  fair.labels = {
    salt: "s".repeat(32),
    screens: Object.fromEntries(
      judgedScreenIds(tasks(), caseSet()).map((id) => [id, { A: "C", B: "P" }]),
    ),
  };
  fair.labels_hash = sealFingerprint(fair.labels, fair);
  assert.equal(problems(fair), "");
});

test("K2 adds up the screens taken at once over the cases with a decider, never case e (choice 5a)", () => {
  const given = runV4();
  assert.deepEqual(takenAtOnce(given), {
    screens: 8,
    P: 8,
    C: 0,
    cases: {
      a: { screens: 2, P: 2, C: 0 },
      b: { screens: 2, P: 2, C: 0 },
      c: { screens: 2, P: 2, C: 0 },
      d: { screens: 2, P: 2, C: 0 },
    },
  });
  const open = runV4();
  open.screens[0].C.M2 = { not_measured: "chưa chấm" };
  assert.equal(takenAtOnce(open), null);
  const written = { ...runV4(), k2: takenAtOnce(runV4()) };
  assert.equal(problems(written), "");
  const wrong = { ...runV4(), k2: { ...takenAtOnce(runV4()), P: 7 } };
  assert.match(
    problems(wrong),
    /k2 is not the sum of the screens taken at once over cases a, b, c, d/,
  );
  const finished = { ...runV4(), finished: true };
  assert.match(
    problems(finished),
    /k2: a finished case run adds up K2 over the cases with a decider/,
  );
});

test("under method 3 the struck D1 to D3 of each case and their counts are sealed with the labels, like the deviation", () => {
  const labels = {
    salt: "s".repeat(32),
    screens: Object.fromEntries(
      judgedScreenIds(tasks(), caseSet()).map((id) => [id, { A: "P", B: "C" }]),
    ),
  };
  const sealed = sealFingerprint(labels, runV4());
  const counted = runV4();
  counted.cases[0].P["D1-counted"] = 3;
  assert.notEqual(sealFingerprint(labels, counted), sealed);
  const struck = runV4();
  struck.cases[2].C["D2-counted"] = 2;
  const before = sealFingerprint(labels, struck);
  struck.cases[2].C.D2 = 1;
  assert.notEqual(sealFingerprint(labels, struck), before);
  const open = runV4();
  open.cases[1].P.D3 = null;
  assert.throws(() => sealFingerprint(labels, open), /not final before the seal: .*case b P D3/);
  // A run that kept the sealed cells moves nothing; one changed after the seal is red.
  const kept = { ...runV4(), labels, labels_hash: sealed };
  assert.equal(problems(kept), "");
  kept.cases[3].P["D3-counted"] = 4;
  assert.match(
    problems(kept),
    /the labels do not match the fingerprint sealed before the verdicts/,
  );
});

test("a clone of task set 2 is pinned at a commit", () => {
  const given = tasks();
  assert.equal(given.copies.cases.c.commit, "074c10a");
  assert.equal(given.copies.cases.d.commit, "6038c5d");
  const loose = structuredClone(given);
  delete loose.copies.cases.c.commit;
  assert.match(
    caseTaskSetProblems(loose, caseSet()).join("\n"),
    /case c: a clone names the commit it is pinned at/,
  );
  loose.copies.cases.c.commit = "main";
  assert.match(caseTaskSetProblems(loose, caseSet()).join("\n"), /case c: main is not a commit id/);
});
