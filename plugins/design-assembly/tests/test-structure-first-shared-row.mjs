// Structure first beside the repository's own layout (spec 0023, item 21.3, criteria 8–11). A pair
// with no row of its own is decided by the repository's row of its task (`entity: "*"`): settled,
// the gate is green. Waiting on the owner (answer 3a), the gate is red once, on the branch that
// brings the question in; a later branch is green and says, in one note, which question it waits
// on. A pair nothing answers is red as before, and a ledger of version 1 reads as before. Sample
// repositories are built here; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env } from "node:process";
import { after, test } from "node:test";

import { KINDS_FOR_TEST, readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { modelOfFiles } from "../templates/tools/design-assembly/screen-actions.mjs";
import { structureOfText } from "../templates/tools/design-assembly/screen-ledger.mjs";

const ID = "structure-first";
const CHECK = { kind: ID, file: "design/screens.yaml", model: "ontology" };
const QUESTION = "2026-12-02-layout-every-entity";
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const screen = (id, entry, actions = []) =>
  `  - id: ${id}\n    route: /${id}\n    title: null\n    family: null\n    status: built\n    entry: ${entry}\n    actions:${actions.length === 0 ? " []" : ""}\n${actions.map((name) => `      - ${name}\n`).join("")}`;
const screensOf = (...rows) => `version: 1\nscreens:\n${rows.join("")}`;
const SCREENS = screensOf(screen("items", "viewItems", ["createItem"]));
// The main branch has the list; a branch adds the editor (Item × edit), a later one a second list.
const WITH_EDITOR = screensOf(
  screen("items", "viewItems", ["createItem"]),
  screen("editor", "updateItem"),
);
const WITH_OVERVIEW = screensOf(
  screen("items", "viewItems", ["createItem"]),
  screen("editor", "updateItem"),
  screen("overview", "viewItems"),
);
const ACTIONS = [
  "actions:",
  "  - name: viewItems\n    entity: Item\n    kind: query\n    roles:\n      - member",
  "  - name: createItem\n    entity: Item\n    kind: create\n    roles:\n      - member\n    inputs:\n      - title",
  "  - name: updateItem\n    entity: Item\n    kind: update\n    roles:\n      - member\n    inputs:\n      - title",
  "",
].join("\n");
const ITEM = "name: Item\n";
const model = () => modelOfFiles({ "actions.yaml": ACTIONS, "entities/Item.yaml": ITEM });

const SETTLED = '"«one dialog for every record», 2026-12-02"';
const WAITING = `"waiting:${QUESTION}"`;
// The repository's rows of the three tasks the model has, decided as given.
const everyRows = (decided, tasks = ["view", "create", "edit"]) =>
  tasks
    .map((task) => {
      const surface = task === "view" ? "page" : "dialog";
      const mode = task === "view" ? "read" : "edit";
      return `  - entity: "*"\n    task: ${task}\n    surface: ${surface}\n    mode: ${mode}\n    decided: ${decided}\n`;
    })
    .join("");
const ledgerText = (version, rows) => `version: ${version}\nrows:\n${rows}`;

// What the check reads, as readState gives it.
const state = ({ screens = WITH_EDITOR, structure = null, base = {} } = {}) => ({
  theme: { checks: { [ID]: [CHECK] } },
  files: { "design/screens.yaml": screens },
  models: { ontology: model() },
  structure,
  structureBranch: { base: { screens: SCREENS, model: model(), structure: null, ...base } },
});
const first = KINDS_FOR_TEST[ID];
const run = (given) => runChecks(given).find((item) => item.id === ID);

test("criterion 8: a screen whose every pair the repository's answered rows cover is green", () => {
  const given = state({ structure: structureOfText(ledgerText(2, everyRows(SETTLED))) });
  assert.equal(first.run(given, CHECK), null);
  const held = run(given);
  assert.equal(held.problem, null);
  // Still seen failing: the copy it changes brings something no row answers.
  assert.equal(held.seenFailing, true);
  assert.deepEqual(held.notes, []);
});

test("criterion 8: a row of the entity's own still wins over the repository's row", () => {
  const own = "  - entity: Item\n    task: edit\n    surface: dialog\n    mode: nowhere\n";
  const given = state({ structure: structureOfText(ledgerText(2, everyRows(SETTLED) + own)) });
  assert.match(first.run(given, CHECK), /Item × edit on editor/);
});

test("criterion 9: the branch that brings the question in is red in one line naming it", () => {
  const given = state({ structure: structureOfText(ledgerText(2, everyRows(WAITING))) });
  const problem = first.run(given, CHECK);
  assert.ok(problem, "red on the branch that brings the question in");
  assert.equal(problem.split(QUESTION).length - 1, 1, problem);
  assert.match(problem, /Item × edit on editor \(this branch adds the screen editor\)/);
  assert.match(problem, /waits on the owner/);
  assert.doesNotMatch(problem, /no row in/);
});

test("criterion 9: a later branch whose pairs only the waiting rows cover is green, with one note naming the question", () => {
  const structure = structureOfText(ledgerText(2, everyRows(WAITING)));
  const given = state({
    screens: WITH_OVERVIEW,
    structure,
    base: { screens: WITH_EDITOR, structure },
  });
  const held = run(given);
  assert.equal(held.problem, null);
  const waiting = held.notes.filter((note) => note.includes(QUESTION));
  assert.equal(waiting.length, 1, held.notes.join("\n"));
  assert.match(waiting[0], /waiting/);
  assert.match(waiting[0], /Item × view/);
});

test("criterion 9 beside structure-coverage: the question is said once, here, since that row is green on a waiting row", () => {
  const structure = structureOfText(ledgerText(2, everyRows(WAITING)));
  const given = {
    ...state({ structure }),
    theme: {
      checks: {
        [ID]: [CHECK],
        "structure-coverage": [
          { kind: "structure-coverage", file: CHECK.file, model: CHECK.model },
        ],
      },
    },
  };
  const results = runChecks(given);
  const said = (id) => results.find((item) => item.id === id).problem ?? "";
  assert.equal(said("structure-coverage"), "");
  assert.equal(said(ID).split(QUESTION).length - 1, 1, said(ID));
});

test("criterion 10: a pair no row answers and no question waits on is red, in the words of today", () => {
  const rows = everyRows(SETTLED, ["view", "create"]);
  const given = state({ structure: structureOfText(ledgerText(2, rows)) });
  assert.equal(
    first.run(given, CHECK),
    "not decided before it is built: Item × edit on editor (this branch adds the screen editor): no row in design/structure.yaml; put the question structure-facts.mjs gives for the pair to the owner and write the answer with structure-record.mjs; an agent never writes or infers the owner's words",
  );
  assert.equal(
    first.run(state(), CHECK),
    "not decided before it is built: Item × edit on editor (this branch adds the screen editor): there is no design/structure.yaml; put the question structure-facts.mjs gives for the pair to the owner and write the answer with structure-record.mjs; an agent never writes or infers the owner's words",
  );
});

test("criterion 11: a ledger of version 1 reads as before: rows of their own decide, nothing else does", () => {
  const own = "  - entity: Item\n    task: edit\n    surface: dialog\n    mode: edit\n";
  assert.equal(first.run(state({ structure: structureOfText(ledgerText(1, own)) }), CHECK), null);
  assert.match(
    first.run(state({ structure: structureOfText(ledgerText(1, "")) }), CHECK),
    /Item × edit on editor \(this branch adds the screen editor\): no row in design\/structure\.yaml/,
  );
  assert.deepEqual(run(state({ structure: structureOfText(ledgerText(1, own)) })).notes, []);
});

// ---- a real repository, two branches ----------------------------------------------------------

const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const git = (dir, ...args) => {
  const ran = spawnSync(
    "git",
    ["-c", "user.name=Test", "-c", "user.email=test@example.invalid", ...args],
    {
      cwd: dir,
      encoding: "utf8",
      env: {
        ...env,
        GIT_AUTHOR_DATE: "2026-12-02T12:00:00Z",
        GIT_COMMITTER_DATE: "2026-12-02T12:00:00Z",
      },
    },
  );
  if (ran.status !== 0) throw new Error(`git ${args.join(" ")}: ${ran.stderr}`);
  return ran.stdout;
};
const gate = (dir) => runChecks(readState(dir)).find((item) => item.id === ID);
const commit = (dir, message) => {
  git(dir, "add", "--all");
  git(dir, "commit", "--quiet", "--message", message);
};

for (const shape of ["one file", "folder"]) {
  test(`criterion 9 in a repository (${shape}): red on the branch that asks, then a note on the next`, () => {
    const dir = mkdtempSync(path.join(tmpdir(), "structure-first-shared-"));
    made.push(dir);
    put(dir, "design/screens.yaml", SCREENS);
    put(dir, "ontology/actions.yaml", ACTIONS);
    put(dir, "ontology/entities/Item.yaml", ITEM);
    put(dir, "design/theme.json", `${JSON.stringify({ checks: { [ID]: [CHECK] } }, null, 2)}\n`);
    git(dir, "init", "--quiet", "--initial-branch", "main");
    commit(dir, "what the main branch has");
    const ledger = (decided) =>
      shape === "one file"
        ? put(dir, "design/structure.yaml", ledgerText(2, everyRows(decided)))
        : put(dir, "design/structure/_shared.yaml", ledgerText(2, everyRows(decided)));

    // The first branch adds the editor and asks the repository's question.
    git(dir, "checkout", "--quiet", "-b", "editor");
    put(dir, "design/screens.yaml", WITH_EDITOR);
    put(
      dir,
      `design/waiting/${QUESTION}.json`,
      `${JSON.stringify({ id: QUESTION, item: "screens:layout:*" })}\n`,
    );
    ledger(WAITING);
    const asking = gate(dir);
    assert.ok(asking.problem, "red on the branch that brings the question in");
    assert.equal(asking.problem.split(QUESTION).length - 1, 1, asking.problem);
    commit(dir, "the editor, and the question");
    git(dir, "checkout", "--quiet", "main");
    git(dir, "merge", "--quiet", "--ff-only", "editor");

    // A later branch adds a second list while the question still waits.
    git(dir, "checkout", "--quiet", "-b", "overview");
    put(dir, "design/screens.yaml", WITH_OVERVIEW);
    const later = gate(dir);
    assert.equal(later.problem, null);
    assert.equal(
      later.notes.filter((note) => note.includes(QUESTION)).length,
      1,
      later.notes.join("\n"),
    );

    // Once the owner's words replace the waiting, nothing waits.
    ledger(SETTLED);
    const answered = gate(dir);
    assert.equal(answered.problem, null);
    assert.deepEqual(
      answered.notes.filter((note) => note.includes(QUESTION)),
      [],
    );
  });
}
