// The change command's two other changes, per specification 0004 (item 18.5): --to changes a
// decision the blueprint has settled, only on the owner's answer, saying the impact first; and
// --migrate brings the values a screen writes around a decided scale back to the scale.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const CHANGE = path.join(PLUGIN, "scripts/change.mjs");
const BLUEPRINT = "design/blueprint.json";
const WAITING = "design/waiting";
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const read = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const change = (dir, ...args) =>
  spawnSync(execPath, [CHANGE, ...args, "--target", dir, "--json"], { encoding: "utf8" });

// A repository with this one's blueprint, tool data and screens, and an empty waiting list.
function repository() {
  const dir = mkdtempSync(path.join(tmpdir(), "change-decision-"));
  made.push(dir);
  for (const part of [
    BLUEPRINT,
    "design/theme.json",
    "design/decisions.yaml",
    "design/screens",
    "src/screens.ts",
  ]) {
    cpSync(path.join(ROOT, part), path.join(dir, part), { recursive: true });
  }
  return dir;
}
const questions = (dir) =>
  existsSync(path.join(dir, WAITING))
    ? readdirSync(path.join(dir, WAITING)).map((name) =>
        JSON.parse(read(dir, `${WAITING}/${name}`)),
      )
    : [];
const choice = (dir) => JSON.parse(read(dir, BLUEPRINT)).layers.patterns.choice.record_panel;
// The owner's answer on the decision sheet, as decide records it.
function answer(dir, id, value) {
  const file = `${WAITING}/${id}.json`;
  const row = JSON.parse(read(dir, file));
  put(
    dir,
    file,
    `${JSON.stringify({ ...row, answer: value, by: "A Person", on: "2026-12-01" }, null, 2)}\n`,
  );
}

// ---- --to ----------------------------------------------------------------------------------------

test("--to on a settled decision says the impact and asks the owner, changing nothing yet", () => {
  const dir = repository();
  const was = choice(dir);
  const asked = change(
    dir,
    "record-panel",
    "--to",
    "beside",
    "--why",
    "a sheet keeps the list in view",
  );
  assert.equal(asked.status, 1, asked.stderr);
  const result = JSON.parse(asked.stdout);
  assert.equal(result.decision.id, "record-panel");
  assert.equal(result.decision.now, was);
  assert.equal(result.decision.to, "beside");
  assert.ok(result.impact.screens.includes("reference"), JSON.stringify(result.impact));
  assert.equal(result.question, "asked");
  const [question] = questions(dir);
  assert.equal(question.item, "decision:record-panel");
  assert.match(question.question, /from over to beside/);
  assert.match(question.basis, /a sheet keeps the list in view/);
  assert.equal(choice(dir), was, "the blueprint changed before the owner answered");
  // While it waits, asking again asks nothing more.
  assert.equal(change(dir, "record-panel", "--to", "beside", "--why", "again").status, 1);
  assert.equal(questions(dir).length, 1);
});

test("once the owner keeps it, the next call writes the value into the blueprint, with who and when", () => {
  const dir = repository();
  change(dir, "record-panel", "--to", "beside", "--why", "a sheet keeps the list in view");
  answer(dir, questions(dir)[0].id, "keep");
  const done = change(dir, "record-panel");
  assert.equal(done.status, 0, done.stderr);
  assert.equal(choice(dir), "beside");
  const patterns = JSON.parse(read(dir, BLUEPRINT)).layers.patterns;
  assert.deepEqual(patterns.answered.record_panel, { by: "A Person", on: "2026-12-01" });
  assert.match(JSON.parse(done.stdout).next, /run the guide/);
  // Called again, nothing is left to change.
  const again = change(dir, "record-panel");
  assert.equal(again.status, 0);
  assert.deepEqual(JSON.parse(again.stdout).files, []);
});

test("a refusal leaves the decision as it was", () => {
  const dir = repository();
  const was = choice(dir);
  change(dir, "record-panel", "--to", "beside", "--why", "a sheet keeps the list in view");
  answer(dir, questions(dir)[0].id, "refuse");
  const refused = change(dir, "record-panel");
  assert.equal(refused.status, 1);
  assert.equal(choice(dir), was);
});

test("a value the choice does not offer, or a thing that is neither a block nor a settled choice, is refused", () => {
  const dir = repository();
  const odd = change(dir, "record-panel", "--to", "sideways", "--why", "why not");
  assert.equal(odd.status, 2);
  assert.match(odd.stderr, /beside, over, in-place/);
  const none = change(dir, "no-such-thing", "--to", "x", "--why", "why not");
  assert.equal(none.status, 2);
  assert.match(none.stderr, /neither a block of the store nor a choice the blueprint settled/);
  assert.equal(change(dir, "record-panel", "--to", "beside").status, 2, "--to without --why");
  assert.deepEqual(questions(dir), []);
});

