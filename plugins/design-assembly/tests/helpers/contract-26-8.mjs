// The workspace the tests of item 26.8 build, and what they call on it: a workspace as the CRM is,
// adopted as found and committed on its main branch, so that what a test then writes is what its
// branch adds. Shared by the tests of the builder's contract and of its review.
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
import { after } from "node:test";
import { fileURLToPath } from "node:url";

import { withoutBlock } from "../../templates/tools/design-assembly/theme.mjs";
import * as waiting from "../../templates/tools/design-assembly/waiting.mjs";

export const { WAITING_FOLDER } = waiting;

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN = path.resolve(HERE, "../..");
export const ROOT = path.resolve(PLUGIN, "../..");
export const ADOPT = path.join(PLUGIN, "scripts/adopt.mjs");
export const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
export const RULES = ".claude/rules/design-assembly.md";
export const DAY = "2026-12-05";

export const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

export const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
export const git = (dir, ...args) => spawnSync("git", args, { cwd: dir, encoding: "utf8" });
export const commit = (dir, message) => {
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message);
};
export const node = (dir, ...args) => spawnSync(execPath, args, { cwd: dir, encoding: "utf8" });
export const decide = (dir, ...args) => node(dir, DECIDE, "--target", dir, ...args);
export const gate = (dir) => {
  const ran = node(dir, "tools/design-assembly/check.mjs");
  return `${ran.stdout}${ran.stderr}`;
};
export const waitingFiles = (dir) =>
  existsSync(path.join(dir, WAITING_FOLDER)) ? readdirSync(path.join(dir, WAITING_FOLDER)) : [];
export const readJson = (dir, file) => JSON.parse(readFileSync(path.join(dir, file), "utf8"));
export const rulesOf = (dir) => readFileSync(path.join(dir, RULES), "utf8");

export const SCREEN = (name, body = "<main />") =>
  `export function ${name}() {\n  return ${body};\n}\n`;

// A workspace as the CRM is, adopted as found and committed on its main branch: what a builder
// then writes is what its branch adds. Its design page writes the repository's own rules.
export function workspace() {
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
export const HAND_WRITTEN = {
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
export const handFile = `${WAITING_FOLDER}/${HAND_WRITTEN.id}.json`;
export const handLine = (said) =>
  new RegExp(
    `${handFile.replaceAll("/", "\\/").replaceAll(".", "\\.")}: .*decide did not file`,
  ).test(said);

// Two decided sources that say two things: what a builder may ask before it builds.
export function conflictQuestion(dir) {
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
