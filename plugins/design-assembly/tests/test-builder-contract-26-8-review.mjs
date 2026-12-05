// Item 26.8, what the independent review of the builder's contract found: a list of what a builder
// chose alone, a permission or a proposal written by hand passed the gate, and so did a list that
// asks the owner; the repository's own rule could be a line the branch wrote itself; upgrade never
// brought the rules page along; the shared file was not read; an owner of a product's record was
// taken for the owner of the repository; the mark left words out; a branch open across the upgrade
// turned red; and decide and the rules page said two things about a row nobody confirmed.
// Every test runs on a throwaway repository; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

import { actionRulesOf, sameItems } from "../scripts/action-rules.mjs";
import * as waiting from "../templates/tools/design-assembly/waiting.mjs";
import {
  commit,
  DAY,
  decide,
  gate,
  git,
  HAND_WRITTEN,
  handFile,
  handLine,
  PLUGIN,
  put,
  readJson,
  RULES,
  rulesOf,
  WAITING_FOLDER,
  workspace,
} from "./helpers/contract-26-8.mjs";

const json = (row) => `${JSON.stringify(row, null, 2)}\n`;
const LEDGER = "design/decisions.yaml";
const UPGRADE = path.join(PLUGIN, "scripts/upgrade.mjs");

// A list of what a builder chose alone, as a builder would write it with the Write tool.
const handList = (what) => ({
  id: "chosen-activity-sheet-1",
  kind: "chosen",
  item: "chosen:activity-sheet",
  choices: [{ kind: "rules", what, where: "docs/design.md:3", basis: "docs/design.md:4" }],
  chosen_on: DAY,
});
const listFile = `${WAITING_FOLDER}/chosen-activity-sheet-1.json`;
const choose = (dir, what) =>
  decide(
    dir,
    "--chosen",
    "--screen",
    "activity-sheet",
    "--choice",
    JSON.stringify({ kind: "rules", what, where: "docs/design.md:3", basis: "docs/design.md:4" }),
    "--on",
    DAY,
  );

// ---- 1. every file a branch adds to the waiting list is the plugin's, and no list asks ----------

test("26.8 review, 1: a list of what was chosen alone written by hand fails the gate, and one that asks the owner fails it twice", () => {
  const dir = workspace();
  put(dir, listFile, json(handList("Old tasks are copied. CẦN CHỦ KHO XÁC NHẬN: row DA1b")));
  const said = gate(dir);
  assert.match(
    said,
    /chosen-activity-sheet-1\.json: a list of what was chosen alone this branch adds that decide did not file/,
  );
  assert.match(
    said,
    /chosen-activity-sheet-1\.json: choice 1 asks the owner \(«can chu kho xac nhan»\)/,
  );
  // Even with the mark of the plugin computed onto it, a list that asks the owner is refused.
  const marked = handList("Keep the owner column empty, or fill it from the sample?");
  put(dir, listFile, json({ ...marked, filed: waiting.filedMark(marked) }));
  const again = gate(dir);
  assert.doesNotMatch(again, /decide did not file/);
  assert.match(again, /choice 1 asks the owner/);
});

test("26.8 review, 1: a list decide filed carries its mark and passes; changed by hand after, it fails", () => {
  const dir = workspace();
  const ran = choose(dir, "Old tasks are marked done by copying them");
  assert.notEqual(ran.status, 2, ran.stderr);
  const row = readJson(dir, listFile);
  assert.equal(row.filed, waiting.filedMark(row));
  assert.doesNotMatch(gate(dir), /chosen-activity-sheet-1\.json/);
  // A verdict the owner gives later is not part of the words the mark is made of.
  const judged = {
    ...row,
    choices: row.choices.map((choice) => ({ ...choice, verdict: "agreed" })),
    verdict: "taken",
    by: "Owner",
    on: DAY,
  };
  assert.equal(waiting.isFiled(judged), true);
  put(dir, listFile, json({ ...row, choices: [{ ...row.choices[0], what: "Something else" }] }));
  assert.match(
    gate(dir),
    /chosen-activity-sheet-1\.json: a list of what was chosen alone this branch adds that decide did not file/,
  );
});

