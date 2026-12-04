// Item 26.7, the builder's contract on any repository (the 26.6 re-run, CRM, adopt route). A
// builder on a workspace with no Makefile and no ledger of screens yet can declare what it chose
// alone and queue a question; the rules page and the gate name the commands this repository has,
// so a component a builder adds is registered and a green build leaves the gate green; and a
// plugin older than the one the repository adopted says so and stops.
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

import { STAMP, VERSION } from "../scripts/stamp.mjs";
import { exportProblem } from "../templates/tools/design-assembly/exports.mjs";
import { WRITERS } from "../templates/tools/design-assembly/host-make.mjs";
import { readWaiting, WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const ROOT = path.resolve(PLUGIN, "../..");
const ADOPT = path.join(PLUGIN, "scripts/adopt.mjs");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const SPECIMEN = path.join(PLUGIN, "scripts/specimen.mjs");
const SAVED = path.join(PLUGIN, "scripts/saved-design-file.mjs");
const RULES = ".claude/rules/design-assembly.md";
const DAY = "2026-12-04";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const git = (dir, ...args) => spawnSync("git", args, { cwd: dir, encoding: "utf8" });
const node = (dir, ...args) => spawnSync(execPath, args, { cwd: dir, encoding: "utf8" });
const waitingFiles = (dir) =>
  existsSync(path.join(dir, WAITING_FOLDER)) ? readdirSync(path.join(dir, WAITING_FOLDER)) : [];

const SCREEN = (name, body = "<main />") => `export function ${name}() {\n  return ${body};\n}\n`;
const CARD = [
  'import * as React from "react";',
  "",
  'export function Card(props: React.ComponentProps<"div">) {',
  "  return <div {...props} />;",
  "}",
  "",
].join("\n");

// A workspace as the CRM is: no Makefile, a package manager named in the root package file, the
// screens in an application package, the component library in another, and no ledger of screens.
function workspace() {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-any-repo-"));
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
    "packages/ui/src/components/ui/card.tsx": CARD,
  };
  for (const [file, text] of Object.entries(files)) put(dir, file, text);
  git(dir, "init", "-q", "-b", "main");
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "base");
  const adopted = node(dir, ADOPT, "--target", dir, "--product-type", "application");
  assert.notEqual(adopted.status, 2, adopted.stderr);
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "adopt");
  return dir;
}

const choice = JSON.stringify({
  kind: "other",
  what: "A finished campaign is not opened again",
  where: "apps/web/app/page.tsx:2",
  basis: "the server has no step back from finished",
});

// ---- 1. declare and ask, whatever ledgers the repository has yet ---------------------------------

