// Every choice reaches every builder (spec 0027, item 26.6): the plug the owner chose at a socket a
// builder meets is a line of the rules page and of the rules slot of the brief, the rules page says
// the one rule of asking once, and at the root of a workspace the rules page stands where a builder
// opens its session and is read for the files of every member. Every test runs on a throwaway
// repository; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { RULES_PAGE, rulesPage } from "../scripts/apply.mjs";
import { builderPlugs } from "../scripts/builder-plugs.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import { BUILT, briefRepository } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const ADOPT = path.join(PLUGIN, "scripts/adopt.mjs");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");

const removals = [];
after(() => removals.forEach((remove) => remove()));
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });

// A row of the decision ledger that records the plug chosen at a socket.
const plugRow = (socket, plug) => ({
  id: `plug-${socket}`,
  layer: "governance",
  kind: "judgment",
  source: `plug:${plug}`,
  note: "answered by The Owner on 2026-12-04",
});
const OUTSIDE = plugRow("screen-build", "frontend-design");
const WORDS = plugRow("content", "ux-copy");
// The plugin's own plug, and a socket the owner left empty: neither is a line.
const OWN = plugRow("design-review", "review");
const EMPTY = plugRow("accessibility-report", "none");
const yamlOf = (row) => [
  `  - id: ${row.id}`,
  `    layer: ${row.layer}`,
  `    kind: ${row.kind}`,
  `    source: "${row.source}"`,
  `    note: "${row.note}"`,
];
const flat = (page) => page.replace(/\s+/g, " ");

// ---- criterion 1 ---------------------------------------------------------------------------------

test("criterion 1: a plug from outside chosen at a builder's socket is one line of the rules page, naming the socket, the skill and when", () => {
  const plugs = builderPlugs([OUTSIDE, OWN, EMPTY]);
  assert.deepEqual(
    plugs.map((plug) => [plug.socket, plug.plug]),
    [["screen-build", "frontend-design"]],
  );
  const page = rulesPage({}, () => false, null, { plugs });
  const lines = page.split("\n").filter((line) => line.includes("frontend-design"));
  assert.equal(lines.length, 1, lines.join("\n"));
  assert.match(lines[0], /screen build/);
  assert.match(lines[0], /skill `frontend-design:frontend-design`/);
  assert.match(lines[0], /when you build or change a screen/);
  assert.match(lines[0], /decision:plug-screen-build/);
  // A second socket is a second line, with its own moment.
  const both = rulesPage({}, () => false, null, { plugs: builderPlugs([OUTSIDE, WORDS]) });
  const words = both.split("\n").filter((line) => line.includes("ux-copy"));
  assert.equal(words.length, 1);
  assert.match(words[0], /when you write or change the words/);
});

test("criterion 1: a repository with only the plugin's plugs, or an empty socket, has no plug line", () => {
  assert.deepEqual(builderPlugs([OWN, EMPTY]), []);
  const page = rulesPage({}, () => false, null, { plugs: builderPlugs([OWN, EMPTY]) });
  assert.doesNotMatch(page, /plug-/);
  assert.doesNotMatch(page, /plug:/);
});

// ---- criterion 2 ---------------------------------------------------------------------------------

test("criterion 2: the rules slot of the brief lists the plug line, with its row of the decision ledger", () => {
  const made = briefRepository({
    "design/decisions.yaml": (text) => `${text}${yamlOf(OUTSIDE).join("\n")}\n`,
  });
  removals.push(made.remove);
  const called = run(BRIEF, BUILT, "--target", made.dir, "--json");
  assert.ok([0, 1].includes(called.status), called.stderr);
  const slot = JSON.parse(called.stdout).slots.find((one) => one.id === "rules");
  const line = (slot.answer ?? []).find((one) => one.says.includes("frontend-design"));
  assert.ok(line, JSON.stringify(slot, null, 2));
  assert.match(line.says, /skill `frontend-design:frontend-design`/);
  assert.deepEqual(line.source, { file: "design/decisions.yaml", row: "plug-screen-build" });
});

// ---- criterion 4 ---------------------------------------------------------------------------------

