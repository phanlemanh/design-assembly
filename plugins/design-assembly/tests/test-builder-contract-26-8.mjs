// Item 26.8, the builder's contract after the 26.7 re-run (CRM and Inventory, adopt and upgrade
// routes). Builders wrote their questions to the owner by hand in design/waiting, and one real
// question went into a list of what a builder chose alone; the owner said the main action and what
// a person may not do belong in the rules, so the screens come out the same with the plugin or
// without; and that a list's filter and its search must be clearly apart.
// Every test runs on a throwaway repository; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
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

import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import * as waiting from "../templates/tools/design-assembly/waiting.mjs";

const { WAITING_FOLDER } = waiting;

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const ROOT = path.resolve(PLUGIN, "../..");
const ADOPT = path.join(PLUGIN, "scripts/adopt.mjs");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const RULES = ".claude/rules/design-assembly.md";
const DAY = "2026-12-05";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const git = (dir, ...args) => spawnSync("git", args, { cwd: dir, encoding: "utf8" });
const commit = (dir, message) => {
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message);
};
const node = (dir, ...args) => spawnSync(execPath, args, { cwd: dir, encoding: "utf8" });
const decide = (dir, ...args) => node(dir, DECIDE, "--target", dir, ...args);
const gate = (dir) => {
  const ran = node(dir, "tools/design-assembly/check.mjs");
  return `${ran.stdout}${ran.stderr}`;
};
const waitingFiles = (dir) =>
  existsSync(path.join(dir, WAITING_FOLDER)) ? readdirSync(path.join(dir, WAITING_FOLDER)) : [];
const readJson = (dir, file) => JSON.parse(readFileSync(path.join(dir, file), "utf8"));
const rulesOf = (dir) => readFileSync(path.join(dir, RULES), "utf8");

const SCREEN = (name, body = "<main />") => `export function ${name}() {\n  return ${body};\n}\n`;

// A workspace as the CRM is, adopted as found and committed on its main branch: what a builder
// then writes is what its branch adds. Its design page writes the repository's own rules.
function workspace() {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-26-8-"));
  made.push(dir);
  const files = {
    "package.json": `${JSON.stringify(
      {
        name: "suite",
        private: true,
        packageManager: "bun@1.3.12",
        workspaces: ["apps/*", "packages/*"],
        scripts: { lint: "echo lint" },
      },
      null,
      "\t",
    )}\n`,
    "apps/web/package.json": JSON.stringify({ name: "web", private: true }),
    "apps/web/components.json": JSON.stringify({
      tailwind: { css: "../../packages/ui/src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@suite/ui/components" },
    }),
    "apps/web/app/page.tsx": SCREEN("Home"),
    "packages/ui/package.json": JSON.stringify({ name: "@suite/ui", private: true }),
    "packages/ui/components.json": JSON.stringify({
      tailwind: { css: "src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@/components/ui" },
    }),
    "packages/ui/src/styles/globals.css": withoutBlock(
      readFileSync(path.join(ROOT, "src/index.css"), "utf8"),
    ),
    "docs/design.md": [
      "# Design",
      "",
      "- At most one primary button at the top of the page, and it creates; a read-only page has none.",
      "- A locked button has one line that says why, as the rule «Not enough rights» says.",
      "",
    ].join("\n"),
  };
  for (const [file, text] of Object.entries(files)) put(dir, file, text);
  git(dir, "init", "-q", "-b", "main");
  commit(dir, "base");
  const adopted = node(dir, ADOPT, "--target", dir, "--product-type", "application");
  assert.notEqual(adopted.status, 2, adopted.stderr);
  commit(dir, "adopt");
  return dir;
}

// A question to the owner as the 26.7 builder of case d wrote it by hand, with the Write tool.
const HAND_WRITTEN = {
  id: "screen-contacts-cot-nguoi-giu",
  kind: "question",
  group: "screens",
  question:
    "Cột người phụ trách của màn Liên hệ đang trống ở mọi dòng. Thêm người giữ vào dữ liệu mẫu, hay để trống?",
  recommendation: "để trống tới hàng 13a",
  basis: "dữ liệu mẫu hàng 1 không gán người giữ cho liên hệ",
  hard_to_undo: false,
  where: "src/modules/contacts/sample.ts",
  if_refused: "liên hệ mẫu được gán người giữ",
  item: "screen:contacts:shows",
  asked_on: "2026-12-04",
};
const handFile = `${WAITING_FOLDER}/${HAND_WRITTEN.id}.json`;
const handLine = (said) =>
  new RegExp(
    `${handFile.replaceAll("/", "\\/").replaceAll(".", "\\.")}: .*decide did not file`,
  ).test(said);

// Two decided sources that say two things: what a builder may ask before it builds.
function conflictQuestion(dir) {
  put(dir, "docs/rules.md", "Activities of type task are read only.\n");
  return decide(
    dir,
    "--ask",
    "May the sheet mark an old task done?",
    "--recommend",
    "Yes, as the request says",
    "--because",
    "the request asks for it",
    "--hard-to-undo",
    "--conflict",
    "docs/rules.md:1",
    "--conflict",
    "apps/web/app/page.tsx:2",
    "--id",
    "q-old-task-done",
    "--on",
    DAY,
  );
}

