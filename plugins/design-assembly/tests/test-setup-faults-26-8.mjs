// The faults of the setup the 26.7 re-run showed (plan item 26.8): the row height written as a
// raw value; no token for the width of the focus ring; the repository's own check left red (the
// frame without its intake row, the primary button's hover, the floor's reference implementation); files the
// setup wrote left out of its commit; the owner's words on how a record opens recorded but not
// applied; values read from a design file recorded as the owner's; and the owner's defaults of
// 2026-12-04 missing from a repository's design/ and code on some routes. Every repository is a
// fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { oklchToLinear, parseColor } from "../templates/tools/design-assembly/color.mjs";
import {
  readBlock,
  readVariable,
  withoutBlock,
} from "../templates/tools/design-assembly/theme.mjs";
import { withoutLengths } from "../scripts/lengths.mjs";
import { bornFloor, cleanupFoundation } from "./helpers/foundation-repo.mjs";
import { own } from "./helpers/guided-repo.mjs";
import { savedFile } from "./helpers/saved-design-writer.mjs";
import { SAMPLE } from "./helpers/saved-design-sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const ROOT = path.resolve(PLUGIN, "../..");
const SCRIPTS = path.join(PLUGIN, "scripts");
const NO_NETWORK = path.join(HERE, "helpers/no-network.mjs");
const ON = "2026-12-04";
const OWNER = "owner-verdicts-2026-12-04";
const RULES = ".claude/rules/design-assembly.md";
const DEFAULTS = "design/defaults.json";
const { addedLines, isComment, rawValuesOf } = await import(
  path.join(ROOT, "tools/scoreboard_count.mjs")
);

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
after(cleanupFoundation);
const scratch = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `design-setup-26-8-${name}-`));
  made.push(dir);
  return dir;
};
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const pretty = (data) => `${JSON.stringify(data, null, 2)}\n`;
const fixture = (name) => readFileSync(path.join(HERE, "fixtures", name), "utf8");

const gitConfig = () => {
  const file = path.join(scratch("git"), "config");
  writeFileSync(file, "[user]\n\tname = Test\n\temail = test@example.invalid\n");
  return file;
};
const gitEnv = { GIT_CONFIG_GLOBAL: gitConfig(), GIT_CONFIG_NOSYSTEM: "1" };
const gitOf =
  (dir) =>
  (...args) =>
    spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", env: { ...env, ...gitEnv } });

function run(script, args, folder = SCRIPTS) {
  return spawnSync(execPath, ["--import", NO_NETWORK, path.join(folder, script), ...args], {
    encoding: "utf8",
    env: { ...env, ...gitEnv, DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json") },
  });
}
const init = (dir, args) => run("init.mjs", ["--target", dir, "--on", ON, ...args]);
const json = (ran) => {
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
};

// The floor's typeface, installed, so that the setup lays its foundation alone.
const GEIST = "@fontsource-variable/geist";
function withFloorFont(dir) {
  const all = {
    tailwindcss: "4.1.0",
    "tw-animate-css": "1.3.0",
    shadcn: "3.0.0",
    [GEIST]: "5.2.8",
  };
  put(
    dir,
    "package-lock.json",
    pretty({
      name: "sample",
      lockfileVersion: 3,
      packages: {
        "": { name: "sample" },
        ...Object.fromEntries(
          Object.entries(all).map(([name, version]) => [`node_modules/${name}`, { version }]),
        ),
      },
    }),
  );
  for (const [name, version] of Object.entries(all)) {
    put(dir, `node_modules/${name}/package.json`, pretty({ name, version }));
  }
  put(
    dir,
    `node_modules/${GEIST}/index.css`,
    '@font-face {\n  font-family: "Geist Variable";\n  src: url(./files/geist-latin-wght-normal.woff2) format("woff2-variations");\n}\n',
  );
  put(dir, ".gitignore", "node_modules/\n");
  return dir;
}
function setUpAlone(dir, args = []) {
  withFloorFont(dir);
  const ran = init(dir, ["--starter", ...args]);
  assert.notEqual(ran.status, 2, ran.stderr);
  return ran;
}
// A floor in git on main, its first commit made.
function inGit(dir) {
  const git = gitOf(dir);
  withFloorFont(dir);
  for (const args of [
    ["init", "-b", "main"],
    ["add", "-A"],
    ["commit", "-m", "chore: the floor"],
  ]) {
    const done = git(...args);
    assert.equal(done.status, 0, done.stderr);
  }
  return git;
}
const gate = (dir) =>
  spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
    encoding: "utf8",
  });