// ---- --migrate -----------------------------------------------------------------------------------

const SCREEN = "src/example/Spaced.tsx";

test("--migrate brings the spacing written around the scale back to its nearest step, and says each", () => {
  const dir = repository();
  put(
    dir,
    SCREEN,
    'export const Spaced = () => <div className="p-[13px] mt-[2rem] gap-[var(--gap)] px-4">x</div>;\n',
  );
  const preview = change(dir, "spacing", "--migrate", "--dry-run");
  assert.equal(preview.status, 0, preview.stderr);
  const planned = JSON.parse(preview.stdout);
  assert.deepEqual(
    planned.edits.map((edit) => [edit.file, edit.from, edit.to]),
    [
      [SCREEN, "p-[13px]", "p-3"],
      [SCREEN, "mt-[2rem]", "mt-8"],
    ],
  );
  assert.deepEqual(
    planned.kept.map((item) => item.from),
    ["gap-[var(--gap)]"],
  );
  assert.match(read(dir, SCREEN), /p-\[13px\]/, "the preview wrote the screen");
  const moved = change(dir, "spacing", "--migrate");
  assert.equal(moved.status, 0, moved.stderr);
  assert.equal(
    read(dir, SCREEN),
    'export const Spaced = () => <div className="p-3 mt-8 gap-[var(--gap)] px-4">x</div>;\n',
  );
  // Nothing is left to move.
  assert.deepEqual(JSON.parse(change(dir, "spacing", "--migrate").stdout).edits, []);
});

test("--migrate of a scale it cannot move by itself says so and writes nothing", () => {
  const dir = repository();
  put(dir, SCREEN, 'export const Spaced = () => <p className="text-[13px]">x</p>;\n');
  const refused = change(dir, "type-scale", "--migrate");
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /--migrate moves the spacing scale/);
  assert.match(read(dir, SCREEN), /text-\[13px\]/);
});

test("--migrate moves the class it found, never another that ends the same, and keeps a value below one step", () => {
  const dir = repository();
  put(
    dir,
    SCREEN,
    'export const Spaced = () => <div className="top-[8px] p-[8px] m-[1px] p-[0px]">x</div>;\n',
  );
  const moved = change(dir, "spacing", "--migrate");
  assert.equal(moved.status, 0, moved.stderr);
  assert.equal(
    read(dir, SCREEN),
    'export const Spaced = () => <div className="top-[8px] p-2 m-[1px] p-0">x</div>;\n',
  );
  assert.deepEqual(
    JSON.parse(moved.stdout).kept.map((item) => [item.from, item.why]),
    [["m-[1px]", "below one step of 4px"]],
  );
});

test("a kept answer is carried out only from the value it was asked from, and only once", () => {
  const dir = repository();
  change(dir, "record-panel", "--to", "beside", "--why", "a pane keeps the record beside the list");
  answer(dir, questions(dir)[0].id, "keep");
  assert.equal(change(dir, "record-panel").status, 0);
  assert.equal(choice(dir), "beside");
  // The blueprint goes back by hand: the old answer is not taken again.
  const file = path.join(dir, BLUEPRINT);
  writeFileSync(
    file,
    readFileSync(file, "utf8").replace('"record_panel": "beside"', '"record_panel": "over"'),
  );
  const stale = change(dir, "record-panel");
  assert.equal(stale.status, 1);
  assert.equal(choice(dir), "over");
  assert.match(JSON.parse(stale.stdout).next, /carried out once; record-panel is over now/);
});

test("a choice the guide proposed and the owner changed through --to is the owner's, so the guide keeps it", () => {
  const dir = repository();
  const file = path.join(dir, BLUEPRINT);
  const blueprint = JSON.parse(readFileSync(file, "utf8"));
  blueprint.layers.patterns.source = "proposed";
  blueprint.layers.patterns.confirmed = [];
  writeFileSync(file, `${JSON.stringify(blueprint, null, 2)}\n`);
  change(dir, "record-panel", "--to", "beside", "--why", "a pane keeps the record beside the list");
  answer(dir, questions(dir)[0].id, "keep");
  assert.equal(change(dir, "record-panel").status, 0);
  assert.ok(
    JSON.parse(readFileSync(file, "utf8")).layers.patterns.confirmed.includes("record_panel"),
  );
});
