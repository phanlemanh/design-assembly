// The structure ledger (spec 0021, criteria 4 to 6): one row per entity and task, saying on which
// surface and in which mode the task happens. The check "is it covered" fails where a screen
// carries an entity and a task, through the actions it offers, that no row answers, or that a row
// answers without a surface or a mode; a repository with screens and no table of actions is told
// so once, its hand-written rows are read, and the audit counts it as not covered.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { audit, report } from "../scripts/audit.mjs";
import { runChecks } from "../templates/tools/design-assembly/check.mjs";
import {
  LEDGERS,
  presentLedgers,
  shapeProblems,
} from "../templates/tools/design-assembly/contract.mjs";
import {
  NO_SOURCE,
  readModel,
  structureCoverage,
} from "../templates/tools/design-assembly/screen-actions.mjs";
import {
  readStructure,
  STRUCTURE_LEDGER,
} from "../templates/tools/design-assembly/screen-ledger.mjs";

const SCREENS = `version: 1
screens:
  - id: inventory
    route: /inventory
    title: null
    family: null
    status: built
    shows:
      - Listing
    entry: viewListings
    actions:
      - createListing
      - removeListing
      - archiveListing
      - publishListing
      - addPhoto
`;

const ACTIONS = `actions:
  - name: viewListings
    entity: Listing
    kind: query
    roles:
      - agent
  - name: createListing
    entity: Listing
    kind: create
    roles:
      - agent
  - name: removeListing
    entity: Listing
    kind: delete
    roles:
      - agent
  - name: archiveListing
    entity: Listing
    kind: update
    roles:
      - agent
  - name: publishListing
    entity: Listing
    kind: command
    roles:
      - agent
  - name: addPhoto
    entity: Photo
    kind: create
    roles:
      - agent
`;

// Removing is never done, editing is for later; a photo lives by its listing.
const LISTING = `name: Listing
lifecycle:
  delete:
    never: kept for the record
  update:
    later: roadmap row 4
`;
const PHOTO = "name: Photo\nlifecycle:\n  via: Listing\n";

const row = (fields) =>
  `  - ${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n    ")}\n`;
const VIEW = {
  entity: "Listing",
  task: "view",
  surface: "page",
  mode: "read",
  screen: "inventory",
};
const CREATE = {
  entity: "Listing",
  task: "create",
  surface: "panel",
  mode: "draft",
  screen: "inventory",
};
const PUBLISH = {
  entity: "Listing",
  task: "publishListing",
  surface: "dialog",
  mode: "edit",
  screen: "inventory",
};
// The photo's row says no surface: it is in its listing's record.
const PHOTO_CREATE = { entity: "Photo", task: "create", mode: "edit", screen: "inventory" };
const ALL = [VIEW, CREATE, PUBLISH, PHOTO_CREATE];
const without = (fields, key) =>
  Object.fromEntries(Object.entries(fields).filter(([name]) => name !== key));
const ledgerOf = (rows) => `version: 1\nrows:\n${rows.map(row).join("")}`;

function repo({ structure = ledgerOf(ALL), actions = ACTIONS, files = {} } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "structure-"));
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  };
  write("design/screens.yaml", SCREENS);
  write("ontology/entities/Listing.yaml", LISTING);
  write("ontology/entities/Photo.yaml", PHOTO);
  if (actions !== null) write("ontology/actions.yaml", actions);
  if (structure !== null) write(STRUCTURE_LEDGER, structure);
  for (const [file, text] of Object.entries(files)) write(file, text);
  return root;
}

const coverage = (root) =>
  structureCoverage({ screens: SCREENS, model: readModel(root), structure: readStructure(root) });

function gate(root) {
  const check = { kind: "structure-coverage", file: "design/screens.yaml", model: "ontology" };
  const state = {
    root,
    theme: { checks: { "structure-coverage": [check] } },
    files: { "design/screens.yaml": SCREENS },
    models: { ontology: readModel(root) },
    structure: readStructure(root),
  };
  return runChecks(state)[0];
}

test("the contract has the ledger structure, version 2, with the ten keys of the spec and entry", () => {
  const ledger = LEDGERS.structure;
  assert.equal(ledger.file, "design/structure.yaml");
  assert.equal(ledger.version, 2);
  assert.deepEqual(Object.keys(ledger.root.rows.items.fields), [
    "entity",
    "task",
    "actions",
    "surface",
    "mode",
    "screen",
    "pattern",
    "then",
    "save",
    "entry",
    "decided",
  ]);
  assert.deepEqual(ledger.root.rows.items.fields.surface.values, [
    "page",
    "panel",
    "dialog",
    "inline",
    "steps",
    "in-parent",
  ]);
  assert.deepEqual(ledger.root.rows.items.fields.mode.values, ["read", "edit", "draft"]);
  assert.deepEqual(shapeProblems("structure", ledgerOf(ALL)), []);
});

test("a ledger that answers every pair is covered; never and later need no row; via is in-parent", () => {
  const root = repo();
  const result = coverage(root);
  assert.deepEqual(result.problems, []);
  assert.equal(result.source, "ontology/actions.yaml");
  // Removing is never done and editing is for later: neither is asked for.
  assert.deepEqual(
    result.pairs.map((pair) => `${pair.entity} × ${pair.task}`),
    ["Listing × view", "Listing × create", "Listing × publishListing", "Photo × create"],
  );
  assert.equal(result.pairs.find((pair) => pair.entity === "Photo").surface, "in-parent");
  const held = gate(root);
  assert.equal(held.problem, null);
  assert.equal(held.seenFailing, true);
});