// A screen of the floor that draws its list with the library's table, as the floor's sample does.
const TABLE_SCREEN = [
  'import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";',
  "",
  "export function Page() {",
  "  return (",
  "    <main>",
  "      <Table>",
  "        <TableHeader>",
  "          <TableRow>",
  "            <TableHead>Name</TableHead>",
  "          </TableRow>",
  "        </TableHeader>",
  "        <TableBody>",
  "          <TableRow>",
  "            <TableCell>One</TableCell>",
  "          </TableRow>",
  "        </TableBody>",
  "      </Table>",
  "    </main>",
  "  );",
  "}",
  "",
].join("\n");

// The packages the floor declares once it is installed, as repo-setup installs it: no toast.
const FLOOR_PACKAGE = JSON.stringify({
  dependencies: {
    "@base-ui/react": "^1.9.0",
    [GEIST]: "^5.3.0",
    "class-variance-authority": "^0.7.1",
    "lucide-react": "^1.87.0",
    react: "^19.3.1",
    "react-dom": "^19.3.1",
    "tw-animate-css": "^1.4.0",
  },
  devDependencies: {
    "@axe-core/playwright": "^4.14.1",
    "@playwright/test": "^1.65.2",
    shadcn: "^4.23.0",
    tailwindcss: "^4.3.5",
    vitest: "^5.1.2",
  },
});
// The floor as repo-setup 0.10.4 lays it: no toast, its own button, its reference implementation.
const sampleFloor = (extra = {}) =>
  bornFloor({
    "package.json": FLOOR_PACKAGE,
    "src/components/ui/sonner.tsx": null,
    "src/components/ui/button.tsx": fixture("floor-button.tsx.txt"),
    "src/pages/List.tsx": TABLE_SCREEN,
    ...extra,
  });

// ---- 1. every value the setup lays is a token, and the token is used ---------------------------

// The code a run writes as the consistency measure D3 counts it (tools/scoreboard_consistency.mjs).
const COUNTED = /\.(tsx|ts|jsx|js|mjs|css)$/;
const NOT_COUNTED = [
  /(^|\/)(node_modules|dist|build|out|coverage|\.next|\.turbo|generated)\//,
  /(^|\/)(tests?|__tests__|e2e)\//,
  /\.(test|spec|stories)\.[cm]?[jt]sx?$/,
  /\.d\.ts$/,
  /(^|\/)[^/]*\.config\.[cm]?[jt]s$/,
  /(^|\/)(components\/ui|packages\/ui)\//,
  /^tools\/design-assembly\//,
];

test("the setup's own lines hold no raw value: D3 of the setup on the sample floor is 0", () => {
  const dir = sampleFloor();
  const git = inGit(dir);
  setUpAlone(dir);
  assert.equal(git("add", "-A").status, 0);
  assert.equal(git("commit", "-q", "-m", "chore: the setup").status, 0);
  const found = addedLines(dir, "HEAD~1", "HEAD", [])
    .filter(({ file, text: line }) => COUNTED.test(file) && !isComment(line))
    .filter(({ file }) => !NOT_COUNTED.some((re) => re.test(file)))
    .flatMap(rawValuesOf);
  assert.deepEqual(found, []);
});

test("the row height is a token the library's rows use", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  const css = text(dir, "src/index.css");
  assert.match(css, /--list-row:\s*2\.75rem;/);
  assert.match(css, /\[data-slot="table-row"\] \{\n\s+height: var\(--list-row\);/);
  assert.doesNotMatch(css, /height:\s*2\.75rem/);
});

// ---- 2. the width of the focus ring is a token, and the rules page names it --------------------

const ringHeld = (dir) => {
  assert.match(text(dir, "src/index.css"), /--focus-ring-width:\s*3px;/);
  const rules = text(dir, RULES);
  assert.match(rules, /ring-\(length:--focus-ring-width\)/);
  assert.match(rules, /never `ring-\[3px\]`/);
  assert.match(rules, /h-\(--list-row\)/);
};

test("new route: the stylesheet defines the focus ring's width and the rules page names it", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  ringHeld(dir);
});

// A floor whose stylesheet carries a brand colour of its own: the setup takes the adopt route.
const brandedFloor = () =>
  sampleFloor({
    "src/index.css": withoutLengths(withoutBlock(own("src/index.css"))).replace(
      /(:root \{[^}]*?--primary: )[^;]+;/,
      "$1#0246ff;",
    ),
  });
function adoptedAlone() {
  const dir = brandedFloor();
  withFloorFont(dir);
  const planned = json(init(dir, ["--starter", "--json", "--dry-run"]));
  assert.equal(planned.route.name, "adopt");
  setUpAlone(dir);
  return dir;
}

test("adopt route: the stylesheet defines the focus ring's width and the rules page names it", () => {
  ringHeld(adoptedAlone());
});

// ---- 3. the repository's own check is green after setup ----------------------------------------