test("26.8 review, 1 and 4: a permission or a proposal a branch adds by hand fails the gate; one with the plugin's mark passes", () => {
  const dir = workspace();
  const permission = {
    id: "allow-paid-measure",
    kind: "permission",
    question: "Allow the paid measurement",
    asked_on: DAY,
  };
  put(dir, `${WAITING_FOLDER}/${permission.id}.json`, json(permission));
  assert.match(
    gate(dir),
    /allow-paid-measure\.json: a permission this branch adds that decide did not file/,
  );
  put(
    dir,
    `${WAITING_FOLDER}/${permission.id}.json`,
    json({ ...permission, filed: waiting.filedMark(permission) }),
  );
  assert.doesNotMatch(gate(dir), /allow-paid-measure\.json/);
  const proposal = {
    id: "propose-decision-radius-value-1",
    kind: "proposal",
    rule: "decision:radius-value",
    as_decided: "One radius for every control",
    serves: "A person reads the controls as one family.",
    serves_by: "plugin",
    to: "A larger radius for cards",
    why: "cards read as separate surfaces on the sheet",
    screen: "home",
    scope: ["home"],
    no_trial: "no trial was built: the card shows the reason and the screen",
    proposed_on: DAY,
  };
  const file = `${WAITING_FOLDER}/${proposal.id}.json`;
  put(dir, file, json(proposal));
  assert.match(
    gate(dir),
    /propose-decision-radius-value-1\.json: a proposal this branch adds that decide did not file/,
  );
  put(dir, file, json({ ...proposal, filed: waiting.filedMark(proposal) }));
  assert.doesNotMatch(gate(dir), /propose-decision-radius-value-1\.json/);
  // The owner's answer on a proposal is not part of the words the mark is made of.
  const answered = { ...proposal, answer: "taken", by: "Owner", on: DAY, row: "radius-value" };
  assert.equal(waiting.isFiled({ ...answered, filed: waiting.filedMark(proposal) }), true);
});

test("26.8 review, 1: the rules page says only what the gate holds", () => {
  const page = rulesOf(workspace());
  assert.match(page, /The gate fails on a question a branch adds that decide did not file/);
  assert.match(
    page,
    /on a permission, a list of what was chosen alone or a proposal a branch adds that the plugin did not file/,
  );
  assert.match(page, /on a list a branch adds with a choice that asks the owner of the repository/);
});

// ---- 2. the repository's own rule is a line the main branch has, in a file of its own ------------

test("26.8 review, 2: --convention refuses a line this branch adds or changes, and a file the plugin writes", () => {
  const dir = workspace();
  put(dir, "docs/ui.md", "- The main action is a link in the description line.\n");
  const added = decide(dir, "--convention", "primary-action", "--where", "docs/ui.md:1");
  assert.equal(added.status, 2);
  assert.match(added.stderr, /docs\/ui\.md is not on the main branch/);
  const text = readFileSync(path.join(dir, "docs/design.md"), "utf8");
  put(dir, "docs/design.md", text.replace("At most one primary button", "A primary link"));
  const changed = decide(dir, "--convention", "primary-action", "--where", "docs/design.md:3");
  assert.equal(changed.status, 2);
  assert.match(
    changed.stderr,
    /line 3 of docs\/design\.md is not on the main branch as it reads now/,
  );
  const plugin = decide(dir, "--convention", "primary-action", "--where", `${RULES}:5`);
  assert.equal(plugin.status, 2);
  assert.match(plugin.stderr, /is written by the plugin/);
  const ledger = decide(dir, "--convention", "primary-action", "--where", `${LEDGER}:2`);
  assert.equal(ledger.status, 2);
  assert.match(ledger.stderr, /is written by the plugin/);
  // A line the main branch has, moved down by a line the branch adds above it, is still the rule.
  put(dir, "docs/design.md", `<!-- note -->\n${text}`);
  const moved = decide(dir, "--convention", "primary-action", "--where", "docs/design.md:4");
  assert.notEqual(moved.status, 2, moved.stderr);
});

