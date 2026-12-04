// How far a repository reaches the seven parts of «Bản design system» (spec 0025, criteria 2 and
// 3, open questions 3a and 5a): `audit --parts` prints one line a part, each reached (tới), on its
// fallback (lùi) or not reached (chưa tới), with a reason. It reads and writes nothing, its git
// folder included, even in a shallow clone. Every repository here is a throwaway copy: the floor
// this repository is built on, the same with one thing changed, and one with no design folder.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";

import { gatePart, readFacts, releaseParts, PARTS, STATES } from "../scripts/release-parts.mjs";
import { addEntry, RELEASE_NOTES } from "../templates/tools/design-assembly/release-notes.mjs";
import { VERSION } from "../scripts/stamp.mjs";
import {
  cleanup,
  empty,
  git,
  json,
  put,
  ROOT,
  SCRIPTS,
  sha,
  text,
} from "./helpers/core-family.mjs";

after(cleanup);

const AUDIT = path.join(SCRIPTS, "audit.mjs");
const RULES = ".claude/rules/design-assembly.md";
const PACKAGES = "node_modules";
// What the floor of this repository is made of: its design folder, its code, its data model, its
// tests, its copy of the tool, its gate and the rules page the plugin wrote for it.
const FLOOR = [
  "design",
  "src",
  "ontology",
  "tests",
  "tools/design-assembly",
  "mk/design-assembly.mk",
  "mk/design.mk",
  "Makefile",
  "package.json",
  "eslint.config.js",
  "tsconfig.json",
  "DESIGN.md",
  "components.json",
  RULES,
];
// The fallback's three principles, as the machine would propose them: none fixed by the owner.
const PROPOSED = ["dense-and-scannable", "context-stays-in-view", "clear-hierarchy"];
const FIXED = "What the owner fixed before any value";

// The fallback's principles in the blueprint, and the section of the rules page that says them.
function withPrinciples(dir) {
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  blueprint.layers.context.principles = PROPOSED.map((id) => ({ id, source: "proposed" }));
  put(dir, "design/blueprint.json", json(blueprint));
  const named = PROPOSED.map((id) => `\`principle-${id}\``).join(", ");
  put(
    dir,
    RULES,
    `${text(dir, RULES)}\n## ${FIXED}\n\n- In the blueprint but not fixed by the owner, so settling nothing: ${named}.\n`,
  );
}

