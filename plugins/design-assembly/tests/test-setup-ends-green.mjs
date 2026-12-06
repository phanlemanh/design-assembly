// The setup ends green or does not commit (spec 0030, criterion 4): `init --finish` runs the
// repository's check before it commits, part by part as make would run it; a part red at BASE is
// named and does not stop it; a part red once and green again is flaky; a check that cannot run at
// BASE stops the setup before it writes; what the check writes stays out of the commit. And the
// primary the setup solves still reads on hover once the browser rounds each channel to 8 bits.
// Every repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { withoutLengths } from "../scripts/lengths.mjs";
import { oklchToLinear } from "../templates/tools/design-assembly/color.mjs";
import { buildTheme, withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import {
  cleanupFixed,
  commitOf,
  committed,
  gitOf,
  init,
  put,
  scratch,
} from "./helpers/fixed-result.mjs";
import { own } from "./helpers/guided-repo.mjs";
import { cleanupSetupFloor, sampleFloor, withFloorFont } from "./helpers/setup-floor-26-8.mjs";

after(() => {
  cleanupFixed();
  cleanupSetupFloor();
});

// ---- 11. finish runs the repository's check and commits only on green ---------------------------

// The sample's gate: `check` runs two tiers, the first of which only gathers, as Inventory's does.
// The list the plugin's gate step joins is read by the first tier.
const MAKEFILE = [
  "CHECK_TARGETS :=",
  "-include mk/*.mk",
  "",
  ".PHONY: check quick lint unit slow",
  "check: quick slow",
  "quick: lint unit $(CHECK_TARGETS)",
  "lint:",
  "\t@node tools/parts.mjs lint",
  "unit:",
  "\t@node tools/parts.mjs unit",
  "slow:",
  "\t@node tools/parts.mjs slow",
  "",
].join("\n");

// One part of the sample's check, as the test steers it: PARTS_CONTROL says how each part goes.
// `red` always fails; `red-once-set-up` fails once the plugin's tool is in the repository, as a
// part the setup breaks; `flaky` fails the first time it runs after the setup, then passes;
// `missing` needs a package that is not installed; `writes` leaves a report of its run.
const PARTS = `import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { argv, env, exit } from "node:process";

const root = path.resolve(import.meta.dirname, "..");
const part = argv[2];
const how = JSON.parse(env.PARTS_CONTROL ?? "{}")[part] ?? "green";
const setUp = existsSync(path.join(root, "tools/design-assembly"));
if (how === "writes") {
  mkdirSync(path.join(root, "test-results"), { recursive: true });
  writeFileSync(path.join(root, "test-results/.last-run.json"), '{ "status": "passed" }\\n');
}
if (how === "red") exit(1);
if (how === "red-once-set-up" && setUp) exit(1);
if (how === "missing") await import("a-package-not-installed");
if (how === "flaky" && setUp) {
  const runs = existsSync(env.PARTS_TALLY) ? Number(readFileSync(env.PARTS_TALLY, "utf8")) : 0;
  writeFileSync(env.PARTS_TALLY, String(runs + 1));
  if (runs === 0) exit(1);
}
`;

// The floor with that gate in place of its own, in git on main.
function gatedFloor() {
  const dir = sampleFloor();
  withFloorFont(dir);
  rmSync(path.join(dir, "mk"), { recursive: true, force: true });
  put(dir, "Makefile", MAKEFILE);
  put(dir, "tools/parts.mjs", PARTS);
  committed(dir);
  return dir;
}
// The calls of a test, with each part going as `control` says. The tally of a flaky part is kept
// outside the repository.
const steered = (control) => ({
  more: {
    PARTS_CONTROL: JSON.stringify(control),
    PARTS_TALLY: path.join(scratch("tally"), "runs"),
  },
});
const commits = (dir) => gitOf(dir)("rev-list", "--count", "HEAD").stdout.trim();
const journal = (dir) => path.join(dir, ".git", "design-assembly-setup.json");

test("the draft names the check and its parts, down to each target with a recipe", () => {
  const dir = gatedFloor();
  const draft = init(dir, ["--starter", "--dry-run"]);
  assert.notEqual(draft.status, 2, draft.stderr);
  assert.match(draft.stdout, /^ {2}check: make check$/m);
  assert.match(draft.stdout, /^check parts: lint, unit, slow$/m);
  assert.doesNotMatch(draft.stdout, /^check parts: .*\bquick\b/m);
});

test("finish runs the repository's check and commits only on green: a part the setup turns red", () => {
  const dir = gatedFloor();
  const ran = init(dir, ["--starter", "--finish"], steered({ unit: "red-once-set-up" }));
  assert.equal(ran.status, 2, ran.stdout);
  assert.match(ran.stderr, /red: unit\b/);
  assert.doesNotMatch(ran.stderr, /red: make check/);
  assert.match(ran.stderr, /plugin/);
  assert.equal(commits(dir), "1");
  // The files stay for a person to see, and the setup stays open.
  assert.notEqual(gitOf(dir)("status", "--porcelain").stdout, "");
  assert.ok(existsSync(journal(dir)), "the setup's journal was closed");
});

test("finish runs the repository's check: a part red at BASE is named and does not stop it", () => {
  const dir = gatedFloor();
  const ran = init(dir, ["--starter", "--finish"], steered({ lint: "red" }));
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.match(ran.stdout, /red at base: lint\b/);
  assert.equal(commits(dir), "2");
  assert.match(commitOf(dir).message, /make check/);
});

test("finish runs the repository's check: a part red once and green again is flaky, and does not stop it", () => {
  const dir = gatedFloor();
  const ran = init(dir, ["--starter", "--finish"], steered({ slow: "flaky" }));
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.match(ran.stdout, /flaky: slow\b/);
  assert.equal(commits(dir), "2");
});

test("a check that cannot run at BASE stops the setup before it writes a file", () => {
  const dir = gatedFloor();
  const git = gitOf(dir);
  const before = git("status", "--porcelain", "--ignored").stdout;
  const ran = init(dir, ["--starter", "--finish"], steered({ lint: "missing" }));
  assert.equal(ran.status, 2, ran.stdout);
  assert.match(ran.stderr, /\blint\b/);
  assert.match(ran.stderr, /install/i);
  assert.equal(git("status", "--porcelain", "--ignored").stdout, before);
  assert.equal(commits(dir), "1");
  assert.equal(existsSync(journal(dir)), false);
});

test("what the check writes stays out of the commit, is named, and is not a change from before the setup", () => {
  const dir = gatedFloor();
  const control = steered({ unit: "writes" });
  const opened = init(dir, ["--starter"], control);
  assert.notEqual(opened.status, 2, opened.stderr);
  assert.match(opened.stdout, /written by the check, left out: .*test-results\//);
  const before = JSON.parse(readFileSync(journal(dir), "utf8")).changed_before;
  assert.ok(
    !before.some((file) => file.startsWith("test-results")),
    `the check's report is counted as changed before the setup: ${before.join(", ")}`,
  );
  const finished = init(dir, ["--finish"], control);
  assert.notEqual(finished.status, 2, finished.stderr);
  assert.match(finished.stdout, /written by the check, left out: .*test-results\//);
  assert.equal(commits(dir), "2");
  assert.ok(!commitOf(dir).files.some((file) => file.startsWith("test-results")));
  assert.equal(gitOf(dir)("status", "--porcelain").stdout, "?? test-results/\n");
});

// ---- 12. the primary still reads on hover once the browser rounds ------------------------------

// The colour as a browser paints it: each channel of gamma-encoded sRGB rounded to 8 bits; a share
// of one colour over another mixed there and rounded again; the luminance WCAG reads of it. Worked
// out here, not by the plugin.
const encode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const bytes = (color) =>
  oklchToLinear(color).map((v) => Math.round(encode(Math.min(1, Math.max(0, v))) * 255));
const luminance = (channels) => {
  const [r, g, b] = channels.map((v) => linear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (one, other) => {
  const [high, low] = [luminance(one), luminance(other)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};
const FLOOR_CSS = withoutLengths(withoutBlock(own("src/index.css")));
// The library's button paints the primary at 80% on hover, in both modes, as the floor's does.
const HOVER = { light: 0.8, dark: 0.8 };

// Case b's primary, and a green whose dark mode rounds below the threshold as well.
for (const source of ["#0246ff", "#16a34a"]) {
  test(`the primary still reads on hover once the browser rounds: ${source}`, () => {
    const theme = buildTheme(
      { sourceColor: source, conformanceLevel: "AA", primaryHover: HOVER },
      FLOOR_CSS,
    );
    for (const mode of theme.modes) {
      const [primary, on, ground] = [mode.primary, mode.onPrimary, mode.background].map(bytes);
      const share = mode.selector === ":root" ? HOVER.light : HOVER.dark;
      const hovered = primary.map((v, i) => Math.round(share * v + (1 - share) * ground[i]));
      const read = {
        rest: ratio(primary, on),
        hover: ratio(hovered, on),
        ground: ratio(primary, ground),
      };
      for (const [where, said] of Object.entries(read)) {
        assert.ok(said >= 4.5, `${source} ${mode.selector} ${where}: ${said.toFixed(4)}:1`);
      }
    }
  });
}
