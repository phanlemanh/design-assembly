// The red points of the setup trial 27.4 (item 27.5). One: the blocks the setup writes into a
// stylesheet that is already there follow that file's own indentation, tabs or its width of spaces,
// so the repository's formatter finds nothing to change (the CRM's library stylesheet is indented
// with tabs, and its Biome turned `bun run lint` red after the setup). Two: a part of the check
// that gives itself an environment variable (`NAME=value command`, as case c of spec 0030 now runs
// `bun run check-types` with a placeholder DATABASE_URL) runs with it, and the commit keeps the
// command as given. Three: the shipped tool files that read git history are the set Inventory's
// rule at 0.112.0 pins (shipped 0.109.0 to 0.121.x; 0.122.0 to 0.128.0 also had release-notes.mjs),
// so a repository that pins them in a rule of its own (Inventory's AC-7) keeps it green on an
// upgrade. Every repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";

import { LENGTHS_END, LENGTHS_START, withLengths, withoutLengths } from "../scripts/lengths.mjs";
import { applyBlock, END, START, withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import {
  brandedWorkspace,
  cleanupFixed,
  commitOf,
  committed,
  gitOf,
  init,
  put,
  run,
  SHARED,
  text,
  twoClones,
} from "./helpers/fixed-result.mjs";
import { own } from "./helpers/guided-repo.mjs";
import { sampleFloor, withFloorFont } from "./helpers/setup-floor-26-8.mjs";

after(cleanupFixed);

const said = (ran) => `${ran.stdout}\n${ran.stderr}`;
const gate = (dir) =>
  spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
    encoding: "utf8",
  });

// A stylesheet written with two spaces a level, as Prettier leaves CSS, said again with `unit` a
// level: tabs, or another width of spaces.
const reindented = (css, unit) =>
  css.replace(/^((?: {2})+)/gm, (lead) => unit.repeat(lead.length / 2));
// The floor's stylesheet before any block of the plugin.
const floorCss = () => withoutLengths(withoutBlock(own("src/index.css")));

// The lines of the text between a start and an end marker, the markers' own lines left out.
function linesBetween(css, start, end) {
  const from = css.indexOf(start);
  const to = css.indexOf(end, from);
  assert.ok(from !== -1 && to > from, `no block from ${start}`);
  return css.slice(from, to).split("\n").slice(1);
}
// The lines whose indentation is not made of `unit` a level: what a formatter set to that unit
// would write again.
const offUnit = (lines, unit) =>
  lines.filter((line) => {
    const lead = /^[ \t]*/.exec(line)[0];
    return lead !== "" && lead !== unit.repeat(lead.length / unit.length);
  });

// The repository's own formatter, as the check runs it: red when a line of the stylesheet is
// indented with spaces, as Biome set to tabs is in the CRM's library.
const TABS_CHECK = "tabs-check.mjs";
const tabsCheck = (file) =>
  'import { readFileSync } from "node:fs";\n' +
  `const lines = readFileSync(${JSON.stringify(file)}, "utf8").split("\\n");\n` +
  "const off = lines.findIndex((line) => /^ +/.test(line));\n" +
  "if (off !== -1) { console.error(`indented with spaces: line ${off + 1}`); process.exit(1); }\n";

// ---- one: the file's own indentation ---------------------------------------------------------------

test("the lengths block follows a stylesheet indented with tabs or four spaces, and the same file gives the same text", () => {
  for (const unit of ["\t", "    ", "  "]) {
    const css = reindented(floorCss(), unit);
    const once = withLengths(css, "2.75rem");
    assert.equal(withLengths(css, "2.75rem"), once, "the same file gave another text");
    assert.equal(withLengths(once, "2.75rem"), once, "written again, the block moved");
    const lines = linesBetween(once, LENGTHS_START, LENGTHS_END);
    assert.ok(
      lines.some((line) => line.startsWith(unit)),
      JSON.stringify(unit),
    );
    assert.deepEqual(offUnit(lines, unit), [], `indented off ${JSON.stringify(unit)}`);
  }
});

