// The setup has a fixed result (spec 0030, criteria 1, 2, 8, 9 and 10): the same inputs give the
// same commit on two copies of a repository; the draft names every input and nothing else changes
// a file; the cards are the closed list on every route; the upgrade runs inside init and a red
// preview writes nothing; and the rows of the screens a repository has keep their height. Every
// repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { cleanup as cleanupFamily } from "./helpers/core-family.mjs";
import { cleanupFoundation, questionsOf } from "./helpers/foundation-repo.mjs";
import {
  CHECK,
  cleanupFixed,
  commitOf,
  committed,
  DAY,
  gitOf,
  init,
  INPUT_KEYS,
  json,
  put,
  run,
  SAMPLES,
  setUpCopy,
  sourceOf,
  text,
  twoClones,
} from "./helpers/fixed-result.mjs";
import { KINDS } from "./helpers/init-repo.mjs";
import { sampleFloor, withFloorFont } from "./helpers/setup-floor-26-8.mjs";

after(cleanupFixed);
after(cleanupFoundation);
after(cleanupFamily);

const BLUEPRINT = "design/blueprint.json";

// ---- 1. the same inputs give the same commit ------------------------------------------------------

for (const [name, sample] of Object.entries(SAMPLES)) {
  test(`the same inputs give the same commit: ${name}`, () => {
    const [first, second] = twoClones(sourceOf(sample), sample.prepare);
    const done = [first, second].map((dir) => setUpCopy(dir, sample));
    const [a, b] = [first, second].map(commitOf);
    assert.equal(a.tree, b.tree, "two copies, two trees");
    assert.equal(a.message, b.message);
    assert.equal(a.parent, b.parent);
    assert.equal(a.branch, b.branch);
    // One commit after the base, and nothing left out of it.
    assert.equal(gitOf(first)("status", "--porcelain").stdout, "");
    // The files of the commit are the draft's list, and on the person's route the files each
    // answered card wrote.
    const promised = [...done[0].draft.files.map((file) => file.path), ...done[0].answered].filter(
      (file, index, all) => all.indexOf(file) === index,
    );
    assert.deepEqual(a.files, promised.sort());
    if (!name.includes("older")) {
      assert.ok(a.files.includes(BLUEPRINT) || name.includes("workspace"), a.files.join(", "));
    }
  });
}

// ---- 2. the draft names every input and nothing else changes a file -------------------------------

// The keys of the inputs block of a draft or a commit message, in order.
const keysIn = (lines) =>
  lines.map((line) => /^\s*([a-z-]+): /.exec(line)?.[1]).filter((key) => INPUT_KEYS.includes(key));

test("the draft names every input and nothing else changes a file", () => {
  const sample = SAMPLES["an empty floor, no one there"];
  const source = sourceOf(sample);
  const [first, second] = twoClones(source, sample.prepare);
  const draft = init(first, ["--starter", ...CHECK, "--dry-run"]);
  assert.notEqual(draft.status, 2, draft.stderr);
  const lines = draft.stdout.split("\n");
  const at = lines.indexOf("inputs:");
  assert.ok(at !== -1, draft.stdout);
  assert.deepEqual(keysIn(lines.slice(at + 1, at + 1 + INPUT_KEYS.length)), INPUT_KEYS);
  assert.match(draft.stdout, /^ {2}check: node -e 0/m);
  assert.match(draft.stdout, /^ {2}on: 2026-12-06$/m);
  assert.match(draft.stdout, /^ {2}person: no$/m);
  // The commit says them, one line each, and the hash of them.
  assert.notEqual(init(first, ["--starter", ...CHECK, "--finish"]).status, 2);
  const message = commitOf(first).message;
  assert.deepEqual(keysIn(message.split("\n")), INPUT_KEYS);
  assert.match(message, /^Design-Assembly-Inputs: [0-9a-f]{16}$/m);
  // Another copy, with a skill no plug file names, another hour of the same day and a variable of
  // the environment nobody reads: the same tree.
  const ran = init(second, ["--starter", ...CHECK, "--skill", "not-a-plug", "--finish"], {
    instant: `${DAY}T23:10:00Z`,
    more: { TZ: "UTC", DESIGN_ASSEMBLY_STRANGER: "on" },
  });
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.equal(commitOf(second).tree, commitOf(first).tree);
  assert.equal(commitOf(second).message, message);
});

