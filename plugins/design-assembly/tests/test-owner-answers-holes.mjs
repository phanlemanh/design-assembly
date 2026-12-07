// The holes an independent review of item 28.2 found in the default layer of the owner's answers
// (spec 0031, criteria 1 and 6; review of PR 309). Each is a way the owner's words passed the gate
// without the channel:
//   copies     a row the guide writes from the blueprint, or a row a family core marks, stood as a
//              copy of words that live elsewhere: a hand-written row that only looks like one passed
//   identity   words the main branch had stood after the branch changed what they answer
//   commands   change and core --settle wrote the owner's words outside the channel, so the gate
//              was red on the owner's own answer, with no way out
//   setup      the first setup branch was not read at all
// Every repository is a throwaway one; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { stampText } from "../scripts/stamp.mjs";
import { branchRepository, briefRepository, FILES, git } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const CHANGE = path.join(PLUGIN, "scripts/change.mjs");

const DAY = "2026-12-06";
const BEFORE_THE_CHANNEL = "2026-11-20";
const ANSWERS = "design/answers";
const LEDGER = "design/decisions.yaml";
const STRUCTURE = "design/structure.yaml";
const BLUEPRINT = "design/blueprint.json";
const PAGE = "design/patterns/board.md";

const removals = [];
after(() => removals.forEach((remove) => remove()));

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const read = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const node = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });

const THEME = {
  checks: {
    "decision-sheet": [
      { kind: "decision-sheet", blueprint: "design/blueprint.json", sources: "src" },
    ],
    "owner-calls": [{ kind: "owner-calls" }],
  },
};
function sample(change = {}) {
  const made = branchRepository({ "design/theme.json": json(THEME), ...change });
  removals.push(made.remove);
  return made.dir;
}
const held = (dir, id) => runChecks(readState(dir)).find((item) => item.id === id)?.problem ?? null;
const sheet = (dir) => held(dir, "decision-sheet");
const wall = (dir) => held(dir, "owner-calls");
const answersFiles = (dir) =>
  existsSync(path.join(dir, ANSWERS)) ? readdirSync(path.join(dir, ANSWERS)).sort() : [];

// A note on the row `terms` of the sample's ledger.
const withNote = (text) => (ledger) =>
  ledger.replace(
    '    source: "design/terms.json"\n',
    `    source: "design/terms.json"\n    note: "${text}"\n`,
  );
// The blueprint with who answered the brand colour, on the main branch.
const colourAnswered = (text) => {
  const data = JSON.parse(text);
  data.layers.foundations.answered = { source_color: { by: "Owner", on: BEFORE_THE_CHANNEL } };
  return json(data);
};
const addRow = (dir, lines) => put(dir, LEDGER, `${read(dir, LEDGER)}${lines.join("\n")}\n`);

// ---- copies --------------------------------------------------------------------------------------

test("a row the guide writes from the blueprint stands only on the answer of its own choice", () => {
  // The guide's own row of the brand colour, from the blueprint's answer of that very choice.
  const own = sample({ [BLUEPRINT]: colourAnswered });
  addRow(own, [
    "  - id: source-color",
    "    layer: foundations",
    "    kind: judgment",
    '    source: "design/blueprint.json"',
    `    note: "answered by Owner on ${BEFORE_THE_CHANNEL}"`,
  ]);
  assert.equal(sheet(own), null);
  // A new judgment that names the blueprint and borrows the person and day of another choice.
  const borrowed = sample({ [BLUEPRINT]: colourAnswered });
  addRow(borrowed, [
    "  - id: brand-tone",
    "    layer: content",
    "    kind: judgment",
    '    source: "blueprint"',
    `    note: "answered by Owner on ${BEFORE_THE_CHANNEL}"`,
  ]);
  assert.match(sheet(borrowed) ?? "", /decision:brand-tone/);
  // A row of a choice the blueprint holds no answer for, with the day of another choice.
  const other = sample({ [BLUEPRINT]: colourAnswered });
  addRow(other, [
    "  - id: product-type",
    "    layer: context",
    "    kind: judgment",
    '    source: "design/blueprint.json"',
    `    note: "answered by Owner on ${BEFORE_THE_CHANNEL}"`,
  ]);
  assert.match(sheet(other) ?? "", /decision:product-type/);
});