test("a pair a screen carries with no row is red, naming entity, task and screen", () => {
  const root = repo({ structure: ledgerOf([VIEW, PUBLISH, PHOTO_CREATE]) });
  assert.match(gate(root).problem, /Listing × create on inventory: no row/);
});

test("a row without a surface or a mode is red", () => {
  const noSurface = without(CREATE, "surface");
  const noMode = without(PUBLISH, "mode");
  const root = repo({ structure: ledgerOf([VIEW, noSurface, noMode, PHOTO_CREATE]) });
  const problem = gate(root).problem;
  assert.match(problem, /Listing × create on inventory: the row has no surface/);
  assert.match(problem, /Listing × publishListing on inventory: the row has no mode/);
});

test("a value outside the approved lists is red, at the gate and in the ledger's shape", () => {
  const text = ledgerOf([
    VIEW,
    { ...CREATE, surface: "modal" },
    { ...PUBLISH, then: "home" },
    PHOTO_CREATE,
  ]);
  const root = repo({ structure: text });
  assert.match(
    gate(root).problem,
    /Listing × create on inventory: surface "modal" is not one of page, panel/,
  );
  const shape = shapeProblems("structure", text);
  assert.ok(
    shape.some((line) => /surface/.test(line)),
    shape.join("\n"),
  );
  assert.ok(
    shape.some((line) => /then/.test(line)),
    shape.join("\n"),
  );
});

test("the ledger may be a folder, one file per entity, like the screens", () => {
  const root = repo({
    structure: null,
    files: {
      "design/structure/_shared.yaml": "version: 1\n",
      "design/structure/Listing.yaml": `rows:\n${[VIEW, CREATE, PUBLISH].map(row).join("")}`,
      "design/structure/Photo.yaml": `rows:\n${row(PHOTO_CREATE)}`,
    },
  });
  const read = readStructure(root);
  assert.equal(read.file, "design/structure");
  assert.equal(read.rows.length, 4);
  assert.deepEqual(coverage(root).problems, []);
  const found = presentLedgers(root).find((ledger) => ledger.kind === "structure");
  assert.deepEqual(found, { kind: "structure", file: "design/structure", problems: [] });
  // A file holds the rows of the entity it is named after.
  writeFileSync(path.join(root, "design/structure/Photo.yaml"), `rows:\n${row(VIEW)}`);
  const again = presentLedgers(root).find((ledger) => ledger.kind === "structure");
  assert.match(again.problems.join("\n"), /Photo\.yaml holds a row of Listing/);
});

test("a repository with screens and no table of actions is told once, its rows read, not covered", () => {
  const noSurface = without(CREATE, "surface");
  const root = repo({ actions: null, structure: ledgerOf([VIEW, noSurface]) });
  const result = gate(root);
  assert.deepEqual(
    result.notes.filter((note) => note.includes(NO_SOURCE)).length,
    1,
    result.notes.join("\n"),
  );
  // The hand-written rows are read: one without a surface is red.
  assert.match(result.problem, /Listing × create: the row has no surface/);
  // Rows that answer are green, yet the audit counts the repository as not covered.
  const answered = repo({ actions: null, structure: ledgerOf([VIEW, CREATE]) });
  assert.equal(gate(answered).problem, null);
  const said = audit(answered).structure;
  assert.equal(said.covered, false);
  assert.equal(said.source, null);
  assert.match(said.why, new RegExp(NO_SOURCE));
  // With the table and every row, the audit counts it covered.
  assert.equal(audit(repo()).structure.covered, true);
});

test("rows that are not a list fail the shape, in one file and in a part of the folder", () => {
  assert.ok(
    shapeProblems("structure", "version: 1\nrows: 5\n").some((line) =>
      /rows must be a list/.test(line),
    ),
  );
  const root = repo({
    structure: null,
    files: {
      "design/structure/_shared.yaml": "version: 1\n",
      "design/structure/Listing.yaml": `rows:\n${[VIEW, CREATE, PUBLISH].map(row).join("")}`,
      // Mis-indented: the row's keys sit under rows, not under a dash.
      "design/structure/Photo.yaml": "rows:\n  entity: Photo\n  task: create\n  mode: edit\n",
    },
  });
  const found = presentLedgers(root).find((ledger) => ledger.kind === "structure");
  assert.match(found.problems.join("\n"), /design\/structure\/Photo\.yaml: rows must be a list/);
  assert.match(gate(root).problem, /Photo\.yaml: rows must be a list/);
});

test("a second row for one entity and task is red, and every row is held", () => {
  const twin = without(CREATE, "mode");
  const root = repo({ structure: ledgerOf([VIEW, CREATE, twin, PUBLISH, PHOTO_CREATE]) });
  const problem = gate(root).problem;
  assert.match(problem, /Listing × create: 2 rows; keep one/);
  assert.match(problem, /Listing × create on inventory: the row has no mode/);
});

// Item 16.1, criterion 3: the audit does not call the core complete while the structure tier lacks
// a pair, and names the entity and the task; with every row it is as before.
test("a create task with no structure row keeps the core from complete, naming entity and task", () => {
  const lacking = audit(repo({ structure: ledgerOf([VIEW, PUBLISH, PHOTO_CREATE]) }));
  assert.equal(lacking.coverage.complete, false);
  assert.deepEqual(lacking.coverage.structure_open, [{ entity: "Listing", task: "create" }]);
  assert.match(report(lacking), /core not complete: the structure tier lacks Listing × create/);
  const whole = audit(repo());
  assert.deepEqual(whole.coverage.structure_open, []);
  assert.equal(whole.coverage.complete, whole.coverage.answered === whole.coverage.core);
  assert.doesNotMatch(report(whole), /structure tier lacks/);
});