test("26.8 review, 2: the gate reads again every row of the repository's own rule a branch writes", () => {
  const dir = workspace();
  put(dir, "docs/ui.md", "- The main action is a link in the description line.\n");
  const ledger = readFileSync(path.join(dir, LEDGER), "utf8");
  put(
    dir,
    LEDGER,
    `${ledger.replace(/\n*$/, "\n")}  - id: primary-action\n    layer: patterns\n    kind: judgment\n    source: docs/ui.md:1\n    note: the repository's own rule at docs/ui.md:1\n`,
  );
  const said = gate(dir);
  assert.match(
    said,
    /primary-action: a row of the repository's own rule this branch writes, at docs\/ui\.md:1, and it cannot be that rule: docs\/ui\.md is not on the main branch/,
  );
  // Once the line is the main branch's, the same row stands.
  commit(dir, "the rule on main");
  assert.doesNotMatch(gate(dir), /primary-action/);
});

// ---- 3. upgrade brings the rules page along -------------------------------------------------------

test("26.8 review, 3: upgrade writes the section «The same on every screen» into a rules page that lacks it", () => {
  const dir = workspace();
  const page = rulesOf(dir);
  const start = page.indexOf("\n## The same on every screen\n");
  const end = page.indexOf("\n\n## ", start + 1);
  assert.ok(start !== -1 && end !== -1);
  put(dir, RULES, `${page.slice(0, start)}${page.slice(end + 1)}`);
  const stamp = readJson(dir, "design/tool-stamp.json");
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: "0.124.0" }));
  commit(dir, "a repository on 0.124.0");
  const ran = spawnSync(execPath, [UPGRADE, "--target", dir, "--accept-red-gate"], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.equal(ran.status, 0, `${ran.stdout}${ran.stderr}`);
  assert.match(ran.stdout, new RegExp(`update +${RULES.replaceAll(".", "\\.")}`));
  const after = rulesOf(dir);
  assert.match(after, /^## The same on every screen$/m);
  assert.match(after, /search and its filters are clearly apart/);
  // The rest of the page is kept as it was; from 0.124.0 the upgrade also adds the setup's
  // «Lengths and defaults» (decision 0176) at the end, which the section is written beside.
  assert.match(after, /\n## Lengths and defaults\n[\s\S]*$/);
  assert.equal(
    after
      .replace(/\n## The same on every screen\n[\s\S]*?\n\n(?=## )/, "\n")
      .replace(/\n## Lengths and defaults\n[\s\S]*$/, ""),
    `${page.slice(0, start)}${page.slice(end + 1)}`,
  );
});

// ---- 5. the shared file of the waiting list is read too -------------------------------------------

test("26.8 review, 5: in the shared file, a row the branch adds by hand fails, the main branch's rows do not, and a split keeps it so", () => {
  const dir = workspace();
  rmSync(path.join(dir, WAITING_FOLDER), { recursive: true, force: true });
  const old = {
    id: "q-old",
    question: "Which money unit?",
    recommendation: "VND",
    asked_on: "2026-11-16",
  };
  const shared = (rows) => json({ version: 1, about: "Questions for the owner.", rows });
  put(dir, "design/waiting-list.json", shared([old]));
  commit(dir, "the shared file on main");
  assert.doesNotMatch(gate(dir), /decide did not file/);
  const hand = {
    id: "q-hand",
    question: "Keep the bar on top?",
    recommendation: "Keep it",
    asked_on: DAY,
  };
  put(dir, "design/waiting-list.json", shared([old, hand]));
  const said = gate(dir);
  assert.match(
    said,
    /design\/waiting-list\.json \(q-hand\): a question this branch adds that decide did not file/,
  );
  assert.doesNotMatch(said, /\(q-old\)/);
  // The split writes each row as it is: the row of the main branch passes, the hand-written one
  // takes no mark from the plugin.
  const split = decide(dir, "--split");
  assert.notEqual(split.status, 2, split.stderr);
  assert.equal(readJson(dir, `${WAITING_FOLDER}/q-hand.json`).filed, undefined);
  const after = gate(dir);
  assert.match(after, /q-hand\.json: a question this branch adds that decide did not file/);
  assert.doesNotMatch(after, /q-old\.json/);
});

// ---- 6. an owner of a record is not the owner of the repository ----------------------------------

test("26.8 review, 6: a choice about an owner of the product's records is a choice, not a question", () => {
  for (const what of [
    "The deal owner should approve a discount above ten percent",
    "The list needs owner avatar beside each deal",
    "Waiting on owner assignment, a deal shows Unassigned",
  ]) {
    assert.equal(waiting.asksOwner({ what }), null, what);
  }
  for (const what of [
    "The status moves forward; the repository owner should confirm row DA1b",
    "Copy the task; this needs the owner of the repository to decide",
    "Chép lại việc cũ, chờ chủ dự án quyết",
  ]) {
    assert.notEqual(waiting.asksOwner({ what }), null, what);
  }
  const dir = workspace();
  const ran = choose(dir, "The deal owner should approve a discount above ten percent");
  assert.notEqual(ran.status, 2, ran.stderr);
});

// ---- 7. the mark is made of every word that was filed ---------------------------------------------

test("26.8 review, 7: the mark of a question covers where, if refused, candidates and the conflict", () => {
  const row = {
    id: "q",
    question: "Which mark?",
    recommendation: "A",
    where: "src/a.tsx",
    if_refused: "B is drawn",
    candidates: ["A", "B"],
    conflict: ["docs/a.md:1", "docs/b.md:1"],
    asked_on: DAY,
  };
  const mark = waiting.filedMark(row);
  for (const [key, value] of [
    ["where", "src/b.tsx"],
    ["if_refused", "C is drawn"],
    ["candidates", ["A", "C"]],
    ["conflict", ["docs/a.md:1", "docs/c.md:1"]],
  ]) {
    assert.notEqual(waiting.filedMark({ ...row, [key]: value }), mark, key);
  }
  // The day it was asked and the owner's answer are not words of the question.
  assert.equal(
    waiting.filedMark({ ...row, asked_on: "2031-02-03", answer: "keep", by: "O", on: DAY }),
    mark,
  );
});

// ---- 8. a branch open across the upgrade --------------------------------------------------------

test("26.8 review, 8: what an earlier plugin filed on a branch before the upgrade is not judged; what came after is", () => {
  const dir = workspace();
  const stamp = readJson(dir, "design/tool-stamp.json");
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: "0.124.0" }));
  commit(dir, "main on 0.124.0");
  git(dir, "checkout", "-q", "-b", "work");
  // A question the plugin of 0.124.0 filed on the branch: no mark.
  put(dir, handFile, json(HAND_WRITTEN));
  commit(dir, "a question of 0.124.0");
  assert.ok(handLine(gate(dir)), "before the upgrade, the gate that marks would judge it");
  put(dir, "design/tool-stamp.json", json(stamp));
  commit(dir, "upgrade to the plugin that marks");
  assert.ok(!handLine(gate(dir)), "filed before the upgrade: not judged");
  const later = { ...HAND_WRITTEN, id: "screen-contacts-later" };
  put(dir, `${WAITING_FOLDER}/${later.id}.json`, json(later));
  assert.match(
    gate(dir),
    /screen-contacts-later\.json: a question this branch adds that decide did not file/,
  );
});