test("a family mark is no copy in a repository that pins no core", () => {
  const changed = sample();
  put(
    changed,
    LEDGER,
    withNote(
      `changed from the family core at 0123456789ab: we like it (by Owner on ${DAY}); answered by Owner on ${DAY}`,
    )(read(changed, LEDGER)),
  );
  assert.match(sheet(changed) ?? "", /decision:terms/);
  const left = sample();
  put(
    left,
    LEDGER,
    withNote(
      `own since 2026-12-01, when the repository left its family: why (by Owner), once inherited from the family core at 0123456789ab; answered by Somebody on ${DAY}`,
    )(read(left, LEDGER)),
  );
  assert.match(sheet(left) ?? "", /decision:terms/);
});

// ---- identity ------------------------------------------------------------------------------------

test("words the main branch has do not stand for a row the branch changes under them", () => {
  const dir = sample({ [LEDGER]: withNote(`confirmed by Owner on ${BEFORE_THE_CHANNEL}`) });
  assert.equal(sheet(dir), null);
  // The row the owner confirmed now says another thing; the note is kept as it was.
  put(
    dir,
    LEDGER,
    read(dir, LEDGER).replace('source: "design/terms.json"', 'source: "design/other-terms.json"'),
  );
  assert.match(sheet(dir) ?? "", /decision:terms/);
});

test("words the main branch has do not stand for a note whose description the branch changes under them", () => {
  const dir = sample({
    [LEDGER]: withNote(
      `the terms are formal, second person; confirmed by Owner on ${BEFORE_THE_CHANNEL}`,
    ),
  });
  assert.equal(sheet(dir), null);
  put(dir, LEDGER, read(dir, LEDGER).replace("formal, second person", "casual, first person"));
  assert.match(sheet(dir) ?? "", /decision:terms/);
});

test("a decided row of the structure ledger on the main branch opens no wall for a kind the branch points it at", () => {
  const dir = sample({
    [STRUCTURE]: (text) =>
      text.replace(
        "    task: view\n    surface: page\n    mode: read\n",
        `    task: view\n    surface: page\n    mode: read\n    decided: "«a page, as drawn», ${BEFORE_THE_CHANNEL}"\n`,
      ),
  });
  put(dir, PAGE, "---\nmain_task: move a return\n---\n# Board\n");
  assert.match(wall(dir) ?? "", /pattern:board/);
  put(
    dir,
    STRUCTURE,
    read(dir, STRUCTURE).replace(
      "    task: view\n    surface: page\n    mode: read\n",
      "    task: view\n    surface: page\n    mode: read\n    pattern: board\n",
    ),
  );
  assert.match(wall(dir) ?? "", /pattern:board/);
  assert.match(sheet(dir) ?? "", /structure:Order\/view/);
});

// ---- commands that write the owner's words -------------------------------------------------------

test("change carries out the change the owner kept, and the gate stays green", () => {
  const dir = sample();
  const asked = node(
    CHANGE,
    "source-color",
    "--to",
    "#ff0000",
    "--why",
    "brighter",
    "--target",
    dir,
  );
  assert.notEqual(asked.status, 2, asked.stderr);
  const [question] = readdirSync(path.join(dir, "design/waiting")).filter((name) =>
    name.startsWith("change-source-color"),
  );
  const answers = path.join(dir, "..", "answers.txt");
  writeFileSync(answers, `${question.replace(/\.json$/, "")} giữ\n`);
  const kept = node(DECIDE, "--target", dir, "--answers", answers, "--by", "Owner", "--on", DAY);
  assert.notEqual(kept.status, 2, kept.stderr);
  assert.equal(sheet(dir), null);
  const done = node(CHANGE, "source-color", "--target", dir);
  assert.notEqual(done.status, 2, done.stderr);
  assert.equal(JSON.parse(read(dir, BLUEPRINT)).layers.foundations.choice.source_color, "#ff0000");
  assert.equal(sheet(dir), null);
  assert.equal(answersFiles(dir).length, 2);
});