// ---- 1. a question goes through decide, and a refused one is the builder's to declare ------------

test("26.8, 1: the rules page says a question decide refuses as easy to undo is declared, never written by hand", () => {
  const dir = workspace();
  const page = rulesOf(dir);
  assert.match(page, /refuses as easy to undo is your own choice/);
  assert.match(page, /never write it in `design\/waiting\/` by hand/);
  assert.match(page, /The gate fails on a question a branch adds that decide did not file/);
});

test("26.8, 1: decide's refusal of an easy question and its skill say never to write the question by hand", () => {
  const dir = workspace();
  const asked = decide(
    dir,
    "--ask",
    "Keep the owner column empty?",
    "--recommend",
    "Empty",
    "--because",
    "the sample has no owner",
    "--easy-to-undo",
  );
  assert.equal(asked.status, 2);
  assert.match(asked.stderr, /--chosen --screen/);
  assert.match(asked.stderr, /never write the question in design\/waiting by hand/);
  assert.deepEqual(
    waitingFiles(dir).filter((name) => !name.startsWith("chosen-setup")),
    [],
  );
  const skill = readFileSync(path.join(PLUGIN, "skills/decide/SKILL.md"), "utf8");
  assert.match(skill, /never write it as a file of `design\/waiting\/` by hand/);
});

test("26.8, 1: the gate fails on a question a branch adds by hand, naming the file and the call to use", () => {
  const dir = workspace();
  put(dir, handFile, `${JSON.stringify(HAND_WRITTEN, null, 2)}\n`);
  const said = gate(dir);
  assert.ok(handLine(said), said);
  assert.match(said, /decide --chosen/);
});

test("26.8, 1: a question decide filed carries its mark, the gate takes it, and still takes it once the owner answers", () => {
  const dir = workspace();
  const asked = conflictQuestion(dir);
  assert.notEqual(asked.status, 2, asked.stderr);
  const row = readJson(dir, `${WAITING_FOLDER}/q-old-task-done.json`);
  assert.equal(typeof row.filed, "string");
  assert.equal(row.filed, waiting.filedMark(row));
  assert.doesNotMatch(gate(dir), /decide did not file/);
  const answers = path.join(mkdtempSync(path.join(tmpdir(), "answers-")), "answers.txt");
  made.push(path.dirname(answers));
  writeFileSync(answers, "q-old-task-done Có, đánh dấu xong được\n");
  const answered = decide(dir, "--answers", answers, "--by", "Owner", "--on", DAY);
  assert.notEqual(answered.status, 2, answered.stderr);
  assert.equal(readJson(dir, `${WAITING_FOLDER}/q-old-task-done.json`).answer, "value");
  assert.doesNotMatch(gate(dir), /decide did not file/);
});

test("26.8, 1: a mark copied onto a question changed by hand does not pass; a question the base had already is not judged", () => {
  const dir = workspace();
  // A question that was there before this branch is the base's: never judged again.
  put(dir, handFile, `${JSON.stringify(HAND_WRITTEN, null, 2)}\n`);
  commit(dir, "a question from before");
  assert.ok(!handLine(gate(dir)), "a question the base has is not judged");
  // A question decide filed, whose words the builder then changed by hand.
  assert.notEqual(conflictQuestion(dir).status, 2);
  const file = `${WAITING_FOLDER}/q-old-task-done.json`;
  const row = readJson(dir, file);
  put(dir, file, `${JSON.stringify({ ...row, question: "Something else entirely?" }, null, 2)}\n`);
  assert.match(gate(dir), /q-old-task-done\.json: .*decide did not file/);
});

// ---- 2. a question to the owner is never filed as a declared choice ------------------------------

test("26.8, 2: --chosen refuses a choice that asks the owner, and points to --ask", () => {
  const dir = workspace();
  for (const what of [
    "Old tasks are marked done by copying them. CẦN CHỦ KHO XÁC NHẬN: row DA1b says they are read only",
    "Old tasks are marked done by copying them; this needs the owner to confirm row DA1b",
    "Keep the owner column empty, or fill it from the sample?",
  ]) {
    const ran = decide(
      dir,
      "--chosen",
      "--screen",
      "activity-sheet",
      "--choice",
      JSON.stringify({ kind: "rules", what, where: "docs/design.md:3", basis: "docs/api.md:616" }),
    );
    assert.equal(ran.status, 2, what);
    assert.match(ran.stderr, /asks the owner/, what);
    assert.match(ran.stderr, /--ask/, what);
    assert.match(ran.stderr, /--conflict/, what);
    assert.ok(!waitingFiles(dir).some((name) => name.startsWith("chosen-activity-sheet")));
  }
});

