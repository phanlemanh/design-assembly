// Item 17.3: the question for a pair gathers what must be decided, and where creating starts is a
// column of the structure ledger. Trial 17 had the owner decide ten things for one create screen
// while the question asked only surface and mode. structure-facts, version 2, proposes a whole row
// for a pair not yet decided (surface, mode, template, where the person lands, how it is saved and
// where creating starts) and asks to keep or change it; it carries the ledger's faults out to its
// callers; structure-record writes `entry`; and structure first no longer reads every edit of an
// action as a change, nor a model it cannot read as one that adds nothing. Sample repositories are
// built here.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { structureRowProblems } from "../templates/tools/design-assembly/screen-actions.mjs";
import { modelOfFiles } from "../templates/tools/design-assembly/screen-actions.mjs";
import { ENTRIES } from "../templates/tools/design-assembly/screen-ledger.mjs";
import { proposalOf } from "../templates/tools/design-assembly/structure-facts.mjs";
import {
  structureFirstProblem,
  structureTouched,
} from "../templates/tools/design-assembly/structure-first.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOLS = path.join(HERE, "../templates/tools/design-assembly");
const FIXED_DAY = path.join(HERE, "helpers/fixed-day.mjs");
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const SCREENS = `version: 1
screens:
  - id: owners
    route: /owners
    title: null
    family: null
    status: built
    entry: viewOwners
    actions:
      - createOwner
  - id: agents
    route: /agents
    title: null
    family: null
    status: built
    entry: viewAgents
    actions:
      - createAgent
`;
const action = (name, entity, kind) =>
  `  - name: ${name}\n    entity: ${entity}\n    kind: ${kind}\n    roles:\n      - clerk\n`;
const ACTIONS = `actions:\n${[
  action("viewOwners", "Owner", "query"),
  action("createOwner", "Owner", "create"),
  action("viewAgents", "Agent", "query"),
  action("createAgent", "Agent", "create"),
].join("")}`;
// Agents are created in a dialog already; owners are not decided.
const STRUCTURE = `version: 1
rows:
  - entity: Agent
    task: create
    surface: dialog
    mode: edit
    screen: agents
    entry:
      - frame
`;

function repo(files) {
  const root = mkdtempSync(path.join(tmpdir(), "pair-question-"));
  made.push(root);
  for (const [file, text] of Object.entries(files)) {
    if (text === undefined) continue;
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  return root;
}
const sample = (extra = {}) =>
  repo({
    "design/screens.yaml": SCREENS,
    "ontology/actions.yaml": ACTIONS,
    "ontology/entities/Owner.yaml": "name: Owner\n",
    "ontology/entities/Agent.yaml": "name: Agent\n",
    "design/patterns/record-form.md": "# Record form\n",
    "design/structure.yaml": STRUCTURE,
    ...extra,
  });
const run = (tool, root, args) =>
  spawnSync(execPath, ["--import", FIXED_DAY, path.join(TOOLS, tool), "--target", root, ...args], {
    encoding: "utf8",
    env: { ...env, DESIGN_ASSEMBLY_TEST_DAY: "2026-12-01" },
  });
const facts = (root) => {
  const result = run("structure-facts.mjs", root, ["--json"]);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
};
const pairOf = (answer, entity, task) =>
  answer.pairs.find((item) => item.entity === entity && item.task === task);

// ---- the column ---------------------------------------------------------------------------------

test("where creating starts is a column of the structure ledger, a list of known places", () => {
  assert.deepEqual(ENTRIES, ["screen", "frame", "command", "parent"]);
  const row = { entity: "Owner", task: "create", surface: "panel", mode: "edit" };
  assert.deepEqual(structureRowProblems({ ...row, entry: ["frame", "screen"] }, null).problems, []);
  assert.match(
    structureRowProblems({ ...row, entry: ["menu"] }, null).problems.join(" "),
    /entry "menu" is not one of screen, frame, command, parent/,
  );
});

// ---- the seam, version 2 ------------------------------------------------------------------------

test("structure-facts is version 2: a decided row carries its entry, and the ledger's faults come out", () => {
  const answer = facts(sample());
  assert.equal(answer.version, 2);
  assert.deepEqual(answer.faults, []);
  assert.deepEqual(pairOf(answer, "Agent", "create").row.entry, ["frame"]);
  // A ledger kept as a folder, with a row in the file of another entity: the fault reaches the caller.
  const folder = sample({
    "design/structure.yaml": undefined,
    "design/structure/_shared.yaml": "version: 1\n",
    "design/structure/Agent.yaml":
      "rows:\n  - entity: Owner\n    task: create\n    surface: panel\n    mode: edit\n",
  });
  const faulty = facts(folder);
  assert.equal(faulty.faults.length, 1);
  assert.match(faulty.faults[0], /Owner/);
});

test("a pair not decided gets a whole row proposed, and one question to keep or change it", () => {
  const owner = pairOf(facts(sample()), "Owner", "create");
  assert.equal(owner.status, "undecided");
  // The surface another entity creates on, and what follows from it; creating starts on the screen.
  assert.deepEqual(owner.proposal, {
    surface: "dialog",
    mode: "edit",
    pattern: "record-form",
    then: "back",
    save: "whole",
    entry: ["screen"],
  });
  for (const words of ["surface", "mode", "template", "then", "save", "entry", "keep"]) {
    assert.match(owner.question, new RegExp(words, "i"), words);
  }
});

test("with nothing to go by, the proposal leaves the surface open and says so", () => {
  const bare = sample({ "design/structure.yaml": "version: 1\nrows: []\n" });
  const owner = pairOf(facts(bare), "Owner", "create");
  assert.equal(owner.proposal.surface, null);
  assert.equal(owner.proposal.then, null);
  assert.deepEqual(owner.proposal.entry, ["screen"]);
  assert.match(owner.question, /no surface to propose/i);
});

// ---- the writer ---------------------------------------------------------------------------------

test("structure-record writes where creating starts, and refuses a place it does not know", () => {
  const root = sample();
  const args = ["--entity", "Owner", "--task", "create", "--surface", "panel", "--mode", "edit"];
  const written = run("structure-record.mjs", root, [
    ...args,
    "--entry",
    "frame,screen",
    "--said",
    "a panel, from the frame",
    "--json",
  ]);
  assert.equal(written.status, 0, written.stderr);
  const answer = JSON.parse(written.stdout);
  assert.equal(answer.version, 2);
  assert.deepEqual(answer.row.entry, ["frame", "screen"]);
  assert.match(
    readFileSync(path.join(root, "design/structure.yaml"), "utf8"),
    /entry:\n {6}- frame\n {6}- screen/,
  );
  const refused = run("structure-record.mjs", root, [...args, "--entry", "menu", "--said", "x"]);
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /menu/);
});