test("a lengths block plugin 0.129.0 wrote with spaces into a stylesheet of tabs is written again in tabs", () => {
  const tabs = reindented(floorCss(), "\t");
  // What 0.129.0 left: the file in tabs, the block in two spaces.
  const spaced = withLengths(floorCss(), "2.75rem");
  const old = `${tabs.trimEnd()}\n\n${spaced.slice(spaced.indexOf(LENGTHS_START))}`;
  assert.ok(offUnit(linesBetween(old, LENGTHS_START, LENGTHS_END), "\t").length > 0);
  const again = withLengths(old, "2.75rem");
  assert.deepEqual(offUnit(linesBetween(again, LENGTHS_START, LENGTHS_END), "\t"), []);
  assert.equal(again, withLengths(tabs, "2.75rem"));
});

test("a stylesheet with no indented line of its own takes the block in two spaces, as before", () => {
  const css = '@import "tailwindcss";\n';
  const written = withLengths(css, "2.75rem");
  assert.match(written, /\n {2}--list-row: 2\.75rem;\n/);
});

test("the generated block follows a stylesheet indented with tabs", () => {
  const block = [`${START} - x */`, ":root {", "  --primary: red;", "}", END].join("\n");
  const written = applyBlock(reindented(floorCss(), "\t"), block);
  assert.deepEqual(offUnit(linesBetween(written, START, END), "\t"), []);
  assert.match(written, /\n\t--primary: red;\n/);
});

// The CRM's shape, its shared stylesheet in tabs, its check the formatter of that stylesheet.
function tabbedWorkspace() {
  const dir = brandedWorkspace();
  put(dir, SHARED, reindented(text(dir, SHARED), "\t"));
  put(dir, TABS_CHECK, tabsCheck(SHARED));
  return dir;
}

test("the CRM's shape, a library stylesheet in tabs: the setup ends green with one commit, and the formatter finds nothing", () => {
  const source = tabbedWorkspace();
  committed(source);
  const copies = twoClones(source);
  const check = ["--check", `node ${TABS_CHECK}`];
  for (const dir of copies) {
    const ran = init(dir, ["--starter", ...check, "--finish"]);
    assert.equal(ran.status === 2 ? said(ran) : "", "");
    assert.equal(gitOf(dir)("status", "--porcelain").stdout, "");
  }
  const [a, b] = copies.map(commitOf);
  assert.equal(a.tree, b.tree, "two copies, two trees");
  assert.ok(a.files.includes(SHARED), a.files.join(", "));
  const css = text(copies[0], SHARED);
  assert.deepEqual(offUnit(linesBetween(css, LENGTHS_START, LENGTHS_END), "\t"), []);
  assert.match(run("status.mjs", ["--target", copies[0]]).stdout, /^setup: kept/m);
});

test("a floor whose stylesheet is in tabs: the guide writes both blocks in tabs, the gate is green, and the formatter finds nothing", () => {
  const source = withFloorFont(sampleFloor({ "src/index.css": reindented(floorCss(), "\t") }));
  put(source, TABS_CHECK, tabsCheck("src/index.css"));
  committed(source);
  const [dir] = twoClones(source, withFloorFont);
  const ran = init(dir, ["--starter", "--check", `node ${TABS_CHECK}`, "--finish"]);
  assert.equal(ran.status === 2 ? said(ran) : "", "");
  assert.equal(gitOf(dir)("status", "--porcelain").stdout, "");
  const css = text(dir, "src/index.css");
  assert.deepEqual(offUnit(linesBetween(css, START, END), "\t"), []);
  assert.deepEqual(offUnit(linesBetween(css, LENGTHS_START, LENGTHS_END), "\t"), []);
  const checked = gate(dir);
  assert.equal(checked.status, 0, said(checked));
});

// ---- two: a part of the check with an environment variable of its own -------------------------------

// Each part reads the variable it sets itself, and is red without it: the environment of the run
// gives it empty, as case c of the trial runs with DATABASE_URL empty.
const PLACEHOLDER = "postgresql://unused.invalid/none";
const NEEDS = 'node -e "process.exit(process.env.DATABASE_URL ? 0 : 1)"';
const ENV_CHECK = `DATABASE_URL=${PLACEHOLDER} ${NEEDS} && DATABASE_URL=${PLACEHOLDER} node -e 0`;

