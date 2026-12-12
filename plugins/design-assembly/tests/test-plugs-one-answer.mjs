// The owner chooses a plug once (the review of the first real choice of plugs, onehub-inventory,
// 2026-12-12): the questions plugs files are answered on the decision sheet, the answer becomes
// the rows of the decision ledger, and the gate is green on that one answer. Before, the rows
// plugs wrote carried the owner's words no file of answers held, so the owner answered a second
// time for the same choice, and the branch changed rules with no entry in the release notes.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { branchRepository } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const PLUGS = path.join(PLUGIN, "scripts/plugs.mjs");
const DAY = "2026-12-12";
const ANSWERS = "design/answers";
const NOTES = "design/release-notes.md";

const removals = [];
after(() => removals.forEach((remove) => remove()));
const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const read = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const node = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });

// The checks of the gate that read the owner's words and the release notes.
const THEME = {
  checks: {
    "decision-sheet": [
      { kind: "decision-sheet", blueprint: "design/blueprint.json", sources: "src" },
    ],
    "release-notes": [{ kind: "release-notes" }],
  },
};
const MAIN_NOTES = "# Release notes\n\n## 2026-12-01: set up\n\n- changed: the design system\n";

function sample() {
  const made = branchRepository({ "design/theme.json": json(THEME), [NOTES]: MAIN_NOTES });
  removals.push(made.remove);
  return made.dir;
}
const held = (dir, id) => runChecks(readState(dir)).find((item) => item.id === id)?.problem ?? null;
const plugs = (dir) =>
  node(PLUGS, "--target", dir, "--json", "--skill", "ux-copy", "--session", "--on", DAY);
const answer = (dir, lines) => {
  const file = path.join(dir, "..", `answers-${Math.random().toString(36).slice(2)}.txt`);
  writeFileSync(file, `${lines.join("\n")}\n`);
  return node(DECIDE, "--target", dir, "--answers", file, "--by", "Owner", "--on", DAY);
};
const files = (dir, folder) =>
  existsSync(path.join(dir, folder)) ? readdirSync(path.join(dir, folder)).sort() : [];

for (const [said, source] of [
  ["giữ", "plug:ux-copy"],
  ["bác not now", "plug:none"],
  ["ux-copy", "plug:ux-copy"],
]) {
  test(`one answer of the owner chooses the plugs («${said}»): the rows plugs writes stand on it, and the gate is green`, () => {
    const dir = sample();
    mkdirSync(path.join(dir, "design/waiting"), { recursive: true });
    const asked = plugs(dir);
    assert.equal(asked.status, 1, asked.stderr);
    const ids = JSON.parse(asked.stdout).questions.map((question) => question.id);
    assert.deepEqual(ids, ["plug-content"]);

    const answered = answer(dir, [`plug-content ${said}`]);
    assert.ok([0, 1].includes(answered.status), answered.stdout + answered.stderr);
    const wrote = plugs(dir);
    assert.ok([0, 1].includes(wrote.status), wrote.stderr);
    const row = readLedger(dir).find((item) => item.id === "plug-content");
    assert.equal(row.source, source);

    // One file of answers, from the one sitting: it holds the question and the row it became.
    assert.deepEqual(files(dir, ANSWERS), [`${DAY}-1.json`]);
    const entries = JSON.parse(read(dir, `${ANSWERS}/${DAY}-1.json`)).entries.map((e) => e.where);
    assert.deepEqual(entries.sort(), ["decision:plug-content", "waiting:plug-content"]);
    assert.equal(held(dir, "decision-sheet"), null);

    // The row is a rule: plugs says so on top of the release notes, with who answered.
    const notes = read(dir, NOTES);
    assert.ok(notes.indexOf("plugs the owner chose") < notes.indexOf("set up"), notes);
    assert.match(notes, /plug-content/);
    assert.match(notes, /Owner/);
    assert.equal(held(dir, "release-notes"), null);
  });
}

test("--reask takes a row out and says so in the release notes, and asking again needs a new answer", () => {
  const dir = sample();
  mkdirSync(path.join(dir, "design/waiting"), { recursive: true });
  const ids = JSON.parse(plugs(dir).stdout).questions.map((question) => question.id);
  answer(
    dir,
    ids.map((id) => `${id} giữ`),
  );
  plugs(dir);
  const before = read(dir, NOTES);
  const again = node(
    PLUGS,
    "--target",
    dir,
    "--json",
    "--skill",
    "ux-copy",
    "--session",
    "--on",
    DAY,
    "--reask",
    "content",
  );
  assert.ok([0, 1].includes(again.status), again.stderr);
  assert.ok(!readLedger(dir).some((row) => row.id === "plug-content"));
  const notes = read(dir, NOTES);
  assert.notEqual(notes, before);
  assert.match(notes.slice(0, notes.indexOf(before.split("\n## ")[1])), /plug-content/);
  assert.match(notes, /asked again/);
});
