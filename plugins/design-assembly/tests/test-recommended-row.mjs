// Item 17.7: where no row decides a pair, the proposal of structure-facts fills the cells it left
// open (surface, mode, then, save, entry), each with one recommended value and its reason, so the
// owner can answer the pair's one question with «as recommended» or change one cell. It rests, in
// order, on the repository's own rows for the same entity or task, on the kind of task and what the
// model says of its action, and only then on outside standards recorded as sources, each named by
// its id. Nothing to rest on leaves the cell open. A recommendation is never a decision: the pair
// stays undecided until the owner's word is written. Sample repositories are built here.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { modelOfFiles } from "../templates/tools/design-assembly/screen-actions.mjs";
import { recommendedRow } from "../templates/tools/design-assembly/structure-facts.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FACTS = path.join(HERE, "../templates/tools/design-assembly/structure-facts.mjs");
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const inputs = (count) =>
  count === 0
    ? ""
    : `    inputs:\n${Array.from({ length: count }, (_, i) => `      - f${i}\n`).join("")}`;
const action = (name, kind, count = 0, entity = "Item") =>
  `  - name: ${name}\n    entity: ${entity}\n    kind: ${kind}\n    roles: [clerk]\n${inputs(count)}`;
const model = (actions, entities = { "entities/Item.yaml": "name: Item\n" }) =>
  modelOfFiles({ "actions.yaml": `actions:\n${actions.join("")}`, ...entities });
const NONE = { surfaces: [], patterns: [] };
const pair = (task, actions, extra = {}) => ({
  entity: "Item",
  task,
  actions,
  via: null,
  ...extra,
});
const recommend = (p, read, rows = [], row = null, candidates = NONE) =>
  recommendedRow(p, row, candidates, { rows, model: read });

test("a create with few inputs, on a repository with no rows: a dialog, by the outside sources, and what follows", () => {
  const { proposal, reasons } = recommend(
    pair("create", ["addItem"]),
    model([action("addItem", "create", 4)]),
  );
  assert.deepEqual(proposal, {
    surface: "dialog",
    mode: "edit",
    pattern: null,
    then: "back",
    save: "whole",
    entry: ["screen"],
  });
  assert.match(reasons.surface, /4 inputs/);
  assert.match(reasons.surface, /carbon/);
  assert.match(reasons.surface, /sap-fiori/);
  assert.match(reasons.mode, /create/);
  for (const cell of ["then", "save", "entry"]) assert.ok(reasons[cell], cell);
});

test("an action with many inputs gets a page, and one between the two standards a panel, each said", () => {
  const many = recommend(pair("create", ["addItem"]), model([action("addItem", "create", 12)]));
  assert.equal(many.proposal.surface, "page");
  assert.match(many.reasons.surface, /12 inputs/);
  assert.match(many.reasons.surface, /sap-fiori/);
  const some = recommend(pair("create", ["addItem"]), model([action("addItem", "create", 6)]));
  assert.equal(some.proposal.surface, "panel");
  assert.match(some.reasons.surface, /carbon/);
});

test("the repository's own rows come first: a create follows the entity's edit row", () => {
  const rows = [{ entity: "Item", task: "edit", surface: "panel", mode: "edit" }];
  const { proposal, reasons } = recommend(
    pair("create", ["addItem"]),
    model([action("addItem", "create", 2)]),
    rows,
  );
  assert.equal(proposal.surface, "panel");
  assert.match(reasons.surface, /Item × edit/);
});

test("a record that has draft states is created in draft mode", () => {
  const drafts = model([action("addItem", "create", 3)], {
    "entities/Item.yaml":
      "name: Item\nstates:\n  property: status\n  initial: draft\n  draft: [draft]\n",
  });
  const { proposal, reasons } = recommend(pair("create", ["addItem"]), drafts);
  assert.equal(proposal.mode, "draft");
  assert.match(reasons.mode, /draft/);
});

test("a view is read on a page, a remove is done in place, by the kind of task", () => {
  const read = model([action("listItems", "query"), action("dropItem", "delete")]);
  const view = recommend(pair("view", ["listItems"]), read);
  assert.equal(view.proposal.surface, "page");
  assert.equal(view.proposal.mode, "read");
  assert.equal(view.proposal.then, null);
  const remove = recommend(pair("remove", ["dropItem"]), read);
  assert.equal(remove.proposal.surface, "inline");
  assert.equal(remove.proposal.mode, "read");
});