test("a repository with no check, and no --check, stops at the draft", () => {
  const dir = KINDS.script();
  committed(dir);
  const draft = init(dir, ["--starter", "--dry-run"]);
  assert.equal(draft.status, 2, draft.stdout);
  assert.match(draft.stderr, /--check/);
  assert.equal(gitOf(dir)("status", "--porcelain").stdout, "");
});

// The day of a setup is its input `--on`, never the clock of any process it starts. Every process of
// the run, the scripts init hands over to included, reads a clock set to a day nothing else names;
// that day is nowhere in what the commit adds.
const FIXED_DAY = path.join(import.meta.dirname, "helpers", "fixed-day.mjs");
const CLOCK_DAY = "2031-01-15";
for (const [name, sample] of Object.entries(SAMPLES)) {
  test(`the day written is the input, not a clock: ${name}`, () => {
    const [copy] = twoClones(sourceOf(sample), sample.prepare);
    const base = gitOf(copy)("rev-parse", "HEAD").stdout.trim();
    const ran = init(copy, ["--starter", ...CHECK, "--finish"], {
      day: CLOCK_DAY,
      more: { NODE_OPTIONS: `--import ${FIXED_DAY}` },
    });
    assert.notEqual(ran.status, 2, ran.stderr);
    // The setup committed: what is read below is its commit, not the base.
    assert.equal(commitOf(copy).parent, base, ran.stdout);
    const added = gitOf(copy)("show", "--format=", "HEAD")
      .stdout.split("\n")
      .filter((line) => line.startsWith("+") && line.includes(CLOCK_DAY));
    assert.deepEqual(added, [], `the clock's day is written: ${added.join(" | ")}`);
  });
}

// ---- 8. the cards are the closed list ---------------------------------------------------------------

const cardsOf = (dir) => {
  const sheet = json(run("decide.mjs", ["--target", dir, "--json"]));
  return [...sheet.questions, ...sheet.elsewhere].map((card) => card.id).sort();
};
// The closed list of what only the owner decides (spec 0028, question 1a).
const CLOSED = /^(principle-|source-color$|color-roles-|icon-set-|logo-words)/;

test("the cards are the closed list, with a person there and with no one there", () => {
  const seen = [];
  for (const args of [[], ["--starter"]]) {
    const dir = withFloorFont(sampleFloor());
    const draft = init(dir, [...args, "--dry-run"]);
    const said = /^cards: (\d+) for the owner/m.exec(draft.stdout);
    assert.ok(said, draft.stdout);
    assert.notEqual(init(dir, args).status, 2);
    const cards = cardsOf(dir);
    assert.equal(cards.length, Number(said[1]), `${args}: ${cards.join(", ")}`);
    assert.deepEqual(
      cards.filter((id) => !CLOSED.test(id)),
      [],
      `${args}: a card off the closed list`,
    );
    assert.ok(!cards.some((id) => /motion|theme-modes/.test(id)), cards.join(", "));
    // The blueprint is laid by the command, whoever is there, with the floor's motion and modes.
    const blueprint = JSON.parse(text(dir, BLUEPRINT));
    assert.equal(blueprint.layers.foundations.choice.motion, "floor");
    assert.equal(blueprint.layers.foundations.choice.theme_modes, "light-and-dark");
    const declared = questionsOf(dir)
      .filter((row) => row.item === "chosen:setup")
      .flatMap((row) => row.choices)
      .map((line) => line.where);
    assert.ok(declared.includes("decision:motion"), declared.join(", "));
    assert.ok(declared.includes("decision:theme-modes"), declared.join(", "));
    seen.push(cards);
  }
  assert.deepEqual(seen[0], seen[1], "the person's sheet and the sheet with no one there");
});

// ---- 9. the upgrade runs inside init, and a red preview writes nothing ------------------------------

// A repository adopted on an older plugin whose stylesheet's colour no longer meets its threshold:
// its gate, brought up, would be red.
function olderAndRed() {
  const dir = KINDS.older();
  const css = text(dir, "src/index.css");
  put(dir, "src/index.css", css.replace(/(\.dark \{[^}]*?--background: )[^;]+;/, "$1#ffffff;"));
  return dir;
}