test("26.7, 1: on a workspace with no ledger of screens, --chosen declares the list, and the gate reads it", () => {
  const dir = workspace();
  assert.equal(existsSync(path.join(dir, "design/screens.yaml")), false);
  const ran = node(
    dir,
    DECIDE,
    "--target",
    dir,
    "--chosen",
    "--screen",
    "campaign-sheet",
    "--choice",
    choice,
    "--on",
    DAY,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.ok(waitingFiles(dir).includes("chosen-campaign-sheet-1.json"), waitingFiles(dir).join());
  // It says the list names the screen by the id the builder gave, as there is no ledger to name it.
  assert.match(ran.stdout, /no ledger of screens/);
  const list = readWaiting(dir);
  assert.equal(list.problem, undefined);
  assert.deepEqual(
    list.chosen.map((row) => row.id).filter((id) => id.startsWith("chosen-campaign")),
    ["chosen-campaign-sheet-1"],
  );
  // The repository's own gate reads the list it was given: no line about the waiting list.
  const gate = node(dir, "tools/design-assembly/check.mjs");
  assert.doesNotMatch(`${gate.stdout}${gate.stderr}`, /waiting list cannot be read/);
});

test("26.7, 1: on that workspace an easy question is sent to --chosen, and the --chosen it names is written", () => {
  const dir = workspace();
  const asked = node(
    dir,
    DECIDE,
    "--target",
    dir,
    "--ask",
    "Can a finished campaign be opened again?",
    "--recommend",
    "No",
    "--because",
    "the server has no step back",
    "--easy-to-undo",
  );
  assert.equal(asked.status, 2);
  assert.match(asked.stderr, /--chosen --screen/);
  const declared = node(
    dir,
    DECIDE,
    "--target",
    dir,
    "--chosen",
    "--screen",
    "campaign-sheet",
    "--choice",
    choice,
  );
  assert.notEqual(declared.status, 2, declared.stderr);
  // A question of the closed list, or a conflict of two decided sources, is queued there too.
  put(dir, "docs/rules.md", "Activities of type task are read only.\n");
  const conflict = node(
    dir,
    DECIDE,
    "--target",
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
  );
  assert.notEqual(conflict.status, 2, conflict.stderr);
  assert.ok(
    waitingFiles(dir).some((name) => name.startsWith("q-")),
    waitingFiles(dir).join(),
  );
});

// ---- 2. what a builder adds is registered, by a command this repository has ---------------------

test("26.7, 2: a component a builder adds is named by the gate with the command this repository runs, and that command makes it green", () => {
  const dir = workspace();
  put(dir, "apps/web/components/activity-sheet.tsx", SCREEN("ActivitySheet", "<aside />"));
  put(
    dir,
    "apps/web/app/page.tsx",
    'import { ActivitySheet } from "../components/activity-sheet";\n\nexport function Home() {\n  return <ActivitySheet />;\n}\n',
  );
  const red = node(dir, "tools/design-assembly/check.mjs");
  const said = `${red.stdout}${red.stderr}`;
  assert.match(said, /component-manifest: .*ActivitySheet is not in the file/);
  // No Makefile here: the gate names the line that writes the file, not a make target.
  assert.doesNotMatch(said, /make design-components/);
  assert.match(said, /node tools\/design-assembly\/components\.mjs --write/);
  const write = node(dir, "tools/design-assembly/components.mjs", "--write");
  assert.equal(write.status, 0, write.stderr);
  const after = node(dir, "tools/design-assembly/check.mjs");
  const left = `${after.stdout}${after.stderr}`;
  assert.doesNotMatch(left, /component-manifest:/);
  // What is left is exactly the component's row of the intake ledger, and the gate names its
  // command; nothing else is red.
  const problems = left.split("\n").filter((line) => /^ {2}\S+: /.test(line));
  assert.deepEqual(
    problems.map((line) => line.trim().split(":")[0]),
    ["ledger-shapes"],
    left,
  );
  assert.match(problems[0], /ActivitySheet.*no row of the intake ledger.*intake --need KEY/);
});

test("26.7, 2: an export of the ledgers names the command this repository runs to write it again", () => {
  const line = "node tools/design-assembly/exports.mjs --write";
  assert.match(exportProblem({}, "suite", "DESIGN.md", null, line), new RegExp(line));
  assert.match(exportProblem({}, "suite", "DESIGN.md", null), /make design-exports/);
});

test("26.7, 2: the rules page of a repository with no Makefile names its own gate and writers, and says to run the gate before a commit", () => {
  const dir = workspace();
  const page = readFileSync(path.join(dir, RULES), "utf8");
  assert.doesNotMatch(page, /`make [a-z-]+`/);
  assert.match(page, /`bun run design:check`/);
  assert.match(page, /`node tools\/design-assembly\/components\.mjs --write`/);
  assert.match(page, /before (every|each)\s+commit/i);
});

// ---- 3. the plugin the repository adopted, and no other --------------------------------------------

test("26.7, 3: a plugin older than the repository's stamp says so and stops, writing nothing", () => {
  const dir = workspace();
  const stamp = JSON.parse(readFileSync(path.join(dir, STAMP), "utf8"));
  put(dir, STAMP, `${JSON.stringify({ ...stamp, version: "999.0.0" }, null, 2)}\n`);
  const ran = node(
    dir,
    DECIDE,
    "--target",
    dir,
    "--chosen",
    "--screen",
    "campaign-sheet",
    "--choice",
    choice,
  );
  assert.equal(ran.status, 2);
  assert.match(ran.stderr, new RegExp(`${VERSION.replaceAll(".", "\\.")}`));
  assert.match(ran.stderr, /999\.0\.0/);
  assert.match(ran.stderr, /design\/tool-stamp\.json/);
  assert.ok(!waitingFiles(dir).some((name) => name.startsWith("chosen-campaign")));
  // Help is still help.
  assert.equal(node(dir, DECIDE, "--target", dir, "--help").status, 0);
  // The specimen sheet stops there too, drawing nothing; so does the reader of a saved design file.
  const drawn = node(dir, SPECIMEN, "--target", dir, "--plan");
  assert.equal(drawn.status, 2, drawn.stdout);
  assert.match(drawn.stderr, /999\.0\.0/);
  assert.equal(drawn.stdout, "");
  put(dir, "design/saved.fig", "not a design file");
  const saved = node(dir, SAVED, path.join(dir, "design/saved.fig"));
  assert.equal(saved.status, 2);
  assert.match(saved.stderr, /999\.0\.0/);
  assert.equal(saved.stdout, "");
});

test("26.7, 3: a call aimed at one package of a workspace finds the stamp at the repository's root", () => {
  const dir = workspace();
  const stamp = JSON.parse(readFileSync(path.join(dir, STAMP), "utf8"));
  put(dir, STAMP, `${JSON.stringify({ ...stamp, version: "999.0.0" }, null, 2)}\n`);
  const member = path.join(dir, "apps/web");
  const ran = node(member, DECIDE, "--target", member);
  assert.equal(ran.status, 2, ran.stdout);
  assert.match(ran.stderr, /999\.0\.0/);
  assert.match(ran.stderr, /design\/tool-stamp\.json/);
});

test("26.7, 3: the rules page sends the builder to the plugin the repository adopted, by its stamp", () => {
  const dir = workspace();
  const page = readFileSync(path.join(dir, RULES), "utf8");
  assert.match(page, /design\/tool-stamp\.json/);
  assert.match(page, /never a copy .* elsewhere on (the|this) machine/);
  // Only a copy that knows the guard stops: one from 0.123.0 on. The page does not promise more.
  assert.match(page, /from\s+(design-assembly\s+)?0\.123\.0\s+on/);
});

test("26.7, 2: each line the rules page names for a repository with no Makefile is the line its make target runs", () => {
  const step = readFileSync(path.join(PLUGIN, "templates/mk/design-assembly.mk"), "utf8");
  for (const [target, line] of Object.entries(WRITERS)) {
    const recipe = new RegExp(`^${target}:.*\\n\\t@(.+)$`, "m").exec(step)?.[1];
    assert.equal(recipe, line, target);
  }
});