// ---- the first setup branch ----------------------------------------------------------------------

// A repository on a branch `setup` whose main branch holds none of its design ledgers: the branch
// where it meets the plugin, as the setup leaves it, committed.
function firstSetup() {
  const made = briefRepository({ "design/theme.json": json(THEME) });
  removals.push(made.remove);
  const dir = made.root;
  const designed = [
    ...Object.keys(FILES).filter((file) => file.startsWith("design/")),
    "design/theme.json",
  ];
  const saved = Object.fromEntries(designed.map((file) => [file, read(dir, file)]));
  for (const file of designed) rmSync(path.join(dir, file), { force: true });
  git(dir, "symbolic-ref", "HEAD", "refs/heads/main");
  git(dir, "add", "--all");
  git(dir, "commit", "--quiet", "--message", "before the setup");
  git(dir, "checkout", "--quiet", "-b", "setup");
  for (const [file, text] of Object.entries(saved)) put(dir, file, text);
  // A stamp decide reads, as the setup writes it.
  put(dir, "design/tool-stamp.json", stampText());
  git(dir, "add", "--all");
  git(dir, "commit", "--quiet", "--message", "setup");
  return dir;
}

test("the first setup branch is read: questions outside the waiting list, and the owner's words by hand", () => {
  const dir = firstSetup();
  // The setup alone, as the guide leaves it: green.
  assert.equal(sheet(dir), null);
  put(dir, "CONTEXT.md", "# Context\n\nLượt chạm: chủ kho chưa chốt.\n");
  assert.match(sheet(dir) ?? "", /CONTEXT\.md:3/);
  rmSync(path.join(dir, "CONTEXT.md"));
  git(
    dir,
    "commit",
    "--quiet",
    "--allow-empty",
    "--message",
    "setup\n\nCó mở lại được không, chờ chủ kho quyết",
  );
  assert.match(sheet(dir) ?? "", /chờ chủ kho quyết/);
  git(dir, "commit", "--quiet", "--amend", "--allow-empty", "--message", "setup");
  put(dir, LEDGER, withNote(`confirmed by Owner on ${DAY}`)(read(dir, LEDGER)));
  assert.match(sheet(dir) ?? "", /decision:terms/);
});

test("on the first setup branch the owner's colour written by hand into the blueprint is refused, and kept through decide it stands", () => {
  // Case 26.7 b: the setup writes a colour as the owner's, in the blueprint and in its row, and the
  // owner never answered.
  const byHand = firstSetup();
  const data = JSON.parse(read(byHand, BLUEPRINT));
  data.layers.foundations.choice.source_color = "#ff0000";
  data.layers.foundations.answered = { source_color: { by: "Owner", on: DAY } };
  put(byHand, BLUEPRINT, json(data));
  addRow(byHand, [
    "  - id: source-color",
    "    layer: foundations",
    "    kind: judgment",
    '    source: "design/blueprint.json"',
    `    note: "answered by Owner on ${DAY}"`,
  ]);
  assert.match(sheet(byHand) ?? "", /blueprint:source_color/);
  // The same colour, kept by the owner on the sheet: decide writes the words and their file.
  const through = firstSetup();
  const chosen = JSON.parse(read(through, BLUEPRINT));
  chosen.layers.foundations.choice.source_color = "#ff0000";
  put(through, BLUEPRINT, json(chosen));
  const answers = path.join(through, "..", "answers-colour.txt");
  writeFileSync(answers, "source-color giữ\n");
  const kept = node(
    DECIDE,
    "--target",
    through,
    "--answers",
    answers,
    "--by",
    "Owner",
    "--on",
    DAY,
  );
  assert.notEqual(kept.status, 2, kept.stderr);
  assert.equal(answersFiles(through).length, 1);
  assert.equal(sheet(through), null);
});