// The exports of the design ledgers written again in the copy, its packages beside it, as `make
// design-exports` would after a ledger changed: otherwise the gate's export check would fail on the
// change the fixture made.
function exported(dir) {
  const wrote = spawnSync(execPath, ["tools/design-assembly/exports.mjs", "--write"], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.equal(wrote.status, 0, wrote.stderr);
}

// A copy of the floor this repository is built on, with the fallback's three principles, and its
// installed packages beside it: the checks read what the stylesheet imports from them.
function floor({ packages = true, principles = true } = {}) {
  const dir = path.join(empty(), "floor-app");
  for (const item of FLOOR.filter((each) => existsSync(path.join(ROOT, each)))) {
    cpSync(path.join(ROOT, item), path.join(dir, item), { recursive: true });
  }
  if (principles) withPrinciples(dir);
  if (packages && existsSync(path.join(ROOT, PACKAGES))) {
    symlinkSync(path.join(ROOT, PACKAGES), path.join(dir, PACKAGES));
  }
  if (principles) exported(dir);
  return dir;
}

// The repository made a git repository on a main branch, everything in one commit.
function committed(dir, message = "floor") {
  if (!existsSync(path.join(dir, ".git"))) git(dir, "init", "-q", "-b", "main");
  git(dir, "add", "-A", "--", ".", `:!${PACKAGES}`);
  assert.equal(git(dir, "commit", "-q", "-m", message).status, 0);
  return dir;
}

// Every file of a repository with the hash of its bytes, its packages left out; its git folder
// too, unless asked for.
function files(dir, { withGit = false } = {}, at = "") {
  return readdirSync(path.join(dir, at))
    .filter((name) => name !== PACKAGES && (withGit || name !== ".git"))
    .sort()
    .flatMap((name) => {
      const relative = path.posix.join(at, name);
      if (lstatSync(path.join(dir, relative)).isDirectory())
        return [`${relative}/`, ...files(dir, { withGit }, relative)];
      return [`${relative} ${sha(readFileSync(path.join(dir, relative)))}`];
    });
}

// A repository with no design folder at all: a package and a source file.
function bare() {
  const dir = path.join(empty(), "bare-app");
  put(dir, "package.json", json({ name: "bare-app", private: true }));
  put(dir, "src/main.ts", "export {};\n");
  return dir;
}

const run = (...args) => spawnSync(execPath, [AUDIT, ...args], { encoding: "utf8" });
const part = (result, id) => result.parts.find((each) => each.id === id);
const WORDS = Object.values(STATES);

test("the seven parts, in order, each with its name", () => {
  assert.deepEqual(
    PARTS.map((each) => each.id),
    ["P1", "P2", "P3", "P4", "P5", "P6", "P7"],
  );
  assert.deepEqual(WORDS, ["tới", "lùi", "chưa tới"]);
});

test("a repository built from the floor reaches or falls back on every part, none not reached", () => {
  const result = releaseParts(floor());
  assert.equal(result.parts.length, 7);
  for (const each of result.parts) {
    assert.ok(WORDS.includes(each.state), `${each.id}: ${each.state}`);
    assert.notEqual(each.state, STATES.missing, `${each.id}: ${each.reason}`);
    assert.ok(each.reason.length > 0, each.id);
  }
});

test("a fallback says whether the declared list holds it", () => {
  const result = releaseParts(floor());
  for (const each of result.parts.filter((one) => one.state === STATES.fallback)) {
    assert.equal(each.declared, false, each.id);
    assert.match(each.reason, /not declared/, each.id);
  }
});

test("without the rules page, the contract with the builder is not reached", () => {
  const dir = floor();
  rmSync(path.join(dir, RULES));
  const result = releaseParts(dir);
  assert.equal(part(result, "P5").state, STATES.missing);
  assert.match(part(result, "P5").reason, /\.claude\/rules\/design-assembly\.md/);
  // What is decided does not reach the builder either: no part of P1 to P4 is reached.
  for (const id of ["P1", "P2", "P3", "P4"]) {
    assert.notEqual(part(result, id).state, STATES.reached, id);
  }
});

test("a choice of plug the rules page does not read leaves the contract not reached", () => {
  const dir = floor();
  const ledger = text(dir, "design/decisions.yaml");
  put(
    dir,
    "design/decisions.yaml",
    `${ledger.trimEnd()}\n  - id: plug-review\n    layer: governance\n    kind: judgment\n    source: "the owner chose a plug for review"\n`,
  );
  const result = releaseParts(dir);
  assert.equal(part(result, "P5").state, STATES.missing);
  assert.match(part(result, "P5").reason, /plug-review/);
});

test("without a principle, the decisions part is not reached: the fallback's are not written", () => {
  const result = releaseParts(floor({ principles: false }));
  assert.equal(part(result, "P1").state, STATES.missing);
  assert.match(part(result, "P1").reason, /principle/);
});

test("a row with no check and no reason leaves the decisions part not reached", () => {
  const dir = floor();
  put(
    dir,
    "design/decisions.yaml",
    `${text(dir, "design/decisions.yaml").trimEnd()}\n  - id: silent-row\n    layer: components\n    kind: closed\n    source: "a rule nothing holds"\n`,
  );
  const result = releaseParts(dir);
  assert.equal(part(result, "P1").state, STATES.missing);
  assert.match(part(result, "P1").reason, /silent-row/);
});

test("a text colour below contrast leaves the foundations not reached", () => {
  const dir = floor();
  // A last rule of the light theme, so it wins over every earlier one.
  put(
    dir,
    "src/index.css",
    `${text(dir, "src/index.css")}\n:root {\n  --muted-foreground: oklch(0.95 0 0);\n}\n`,
  );
  const result = releaseParts(dir);
  assert.equal(part(result, "P2").state, STATES.missing);
  assert.match(part(result, "P2").reason, /contrast/);
});

test("a typeface in use with no pin leaves the foundations not reached, named", () => {
  const dir = floor();
  rmSync(path.join(dir, "design/sources/geist.json"));
  const result = releaseParts(dir);
  assert.equal(part(result, "P2").state, STATES.missing);
  assert.match(part(result, "P2").reason, /Geist Variable/);
  assert.match(part(result, "P2").reason, /pin/);
});

test("an icon set the library's settings name with no pin leaves the foundations not reached, named", () => {
  const dir = floor();
  rmSync(path.join(dir, "design/sources/lucide-react.json"));
  const result = releaseParts(dir);
  assert.equal(part(result, "P2").state, STATES.missing);
  assert.match(part(result, "P2").reason, /lucide-react/);
  assert.match(part(result, "P2").reason, /pin/);
});

test("a pin that no longer holds what the repository has leaves the foundations not reached", () => {
  const dir = floor();
  // The lockfile says which version the package is pinned at; without it the drift cannot be read.
  cpSync(path.join(ROOT, "package-lock.json"), path.join(dir, "package-lock.json"));
  const row = JSON.parse(text(dir, "design/sources/geist.json"));
  put(dir, "design/sources/geist.json", json({ ...row, pin: { ...row.pin, version: "5.2.0" } }));
  const result = releaseParts(dir);
  assert.equal(part(result, "P2").state, STATES.missing);
  assert.match(part(result, "P2").reason, /design\/sources\/geist\.json/);
  assert.match(part(result, "P2").reason, /pin/);
});

test("with no frame to draw from, the frame part is not reached", () => {
  const dir = floor();
  rmSync(path.join(dir, "src/components/app-frame.tsx"));
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.missing);
  assert.match(part(result, "P3").reason, /frame/);
});