// ---- 9. decide and the rules page say the same of a row nobody confirmed ---------------------------

test("26.8 review, 9: on a row of the main action nobody confirmed, --ask, --convention and the rules page say one thing", () => {
  const dir = workspace();
  const ledger = readFileSync(path.join(dir, LEDGER), "utf8");
  put(
    dir,
    LEDGER,
    `${ledger.replace(/\n*$/, "\n")}  - id: primary-action\n    layer: patterns\n    kind: judgment\n    source: apps/web/app/page.tsx:2\n    note: the builder chose it; the owner has not confirmed it\n`,
  );
  const [line] = sameItems(actionRulesOf(dir)).filter((item) => item.startsWith("The main action"));
  assert.match(line, /which the owner has not confirmed yet: the decision sheet asks him/);
  const asked = decide(
    dir,
    "--ask",
    "Where does the main action sit?",
    "--recommend",
    "A button at the top",
    "--because",
    "the repository writes no rule",
    "--hard-to-undo",
    "--item",
    "decision:primary-action",
  );
  assert.equal(asked.status, 2);
  const recorded = decide(dir, "--convention", "primary-action", "--where", "docs/design.md:3");
  assert.equal(recorded.status, 2);
  for (const ran of [asked, recorded]) {
    assert.ok(ran.stderr.includes(line.replace(/\.$/, "")), ran.stderr);
  }
});
