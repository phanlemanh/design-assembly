// Slice 16.3d of spec 0021 (candidate 2): one way to save per entity. The rows of the structure
// ledger that name a `save` for one entity all name the same one; a row with no `save` never
// clashes. The gate reads it through the row one-save-per-entity, laid only where it holds, so an
// upgrade of a repository that is green today keeps it green.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { floorFiles } from "./helpers/guided-repo.mjs";
import { patternsPlan } from "../scripts/apply.mjs";
import { runChecks } from "../templates/tools/design-assembly/check.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { saveClashProblem } from "../templates/tools/design-assembly/screen-actions.mjs";
import { structureOfText } from "../templates/tools/design-assembly/screen-ledger.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = "one-save-per-entity";
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");

const row = (entity, task, save) =>
  `  - entity: ${entity}\n    task: ${task}\n    surface: page\n    mode: edit\n${save ? `    save: ${save}\n` : ""}`;
const ledgerOf = (...rows) => `version: 1\nrows:\n${rows.join("")}`;
const ONE_WAY = ledgerOf(
  row("Order", "create", "whole"),
  row("Order", "edit", "whole"),
  row("Order", "view"),
  row("Note", "create", "part"),
);
const CLASH = ledgerOf(
  row("Order", "create", "whole"),
  row("Order", "edit", "part"),
  row("Order", "approve", "part"),
);

test("one way to save per entity is a standard decision of the patterns layer, seen in SAP Fiori", () => {
  const standard = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
  );
  const decision = standard.decisions.find((item) => item.id === ID);
  assert.ok(decision, `${ID} is a standard decision`);
  assert.equal(decision.layer, "patterns");
  assert.equal(decision.kind, "standard");
  assert.ok(decision.sources.includes("sap-fiori"));
  assert.equal(standard.sources["sap-fiori"].reading, "page");
});

test("two rows of one entity that name different saves are red, naming entity, tasks and values", () => {
  const problem = saveClashProblem(structureOfText(CLASH));
  assert.equal(
    problem,
    'two ways to save: Order saves "whole" for create and "part" for edit, approve; keep one',
  );
});

test("an unset save never clashes, and two entities may save differently", () => {
  assert.equal(saveClashProblem(structureOfText(ONE_WAY)), null);
  assert.equal(saveClashProblem(null), null);
  assert.equal(saveClashProblem(structureOfText("version: 1\nrows: []\n")), null);
});

test("the gate's check structure-save turns red on a clash and holds otherwise", () => {
  const gate = (ledger) =>
    runChecks({
      root: tmpdir(),
      theme: { checks: { [ID]: [{ kind: "structure-save" }] } },
      files: {},
      structure: structureOfText(ledger),
    })[0];
  assert.equal(gate(ONE_WAY).problem, null);
  assert.match(gate(CLASH).problem, /Order saves "whole" for create/);
});

function repository(structure) {
  const dir = mkdtempSync(path.join(tmpdir(), "save-per-entity-"));
  made.push(dir);
  const files = { ...floorFiles(), "design/structure.yaml": structure };
  for (const [file, content] of Object.entries(files)) put(dir, file, content);
  const first = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(first.status, 0, first.stderr);
  return dir;
}
const gateOf = (dir) => run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
const rowsOf = (dir) => parseLedger(text(dir, "design/decisions.yaml")).map((item) => item.id);

test("the guide lays the row where the ledger holds, and says a clash under failing instead", () => {
  const held = repository(ONE_WAY);
  assert.ok(rowsOf(held).includes(ID));
  assert.equal(gateOf(held).status, 0, gateOf(held).stderr);
  const clash = repository(CLASH);
  assert.ok(!rowsOf(clash).includes(ID));
  const plan = patternsPlan(clash, { starter: false });
  assert.match(plan.failing.find((item) => item.id === ID).why, /Order saves "whole"/);
  assert.equal(gateOf(clash).status, 0, gateOf(clash).stderr);
});

test("a real upgrade of a repository green before the row existed keeps it green", () => {
  const upgrade = (dir) => run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  for (const ledger of [ONE_WAY, CLASH]) {
    const dir = repository(ledger);
    // As before 0.92.0: no row, no check of this kind.
    const ledgerFile = text(dir, "design/decisions.yaml");
    put(
      dir,
      "design/decisions.yaml",
      ledgerFile.replace(new RegExp(`  - id: ${ID}\\n(    .*\\n)*`), ""),
    );
    const theme = JSON.parse(text(dir, "design/theme.json"));
    delete theme.checks?.[ID];
    put(dir, "design/theme.json", `${JSON.stringify(theme, null, 2)}\n`);
    assert.ok(!rowsOf(dir).includes(ID));
    assert.equal(gateOf(dir).status, 0, gateOf(dir).stderr);
    const done = upgrade(dir);
    assert.equal(done.status, 0, done.stderr);
    assert.equal(gateOf(dir).status, 0, `${ledger}\n${gateOf(dir).stdout}${gateOf(dir).stderr}`);
  }
});