// A page of a template under design/patterns, written as the foundation writes one (spec 0026):
// the kit's eight keys, the unit, and the template's source inside khuon.
function templatePage(name, { unit = "phan-tu", component, file, source, task }) {
  const head = [
    "---",
    `nhom: ${name}`,
    `don_vi: ${unit}`,
    `doi_tuong: The ${name} of every screen.`,
    "khuon:",
    `  ten: ${component}`,
    `  nhap: "${file}"`,
    "  source:",
    ...Object.entries(source).map(([key, value]) => `    ${key}: "${value}"`),
    "nhan_dien:",
    `  - ${file}`,
    "mau_dang_chay:",
    `  tep: ${file}`,
    "khe_bat_buoc: []",
    "cam_ngoai_khuon: []",
    "ngoai_le: []",
    `nhan_viec: ${task}`,
    "---",
    "",
    `The ${name}.`,
    "",
  ];
  return head.join("\n");
}

// The list page of the floor with a source of its own, so that every page names one.
function listWithSource(dir, source) {
  const page = text(dir, "design/patterns/list.md");
  const lines = Object.entries(source).map(([key, value]) => `    ${key}: "${value}"`);
  put(
    dir,
    "design/patterns/list.md",
    page.replace(
      '  nhap: "@/components/ui/typed-table"\n',
      `  nhap: "@/components/ui/typed-table"\n  source:\n${lines.join("\n")}\n`,
    ),
  );
}

// An intake row of the catalogue for a block taken from an outside source.
function catalogued(dir, { name, need, from, file }) {
  put(
    dir,
    `design/intake/${need}.yaml`,
    [
      `name: ${name}`,
      `file: ${file}`,
      `source: ${from}/${name.toLowerCase()}`,
      `from: ${from}`,
      `pin: ${from}@1.0.0`,
      `need: ${need}`,
      "approved: 2026-12-04",
      "approved_by: Owner Of The Sample",
      "",
    ].join("\n"),
  );
}

// The source the owner named, in the tool data.
const namedIn = (dir, registry) => {
  const theme = JSON.parse(text(dir, "design/theme.json"));
  put(
    dir,
    "design/theme.json",
    json({ ...theme, foundation: { ...theme.foundation, named: registry } }),
  );
};