test("a part of the check that sets an environment variable for itself runs with it, and the commit keeps the command as given", () => {
  const source = brandedWorkspace();
  committed(source);
  const [dir] = twoClones(source);
  const empty = { more: { DATABASE_URL: "" } };
  const draft = init(dir, ["--starter", "--check", ENV_CHECK, "--dry-run", "--json"], empty);
  assert.notEqual(draft.status, 2, said(draft));
  assert.equal(JSON.parse(draft.stdout).inputs.check, ENV_CHECK);
  const ran = init(dir, ["--starter", "--check", ENV_CHECK, "--finish"], empty);
  assert.equal(ran.status === 2 ? said(ran) : "", "");
  const commit = commitOf(dir);
  // The inputs as the commit says them, a long line going on in the lines under it.
  const inputs = commit.message.split("\n\n")[1].replace(/\n {4}/g, " ");
  assert.ok(inputs.includes(`check: ${ENV_CHECK}`), inputs);
  assert.match(run("status.mjs", ["--target", dir], empty).stdout, /^setup: kept/m);
});

// ---- three: the tool files that read git history ----------------------------------------------------

// The shipped tool files that read git history, as the rule of a real repository pins them:
// Inventory's tests/ci-ban-sao-nong.test.ts (AC-7) at 850d9037, where it stands on 0.112.0, lists
// exactly these with their fall-back, and fails both ways: a file that reads and is not listed, and
// a listed file that no longer reads. Releases 0.109.0 to 0.121.x shipped this set; 0.122.0 to
// 0.128.0 also had release-notes.mjs reading. The owner chose on 2026-12-06 to keep to that rule
// («Theo bản đang đứng»). Keeping the set the same from here on, a new reader going into one of
// these files, is the machine's choice, held by this test; the owner can strike it (decision 0184).
const READS_HISTORY = ["choose-first.mjs", "owner-calls.mjs", "structure-first.mjs"];
const TOOL = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../templates/tools/design-assembly",
);

// Inventory's own classifier of a line that reads git history (its `readsHistory`): a line that
// invokes git and names a history verb, or rev-parse of an argument that is neither a flag nor HEAD.
const GIT = /["'`]git["'`]|\bgit\s*\(|(^|[\s;|&$(])git\s+[-a-z]/;
const VERB = /(^|[\s"'`,([])(show|log|cat-file|rev-list|blame)(?=[\s"'`,)\]]|$)/;
const REV_PARSE = /rev-parse["'`]?\s*,?\s*(?!["'`]?(-|HEAD\b))["'`$]?[\w${]/;
function readsHistory(line) {
  const code = line.trim();
  if (code.startsWith("//") || code.startsWith("*") || code.startsWith("#")) return false;
  return GIT.test(line) && (VERB.test(line) || REV_PARSE.test(line));
}
// The files the rule scans, by its extensions.
const SCANNED = /\.(ts|tsx|mjs|cjs|js|sh|py)$/;
const filesUnder = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return filesUnder(file);
    return SCANNED.test(name) ? [file] : [];
  });

test("the classifier reads a line as Inventory's rule does", () => {
  const g = ["g", "it"].join("");
  assert.equal(readsHistory(`  const shown = ${g}("show", \`\${base}:./\${name}\`);`), true);
  assert.equal(readsHistory(`${g}("log", "--format=%H", range)`), true);
  assert.equal(readsHistory(`// ${g}("show", ref) in a comment`), false);
  assert.equal(readsHistory(`${g}("rev-parse", "--is-shallow-repository")`), false);
  assert.equal(readsHistory(`${g}("ls-tree", "--name-only", base)`), false);
});

test("the shipped tool files that read git history are exactly the set Inventory's rule at 0.112.0 pins", () => {
  const reading = filesUnder(TOOL)
    .filter((file) => readFileSync(file, "utf8").split("\n").some(readsHistory))
    .map((file) => path.relative(TOOL, file))
    .sort();
  assert.deepEqual(reading, READS_HISTORY);
});
