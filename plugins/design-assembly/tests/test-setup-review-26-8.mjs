// What the independent review of plan item 26.8 found: the setup's faults were fixed only on the
// route with no one there. Here, with a person present: the adopt route lays the lengths, the
// defaults and the rules page's section; the guide lays the floor's reference implementation again;
// a design file brought in is recorded as read from it, through one command, and the skills say so
// one way. And: --finish commits no secret and no tool output; a repository built with 0.124.0
// that holds a row height upgrades green, and upgrade keeps the row height a repository chose.
// Every repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { END, readBlock } from "../templates/tools/design-assembly/theme.mjs";
import { ownedFileOf } from "../scripts/apply.mjs";
import { candidateFrom } from "../scripts/bring-in.mjs";
import { blobOf, FLOOR_SAMPLE } from "../scripts/floor-sample.mjs";
import { setupBlueprint } from "../scripts/setup-foundation.mjs";
import { beforeLengths } from "./helpers/lengths-shift-0.125.0.mjs";
import { savedFile } from "./helpers/saved-design-writer.mjs";
import { SAMPLE } from "./helpers/saved-design-sample.mjs";
import {
  brandedFloor,
  cleanupSetupFloor,
  DEFAULTS,
  defaultsHeld,
  fixture,
  gate,
  init,
  inGit,
  json,
  ON,
  PLUGIN,
  pretty,
  put,
  ringHeld,
  RULES,
  run,
  sampleFloor,
  scratch,
  setUpAlone,
  text,
  withFloorFont,
} from "./helpers/setup-floor-26-8.mjs";

after(cleanupSetupFloor);

const BLUEPRINT = "design/blueprint.json";
const AS_LAID = "37683fac073da083bf7477d1c0d4519744e07a56";
const skill = (name) => readFileSync(path.join(PLUGIN, "skills", name, "SKILL.md"), "utf8");

// ---- 1. the adopt route with a person there ------------------------------------------------------

// The adopt route as a person takes it: init without --starter, then the adopt skill's command.
function adoptedWithPerson(dir) {
  withFloorFont(dir);
  const first = json(init(dir, ["--json"]));
  assert.equal(first.route.name, "adopt");
  const adopted = run("adopt.mjs", ["--target", dir, "--on", ON]);
  assert.ok([0, 1].includes(adopted.status), adopted.stderr);
  return dir;
}

test("adopt with a person there: init, adopt, init again, and the lengths, defaults and rules section stand", () => {
  const dir = adoptedWithPerson(brandedFloor());
  const again = init(dir, ["--json"]);
  assert.notEqual(again.status, 2, again.stderr);
  ringHeld(dir);
  defaultsHeld(dir);
});

test("adopt with a person there: init --finish commits the lengths, the defaults and the rules section", () => {
  const dir = brandedFloor();
  const git = inGit(dir);
  adoptedWithPerson(dir);
  const finished = init(dir, ["--finish", "--json"]);
  assert.equal(finished.status, 0, finished.stderr || finished.stdout);
  assert.equal(git("status", "--porcelain").stdout, "");
  const committed = git("show", "--name-only", "--format=", "HEAD").stdout;
  for (const file of ["src/index.css", DEFAULTS, RULES]) {
    assert.match(committed, new RegExp(`^${file.replaceAll(".", "\\.")}$`, "m"), file);
  }
  ringHeld(dir);
  defaultsHeld(dir);
});

// ---- 2. the new route with a person there: the guide lays the reference implementation -----------

// A design the person settles in the guide: here the blueprint the setup would propose.
function designed(dir) {
  const { blueprint } = setupBlueprint(dir, { on: ON });
  put(dir, BLUEPRINT, pretty(blueprint));
  return blueprint;
}

// The floor with its reference implementation as repo-setup 0.10.4 lays it.
const withSample = () => sampleFloor({ [FLOOR_SAMPLE]: fixture("floor-reference-screen.tsx.txt") });

test("new route with a person there: the guide lays the floor's reference implementation again", () => {
  const dir = withSample();
  withFloorFont(dir);
  assert.equal(blobOf(text(dir, FLOOR_SAMPLE)), AS_LAID);
  const first = json(init(dir, ["--json"]));
  assert.equal(first.route.name, "new");
  designed(dir);
  const applied = run("apply.mjs", ["--target", dir]);
  assert.ok([0, 1].includes(applied.status), applied.stderr || applied.stdout);
  const actions = ownedFileOf(dir, "table-actions.tsx.template");
  assert.ok(actions && existsSync(path.join(dir, actions)), "the guide laid no TableActions");
  assert.equal(
    text(dir, FLOOR_SAMPLE),
    readFileSync(path.join(PLUGIN, "templates/floor/reference-screen.tsx.template"), "utf8"),
  );
});