const withRegistry = (dir) => {
  const settings = JSON.parse(text(dir, "components.json"));
  put(
    dir,
    "components.json",
    json({
      ...settings,
      registries: { "@blocks": "https://blocks.example.invalid/r/{name}.json" },
    }),
  );
};

test("a registry with no page naming it leaves the frame part not reached, and says the page is missing", () => {
  const dir = floor();
  withRegistry(dir);
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.missing);
  assert.match(part(result, "P3").reason, /@blocks/);
  assert.match(part(result, "P3").reason, /no page/);
  assert.doesNotMatch(part(result, "P3").reason, /S1/);
});

// A frame of the repository's own: the file that draws every screen draws a region of its own
// around them, here the navigation, and not the plugin's frame.
const OWN_FRAME = [
  "export function App() {",
  "  return (",
  "    <>",
  "      <nav />",
  "      <main />",
  "    </>",
  "  );",
  "}",
  "",
].join("\n");

test("a frame of the repository's own with no page naming it leaves the frame part not reached, and says the page is missing", () => {
  const dir = floor();
  put(dir, "src/App.tsx", OWN_FRAME);
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.missing);
  assert.match(part(result, "P3").reason, /own frame/);
  assert.match(part(result, "P3").reason, /no page/);
  assert.doesNotMatch(part(result, "P3").reason, /S1/);
});

// Spec 0026, test 1.
test("a registry the owner named, with the frame page and a template page naming its blocks, reaches the frame part", () => {
  const dir = floor();
  withRegistry(dir);
  namedIn(dir, "@blocks");
  const named = { kind: "named", registry: "@blocks", pin: "@blocks@1.0.0" };
  put(
    dir,
    "design/patterns/app-frame.md",
    templatePage("app-frame", {
      component: "AppShell",
      file: "src/components/app-shell.tsx",
      task: "Move between the screens of the application",
      source: {
        ...named,
        need: "application-frame",
        block: "AppShell",
        file: "src/components/app-shell.tsx",
      },
    }),
  );
  put(
    dir,
    "design/patterns/record-sheet.md",
    templatePage("record-sheet", {
      component: "RecordSheet",
      file: "src/components/record-sheet.tsx",
      task: "Read one record beside its list",
      source: {
        ...named,
        need: "open-one-record",
        block: "RecordSheet",
        file: "src/components/record-sheet.tsx",
      },
    }),
  );
  listWithSource(dir, { kind: "plugin", need: "table-by-column-type", block: "TypedTable" });
  catalogued(dir, {
    name: "AppShell",
    need: "application-frame",
    from: "@blocks",
    file: "src/components/app-shell.tsx",
  });
  catalogued(dir, {
    name: "RecordSheet",
    need: "open-one-record",
    from: "@blocks",
    file: "src/components/record-sheet.tsx",
  });
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.reached, part(result, "P3").reason);
  assert.match(part(result, "P3").reason, /@blocks/);
  assert.match(part(result, "P3").reason, /frame/);
  assert.match(part(result, "P3").reason, /record sheet/);
  assert.doesNotMatch(part(result, "P3").reason, /S1/);
});

// Spec 0026, test 2.
test("a frame of the repository's own, written on the frame page as running, reaches the frame part", () => {
  const dir = floor();
  put(dir, "src/App.tsx", OWN_FRAME);
  put(
    dir,
    "design/patterns/app-frame.md",
    templatePage("app-frame", {
      component: "App",
      file: "src/App.tsx",
      task: "Move between the screens of the application",
      source: { kind: "running", need: "application-frame", file: "src/App.tsx" },
    }),
  );
  listWithSource(dir, { kind: "running", need: "table-by-column-type" });
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.reached, part(result, "P3").reason);
  assert.match(part(result, "P3").reason, /running/);
  assert.match(part(result, "P3").reason, /src\/App\.tsx/);
  assert.doesNotMatch(part(result, "P3").reason, /S1/);
});

