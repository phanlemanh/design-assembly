// A question to the owner has one channel (spec 0031, item 28.2, mechanism 5; tests 6 to 8): the
// waiting list, through decide --ask. On a branch that builds a screen or runs the setup, a
// question to the owner written in a page of wiki/entities/, a CONTEXT.md, a comment of code or a
// commit message of the branch turns the decision sheet's check red, with its file and line or its
// commit. The detector reads a sentence that names the owner of the repository together with words
// that wait on a decision, and leaves the sentences that only mention the owner or a state of
// approval. The status counts the old ones and says what it does not read. Every repository is a
// throwaway one; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { branchRepository, commitAll, git } from "./helpers/brief-repo.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const STATUS = path.join(PLUGIN, "scripts/status.mjs");
const FIXTURE = JSON.parse(readFileSync(path.join(HERE, "fixtures/owner-questions.json"), "utf8"));
// The module of the questions, new in 0.131.0.
const questions = () => import("../templates/tools/design-assembly/questions.mjs");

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
  },
};
const OUTSIDE = /puts a question to the owner outside the waiting list/;
const ENTITY_PAGE = "wiki/entities/customer.md";
const CUSTOMER =
  "# Customer\n\nA person who orders.\n\n## Rules\n\n- A customer has one address.\n";
const CONTEXT = "# Context\n\n## Lượt chạm\n\nMỗi lượt chạm ghi một dòng.\n";
const SCREEN = "src/screens/Orders.tsx";

// The sample of the brief on a branch of its own, `work`, the decision sheet its one check, with a
// page of an entity and a CONTEXT.md on the main branch. `change` is part of what the main branch
// holds.
function sample(change = {}) {
  const made = branchRepository({
    "design/theme.json": json(THEME),
    [ENTITY_PAGE]: CUSTOMER,
    "CONTEXT.md": CONTEXT,
    ...change,
  });
  removals.push(made.remove);
  return made.dir;
}
const sheet = (dir) =>
  runChecks(readState(dir)).find((item) => item.id === "decision-sheet")?.problem ?? null;
// What makes the branch one that builds a screen: a row of the structure ledger it adds.
const buildsAScreen = (dir) =>
  put(
    dir,
    "design/structure.yaml",
    `${read(dir, "design/structure.yaml")}  - entity: Order\n    task: export\n    surface: page\n    mode: read\n    screen: orders\n`,
  );
const add = (dir, file, line) => put(dir, file, `${read(dir, file)}${line}\n`);
const lineOf = (dir, file, words) =>
  read(dir, file)
    .split("\n")
    .findIndex((line) => line.includes(words)) + 1;

// ---- test 6 ------------------------------------------------------------------------------------

const QUESTION_26_8 =
  "- Whether a customer can be merged into another is a question for the owner once actions are added.";
const COMMIT_QUESTION = "Chiến dịch Đã kết thúc có mở lại được không, chờ chủ kho quyết";
const COMMIT_LINE = "Chiến dịch Đã kết thúc có mở lại được không?";

test("a question to the owner outside the waiting list turns a screen branch red, with its file and line", () => {
  const writes = [
    [ENTITY_PAGE, QUESTION_26_8, "a question for the owner"],
    ["CONTEXT.md", "Hoạt động: chủ kho chưa chốt.", "chủ kho chưa chốt"],
    [SCREEN, "// TODO: ask the repo owner which columns the list keeps", "ask the repo owner"],
  ];
  for (const [file, line, caught] of writes) {
    const dir = sample();
    buildsAScreen(dir);
    assert.doesNotMatch(sheet(dir) ?? "", OUTSIDE, file);
    add(dir, file, line);
    const red = sheet(dir);
    assert.match(red ?? "", OUTSIDE, `${file}: ${red}`);
    assert.ok(red.includes(`${file}:${lineOf(dir, file, line)}: «${caught}»`), red);
    assert.match(red, /decide --ask .*--hard-to-undo --item ITEM/);
    assert.match(red, /decide --chosen/);
  }
  // In the message of a commit of the branch: a sentence that asks, or a line that ends with «?».
  for (const message of [
    `A campaign can end\n\n${COMMIT_QUESTION}`,
    `A campaign can end\n\n${COMMIT_LINE}`,
  ]) {
    const dir = sample();
    buildsAScreen(dir);
    commitAll(dir, message);
    const commit = git(dir, "rev-parse", "HEAD").trim().slice(0, 9);
    const red = sheet(dir);
    assert.match(
      red ?? "",
      new RegExp(`commit ${commit}: «[^»]+» puts a question to the owner`),
      red,
    );
  }
});

