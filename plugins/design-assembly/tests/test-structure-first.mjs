// Structure first (spec 0021, item 16.7): the second "done when" line of the stage. A branch that
// adds a screen, adds an action to a screen's row, or adds or changes an action of the domain model
// is red at the gate until the structure ledger has a row for the entity and task with a surface
// and a mode, whether the ledger is missing or only lacks the row. What the main branch has is not
// held to it. Sample repositories are built here; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { adoption } from "../scripts/adopt.mjs";
import { patternsPlan } from "../scripts/apply.mjs";
import { KINDS_FOR_TEST, readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { modelOfFiles } from "../templates/tools/design-assembly/screen-actions.mjs";
import { structureOfText } from "../templates/tools/design-assembly/screen-ledger.mjs";
import { floorFiles } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = "structure-first";
const CHECK = { kind: ID, file: "design/screens.yaml", model: "ontology" };
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const screen = (id, entry, actions) =>
  `  - id: ${id}\n    route: /${id}\n    title: null\n    family: null\n    status: built\n    entry: ${entry}\n    actions:${actions.length === 0 ? " []" : ""}\n${actions.map((name) => `      - ${name}\n`).join("")}`;
const screensOf = (...rows) => `version: 1\nscreens:\n${rows.join("")}`;
const SCREENS = screensOf(
  screen("reference", "viewItems", ["createItem"]),
  screen("overdue", "viewItems", []),
);
const action = (name, entity, kind, more = "") =>
  `  - name: ${name}\n    entity: ${entity}\n    kind: ${kind}\n    roles:\n      - member\n${more}`;
const actionsOf = (...items) => `actions:\n${items.join("")}`;
const BASE_ACTIONS = [
  action("viewItems", "Item", "query"),
  action("createItem", "Item", "create"),
  action("removeItem", "Item", "delete"),
];
const ACTIONS = actionsOf(...BASE_ACTIONS);
const WITH_INPUT = actionsOf(
  BASE_ACTIONS[0],
  action("createItem", "Item", "create", "    inputs:\n      - dueDate\n"),
  BASE_ACTIONS[2],
);
const ITEM = "name: Item\n";
const model = (actions, entities = { Item: ITEM }) =>
  modelOfFiles({
    "actions.yaml": actions,
    ...Object.fromEntries(
      Object.entries(entities).map(([name, text]) => [`entities/${name}.yaml`, text]),
    ),
  });
const row = (entity, task, more = "    surface: dialog\n    mode: draft\n") =>
  `  - entity: ${entity}\n    task: ${task}\n${more}`;
const ledger = (...rows) => structureOfText(`version: 1\nrows:\n${rows.join("")}`);

// What the check reads, as readState gives it.
const state = ({
  screens = SCREENS,
  actions = ACTIONS,
  entities,
  structure = null,
  base = { screens: SCREENS, model: model(ACTIONS) },
  branch,
  checks = { [ID]: [CHECK] },
} = {}) => ({
  theme: { checks },
  files: { "design/screens.yaml": screens },
  models: { ontology: model(actions, entities) },
  structure,
  structureBranch: branch ?? { base },
});
const first = KINDS_FOR_TEST[ID];
const problemOf = (given) => first.run(state(given), CHECK);

test("no structure ledger and a branch that changes an action: red, naming pair, screen and action", () => {
  const problem = problemOf({ actions: WITH_INPUT });
  assert.match(problem, /^not decided before it is built: Item × create on reference/);
  assert.match(problem, /this branch changes the action createItem/);
  assert.match(problem, /there is no design\/structure\.yaml/);
  assert.match(problem, /structure-facts\.mjs/);
  assert.match(problem, /structure-record\.mjs/);
  assert.match(problem, /an agent never writes or infers the owner's words/);
  // Only the pair the branch touched: the view pair the two screens carry is the main branch's.
  assert.doesNotMatch(problem, /Item × view/);
});

test("no structure ledger and a branch that touches none of it: green", () => {
  assert.equal(problemOf(), null);
});

test("a branch that adds a screen, or an action to a screen's row, or an action to the model: red", () => {
  const added = problemOf({
    screens: screensOf(
      screen("reference", "viewItems", ["createItem"]),
      screen("overdue", "viewItems", []),
      screen("bin", "viewItems", ["removeItem"]),
    ),
  });
  assert.match(added, /Item × view on reference, overdue, bin \(this branch adds the screen bin\)/);
  assert.match(added, /Item × remove on bin \(this branch adds the screen bin\)/);
  const offered = problemOf({
    screens: screensOf(
      screen("reference", "viewItems", ["createItem"]),
      screen("overdue", "viewItems", ["removeItem"]),
    ),
  });
  assert.match(
    offered,
    /Item × remove on overdue \(this branch adds removeItem to the screen overdue\)/,
  );
  assert.doesNotMatch(offered, /Item × view/);
  // An action new to the model that no screen offers yet: said before any screen is built.
  const fresh = problemOf({
    actions: actionsOf(...BASE_ACTIONS, action("archiveItem", "Item", "command")),
  });
  assert.match(
    fresh,
    /Item × archiveItem on no screen yet \(this branch adds the action archiveItem\)/,
  );
});

test("a ledger with the row is green; a row with a blank surface or a value off the lists is red", () => {
  const touched = { actions: WITH_INPUT };
  assert.equal(problemOf({ ...touched, structure: ledger(row("Item", "create")) }), null);
  const blank = problemOf({
    ...touched,
    structure: ledger(row("Item", "create", "    surface: null\n    mode: draft\n")),
  });
  assert.match(blank, /Item × create on reference .*: the row has no surface/);
  const off = problemOf({
    ...touched,
    structure: ledger(row("Item", "create", "    surface: drawer\n    mode: draft\n")),
  });
  assert.match(off, /surface "drawer" is not one of/);
  // A ledger that lacks only that row.
  const other = problemOf({ ...touched, structure: ledger(row("Item", "view")) });
  assert.match(other, /Item × create on reference .*: no row in design\/structure\.yaml/);
});

test("pairs are read as structure-facts reads them: never and later give none, and keys may be spelled", () => {
  const never = { Item: "name: Item\nlifecycle:\n  create: never\n" };
  assert.equal(
    problemOf({
      actions: WITH_INPUT,
      entities: never,
      base: { screens: SCREENS, model: model(ACTIONS, never) },
    }),
    null,
  );
  // A model that names its actions in a block of the entity, spelled its own way.
  const own = (cells) => ({ Can: `name: Can\nvong_doi:\n${cells}` });
  const keyed = { kind: ID, file: CHECK.file, model: CHECK.model, keys: { lifecycle: "vong_doi" } };
  const given = state({
    screens: screensOf(screen("kho", "xemCan", ["themCan"])),
    actions: "actions: []\n",
    entities: own("  query: xemCan\n  create: themCan\n"),
    base: {
      screens: screensOf(screen("kho", "xemCan", [])),
      model: model("actions: []\n", own("  query: xemCan\n")),
    },
  });
  assert.equal(first.run(given, CHECK), null);
  assert.match(first.run(given, keyed), /Can × create on kho \(this branch adds themCan/);
});

test("with no main branch to compare with the check is red, as its sisters are; outside git it says so", () => {
  const unread = problemOf({ branch: { base: null, problem: "no main branch to compare with" } });
  assert.match(unread, /cannot be read.*no main branch to compare with/);
  const outside = state({ actions: WITH_INPUT, branch: { base: null, note: "not in git" } });
  assert.equal(first.run(outside, CHECK), null);
  assert.deepEqual(first.notes(outside, CHECK), ["not in git"]);
});

test("beside structure-coverage a missing row is said once: the pair a screen carries is left to that row", () => {
  const both = {
    [ID]: [CHECK],
    "structure-coverage": [{ kind: "structure-coverage", file: CHECK.file, model: CHECK.model }],
  };
  const given = state({
    actions: actionsOf(...BASE_ACTIONS, action("archiveItem", "Item", "command")),
    screens: screensOf(
      screen("reference", "viewItems", ["createItem", "removeItem"]),
      screen("overdue", "viewItems", []),
    ),
    structure: ledger(row("Item", "view"), row("Item", "create")),
    checks: both,
  });
  const results = runChecks(given);
  const said = (id) => results.find((item) => item.id === id).problem ?? "";
  assert.match(said("structure-coverage"), /Item × remove on reference: no row/);
  assert.doesNotMatch(said(ID), /Item × remove/);
  // What no screen carries yet is not that row's to say: it stays here.
  assert.match(said(ID), /Item × archiveItem on no screen yet/);
});

test("the check is seen failing on a copy it changes", () => {
  const held = runChecks(state()).find((item) => item.id === ID);
  assert.equal(held.problem, null);
  assert.equal(held.seenFailing, true);
  // Outside git too: the changed copy compares with what the repository has.
  const outside = runChecks(state({ branch: { base: null, note: "not in git" } }));
  assert.equal(outside.find((item) => item.id === ID).seenFailing, true);
});

// ---- real repositories ----------------------------------------------------------------------------

const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const git = (dir, ...args) => {
  const run = spawnSync(
    "git",
    ["-c", "user.name=Test", "-c", "user.email=test@example.invalid", ...args],
    {
      cwd: dir,
      encoding: "utf8",
      env: {
        ...env,
        GIT_AUTHOR_DATE: "2026-10-05T12:00:00Z",
        GIT_COMMITTER_DATE: "2026-10-05T12:00:00Z",
      },
    },
  );
  if (run.status !== 0) throw new Error(`git ${args.join(" ")}: ${run.stderr}`);
  return run.stdout;
};
const MODEL_FILES = {
  "design/screens.yaml": SCREENS,
  "ontology/actions.yaml": ACTIONS,
  "ontology/entities/Item.yaml": ITEM,
};
// A repository whose main branch holds the screens, the model and the gate's row, standing on a
// branch of its own with nothing changed.
function sample({ main = "main", extra = {} } = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "structure-first-"));
  made.push(dir);
  const theme = { checks: { [ID]: [CHECK] } };
  for (const [file, content] of Object.entries({
    ...MODEL_FILES,
    "design/theme.json": `${JSON.stringify(theme, null, 2)}\n`,
    ...extra,
  })) {
    if (content !== undefined) put(dir, file, content);
  }
  git(dir, "init", "--quiet", "--initial-branch", main);
  git(dir, "add", "--all");
  git(dir, "commit", "--quiet", "--message", "what the main branch has");
  return dir;
}
const gate = (dir) => runChecks(readState(dir)).find((item) => item.id === ID);
const TOOLS = path.join(PLUGIN, "templates/tools/design-assembly");
const tool = (name, dir, ...args) =>
  spawnSync(execPath, [path.join(TOOLS, name), "--target", dir, ...args], { encoding: "utf8" });

test("in a repository with no structure ledger: main is green, a branch that adds an input is red until the row is written", () => {
  const dir = sample();
  assert.equal(gate(dir).problem, null);
  git(dir, "checkout", "--quiet", "-b", "work");
  assert.equal(gate(dir).problem, null);
  // Not committed yet: read with what the branch has on disk.
  put(dir, "ontology/actions.yaml", WITH_INPUT);
  assert.match(
    gate(dir).problem,
    /Item × create on reference .*there is no design\/structure\.yaml/,
  );
  git(dir, "add", "--all");
  git(dir, "commit", "--quiet", "--message", "an input");
  assert.match(gate(dir).problem, /Item × create on reference/);
  const written = tool(
    "structure-record.mjs",
    dir,
    ...["--entity", "Item", "--task", "create", "--surface", "dialog", "--mode", "draft"],
    ...["--said", "[test] a stand-in for the owner's words"],
  );
  assert.equal(written.status, 0, written.stderr);
  assert.equal(gate(dir).problem, null);
  // Back on the main branch nothing is held to it.
  git(dir, "stash", "--include-untracked", "--quiet");
  git(dir, "checkout", "--quiet", "main");
  assert.equal(gate(dir).problem, null);
});

test("in a repository whose main branch has another name and none is named: red, saying no main branch", () => {
  const dir = sample({ main: "trunk" });
  git(dir, "checkout", "--quiet", "-b", "work");
  assert.match(gate(dir).problem, /cannot be read.*no main branch to compare with/);
  // Named on the check, as for its sisters, it compares.
  const theme = { checks: { [ID]: [{ ...CHECK, main: "trunk" }] } };
  put(dir, "design/theme.json", `${JSON.stringify(theme, null, 2)}\n`);
  assert.equal(gate(dir).problem, null);
});

test("a branch that brings the ledger of screens itself is not compared, and says so", () => {
  const dir = sample({ extra: { "design/screens.yaml": undefined } });
  git(dir, "checkout", "--quiet", "-b", "work");
  put(dir, "design/screens.yaml", SCREENS);
  const result = gate(dir);
  assert.equal(result.problem, null);
  assert.match(result.notes.join("\n"), /the main branch has no ledger of screens/);
});

// ---- who lays the row -----------------------------------------------------------------------------

test("the guide and adopt lay the row wherever the repository has a ledger of screens, with or without a structure ledger", () => {
  const dir = sample();
  const laid = patternsPlan(dir, { starter: false });
  assert.deepEqual(laid.held[ID]?.checks, [CHECK]);
  assert.equal(laid.held["structure-coverage"], undefined);
  // No ledger of screens: nothing to lay.
  const bare = mkdtempSync(path.join(tmpdir(), "structure-first-bare-"));
  made.push(bare);
  assert.equal(patternsPlan(bare, { starter: false }).held[ID], undefined);
  // On a branch that already touched a pair nobody decided: not laid, said under failing.
  git(dir, "checkout", "--quiet", "-b", "work");
  put(dir, "ontology/actions.yaml", WITH_INPUT);
  const open = patternsPlan(dir, { starter: false });
  assert.equal(open.held[ID], undefined);
  assert.match(open.failing.find((item) => item.id === ID).why, /Item × create on reference/);
});

function guided(extra = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "structure-first-guided-"));
  made.push(dir);
  for (const [file, content] of Object.entries({ ...floorFiles(), ...extra })) {
    put(dir, file, content);
  }
  return dir;
}
const rowsOf = (dir) => parseLedger(text(dir, "design/decisions.yaml")).map((item) => item.id);
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const gateOf = (dir) => run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);