test("upgrade runs inside init and a red preview writes nothing", () => {
  const green = KINDS.older();
  committed(green);
  const ran = init(green, ["--starter", ...CHECK, "--finish"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  const stamp = JSON.parse(text(green, "design/tool-stamp.json"));
  assert.notEqual(stamp.version, "0.0.1", "the tool was not brought up");
  assert.equal(gitOf(green)("rev-list", "--count", "HEAD").stdout.trim(), "2");

  const red = olderAndRed();
  const git = committed(red);
  const preview = run("upgrade.mjs", ["--target", red, "--dry-run", "--json"]);
  assert.ok(JSON.parse(preview.stdout).blocked.length > 0, "the sample's preview is not red");
  const before = git("status", "--porcelain", "--ignored").stdout;
  const refused = init(red, ["--starter", ...CHECK, "--finish"]);
  assert.equal(refused.status, 2, refused.stdout);
  assert.match(refused.stderr, /upgrade/);
  assert.equal(git("status", "--porcelain", "--ignored").stdout, before);
  assert.equal(git("rev-list", "--count", "HEAD").stdout.trim(), "1");
});

test("decide --chosen says to bring the tool up first where the copy cannot read the setup's list", () => {
  const dir = KINDS.older();
  const file = "tools/design-assembly/waiting.mjs";
  put(dir, file, text(dir, file).replaceAll("setupChoices", "setupChoicez"));
  const git = committed(dir);
  const choice = JSON.stringify({
    kind: "setup",
    what: "a word added",
    where: "design/terms.json:1",
    basis: "the repository's own words",
    change: "take the word out of design/terms.json",
  });
  const said = run("decide.mjs", [
    "--target",
    dir,
    "--chosen",
    "--screen",
    "setup",
    "--choice",
    choice,
    "--on",
    DAY,
  ]);
  assert.equal(said.status, 2, said.stdout);
  assert.match(said.stderr, /upgrade first/);
  assert.equal(git("status", "--porcelain").stdout, "");
});

// ---- 10. rows of the screens a repository has keep their height -------------------------------------

const ROW = "--list-row";
const TABLE = "src/components/ui/table.tsx";

test("rows of the screens a repository has keep their height", () => {
  // The floor's own table: its rows are as tall as their text, written nowhere.
  const plain = withFloorFont(sampleFloor());
  const draft = init(plain, ["--starter", "--dry-run"]);
  assert.match(draft.stdout, /--list-row auto/);
  assert.match(
    draft.stdout,
    /no body row of the library's table on the screens that exist changes/,
  );
  assert.notEqual(init(plain, ["--starter"]).status, 2);
  assert.match(text(plain, "src/index.css"), new RegExp(`${ROW}: auto;`));

  // A table whose rows the repository wrote a height for: that height is the token.
  const tall = withFloorFont(sampleFloor());
  put(
    tall,
    TABLE,
    text(tall, TABLE).replace('"border-b transition-colors', '"h-10 border-b transition-colors'),
  );
  assert.notEqual(init(tall, ["--starter"]).status, 2);
  assert.match(text(tall, "src/index.css"), new RegExp(`${ROW}: 2\\.5rem;`));
  const defaults = JSON.parse(text(tall, "design/defaults.json")).defaults;
  assert.equal(defaults.find((item) => item.id === "list-row").value, "2.5rem");
  assert.match(text(tall, ".claude/rules/design-assembly.md"), /`--list-row` tall \(2\.5rem/);
  const line = questionsOf(tall)
    .filter((row) => row.item === "chosen:setup")
    .flatMap((row) => row.choices)
    .find((choice) => choice.where === "design/defaults.json:list-row");
  assert.ok(line, "no line of the setup's list declares the height of a row");
  assert.match(line.change, /2\.75rem/);

  // A repository whose screens draw no table yet: the owner's height.
  const none = withFloorFont(
    sampleFloor({ "src/pages/List.tsx": "export function Page() {\n  return <main />;\n}\n" }),
  );
  for (const file of readdirSync(path.join(none, "src/pages"))) {
    put(none, `src/pages/${file}`, "export function Page() {\n  return <main />;\n}\n");
  }
  assert.notEqual(init(none, ["--starter"]).status, 2);
  assert.match(text(none, "src/index.css"), new RegExp(`${ROW}: 2\\.75rem;`));
});