test("the same question through decide --ask is green", () => {
  const dir = sample();
  buildsAScreen(dir);
  const asked = node(
    DECIDE,
    "--target",
    dir,
    "--ask",
    "Can a finished campaign be opened again?",
    "--recommend",
    "No, start a new one",
    "--because",
    "the history of a campaign stays as it ran",
    "--hard-to-undo",
    "--item",
    "decision:primary-action",
  );
  assert.notEqual(asked.status, 2, asked.stderr);
  assert.doesNotMatch(sheet(dir) ?? "", OUTSIDE);
});

test("not red: other folders, the plugin's own files, a branch that builds no screen, old sentences and states of approval", () => {
  // The same sentence where the gate does not read.
  const elsewhere = sample();
  buildsAScreen(elsewhere);
  for (const file of [
    "docs/specs/campaigns.md",
    "_acceptance/campaigns.md",
    "wiki/decisions/0001-campaigns.md",
  ]) {
    put(elsewhere, file, `# Campaigns\n\n${COMMIT_QUESTION}.\n`);
  }
  put(elsewhere, "tools/design-assembly/waiting.mjs", `// ${COMMIT_QUESTION}\nexport {};\n`);
  assert.doesNotMatch(sheet(elsewhere) ?? "", OUTSIDE);
  // A branch that builds no screen and runs no setup.
  const plain = sample();
  add(plain, "CONTEXT.md", "Hoạt động: chủ kho chưa chốt.");
  add(plain, ENTITY_PAGE, QUESTION_26_8);
  assert.doesNotMatch(sheet(plain) ?? "", OUTSIDE);
  // A sentence the main branch has, on a line the branch changes for another word.
  const old = sample({
    "CONTEXT.md": `${CONTEXT}Hoạt động: chủ kho chưa chốt. Mỗi dòng một lượt.\n`,
  });
  buildsAScreen(old);
  put(
    old,
    "CONTEXT.md",
    read(old, "CONTEXT.md").replace("Mỗi dòng một lượt.", "Mỗi dòng là một lượt."),
  );
  assert.doesNotMatch(sheet(old) ?? "", OUTSIDE);
  // The state of a page that waits on approval, on a new page.
  const draft = sample();
  buildsAScreen(draft);
  put(draft, "wiki/entities/campaign.md", "# Campaign\n\nBản nháp, chờ chủ repo duyệt.\n");
  assert.doesNotMatch(sheet(draft) ?? "", OUTSIDE);
});

// ---- test 7 ------------------------------------------------------------------------------------

test("the detector takes the real questions and leaves the mentions", async () => {
  const { commitQuestions, newQuestions } = await questions();
  const caughtIn = (entry) =>
    entry.in === "commit"
      ? commitQuestions([{ commit: "0123456789", message: entry.text }])
      : newQuestions(entry.file, entry.text, null);
  for (const entry of FIXTURE.caught) {
    assert.equal(caughtIn(entry).length, 1, `not caught: ${entry.text} (${entry.from})`);
  }
  for (const entry of FIXTURE.left) {
    assert.deepEqual(caughtIn(entry), [], `caught: ${entry.text} (${entry.from})`);
  }
});

// ---- test 8 ------------------------------------------------------------------------------------

test("status counts the old questions outside the waiting list, and says what it does not read", () => {
  const dir = sample({
    [ENTITY_PAGE]: `${CUSTOMER}${QUESTION_26_8}\n`,
    "docs/notes.md": `${COMMIT_QUESTION}.\n`,
  });
  git(dir, "checkout", "--quiet", "main");
  git(dir, "commit", "--quiet", "--allow-empty", "--message", `A campaign\n\n${COMMIT_QUESTION}`);
  const ran = node(STATUS, "--target", dir, "--json");
  assert.notEqual(ran.status, 2, ran.stderr);
  const counted = JSON.parse(ran.stdout).questions_outside;
  assert.equal(counted?.count, 2, JSON.stringify(counted));
  assert.equal(counted.read, true);
  const said = node(STATUS, "--target", dir).stdout;
  assert.match(
    said,
    /^questions outside the waiting list: 2 in wiki\/entities\/, CONTEXT\.md, comments of code and commit messages .*; pull requests, conversations, docs\/ and other wiki pages are not read$/m,
  );
  // Counted, never red: the main branch's own sentences turn nothing red.
  assert.doesNotMatch(sheet(dir) ?? "", OUTSIDE);
});
