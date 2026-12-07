// Item 16.5 of spec 0021, criterion 16: the owner is asked once about a new kind of screen. The
// wall owner-calls reads, for the item pattern:NAME, the row of the structure ledger that
// structure-record wrote at the scope gate: a row whose template is NAME and which keeps the owner's
// words and day. A row with no words, a row of another template, or a ledger that cannot be read
// opens nothing, and the root colour is held as strictly as before.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { runChecks } from "../templates/tools/design-assembly/check.mjs";
import { branchFacts } from "../templates/tools/design-assembly/owner-calls.mjs";
import { readStructure } from "../templates/tools/design-assembly/screen-ledger.mjs";
import { readWaiting, WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { throughChannel } from "./helpers/owner-answers.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RECORD = path.join(PLUGIN, "templates/tools/design-assembly/structure-record.mjs");
const PAGES = "design/patterns";
const CSS = "src/index.css";
const LEDGER = "design/decisions.yaml";
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const git = (dir, ...args) => {
  const done = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(done.status, 0, `git ${args.join(" ")}: ${done.stderr}`);
};
const css = (primary) => `:root {\n  --primary: ${primary};\n}\n`;

// A repository with one commit on main and a branch that adds the page of a new kind of screen.
function repo() {
  const dir = mkdtempSync(path.join(tmpdir(), "design-new-kind-"));
  made.push(dir);
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.name", "Test Person");
  git(dir, "config", "user.email", "test@example.com");
  put(dir, LEDGER, "version: 1\ndecisions:\n  - id: product-type\n    layer: context\n");
  put(dir, CSS, css("oklch(0.51 0.27 263)"));
  put(dir, `${PAGES}/list.md`, "---\nmain_task: find a record\n---\n# List\n");
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "-m", "start");
  git(dir, "checkout", "-q", "-b", "feature");
  put(dir, `${PAGES}/board.md`, "---\nmain_task: move a card\n---\n# Board\n");
  return dir;
}
const waitingOf = (dir) => {
  try {
    return { rows: readWaiting(dir)?.rows ?? [] };
  } catch (error) {
    return { problem: error.message };
  }
};
// The wall as the gate runs it: the check owner-calls, over what the branch adds, the waiting list
// and the structure ledger as the tool reads them.
const wall = (dir) =>
  runChecks({
    theme: { checks: { "owner-calls": [{ kind: "owner-calls" }] } },
    branch: branchFacts(dir, { pages: PAGES, stylesheet: CSS, ledger: LEDGER }),
    waiting: waitingOf(dir),
    structure: readStructure(dir),
  })[0];
const record = (dir, ...args) =>
  spawnSync(
    execPath,
    [
      RECORD,
      "--target",
      dir,
      "--entity",
      "Card",
      "--task",
      "move",
      "--surface",
      "page",
      "--mode",
      "edit",
      ...args,
    ],
    { encoding: "utf8" },
  );

test("the owner answers once through structure-record, and the wall does not ask again", () => {
  const dir = repo();
  assert.match(wall(dir).problem, /pattern:board/);
  const said = record(dir, "--pattern", "board", "--said", "a board, as drawn");
  assert.equal(said.status, 0, said.stderr);
  const result = wall(dir);
  assert.equal(result.problem, null);
  // The wall still turns red on a changed copy: it holds.
  assert.equal(result.seenFailing, true);
  // What it read is said, with the owner's words.
  assert.ok(result.done.some((line) => /pattern:board.*a board, as drawn/.test(line)));
});

test("a row of another template, or a row with no words, opens nothing", () => {
  const other = repo();
  assert.equal(record(other, "--pattern", "boards", "--said", "yes").status, 0);
  assert.match(wall(other).problem, /pattern:board\b/);
  const mute = repo();
  put(
    mute,
    "design/structure.yaml",
    "version: 1\nrows:\n  - entity: Card\n    task: move\n    surface: page\n    mode: edit\n    pattern: board\n",
  );
  assert.match(wall(mute).problem, /pattern:board/);
  const empty = repo();
  put(
    empty,
    "design/structure.yaml",
    'version: 1\nrows:\n  - entity: Card\n    task: move\n    surface: page\n    mode: edit\n    pattern: board\n    decided: "«», 2026-01-02"\n',
  );
  assert.match(wall(empty).problem, /pattern:board/);
});

test("a structure ledger that cannot be read opens nothing, and the wall says its fault", () => {
  const dir = repo();
  put(dir, "design/structure/_shared.yaml", "version: 1\n");
  put(
    dir,
    "design/structure/Card.yaml",
    'rows:\n  - entity: Note\n    task: move\n    surface: page\n    mode: edit\n    pattern: board\n    decided: "«yes», 2026-01-02"\n',
  );
  const why = wall(dir).problem;
  assert.match(why, /pattern:board/);
  assert.match(why, /holds a row of Note/);
});

test("the owner's refusal in the waiting list stands over a row of the structure ledger", () => {
  const dir = repo();
  assert.equal(record(dir, "--pattern", "board", "--said", "a board").status, 0);
  const refused = {
    id: "pattern-board",
    question: "Add a board?",
    item: "pattern:board",
    answer: "refuse",
    by: "Owner",
    on: "2026-01-03",
  };
  put(dir, `${WAITING_FOLDER}/pattern-board.json`, JSON.stringify(refused));
  throughChannel(dir, [refused]);
  assert.match(wall(dir).problem, /refused/);
});

test("the root colour stays the owner's call however the structure ledger reads", () => {
  const dir = repo();
  assert.equal(record(dir, "--pattern", "board", "--said", "a board").status, 0);
  put(dir, CSS, css("oklch(0.6 0.2 30)"));
  const why = wall(dir).problem;
  assert.match(why, /source-color/);
  assert.doesNotMatch(why, /pattern:board/);
});

// The review of item 16.5: the day must be a real one, not later than today, and the words hold no «».
test("a decided day that is not a real day up to today, or words with a stray », open nothing", () => {
  for (const decided of ["«a», 2026-13-45", "«a», 2999-01-01", "«a» b», 2026-01-02"]) {
    const dir = repo();
    put(
      dir,
      "design/structure.yaml",
      `version: 1\nrows:\n  - entity: Card\n    task: move\n    surface: page\n    mode: edit\n    pattern: board\n    decided: ${JSON.stringify(decided)}\n`,
    );
    assert.match(wall(dir).problem ?? "", /pattern:board/, decided);
  }
});