// Spec 0026 after review (case d): a running frame beside a registry the settings declare names
// the registry in the reason, since the running frame stands for it.
test("a running frame beside a declared registry reaches the frame part, and the reason names the registry", () => {
  const dir = floor();
  withRegistry(dir);
  put(dir, "src/App.tsx", OWN_FRAME);
  put(
    dir,
    "design/patterns/app-frame.md",
    templatePage("app-frame", {
      component: "App",
      file: "src/App.tsx",
      task: "Move between the screens of the application",
      source: { kind: "running", need: "application-frame", file: "src/App.tsx" },
    }),
  );
  listWithSource(dir, { kind: "running", need: "table-by-column-type" });
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.reached, part(result, "P3").reason);
  assert.match(part(result, "P3").reason, /@blocks/);
});

// Spec 0026 after review: a page that says the owner named its source, when the owner named
// another, does not reach the frame part.
test("a page naming a source the owner did not name leaves the frame part not reached", () => {
  const dir = floor();
  withRegistry(dir);
  namedIn(dir, "@elsewhere");
  put(
    dir,
    "design/patterns/app-frame.md",
    templatePage("app-frame", {
      component: "AppShell",
      file: "src/components/app-shell.tsx",
      task: "Move between the screens of the application",
      source: {
        kind: "named",
        registry: "@blocks",
        need: "application-frame",
        block: "AppShell",
        file: "src/components/app-shell.tsx",
      },
    }),
  );
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.missing);
  assert.match(part(result, "P3").reason, /@elsewhere/);
});

test("an outside block with no pin and no conform record leaves the components not reached", () => {
  const dir = floor();
  put(
    dir,
    "design/intake/table-from-outside.yaml",
    [
      "name: OutsideTable",
      "file: src/components/item-table.tsx",
      "source: outside-table-block",
      "need: table-from-outside",
      "approved: 2026-11-20",
      "",
    ].join("\n"),
  );
  const result = releaseParts(dir);
  assert.equal(part(result, "P4").state, STATES.missing);
  assert.match(part(result, "P4").reason, /table-from-outside/);
});

test("a rules page with no paths still reaches the builder; one whose front matter breaks does not", () => {
  const dir = floor();
  const page = text(dir, RULES);
  put(dir, RULES, page.replace(/^---\n[\s\S]*?\n---\n/, ""));
  assert.equal(part(releaseParts(dir), "P5").state, STATES.reached);
  put(dir, RULES, page.replace(/^---\n([\s\S]*?)\n---\n/, '---\npaths: ["src/**\n---\n'));
  const broken = part(releaseParts(dir), "P5");
  assert.equal(broken.state, STATES.missing);
  assert.match(broken.reason, /front matter/);
});

test("the gate part is not reached without its step, with a failing check or one never seen failing", () => {
  const unwired = floor();
  rmSync(path.join(unwired, "mk/design-assembly.mk"));
  const away = part(releaseParts(unwired), "P6");
  assert.equal(away.state, STATES.missing);
  assert.match(away.reason, /mk\/design-assembly\.mk/);

  const failing = floor();
  rmSync(path.join(failing, "DESIGN.md"));
  const red = part(releaseParts(failing), "P6");
  assert.equal(red.state, STATES.missing);
  assert.match(red.reason, /design-exports/);

  const dir = floor();
  const facts = readFacts(dir);
  const never = gatePart({
    ...facts,
    checks: {
      ...facts.checks,
      results: [{ id: "never-red", problem: null, seenFailing: false, held: false }],
    },
  });
  assert.equal(never.state, STATES.missing);
  assert.match(never.reason, /never-red/);

  const unread = floor();
  put(unread, "design/theme.json", "{ not json");
  assert.match(part(releaseParts(unread), "P6").reason, /design\/theme\.json is not JSON/);
});

test("a stamp of an older plugin leaves the version part not reached", () => {
  const dir = floor();
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: "0.0.1" }));
  const result = releaseParts(dir);
  assert.equal(part(result, "P7").state, STATES.missing);
  assert.match(part(result, "P7").reason, /0\.0\.1/);
  // The gate is judged with the checks of the plugin installed, and says so.
  assert.match(
    part(result, "P6").reason,
    new RegExp(`installed, ${VERSION.replaceAll(".", "\\.")}`),
  );
});