test("a toastless floor in git: the frame the setup lays has its intake row, and the gate says nothing of it", () => {
  const dir = sampleFloor();
  inGit(dir);
  setUpAlone(dir);
  const intake = text(dir, "design/intake.yaml");
  assert.match(intake, /file: src\/components\/app-frame\.tsx/);
  const said = gate(dir);
  assert.doesNotMatch(said.stdout + said.stderr, /app-frame\.tsx/);
});

// The colour a share of `alpha` of `color` paints over `ground`, mixed as a browser mixes it (in
// gamma-encoded sRGB), and its luminance as WCAG reads it: worked out here, not by the plugin.
const encoded = (color) =>
  oklchToLinear(color)
    .map((v) => Math.min(1, Math.max(0, v)))
    .map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
const ratio = (one, other) => {
  const [high, low] = [lum(one), lum(other)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};
function hoverHolds(dir) {
  const css = text(dir, "src/index.css");
  const block = readBlock(css);
  const floor = css.replace(block, "");
  for (const mode of [":root", ".dark"]) {
    const value = (name) => parseColor(readVariable(block, mode, name));
    const ground = encoded(parseColor(readVariable(floor, mode, "--background")));
    const hover = encoded(value("--primary")).map((v, i) => 0.8 * v + 0.2 * ground[i]);
    const said = ratio(encoded(value("--primary-foreground")), hover);
    assert.ok(said >= 4.5, `${mode}: the primary button on hover reads ${said.toFixed(2)}:1`);
  }
}

test("hover: the primary button the floor draws at 80% still reads 4.5:1, from the direction", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  hoverHolds(dir);
});

test("hover: the primary button the floor draws at 80% still reads 4.5:1, from a design file", () => {
  const dir = sampleFloor({ "design/brand.fig": savedFile(SAMPLE) });
  setUpAlone(dir);
  hoverHolds(dir);
});

const FLOOR_SAMPLE = "src/example/ReferenceScreen.tsx";
const blob = (content) =>
  createHash("sha1")
    .update(`blob ${Buffer.byteLength(content)}\0`)
    .update(content)
    .digest("hex");

test("the floor's reference implementation, as repo-setup lays it, is laid again so the plugin's checks pass", () => {
  const original = fixture("floor-reference-screen.tsx.txt");
  assert.equal(blob(original), "37683fac073da083bf7477d1c0d4519744e07a56");
  const dir = sampleFloor({ [FLOOR_SAMPLE]: original });
  setUpAlone(dir);
  const laid = text(dir, FLOOR_SAMPLE);
  assert.notEqual(laid, original);
  // The dialog closes on the answer, the delete column stays in view, the row's button waits.
  assert.match(laid, /<TableActionsHead>/);
  assert.match(laid, /<TableActions>/);
  assert.doesNotMatch(laid, /disabled=\{saving\}/);
  assert.doesNotMatch(laid, /LABELS\.deletingItem/);
  // A sample a person changed is theirs, and stays.
  const edited = `${original}// changed\n`;
  const other = sampleFloor({ [FLOOR_SAMPLE]: edited });
  setUpAlone(other);
  assert.equal(text(other, FLOOR_SAMPLE), edited);
});

// ---- 4. the setup commits everything it writes --------------------------------------------------

test("init --finish commits the files the setup session changed by hand, and names them", () => {
  const dir = sampleFloor();
  const git = inGit(dir);
  setUpAlone(dir);
  // The session mends the floor's sample and writes a line of the wiki during the setup.
  put(dir, "src/pages/List.tsx", `${TABLE_SCREEN}// mended during the setup\n`);
  put(dir, "wiki/log.md", "- 2026-12-04 the design system set up\n");
  const finished = init(dir, ["--finish", "--json"]);
  const said = json(finished);
  assert.equal(git("status", "--porcelain").stdout, "");
  const committed = git("show", "--name-only", "--format=", "HEAD").stdout;
  assert.match(committed, /^src\/pages\/List\.tsx$/m);
  assert.match(committed, /^wiki\/log\.md$/m);
  assert.deepEqual([...said.by_hand].sort(), ["src/pages/List.tsx", "wiki/log.md"]);
});

// ---- 5. the owner's words on how a record opens are applied at once -----------------------------

const LOOKS = JSON.parse(readFileSync(path.join(PLUGIN, "references/layers.json"), "utf8"))
  .layers.find((layer) => layer.id === "patterns")
  .choices.find((choice) => choice.key === "record_panel").options;

