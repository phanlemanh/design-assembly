// The case file a runner writes for one case of a case run (NOTES/case-<id>/case.json, item 26.8):
// every cell is written one way, a number or {not_measured: reason}, as the run file keeps it. In the
// 26.7 re-run one runner wrote cells as objects ({value, counted, file, …}) and another left branch
// C's M3 out; the reader refuses both with a message that says what to write.
// Run with `node --test tools/scoreboard_case_file_test.mjs`.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { caseCommand } from "./scoreboard_case_copies.mjs";
import { caseFileProblems, readCaseFile } from "./scoreboard_case_file.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const temp = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-case-file-"));
  made.push(dir);
  return dir;
};

const SCREENS = ["d-contacts", "d-import-runs"];
const NOT_MEASURED = { not_measured: "nhánh C không có danh sách chờ" };
const caseCells = () => ({
  "D1-counted": 0,
  "D2-counted": 0,
  "D3-counted": 1,
  "D1-repo": 6,
  "D2-repo": { not_measured: "no page under design/patterns says which files are of which kind" },
  "D3-repo": 171,
});
// A case file as the runner brief asks: the machine cells of both branches, numbers or not measured.
const sample = () => ({
  case: {
    id: "d",
    kind: "grid",
    decider: "owner",
    P: { setup: { questions: 0, reruns: 0, commits: 1, note: "words beside" }, ...caseCells() },
    C: caseCells(),
  },
  screens: SCREENS.map((id, index) => ({
    id,
    case: "d",
    order: index + 1,
    builds: { P: { range: "a..b" }, C: { range: "c..d" } },
    P: { "M1-machine": 1, "deviation-counted": 1, M3: 2, "new-tokens": 247320, declared: 9 },
    C: { "M1-machine": 1, "deviation-counted": 1, M3: NOT_MEASURED, "new-tokens": 259929 },
  })),
});
const expect = { caseId: "d", screens: SCREENS };

test("a case file whose cells are numbers or {not_measured: reason} is read as it is", () => {
  assert.deepEqual(caseFileProblems(sample(), expect), []);
});

test("a cell written as an object with its value is refused: the number itself goes in the cell (case c of the 26.7 re-run)", () => {
  const file = sample();
  file.screens[0].P["M1-machine"] = { value: 5, counted: 5, file: "m1-c-campaign-sheet-P.json" };
  const found = caseFileProblems(file, expect);
  assert.equal(found.length, 1);
  assert.match(found[0], /d-contacts P M1-machine/);
  assert.match(found[0], /write the number itself \(5\)/);
});

test("a cell left out or written as null is refused: a cell not measured says so and why (case d of the 26.7 re-run)", () => {
  const missing = sample();
  delete missing.screens[1].C.M3;
  assert.deepEqual(caseFileProblems(missing, expect), [
    'd-import-runs C M3 is missing: write a number, or {"not_measured": "<reason>"}',
  ]);
  const empty = sample();
  empty.screens[1].C.M3 = null;
  assert.deepEqual(caseFileProblems(empty, expect), [
    'd-import-runs C M3 is null: write a number, or {"not_measured": "<reason>"}',
  ]);
  const setup = sample();
  delete setup.case.P.setup;
  assert.equal(caseFileProblems(setup, expect).length, 3);
});

test("a not-measured mark carries its reason alone, and a cell is never text or a negative number", () => {
  const file = sample();
  file.screens[0].C["M1-machine"] = { not_measured: "no ledger", file: "m1.json" };
  file.screens[0].C["deviation-counted"] = { not_measured: " " };
  file.screens[1].P["new-tokens"] = "247320";
  file.screens[1].P["M1-machine"] = -1;
  file.case.C["D3-repo"] = { counted: 3 };
  const found = caseFileProblems(file, expect);
  assert.equal(found.length, 5, found.join("\n"));
  assert.match(found.join("\n"), /d-contacts C M1-machine carries file beside not_measured/);
  assert.match(found.join("\n"), /d-contacts C deviation-counted is not measured without a reason/);
  assert.match(found.join("\n"), /d-import-runs P new-tokens is text, not a number/);
  assert.match(found.join("\n"), /d-import-runs P M1-machine is not a number of zero or more/);
  assert.match(found.join("\n"), /case C D3-repo is neither a number nor \{"not_measured"/);
});

test("the cells a reviewer fills later are held to the same form when they are there", () => {
  const file = sample();
  file.screens[0].P.M1 = 1;
  file.screens[0].P.deviation = { value: 4 };
  file.screens[0].C["M3-right"] = null;
  const found = caseFileProblems(file, expect);
  assert.equal(found.length, 2, found.join("\n"));
  assert.match(found.join("\n"), /d-contacts P deviation is an object with value/);
  assert.match(found.join("\n"), /d-contacts C M3-right is null/);
});

test("a case file names its case and every screen of it, and no screen of another case", () => {
  const file = sample();
  file.case.id = "c";
  file.screens[1].id = "c-campaign-sheet";
  const found = caseFileProblems(file, expect);
  assert.ok(found.includes("the case file names case c, not d"), found.join("\n"));
  assert.ok(found.includes("c-campaign-sheet is not a screen of case d"), found.join("\n"));
  assert.ok(found.includes("the case file has no screen d-import-runs"), found.join("\n"));
});

test("reading a case file refuses it whole, with every problem, and --case-file says so on the command line", () => {
  const notes = temp();
  mkdirSync(path.join(notes, "case-d"));
  const file = path.join(notes, "case-d", "case.json");
  const tasks = {
    cases: [{ id: "d", screens: SCREENS.map((id) => ({ id })) }],
    copies: { root: "~/dev", cases: {} },
  };
  const say = () => caseCommand("--case-file", ["--case", "d", "--notes", notes], { tasks });
  assert.throws(say, /no case file/);
  writeFileSync(file, "{ not json");
  assert.throws(() => readCaseFile(file, expect), /is not JSON/);
  const bad = sample();
  bad.screens[0].P.M3 = { value: 2 };
  bad.screens[1].C.M3 = null;
  writeFileSync(file, JSON.stringify(bad));
  assert.throws(say, (error) => {
    assert.match(error.message, /2 cell\(s\) of .*case-d\/case\.json are not written one way/);
    assert.match(error.message, /d-contacts P M3 is an object with value/);
    assert.match(error.message, /d-import-runs C M3 is null/);
    return true;
  });
  writeFileSync(file, JSON.stringify(sample()));
  assert.equal(readCaseFile(file, expect).case.id, "d");
  assert.match(say(), /case\.json of case d: every cell a number or not_measured/);
});