test("without its copy of the tool, the version part says the folder is missing", () => {
  const dir = floor();
  rmSync(path.join(dir, "tools/design-assembly"), { recursive: true });
  const result = releaseParts(dir);
  assert.equal(part(result, "P7").state, STATES.missing);
  assert.match(part(result, "P7").reason, /tools\/design-assembly is missing/);
});

test("a stamp never upgraded is reached; an upgrade with no entry in the release notes is not, and names the step", () => {
  const fresh = committed(floor());
  const kept = part(releaseParts(fresh), "P7");
  assert.equal(kept.state, STATES.reached);
  assert.match(kept.reason, /no upgrade yet/);

  const dir = floor();
  rmSync(path.join(dir, RELEASE_NOTES), { force: true });
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: "0.100.0" }));
  committed(dir, "older plugin");
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: VERSION }));
  committed(dir, "upgrade");
  const upgraded = part(releaseParts(dir), "P7");
  assert.equal(upgraded.state, STATES.missing);
  assert.match(upgraded.reason, new RegExp(`0\\.100\\.0 to ${VERSION.replaceAll(".", "\\.")}`));
  assert.match(upgraded.reason, /release-notes\.md/);
});

test("criterion 10: an upgraded repository with an entry for each step of its stamp reaches the version part; a step with none is named", () => {
  const dir = floor();
  rmSync(path.join(dir, RELEASE_NOTES), { force: true });
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  for (const version of ["0.76.0", "0.118.0"]) {
    put(dir, "design/tool-stamp.json", json({ ...stamp, version }));
    committed(dir, version);
  }
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: VERSION }));
  const note = (from, to) => ({
    on: "2026-12-04",
    title: `upgraded from ${from} to ${to}`,
    plugin: to,
    marker: { kind: "upgrade", from, to },
  });
  // One step written, one missing.
  put(dir, RELEASE_NOTES, addEntry(null, note("0.118.0", VERSION)));
  committed(dir, "upgrade");
  const half = part(releaseParts(dir), "P7");
  assert.equal(half.state, STATES.missing);
  assert.match(half.reason, /0\.76\.0 to 0\.118\.0/);
  put(dir, RELEASE_NOTES, addEntry(text(dir, RELEASE_NOTES), note("0.76.0", "0.118.0")));
  committed(dir, "the earlier step");
  const whole = part(releaseParts(dir), "P7");
  assert.equal(whole.state, STATES.reached, whole.reason);
  assert.match(whole.reason, /release 2|2 entries/);
});

test("criterion 8: a row that says what it serves has a reason, as a note does", () => {
  const dir = floor();
  put(
    dir,
    "design/decisions.yaml",
    `${text(dir, "design/decisions.yaml").trimEnd()}\n  - id: served-row\n    layer: components\n    kind: closed\n    source: "a rule nothing holds"\n    serves: "a person finds the same control in the same place"\n`,
  );
  const result = releaseParts(dir);
  assert.doesNotMatch(part(result, "P1").reason, /served-row/);
});

test("a repository with no design folder says what each part lacks", () => {
  const result = releaseParts(bare());
  const lacks = {
    P1: /design\/decisions\.yaml/,
    P2: /design\/tokens\.json/,
    P3: /frame/,
    P4: /design\/component-registry\.json/,
    P5: /\.claude\/rules\/design-assembly\.md/,
    P6: /tools\/design-assembly/,
    P7: /design\/tool-stamp\.json/,
  };
  for (const [id, said] of Object.entries(lacks)) {
    assert.equal(part(result, id).state, STATES.missing, id);
    assert.match(part(result, id).reason, said, id);
  }
});

// Tracked files whose time changed and whose bytes did not: git would refresh its index for them.
function touched(dir, names) {
  const later = new Date(Date.now() + 60_000);
  for (const name of names) utimesSync(path.join(dir, name), later, later);
}

