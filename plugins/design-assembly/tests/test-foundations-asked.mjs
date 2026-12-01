// Item 17.1 (the stage's first done-when line): the guide asks motion and theme modes and always
// writes the rows of the typeface and the status tones, so a repository it builds still reaches
// the foundations tier once the four decisions are core, by their outside sources read on
// 2026-12-01 (Material 3 for the typeface, Carbon for the other three). Sample repositories are
// built here; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { audit } from "../scripts/audit.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { floorFiles, own } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(readFileSync(path.join(PLUGIN, file), "utf8"));
const FOUR = {
  typeface: "material-3",
  motion: "carbon",
  "theme-modes": "carbon",
  "status-tone": "carbon",
};
// The rows of the foundations layer the floor (Repo Standards' starter) brings, held by its lint.
const floorRow = (id, source, rule) =>
  `  - id: ${id}\n    layer: foundations\n    kind: standard\n    source: "${source}"\n    check: "eslint:shadcn/${rule}"\n`;
const FLOOR_ROWS = `version: 1\ndecisions:\n${[
  floorRow("color-role", "the stylesheet's color roles", "no-raw-colors"),
  floorRow("color-palette", "no palette colour in source", "no-raw-colors"),
  floorRow("type-scale", "the framework's type scale", "no-arbitrary-values"),
  floorRow("spacing", "the framework's spacing scale", "no-arbitrary-values"),
  floorRow("radius", "the shape scale derived from the corner radius", "no-arbitrary-values"),
].join("")}`;
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });

// The blueprint as the guide writes it once a person answered the four questions: the floor's
// typeface, motion and theme modes, and the floor's status tone kept by the owner's word.
function answered() {
  const blueprint = JSON.parse(floorFiles()["design/blueprint.json"]);
  const foundations = blueprint.layers.foundations;
  foundations.choice = {
    ...foundations.choice,
    text_font: "floor",
    heading_font: "text",
    motion: "floor",
    theme_modes: "light-and-dark",
  };
  foundations.roles = { "color-roles-status": { source: "floor", by: "Test", on: "2026-12-01" } };
  return JSON.stringify(blueprint);
}

function guided(extra = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "foundations-asked-"));
  made.push(dir);
  for (const [file, content] of Object.entries(
    floorFiles({ "design/blueprint.json": answered(), ...extra }),
  )) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  const done = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stderr);
  return dir;
}

test("the four foundation decisions are core by their outside sources", () => {
  const standard = json("references/standard-decisions.json");
  for (const [id, source] of Object.entries(FOUR)) {
    const row = standard.decisions.find((item) => item.id === id);
    assert.ok(row.sources.includes(source), `${id} names ${source}`);
    assert.ok(row.sources.length >= 2, `${id} is core`);
  }
});

test("the guide asks motion and theme modes, each with the floor's own as what it recommends", () => {
  const foundations = json("references/layers.json").layers.find(
    (layer) => layer.id === "foundations",
  );
  const motion = foundations.choices.find((item) => item.key === "motion");
  const modes = foundations.choices.find((item) => item.key === "theme_modes");
  assert.ok(motion?.options.floor);
  assert.ok(modes?.options["light-and-dark"]);
});

test("a repository the guide builds has the four rows, its gate green, and reaches the foundations tier", () => {
  // On the floor, as a repository the guide builds stands: the floor's own rows of the layer.
  const dir = guided({
    "design/decisions.yaml": FLOOR_ROWS,
    "eslint.config.js": own("eslint.config.js"),
  });
  const ids = parseLedger(readFileSync(path.join(dir, "design/decisions.yaml"), "utf8")).map(
    (row) => row.id,
  );
  for (const id of Object.keys(FOUR)) assert.ok(ids.includes(id), `${id} has a row`);
  const gate = run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
  assert.equal(gate.status, 0, `${gate.stdout}${gate.stderr}`);
  const result = audit(dir);
  const foundations = result.tiers.find((tier) => tier.id === "foundations");
  assert.notEqual(foundations.state, "missing", JSON.stringify(foundations.needs));
  for (const id of Object.keys(FOUR)) {
    const decision = result.decisions.find((item) => item.id === id);
    assert.ok(["held", "recorded"].includes(decision?.state), `${id}: ${decision?.state}`);
  }
});

test("the floor's motion is held: a duration or easing of the repository's own turns the row red", () => {
  const dir = guided();
  const css = path.join(dir, "src/index.css");
  writeFileSync(
    css,
    `${readFileSync(css, "utf8")}\n:root {\n  --default-transition-duration: 400ms;\n}\n`,
  );
  const gate = run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
  assert.notEqual(gate.status, 0);
  assert.match(`${gate.stdout}${gate.stderr}`, /motion/);
});

// ---- the independent review of item 17.1 -------------------------------------------------------

test("the typeface row is held by the families' values, never by a check that cannot fail", () => {
  const checks = JSON.parse(readFileSync(path.join(guided(), "design/theme.json"), "utf8")).checks
    .typeface;
  assert.ok(checks.length > 0);
  assert.ok(
    checks.every((check) => ["value", "font-row"].includes(check.kind)),
    JSON.stringify(checks),
  );
  // A floor that declares no family to keep is refused, so no row holds nothing.
  const dir = mkdtempSync(path.join(tmpdir(), "foundations-no-family-"));
  made.push(dir);
  const css = floorFiles()["src/index.css"].replace(/^\s*--font-(sans|heading):.*\n/gm, "");
  for (const [file, content] of Object.entries(
    floorFiles({ "design/blueprint.json": answered(), "src/index.css": css }),
  )) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  const done = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.notEqual(done.status, 0);
  assert.match(done.stderr, /names no --font-sans to keep/);
});