test("the guide keeps a reference implementation a person changed", () => {
  const dir = withSample();
  withFloorFont(dir);
  put(dir, FLOOR_SAMPLE, `${text(dir, FLOOR_SAMPLE)}// the owner's own\n`);
  const mine = text(dir, FLOOR_SAMPLE);
  json(init(dir, ["--json"]));
  designed(dir);
  run("apply.mjs", ["--target", dir]);
  assert.equal(text(dir, FLOOR_SAMPLE), mine);
});

// ---- 3. a design file brought in with a person there ---------------------------------------------

test("a design file brought in is recorded as read from it by decide --read-from, and not asked", () => {
  const outside = scratch("downloads");
  const file = path.join(outside, "brand.fig");
  put(outside, "brand.fig", savedFile(SAMPLE));
  const dir = sampleFloor();
  withFloorFont(dir);
  json(init(dir, ["--json"]));
  designed(dir);
  const recorded = run("decide.mjs", ["--target", dir, "--read-from", file, "--on", ON]);
  assert.ok([0, 1].includes(recorded.status), recorded.stderr || recorded.stdout);
  const foundations = JSON.parse(text(dir, BLUEPRINT)).layers.foundations;
  const values = candidateFrom(file).values;
  assert.equal(foundations.read_from, "brand.fig");
  assert.deepEqual([...foundations.read].sort(), Object.keys(values).sort());
  assert.equal(foundations.source, "repo");
  assert.equal(foundations.choice.source_color, values.source_color);
  assert.equal(foundations.answered, undefined);
  assert.equal(foundations.direction, undefined);
  assert.ok(!(foundations.confirmed ?? []).includes("source_color"));
  // The guide applied it: the row says it was read, and the sheet does not ask it.
  const row = parseLedger(text(dir, "design/decisions.yaml")).find((r) => r.id === "source-color");
  assert.match(row.note, /read from the design file brand\.fig/);
  const sheet = json(run("decide.mjs", ["--target", dir, "--json"]));
  assert.ok(!sheet.questions.some((item) => item.id === "source-color"), "the file answers it");
});

test("decide --read-from needs a blueprint and writes nothing without one", () => {
  const outside = scratch("downloads");
  put(outside, "brand.fig", savedFile(SAMPLE));
  const dir = sampleFloor();
  const ran = run("decide.mjs", ["--target", dir, "--read-from", path.join(outside, "brand.fig")]);
  assert.equal(ran.status, 2);
  assert.match(ran.stderr, /blueprint/);
  assert.ok(!existsSync(path.join(dir, BLUEPRINT)));
});