// The three judgement decisions of slice 16.3d (candidates 2 and 5, criterion 12): each a question
// a repository answers, core by two or more outside sources, none named after this plugin, which
// checks none of them yet; each with an open row of limits saying what holds it later. Since item
// 17.4 the record's state is read by the browser test, and its open row says what that leaves.
const JUDGEMENTS = {
  "leave-unsaved-asks": {
    sources: ["sap-fiori", "shopify-app-design", "cloudscape"],
    limit: "leave-unsaved-not-checked",
  },
  "child-saved-with-parent": {
    sources: ["sap-fiori", "cloudscape"],
    limit: "child-save-waits-on-floor",
  },
  "actions-follow-record-state": {
    sources: ["cloudscape", "carbon", "gov-uk"],
    limit: "record-state-unavailable-way-unchecked",
  },
};

test("the three judgement decisions are standard and core by outside sources, none by this plugin", () => {
  const standard = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
  );
  for (const [id, { sources }] of Object.entries(JUDGEMENTS)) {
    const decision = standard.decisions.find((item) => item.id === id);
    assert.ok(decision, `${id} is a standard decision`);
    assert.equal(decision.kind, "standard");
    assert.deepEqual(decision.sources, sources);
    for (const source of sources) {
      assert.equal(standard.sources[source]?.outside, true, `${id}: ${source} is outside`);
      assert.equal(standard.sources[source].reading, "page", `${id}: ${source} was read`);
    }
    assert.ok(!decision.sources.includes("design-assembly"), `${id} is not checked here`);
    assert.match(decision.question, /\?$/);
  }
  const leave = standard.decisions.find((item) => item.id === "leave-unsaved-asks");
  assert.match(leave.note, /undo-or-confirm/);
  assert.equal(standard.sources.cloudscape.read, "2026-12-01");
  // The fourth page, the table, was read on the same day for read-only-cell and
  // search-filter-pagination (plugin 0.94.0).
  assert.equal(standard.sources.cloudscape.pages.length, 4);
});

test("each judgement decision has an open row of limits, one handed to the floor", () => {
  const { limits } = JSON.parse(readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"));
  for (const [id, { limit }] of Object.entries(JUDGEMENTS)) {
    const row = limits.find((item) => item.id === limit);
    assert.ok(row, `${limit} is a row of limits`);
    assert.equal(row.status, "open");
    assert.ok(
      row.where.some((where) => where.includes(id)),
      `${limit} names ${id}`,
    );
  }
  const child = limits.find((item) => item.id === "child-save-waits-on-floor");
  assert.equal(child.plan, "hand-off");
  assert.equal(child.repo, "repo-standards");
  // The floor's record states arrived: the row that waited on them is closed by item 17.4.
  const states = limits.find((item) => item.id === "record-state-waits-on-floor");
  assert.equal(states.status, "closed");
  assert.match(states.closed_by, /^item 17\.4 /);
});

// The independent review of slice 16.3d: a row with no entity, saved with a parent beside one
// other way, and a ledger part that cannot be read.
test("a row with no entity is left to the other checks, never read as an entity", () => {
  const rows = [
    { task: "create", save: "whole" },
    { task: "edit", save: "part" },
    { entity: "", task: "view", save: "part" },
  ];
  assert.equal(saveClashProblem({ rows, faults: [] }), null);
});

test("saved with its parent beside one other way is no clash; whole beside part stays red", () => {
  const withParent = { entity: "Line", task: "create", save: "with-parent" };
  const whole = { entity: "Line", task: "edit", save: "whole" };
  const part = { entity: "Line", task: "approve", save: "part" };
  assert.equal(saveClashProblem({ rows: [withParent, whole], faults: [] }), null);
  assert.equal(saveClashProblem({ rows: [withParent, part], faults: [] }), null);
  const red = 'two ways to save: Line saves "whole" for edit and "part" for approve; keep one';
  assert.equal(saveClashProblem({ rows: [whole, part], faults: [] }), red);
  assert.equal(saveClashProblem({ rows: [withParent, whole, part], faults: [] }), red);
});

const FAULTY = {
  "design/structure/_shared.yaml": "version: 1\n",
  "design/structure/Order.yaml": "rows: none\n",
};

test("a ledger part that cannot be read is said by the check, naming the fault", () => {
  const problem = saveClashProblem({
    rows: [],
    faults: ["design/structure/Order.yaml: rows must be a list"],
  });
  assert.match(
    problem,
    /cannot be read whole: design\/structure\/Order\.yaml: rows must be a list/,
  );
});

test("with a part that cannot be read, the guide lays no row and an upgrade turns no gate red", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "save-per-entity-"));
  made.push(dir);
  for (const [file, content] of Object.entries({ ...floorFiles(), ...FAULTY }))
    put(dir, file, content);
  assert.equal(run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir).status, 0);
  assert.ok(!rowsOf(dir).includes(ID));
  const plan = patternsPlan(dir, { starter: false });
  assert.match(plan.failing.find((item) => item.id === ID).why, /Order\.yaml/);
  const done = run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stderr);
  assert.ok(!rowsOf(dir).includes(ID));
  assert.equal(gateOf(dir).status, 0, gateOf(dir).stdout + gateOf(dir).stderr);
});