test("a task with nothing to rest on keeps its cells open and says so", () => {
  const read = model([action("addItem", "create", 0), action("archiveItem", "command")]);
  const create = recommend(pair("create", ["addItem"]), read);
  assert.equal(create.proposal.surface, null);
  assert.match(create.reasons.surface, /nothing/i);
  const command = recommend(pair("archiveItem", ["archiveItem"]), read);
  assert.equal(command.proposal.surface, null);
  assert.equal(command.proposal.mode, null);
});

test("a recommendation is never a decision: the pair stays undecided and asks its question", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "recommended-row-"));
  made.push(dir);
  const files = {
    "design/screens.yaml":
      "version: 1\nscreens:\n  - id: items\n    route: /items\n    status: built\n    entry: listItems\n    actions: [addItem]\n",
    "ontology/actions.yaml": `actions:\n${action("listItems", "query")}${action("addItem", "create", 3)}`,
    "ontology/entities/Item.yaml": "name: Item\n",
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  const answer = JSON.parse(
    spawnSync(execPath, [FACTS, "--json", "--target", dir], { encoding: "utf8" }).stdout,
  );
  const create = answer.pairs.find((item) => item.task === "create");
  assert.equal(create.status, "undecided");
  assert.equal(create.row, null);
  assert.equal(create.proposal.surface, "dialog");
  assert.match(create.question, /keep this row/);
  assert.match(create.question, /dialog \(/);
});

test("an open surface is said with its own reason, not another one", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "recommended-open-"));
  made.push(dir);
  const files = {
    "design/screens.yaml":
      "version: 1\nscreens:\n  - id: items\n    route: /items\n    status: built\n    entry: listItems\n    actions: [addItem]\n",
    "ontology/actions.yaml": `actions:\n${action("listItems", "query")}${action("addItem", "create", 0)}`,
    "ontology/entities/Item.yaml": "name: Item\n",
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  const answer = JSON.parse(
    spawnSync(execPath, [FACTS, "--json", "--target", dir], { encoding: "utf8" }).stdout,
  );
  const create = answer.pairs.find((item) => item.task === "create");
  assert.match(create.question, /no surface to propose: nothing says how many inputs/);
});

// ---- the independent review of item 17.7 -------------------------------------------------------

test("when the entity's own row wins, the whole row follows it, not another entity's", () => {
  const rows = [{ entity: "Item", task: "edit", surface: "inline", mode: "edit" }];
  const candidates = {
    surfaces: [{ surface: "dialog", mode: "edit", used_by: ["Order"] }],
    patterns: [],
  };
  const { proposal, reasons } = recommend(
    pair("create", ["addItem"]),
    model([action("addItem", "create", 2)]),
    rows,
    null,
    candidates,
  );
  assert.equal(proposal.surface, "inline");
  assert.equal(proposal.mode, "edit");
  assert.equal(proposal.then, "same-surface-read");
  assert.equal(proposal.save, "part");
  assert.match(reasons.mode, /Item × edit/);
  assert.match(reasons.then, /inline/);
});

test("a hint of the outside standards says it is one, and names only what the source says", () => {
  const read = model([action("addItem", "create", 6)]);
  const panel = recommend(pair("create", ["addItem"]), read).reasons.surface;
  assert.match(panel, /this tool's choice/);
  assert.match(panel, /hint/);
  const many = recommend(pair("create", ["addItem"]), model([action("addItem", "create", 12)]));
  assert.match(many.reasons.surface, /this tool's choice/);
  const remove = recommend(pair("remove", ["dropItem"]), model([action("dropItem", "delete")]));
  assert.match(remove.reasons.surface, /default/);
});

test("a sibling row whose mode is not on the list gives its surface and nothing of another entity's", () => {
  const rows = [{ entity: "Item", task: "edit", surface: "inline", mode: "bogus" }];
  const candidates = {
    surfaces: [{ surface: "dialog", mode: "edit", used_by: ["Order"] }],
    patterns: [],
  };
  const { proposal, reasons } = recommend(
    pair("create", ["addItem"]),
    model([action("addItem", "create", 2)]),
    rows,
    null,
    candidates,
  );
  assert.equal(proposal.surface, "inline");
  assert.equal(proposal.mode, "edit");
  assert.match(reasons.mode, /to create/);
  assert.equal(proposal.then, "same-surface-read");
  assert.match(reasons.then, /an inline/);
});