test("adopt holds the row in a repository with screens; the guide writes it and the gate stays green", () => {
  const adopted = adoption(guided(MODEL_FILES));
  assert.ok(adopted.rows.some((item) => item.id === ID));
  assert.ok(!adopted.failing.some((item) => item.id === ID));
  const dir = guided();
  const done = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stderr);
  assert.ok(rowsOf(dir).includes(ID));
  assert.equal(gateOf(dir).status, 0, `${gateOf(dir).stdout}${gateOf(dir).stderr}`);
});

test("an upgrade lays nothing: a repository an older release left keeps its rows and its green gate", () => {
  const dir = guided();
  assert.equal(run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir).status, 0);
  // As a release before this row left it: no row of the ledger, no check of this kind.
  const theme = JSON.parse(text(dir, "design/theme.json"));
  delete theme.checks[ID];
  put(dir, "design/theme.json", `${JSON.stringify(theme, null, 2)}\n`);
  const kept = text(dir, "design/decisions.yaml")
    .split(/\n(?= {2}- id: )/)
    .filter((block) => !block.startsWith(`  - id: ${ID}\n`))
    .join("\n");
  put(dir, "design/decisions.yaml", kept);
  assert.ok(!rowsOf(dir).includes(ID));
  assert.equal(gateOf(dir).status, 0, `${gateOf(dir).stdout}${gateOf(dir).stderr}`);
  const done = run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stderr);
  assert.ok(!rowsOf(dir).includes(ID));
  assert.equal(gateOf(dir).status, 0, `${gateOf(dir).stdout}${gateOf(dir).stderr}`);
});

test("checks.md describes the row", () => {
  const checks = text(PLUGIN, "references/checks.md");
  assert.match(checks, /`structure-first`/);
});