// ---- structure first ----------------------------------------------------------------------------

const model = (text) => modelOfFiles({ "actions.yaml": text });

test("structure first does not read an edit of an action's roles as a change", () => {
  const base = { screens: SCREENS, model: model(ACTIONS) };
  const edited = ACTIONS.replace("      - clerk\n", "      - clerk\n      - lead\n");
  assert.deepEqual(structureTouched({ base, screens: SCREENS, model: model(edited) }), []);
});

test("structure first is red where the branch's model cannot be read, not silent", () => {
  const base = { screens: SCREENS, model: model(ACTIONS) };
  const broken = model("actions\n  - name: createOwner\n");
  const problem = structureFirstProblem({ base, screens: SCREENS, model: broken, structure: null });
  assert.match(problem ?? "", /cannot be read/);
});

// ---- the independent review of item 17.3 -------------------------------------------------------

test("a table of actions that is empty, a comment, or has no actions key reads as nothing, never unreadable", () => {
  for (const text of ["actions:\n", "# no actions yet\n", "version: 1\n", ""]) {
    assert.deepEqual(model(text).unreadable, [], JSON.stringify(text));
    const base = { screens: SCREENS, model: model(ACTIONS) };
    const problem = structureFirstProblem({
      base,
      screens: SCREENS,
      model: model(text),
      structure: null,
    });
    assert.doesNotMatch(problem ?? "", /cannot be read/, JSON.stringify(text));
  }
  assert.deepEqual(model("actions: {\n").unreadable, ["actions.yaml"]);
});

test("a table the main branch already cannot read is not red on a branch that leaves it so", () => {
  const broken = model("actions\n  - name: createOwner\n");
  const base = { screens: SCREENS, model: broken };
  const problem = structureFirstProblem({ base, screens: SCREENS, model: broken, structure: null });
  assert.doesNotMatch(problem ?? "", /cannot be read/);
});

test("where the person lands and how it is saved are proposed for create and edit only; a panel reads in place", () => {
  const read = { surfaces: [], patterns: [] };
  const view = proposalOf(
    { entity: "Owner", task: "view", via: null },
    { surface: "page", mode: "read" },
    read,
  );
  assert.equal(view.then, null);
  assert.equal(view.save, null);
  const panel = proposalOf(
    { entity: "Owner", task: "create", via: null },
    { surface: "panel", mode: "edit" },
    read,
  );
  assert.equal(panel.then, "same-surface-read");
  assert.equal(panel.save, "whole");
  // A template the repository does not have is not proposed.
  const gone = proposalOf(
    { entity: "Owner", task: "create", via: null },
    { pattern: "gone" },
    read,
  );
  assert.equal(gone.pattern, null);
});

test("entry is a list: a single word written bare is said", () => {
  const row = { entity: "Owner", task: "create", surface: "panel", mode: "edit", entry: "frame" };
  assert.match(structureRowProblems(row, null).problems.join(" "), /entry must be a list/);
});

test("a comment after the actions key, or a key that only begins with actions, is not read as unreadable", () => {
  assert.deepEqual(model("actions: # none yet\n").unreadable, []);
  assert.deepEqual(model("actions-v2:\n  - name: x\n").unreadable, []);
});