test("the skills say one way to record a design file's values, and never as the owner's answer", () => {
  assert.doesNotMatch(skill("bring-in"), /as\s+the\s+owner's\s+answer/);
  for (const name of ["bring-in", "new", "init"]) {
    const page = skill(name);
    assert.match(page, /decide\.mjs[^\n]*--read-from/, `${name} names decide --read-from`);
    assert.doesNotMatch(page, /Write them as the setup does/, `${name} writes read_from by hand`);
  }
});

// ---- 4. --finish commits no secret and no tool output --------------------------------------------

test("init --finish stops on a secret or a tool's output changed during the setup, and commits nothing", () => {
  const dir = sampleFloor();
  const git = inGit(dir);
  setUpAlone(dir);
  put(dir, ".env.local", "API_TOKEN=not-a-real-one\n");
  put(dir, "playwright-report/index.html", "<html></html>\n");
  put(dir, ".playwright-mcp/page.yml", "- page\n");
  const refused = init(dir, ["--finish"]);
  assert.equal(refused.status, 2, refused.stdout);
  for (const file of [".env.local", "playwright-report/index.html", ".playwright-mcp/page.yml"]) {
    assert.ok(refused.stderr.includes(file), `${file} is not named`);
  }
  assert.equal(git("rev-list", "--count", "HEAD").stdout.trim(), "1");
  assert.equal(git("diff", "--cached", "--name-only").stdout, "");
  // Taken away, the setup commits as before.
  for (const file of [".env.local", "playwright-report", ".playwright-mcp"]) {
    rmSync(path.join(dir, file), { recursive: true, force: true });
  }
  const finished = init(dir, ["--finish"]);
  assert.equal(finished.status, 0, finished.stderr);
  assert.equal(git("status", "--porcelain").stdout, "");
});

// ---- 5 and 6. upgrade from 0.124.0, green, and the row height kept -------------------------------

const ROW_RULE = (height) =>
  `\n\n@layer base {\n  [data-slot="table-body"] [data-slot="table-row"] {\n    height: ${height};\n  }\n}`;
const LENGTHS = /\/\* design-assembly:lengths[\s\S]*?\/\* end design-assembly:lengths \*\/\n*/;

// A repository as plugin 0.124.0 left it, with a row height of its own: the height in the
// blueprint, in the tool's data and as a rule inside the generated block; no lengths, no defaults,
// no rules section; an older stamp and an older copy of the tool.
function setUpBy0124(height) {
  const dir = sampleFloor();
  setUpAlone(dir);
  const blueprint = JSON.parse(text(dir, BLUEPRINT));
  blueprint.layers.foundations.choice.list_row = height;
  put(dir, BLUEPRINT, pretty(blueprint));
  const theme = JSON.parse(text(dir, "design/theme.json"));
  put(dir, "design/theme.json", pretty({ ...theme, inputs: { ...theme.inputs, listRow: height } }));
  const css = text(dir, "src/index.css").replace(LENGTHS, "");
  put(dir, "src/index.css", css.replace(`\n${END}`, `${ROW_RULE(height)}\n${END}`));
  rmSync(path.join(dir, DEFAULTS));
  put(dir, RULES, text(dir, RULES).replace(/\n## Lengths and defaults\n[\s\S]*?(?=\n## |$)/, ""));
  olderStamp(dir);
  return dir;
}
function olderStamp(dir) {
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  put(dir, "design/tool-stamp.json", pretty({ ...stamp, version: "0.124.0" }));
  const scale = "tools/design-assembly/scale.mjs";
  put(dir, scale, `${text(dir, scale)}// older\n`);
}

test("a repository built with 0.124.0 that holds a row height upgrades green, its height kept", () => {
  const dir = setUpBy0124("3rem");
  const preview = run("upgrade.mjs", ["--target", dir, "--dry-run"]);
  assert.equal(preview.status, 0, `${preview.stdout}${preview.stderr}`.slice(-1500));
  const ran = run("upgrade.mjs", ["--target", dir, "--json"]);
  assert.equal(ran.status, 0, ran.stderr || ran.stdout);
  const css = text(dir, "src/index.css");
  assert.doesNotMatch(readBlock(css), /^\s+height:/m);
  assert.match(css, /--list-row: 3rem;/);
  assert.equal(
    JSON.parse(text(dir, DEFAULTS)).defaults.find((item) => item.id === "list-row").value,
    "3rem",
  );
  const green = gate(dir);
  assert.equal(green.status, 0, green.stderr);
  defaultsHeld(dir);
});

test("upgrade keeps the row height of a repository's lengths block where its design data has none", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  const blueprint = JSON.parse(text(dir, BLUEPRINT));
  delete blueprint.layers.foundations.choice.list_row;
  put(dir, BLUEPRINT, pretty(blueprint));
  const theme = JSON.parse(text(dir, "design/theme.json"));
  delete theme.inputs.listRow;
  put(dir, "design/theme.json", pretty(theme));
  put(
    dir,
    "src/index.css",
    text(dir, "src/index.css").replace(/--list-row: [^;]+;/, "--list-row: 3rem;"),
  );
  olderStamp(dir);
  const ran = run("upgrade.mjs", ["--target", dir, "--json"]);
  assert.equal(ran.status, 0, ran.stderr || ran.stdout);
  assert.equal(
    JSON.parse(ran.stdout).to.version,
    JSON.parse(text(dir, "design/tool-stamp.json")).version,
  );
  assert.match(text(dir, "src/index.css"), /--list-row: 3rem;/);
});

// ---- 7 and 8. the record of the release, and the allowance of the recordings ---------------------

test("every release since 0.116.0 says what it brings", () => {
  const releases = JSON.parse(readFileSync(path.join(PLUGIN, "references/releases.json"), "utf8"));
  const since = releases.releases.filter((row) => {
    const [, minor] = row.version.split(".").map(Number);
    return minor >= 116;
  });
  assert.ok(since.length > 0);
  for (const row of since) assert.ok((row.note ?? "").length > 0, `${row.version} has no note`);
});

test("the recordings' allowance takes out only the stylesheet and the rules page the lengths change", () => {
  const recorded = [
    "files:",
    "  update    src/index.css",
    "  update    src/other.css",
    "  update    .claude/rules/design-assembly.md",
    "  create    design/defaults.json",
    "upgrade does not see: <list>",
  ].join("\n");
  assert.equal(
    beforeLengths(recorded),
    ["files:", "  update    src/other.css", "upgrade does not see: <list>"].join("\n"),
  );
  // A list with no defaults file is no lengths step: every line stays.
  const other = [
    "files:",
    "  update    src/index.css",
    "  update    .claude/rules/design-assembly.md",
  ];
  assert.equal(beforeLengths(other.join("\n")), other.join("\n"));
});