test("the command prints seven lines, ends with 0 and writes nothing, its git folder included", () => {
  // On a branch past main, with tracked files touched, so a comparison with main would refresh the
  // index if it were let.
  const branched = committed(floor());
  git(branched, "checkout", "-q", "-b", "feat");
  touched(branched, ["design/tokens.json", "src/App.tsx", "design/decisions.yaml"]);
  for (const dir of [branched, bare()]) {
    const before = files(dir, { withGit: true });
    const said = run("--target", dir, "--parts");
    assert.equal(said.status, 0, said.stderr);
    const lines = said.stdout.trimEnd().split("\n");
    assert.equal(lines.length, 7, said.stdout);
    lines.forEach((line, index) =>
      assert.match(line, new RegExp(`^P${index + 1} (tới|lùi|chưa tới) — .+$`)),
    );
    const data = run("--target", dir, "--parts", "--json");
    assert.equal(data.status, 0, data.stderr);
    const parsed = JSON.parse(data.stdout);
    assert.equal(parsed.parts.length, 7);
    assert.deepEqual(files(dir, { withGit: true }), before);
  }
});

test("in a shallow clone nothing is fetched: the git folder, its refs and files stay as they were", () => {
  const origin = committed(floor({ packages: false }));
  git(origin, "checkout", "-q", "-b", "feature");
  put(origin, "src/extra.ts", "export {};\n");
  committed(origin, "feature");
  const clone = path.join(empty(), "shallow-app");
  const cloned = spawnSync(
    "git",
    ["clone", "-q", "--depth", "1", "--branch", "feature", `file://${origin}`, clone],
    { encoding: "utf8" },
  );
  assert.equal(cloned.status, 0, cloned.stderr);
  const refs = () => git(clone, "for-each-ref", "--format=%(refname) %(objectname)").stdout;
  const before = { refs: refs(), files: files(clone, { withGit: true }) };
  const said = run("--target", clone, "--parts");
  assert.equal(said.status, 0, said.stderr);
  assert.deepEqual({ refs: refs(), files: files(clone, { withGit: true }) }, before);
});

test("in a partial clone no object is fetched: the git folder, its refs and files stay as they were", () => {
  // The stamp was upgraded on the branch, so its older version is a blob the clone left out.
  const origin = floor({ packages: false });
  const stamp = JSON.parse(text(origin, "design/tool-stamp.json"));
  put(origin, "design/tool-stamp.json", json({ ...stamp, version: "0.100.0" }));
  committed(origin);
  git(origin, "config", "uploadpack.allowFilter", "true");
  git(origin, "checkout", "-q", "-b", "feature");
  put(origin, "design/tool-stamp.json", json({ ...stamp, version: VERSION }));
  committed(origin, "upgrade");
  const clone = path.join(empty(), "partial-app");
  const cloned = spawnSync(
    "git",
    ["clone", "-q", "--filter=blob:none", "--branch", "feature", `file://${origin}`, clone],
    { encoding: "utf8" },
  );
  assert.equal(cloned.status, 0, cloned.stderr);
  const refs = () => git(clone, "for-each-ref", "--format=%(refname) %(objectname)").stdout;
  const before = { refs: refs(), files: files(clone, { withGit: true }) };
  const said = run("--target", clone, "--parts");
  assert.equal(said.status, 0, said.stderr);
  assert.deepEqual({ refs: refs(), files: files(clone, { withGit: true }) }, before);
  // What the clone does not hold is not claimed: the version part is not reached.
  assert.match(said.stdout, /^P7 chưa tới — .*cannot be told/m);
});

test("a path that is not a repository ends with 2 and prints no answer", () => {
  const file = path.join(empty(), "not-a-folder.txt");
  writeFileSync(file, "x\n");
  const said = run("--target", file, "--parts");
  assert.equal(said.status, 2);
  assert.equal(said.stdout, "");
  assert.match(said.stderr, /not a folder/);
});

test("the parts are asked alone: no document, no list of every decision beside them", () => {
  const dir = bare();
  for (const extra of [["--all"], ["--out", path.join(empty(), "out")]]) {
    const said = run("--target", dir, "--parts", ...extra);
    assert.equal(said.status, 2, extra.join(" "));
    assert.equal(said.stdout, "");
    assert.match(said.stderr, /--parts/);
  }
});