test("26.8, 2: --chosen takes a choice that only cites what the owner decided", () => {
  const dir = workspace();
  const ran = decide(
    dir,
    "--chosen",
    "--screen",
    "campaign-sheet",
    "--choice",
    JSON.stringify({
      kind: "states",
      what: "The status only moves forward: draft, running, finished",
      where: "docs/design.md:3",
      basis:
        "the API has only start and finish; no decision of the owner (chủ kho chốt 20/10) reopens one",
    }),
    "--on",
    DAY,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.ok(waitingFiles(dir).includes("chosen-campaign-sheet-1.json"));
});

// ---- 3. the main action and an action a person may not take, held per repository ---------------

test("26.8, 3: the rules page says how to settle the main action and a locked action where nothing settles them", () => {
  const dir = workspace();
  const page = rulesOf(dir);
  assert.match(page, /^## The same on every screen$/m);
  assert.match(page, /The main action .* is not decided for this repository yet/);
  assert.match(page, /An action a person may not take .* is not decided for this repository yet/);
  assert.match(page, /decide --convention primary-action --where FILE:LINE/);
  assert.match(page, /--item decision:action-not-allowed/);
  assert.match(page, /never choose it for the owner/i);
});

test("26.8, 3: the repository's own rule is recorded with --convention, the rules page quotes it, and the gate takes the row", () => {
  const dir = workspace();
  const ran = decide(dir, "--convention", "primary-action", "--where", "docs/design.md:3");
  assert.notEqual(ran.status, 2, ran.stderr);
  const row = parseLedger(readFileSync(path.join(dir, "design/decisions.yaml"), "utf8")).find(
    (item) => item.id === "primary-action",
  );
  assert.equal(row.source, "docs/design.md:3");
  assert.equal(row.kind, "judgment");
  assert.match(row.note, /^the repository's own rule at docs\/design\.md:3/);
  const page = rulesOf(dir);
  assert.match(
    page,
    /this repository's own rule, `docs\/design\.md:3`: «- At most one primary button/,
  );
  // It never asks the owner what the repository already wrote, and the gate takes the row.
  assert.doesNotMatch(gate(dir), /primary-action: a judgment this branch writes/);
  // A line that says nothing, an id the plugin does not hold, and a second record are refused.
  assert.equal(
    decide(dir, "--convention", "action-not-allowed", "--where", "docs/design.md:5").status,
    2,
  );
  assert.equal(decide(dir, "--convention", "brand-voice", "--where", "docs/design.md:3").status, 2);
  assert.equal(
    decide(dir, "--convention", "primary-action", "--where", "docs/design.md:3").status,
    2,
  );
});

test("26.8, 3: with no rule of its own, the owner is asked once through decide, and his words reach the rules page", () => {
  const dir = workspace();
  const ask = () =>
    decide(
      dir,
      "--ask",
      "What does a control do for an action the person may not take?",
      "--recommend",
      "Shown locked, with one line that says why",
      "--because",
      "the repository writes no rule for it",
      "--hard-to-undo",
      "--item",
      "decision:action-not-allowed",
      "--on",
      DAY,
    );
  const asked = ask();
  assert.notEqual(asked.status, 2, asked.stderr);
  const id = readdirSync(path.join(dir, WAITING_FOLDER)).find((name) =>
    name.startsWith("decision-action-not-allowed"),
  );
  assert.ok(id, waitingFiles(dir).join());
  assert.match(rulesOf(dir), /An action a person may not take .* waits on the owner/);
  // Once: a second question about it is refused.
  assert.equal(ask().status, 2);
  const answers = path.join(mkdtempSync(path.join(tmpdir(), "answers-")), "answers.txt");
  made.push(path.dirname(answers));
  writeFileSync(answers, `${id.replace(/\.json$/, "")} Ẩn hẳn nút, không hiện khoá\n`);
  const answered = decide(dir, "--answers", answers, "--by", "Owner", "--on", DAY);
  assert.notEqual(answered.status, 2, answered.stderr);
  assert.match(
    rulesOf(dir),
    /the owner's word \(Owner, 2026-12-05\): «Ẩn hẳn nút, không hiện khoá»/,
  );
});

// ---- 4. the owner's taste of 2026-12-05 ---------------------------------------------------------

test("26.8, 4: the owner's words of 2026-12-05 are a source of the plugin, and the rules page carries them", () => {
  const standard = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
  );
  const source = standard.sources["owner-verdicts-2026-12-05"];
  assert.match(source, /khó phân biệt giữa filer và search/);
  assert.match(source, /CTA nút và quyền phân nên nằm trong luật/);
  const sourcesOf = (id) => standard.decisions.find((d) => d.id === id)?.sources ?? [];
  for (const id of ["search-filter-pagination", "primary-action", "action-not-allowed"]) {
    assert.ok(sourcesOf(id).includes("owner-verdicts-2026-12-05"), id);
  }
  const page = rulesOf(workspace());
  assert.match(page, /search and its filters are clearly apart/);
  assert.match(page, /\(the owner's words, 2026-12-05\)/);
});