test("structure-record of the plugin applies the guide right after it records the owner's words", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  const ran = run("structure-record.mjs", [
    "--target",
    dir,
    "--entity",
    "*",
    "--task",
    "view",
    "--surface",
    "dialog",
    "--mode",
    "read",
    "--said",
    "mở bản ghi trong hộp thoại",
    "--on",
    ON,
  ]);
  assert.equal(ran.status, 0, ran.stderr);
  assert.doesNotMatch(ran.stdout, /run the guide again/);
  assert.match(ran.stdout, /applied/);
  const rows = parseLedger(text(dir, "design/decisions.yaml"));
  const panel = rows.find((row) => row.id === "record-panel");
  assert.match(String(panel?.decision ?? panel?.choice ?? JSON.stringify(panel)), /over/);
  const page = text(dir, "design/patterns/record-sheet.md");
  assert.ok(page.includes(LOOKS.over), "the record sheet's page still says beside");
  assert.ok(!page.includes(LOOKS.beside));
});

// ---- 6. values read from a design file are recorded as read, never as the owner's ---------------

test("a design file outside the repository: its values are recorded as read from it, and not asked", () => {
  const outside = scratch("downloads");
  put(outside, "brand.fig", savedFile(SAMPLE));
  const dir = sampleFloor();
  setUpAlone(dir, ["--design-file", path.join(outside, "brand.fig")]);
  const foundations = JSON.parse(text(dir, "design/blueprint.json")).layers.foundations;
  assert.notEqual(foundations.source, "user");
  assert.equal(foundations.answered, undefined);
  assert.ok(!(foundations.confirmed ?? []).includes("source_color"));
  assert.equal(foundations.read_from, "brand.fig");
  assert.ok(foundations.read.includes("source_color"));
  const row = parseLedger(text(dir, "design/decisions.yaml")).find((r) => r.id === "source-color");
  assert.match(row.note, /read from the design file brand\.fig/);
  assert.doesNotMatch(row.note, /answered by/);
  const sheet = json(run("decide.mjs", ["--target", dir, "--json"]));
  assert.ok(!sheet.questions.some((item) => item.id === "source-color"), "the file answers it");
});

// ---- 7. the owner's defaults of 2026-12-04 reach design/ and code on every route ---------------

function defaultsHeld(dir) {
  const defaults = JSON.parse(text(dir, DEFAULTS)).defaults;
  const owners = defaults.filter((item) => item.source === OWNER);
  assert.deepEqual(owners.map((item) => item.id).sort(), ["list-row", "row-name-colour"]);
  const css = text(dir, "src/index.css");
  for (const item of defaults) {
    assert.ok(css.includes(`${item.token}:`), `${item.id}: ${item.token} is not in the stylesheet`);
    assert.ok(text(dir, RULES).includes(item.use), `${item.id}: the rules page does not name it`);
  }
}

test("defaults: the new route from the recommended direction", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  defaultsHeld(dir);
});

test("defaults: the new route from a design file", () => {
  const outside = scratch("downloads");
  put(outside, "brand.fig", savedFile(SAMPLE));
  const dir = sampleFloor();
  setUpAlone(dir, ["--design-file", path.join(outside, "brand.fig")]);
  defaultsHeld(dir);
});

test("defaults: the adopt route", () => {
  defaultsHeld(adoptedAlone());
});

test("defaults: the upgrade route brings them to a repository set up before them", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  // As a repository set up by an older plugin: no lengths, no defaults, an older stamp.
  const css = text(dir, "src/index.css");
  const start = css.indexOf("/* design-assembly:lengths");
  const end = css.indexOf("/* end design-assembly:lengths */");
  assert.ok(start !== -1 && end !== -1, "the setup wrote no lengths");
  put(dir, "src/index.css", css.slice(0, start) + css.slice(end).replace(/^.*\*\/\n*/, ""));
  rmSync(path.join(dir, DEFAULTS));
  const rules = text(dir, RULES);
  put(dir, RULES, rules.replace(/\n## Lengths and defaults\n[\s\S]*?(?=\n## |$)/, ""));
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  put(dir, "design/tool-stamp.json", pretty({ ...stamp, version: "0.124.0" }));
  put(
    dir,
    "tools/design-assembly/scale.mjs",
    `${text(dir, "tools/design-assembly/scale.mjs")}// older\n`,
  );
  const ran = run("upgrade.mjs", ["--target", dir, "--accept-red-gate", "--json"]);
  assert.equal(ran.status, 0, ran.stderr);
  defaultsHeld(dir);
});

// The plugin keeps the owner's words where its standard is, and the floor's own sample is its own.
test("the defaults name the owner's words they rest on", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  const standard = JSON.parse(own("plugins/design-assembly/references/standard-decisions.json"));
  for (const item of JSON.parse(text(dir, DEFAULTS)).defaults.filter((d) => d.source === OWNER)) {
    assert.ok(standard.sources[OWNER].includes(item.said), `${item.id}: ${item.said}`);
  }
  assert.ok(existsSync(path.join(dir, RULES)));
});