test("criterion 4: the rules page says the rule of asking once, with the closed list, and nothing that asks an easy choice", () => {
  const checks = {
    "decision-sheet": [{ kind: "decision-sheet" }],
    "screen-ledger": [{ kind: "screen-ledger" }],
    "owner-calls": [{ kind: "owner-calls" }],
  };
  const page = flat(rulesPage(checks, () => false));
  assert.doesNotMatch(page, /is still the owner's, and is asked one question each/);
  assert.doesNotMatch(page, /ask it before you choose alone/);
  // The closed list is named once.
  assert.equal(page.split("`logo:ID`").length - 1, 1, page);
  assert.equal(page.split("`icon-set:ID`").length - 1, 1, page);
  assert.match(page, /choose it, build on it, and declare it/);
});

// ---- criterion 9 ---------------------------------------------------------------------------------

const SCREEN = (name) => `export function ${name}() {\n  return <main />;\n}\n`;
function workspace() {
  const dir = mkdtempSync(path.join(tmpdir(), "design-builder-reach-"));
  removals.push(() => rmSync(dir, { recursive: true, force: true }));
  const files = {
    "package.json": JSON.stringify({
      name: "suite",
      private: true,
      workspaces: ["apps/*", "packages/*"],
    }),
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
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  spawnSync("git", ["init", "--quiet"], { cwd: dir });
  return dir;
}

test("criterion 9: at the root of a workspace the rules page stands at the git root, beside the one design folder, and takes in every member", () => {
  const dir = workspace();
  const adopted = run(ADOPT, "--target", dir, "--product-type", "application");
  assert.notEqual(adopted.status, 2, adopted.stderr);
  assert.ok(existsSync(path.join(dir, RULES_PAGE)), adopted.stdout);
  assert.equal(existsSync(path.join(dir, "packages/ui", RULES_PAGE)), false);
  const page = readFileSync(path.join(dir, RULES_PAGE), "utf8");
  // Claude Code loads the page for the files its paths take in: every member's.
  const paths = /^paths: (\[.*\])$/m.exec(page)?.[1];
  assert.ok(paths, page.slice(0, 200));
  const globs = JSON.parse(paths);
  assert.ok(globs.includes("apps/web/**/*.tsx"), paths);
  assert.ok(globs.includes("packages/ui/**/*.tsx"), paths);
  // It names where the ledgers are: the design folder at the root of the workspace.
  assert.match(
    flat(page),
    /ledgers of this repository are in `design\/`, at the root of the workspace/,
  );
});

// ---- spec 0032, criterion 8: a plug that is an eye asks for a review once the screen is built ----
// Written red before the code (docs/trials/item-29-5-tests-red-run.txt).
const CRITIC = plugRow("design-review", "design-critique");

test("spec 0032, criterion 8: the line of a plug that is an eye says to review the screen once it is built and hand the eye the pictures", () => {
  for (const [row, call] of [
    [WORDS, "design:ux-copy"],
    [CRITIC, "design:design-critique"],
  ]) {
    const [plug] = builderPlugs([row]);
    assert.match(plug.says, new RegExp(`\`${call}\``), plug.says);
    assert.match(plug.says, /after you build or change a screen, review it/i, plug.says);
    assert.match(plug.says, /pictures/i, plug.says);
    const page = rulesPage({}, () => false, null, { plugs: builderPlugs([row]) });
    const lines = page.split("\n").filter((line) => line.includes(call));
    assert.equal(lines.length, 1, page);
    assert.match(lines[0], /review it/i);
  }
  // A plug that only writes, as frontend-design does, asks for no review.
  const [builder] = builderPlugs([OUTSIDE]);
  assert.doesNotMatch(builder.says, /review it/i);
  const page = rulesPage({}, () => false, null, { plugs: builderPlugs([OUTSIDE]) });
  assert.doesNotMatch(page, /after you build or change a screen, review it/i);
});

test("spec 0032, criterion 8: the rules slot of the brief carries the same sentence for an eye", () => {
  const made = briefRepository({
    "design/decisions.yaml": (text) => `${text}${yamlOf(WORDS).join("\n")}\n`,
  });
  removals.push(made.remove);
  const called = run(BRIEF, BUILT, "--target", made.dir, "--json");
  assert.ok([0, 1].includes(called.status), called.stderr);
  const slot = JSON.parse(called.stdout).slots.find((one) => one.id === "rules");
  const line = (slot.answer ?? []).find((one) => one.says.includes("ux-copy"));
  assert.ok(line, JSON.stringify(slot, null, 2));
  assert.equal(line.says, builderPlugs([WORDS])[0].says);
  assert.match(line.says, /review it/i);
});

test("spec 0032, M5: the installed table of the plugs from outside holds what the plug files say, so the tools need no plugin", async () => {
  const { OUTSIDE_PLUGS } =
    await import("../templates/tools/design-assembly/plugs/outside-plugs.mjs");
  const { outsideTableNow } = await import("../scripts/outside-table.mjs");
  assert.deepEqual(OUTSIDE_PLUGS, outsideTableNow(), "run node scripts/outside-table.mjs --write");
  // The eyes the gate and the sentence know are the plug files' eyes.
  assert.deepEqual(OUTSIDE_PLUGS["ux-copy"].roles, { content: ["composer", "eye"] });
  assert.equal(OUTSIDE_PLUGS["ux-copy"].call, "design:ux-copy");
  // The folder sits outside the check that keeps outside plug names out of the core tools, so it
  // holds this table alone, and the table exports nothing else.
  const { readdirSync } = await import("node:fs");
  const folder = new URL("../templates/tools/design-assembly/plugs/", import.meta.url);
  assert.deepEqual(readdirSync(folder), ["outside-plugs.mjs"]);
  const table = await import("../templates/tools/design-assembly/plugs/outside-plugs.mjs");
  assert.deepEqual(Object.keys(table), ["OUTSIDE_PLUGS"]);
});
