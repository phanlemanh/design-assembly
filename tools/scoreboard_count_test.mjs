// The counting commands of the scoreboard (spec 0022, criteria 3 and 4): M1 counts the silent
// decisions a build of a screen added, M3 the design questions it cost the owner. Each test builds
// its own sample repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_count_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { countQuestions, countSilent } from "./scoreboard_count.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const git = (dir, ...args) => {
  const run = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout.trim();
};
const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    if (text === null) {
      rmSync(path.join(dir, name), { force: true });
      continue;
    }
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(
      path.join(dir, name),
      typeof text === "string" ? text : JSON.stringify(text, null, 2),
    );
  }
};
const repo = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-count-"));
  made.push(dir);
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "sample@example.invalid");
  git(dir, "config", "user.name", "Sample");
  return dir;
};
const commit = (dir, files) => {
  write(dir, files);
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "--allow-empty", "-m", "step");
  return git(dir, "rev-parse", "HEAD");
};

// The ledgers of branch P: a token for colours, a registry with one component, a behaviours page
// that tells the loading state, and the required states.
const LEDGERS = {
  "design/tokens.json": {
    color: { primary: { value: "oklch(0.5 0.1 250)" } },
    radius: { md: "6px" },
  },
  "design/component-registry.json": {
    version: "2",
    components: [{ name: "Button", category: "component", file: "src/components/ui/button.tsx" }],
  },
  "design/behaviors.md":
    "# Hành vi\n\n## Trạng thái\n\n- **Đang tải (loading):** hiện khung.\n- **Không tìm thấy (no results):** mời xoá bộ lọc.\n",
  "design/states.json": { version: 1, required: ["loading"], exempt: {} },
};
const APP = {
  "src/screens.ts": 'export const SCREENS = [\n  { path: "/", states: [{ name: "ready" }] },\n];\n',
  "src/old.tsx": 'export const Old = () => <div style={{ color: "#000000" }} />;\n',
};

// What a build of the screen «archive» adds, with a known number of each kind planted:
// raw values 3 (an arbitrary value, a palette colour, a hex colour), unregistered components 2
// (Fancy, used twice, and Widget), untold states 1 (archived).
const PLANTED = {
  "src/archive.tsx": [
    'import { Button } from "@/components/ui/button";',
    "export function ArchiveScreen() {",
    "  return (",
    '    <section className="p-[13px] bg-red-500">',
    '      <h1 style={{ color: "#ff0000" }}>Archive</h1>',
    "      <Button>Go</Button>",
    "      <Fancy />",
    "      <Fancy />",
    "      <Widget.Root />",
    "      <></>",
    "    </section>",
    "  );",
    "}",
    "",
  ].join("\n"),
  "src/screens.ts": [
    "export const SCREENS = [",
    '  { path: "/", states: [{ name: "ready" }] },',
    '  { path: "/archive", states: [{ name: "ready" }, { name: "loading" }, { name: "no-results" }, { name: "archived" }] },',
    "];",
    "",
  ].join("\n"),
};
// The same screen built with nothing silent.
const CLEAN = {
  "src/archive.tsx": [
    'import { Button } from "@/components/ui/button";',
    "export function ArchiveScreen() {",
    '  return <section className="bg-primary p-4"><Button>Go</Button></section>;',
    "}",
    "",
  ].join("\n"),
  "src/screens.ts": [
    "export const SCREENS = [",
    '  { path: "/", states: [{ name: "ready" }] },',
    '  { path: "/archive", states: [{ name: "ready" }, { name: "loading" }] },',
    "];",
    "",
  ].join("\n"),
};

const KINDS = ["raw-value", "unregistered-component", "untold-state"];
const counts = (result) =>
  Object.fromEntries(KINDS.map((kind) => [kind, result.kinds[kind].count]));

test("M1 counts each planted silent decision by its kind, and only what the build added", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, PLANTED);
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(counts(result), {
    "raw-value": 3,
    "unregistered-component": 2,
    "untold-state": 1,
  });
  assert.equal(result.machine, 6);
  assert.deepEqual(result.kinds["unregistered-component"].found.map((f) => f.what).sort(), [
    "Fancy",
    "Widget",
  ]);
  assert.deepEqual(
    result.kinds["untold-state"].found.map((f) => f.what),
    ["archived"],
  );
  // The colour of src/old.tsx was there before the build: it is not this screen's decision.
  assert.ok(!result.kinds["raw-value"].found.some((f) => f.file === "src/old.tsx"));
  for (const found of result.kinds["raw-value"].found)
    assert.match(found.file, /^src\/archive\.tsx$/);
});

test("M1 counts 0 of each kind on a build with nothing silent", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, CLEAN);
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(counts(result), {
    "raw-value": 0,
    "unregistered-component": 0,
    "untold-state": 0,
  });
  assert.equal(result.machine, 0);
});

test("a kind with no ledger to compare with is not compared, never counted as 0", () => {
  const dir = repo();
  const base = commit(dir, { ...APP, "design/behaviors.md": LEDGERS["design/behaviors.md"] });
  const head = commit(dir, PLANTED);
  const result = countSilent({ repo: dir, base, head });
  assert.equal(result.kinds["raw-value"].count, undefined);
  assert.match(result.kinds["raw-value"].not_compared, /design\/tokens\.json/);
  assert.equal(result.kinds["unregistered-component"].count, undefined);
  assert.match(result.kinds["unregistered-component"].not_compared, /component-registry/);
  assert.equal(result.kinds["untold-state"].count, 1);
  // The total is of what was compared, and says what was not.
  assert.equal(result.machine, 1);
  assert.deepEqual(result.not_compared.sort(), [
    "raw-value",
    "structure-cell-against-row",
    "structure-cell-without-row",
    "unregistered-component",
  ]);
});

test("what the machine leaves to the reviewer is named: only what the builder declared, since definition 5", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, CLEAN);
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(result.reviewer, ["self-declared"]);
});

test("the control branch is measured against the ledgers of branch P", () => {
  const withPlugin = repo();
  commit(withPlugin, { ...LEDGERS, ...APP });
  const control = repo();
  const base = commit(control, APP);
  const head = commit(control, PLANTED);
  const alone = countSilent({ repo: control, base, head });
  assert.deepEqual(alone.not_compared.sort(), [
    "raw-value",
    "structure-cell-against-row",
    "structure-cell-without-row",
    "unregistered-component",
    "untold-state",
  ]);
  const against = countSilent({ repo: control, base, head, ledgers: withPlugin });
  assert.deepEqual(counts(against), {
    "raw-value": 3,
    "unregistered-component": 2,
    "untold-state": 1,
  });
});

test("a range that git cannot read is refused, not counted as 0", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  assert.throws(
    () => countSilent({ repo: dir, base, head: "no-such-revision" }),
    /no-such-revision/,
  );
});

// The waiting list and the ledger of a sample repository, built in two screens.
const question = (id, item) => ({
  id,
  group: "B. Câu chờ",
  question: `Câu ${id}`,
  recommendation: "Giữ",
  basis: "mẫu",
  ...(item ? { item } : {}),
});
const ledger = (rows) =>
  [
    "version: 1",
    "decisions:",
    ...rows.flatMap(([id, note]) => [
      `  - id: ${id}`,
      "    layer: patterns",
      "    kind: judgment",
      ...(note ? [`    note: "${note}"`] : []),
    ]),
    "",
  ].join("\n");

test("M3 counts the questions each screen's build cost, and a repository's own questions count for none", () => {
  const dir = repo();
  const start = commit(dir, {
    "design/waiting/A1.json": question("A1", "decision:typeface"),
    "design/decisions.yaml": ledger([
      ["typeface", "the guide proposed it; the owner has not confirmed it"],
    ]),
  });
  const listDone = commit(dir, {
    "design/waiting/W1.json": question("W1", "screen:list:empty-action"),
    "design/waiting/W2.json": question("W2", "decision:color-roles"),
    "design/waiting/W3.json": question("W3", "screen:create:title"),
    "design/decisions.yaml": ledger([
      ["typeface", "the guide proposed it; the owner has not confirmed it"],
      ["row-density", "the guide proposed it; the owner has not confirmed it"],
      ["focus-ring", "answered by Sample on 2026-12-02"],
    ]),
  });
  const createDone = commit(dir, { "design/waiting/W4.json": question("W4") });
  const result = countQuestions({
    repo: dir,
    definition: 2,
    builds: [
      { screen: "list", base: start, head: listDone },
      { screen: "create", base: listDone, head: createDone },
    ],
  });
  const of = (id) => result.screens.find((s) => s.screen === id);
  assert.equal(of("list").count, 3);
  assert.deepEqual(of("list").questions.sort(), ["W1", "W2", "decision:row-density"]);
  // A question that names another screen counts for that screen, whichever build asked it.
  assert.equal(of("create").count, 2);
  assert.deepEqual(of("create").questions.sort(), ["W3", "W4"]);
  assert.deepEqual(result.repo_level.sort(), ["A1", "decision:typeface"]);
});

test("M3 by definition 3: a screens: question and one waiting before every build are repository-level, counted for no build", () => {
  const dir = repo();
  const start = commit(dir, {
    "design/waiting/A1.json": question("A1"),
    "design/waiting/A2.json": question("A2", "screens:principles"),
  });
  const listDone = commit(dir, {
    "design/waiting/W1.json": question("W1", "screen:list:empty-action"),
    "design/waiting/L1.json": question("L1", "screens:layout:repository"),
    "design/waiting/W2.json": question("W2"),
  });
  const createDone = commit(dir, {
    "design/waiting/L2.json": question("L2", "screens:layout:list+create"),
    "design/waiting/W3.json": question("W3", "screen:create:title"),
  });
  const builds = [
    { screen: "list", base: start, head: listDone },
    { screen: "create", base: listDone, head: createDone },
  ];
  const three = countQuestions({ repo: dir, builds, definition: 3 });
  const of = (result, id) => result.screens.find((s) => s.screen === id);
  assert.equal(three.definition, 3);
  assert.deepEqual(of(three, "list").questions.sort(), ["W1", "W2"]);
  assert.deepEqual(of(three, "create").questions.sort(), ["W3"]);
  assert.deepEqual(three.repo_level.sort(), ["A1", "A2", "L1", "L2"]);
  // Definition 2, for the runs that name it, counts a screens: question for the build that asked it.
  const two = countQuestions({ repo: dir, builds, definition: 2 });
  assert.deepEqual(of(two, "list").questions.sort(), ["L1", "W1", "W2"]);
  assert.deepEqual(of(two, "create").questions.sort(), ["L2", "W3"]);
  assert.deepEqual(two.repo_level.sort(), ["A1", "A2"]);
  assert.throws(() => countQuestions({ repo: dir, builds }), /definition version/);
  assert.throws(() => countQuestions({ repo: dir, builds, definition: 4 }), /definition version/);
});

test("M3 counts 0 for a build that asked nothing, and keeps the order of building", () => {
  const dir = repo();
  const start = commit(dir, { "design/waiting/A1.json": question("A1") });
  const first = commit(dir, { "design/waiting/W1.json": question("W1") });
  const second = commit(dir, { "src/x.ts": "export const x = 1;\n" });
  const result = countQuestions({
    repo: dir,
    definition: 2,
    builds: [
      { screen: "list", base: start, head: first },
      { screen: "edit", base: first, head: second },
    ],
  });
  assert.deepEqual(
    result.screens.map((s) => [s.screen, s.count]),
    [
      ["list", 1],
      ["edit", 0],
    ],
  );
});

test("M3 says so when the repository keeps no waiting list, instead of counting 0", () => {
  const dir = repo();
  const start = commit(dir, { "src/a.ts": "export const a = 1;\n" });
  const done = commit(dir, { "src/b.ts": "export const b = 1;\n" });
  const result = countQuestions({
    repo: dir,
    definition: 2,
    builds: [{ screen: "list", base: start, head: done }],
  });
  assert.equal(result.screens[0].count, undefined);
  assert.match(result.screens[0].not_compared, /design\/waiting/);
});

// What a real React and Tailwind build adds that is not a silent decision.
const NOT_SILENT = {
  "src/archive.tsx": [
    'import { Button } from "@/components/ui/button";',
    "const id = <T extends object>(v: T) => v;",
    "const useOne = <Item,>(v: Item) => v;",
    "export function ArchiveScreen() {",
    "  return (",
    '    <section className="data-[state=open]:bg-primary text-[var(--accent)] aria-[busy=true]:opacity-50">',
    '      {/* <Old style={{ color: "#123456" }} /> */}',
    '      <a href="#add" style={{ width: "100%", zIndex: 10, flex: 1 }}>Add</a> {/* fixes #123 */}',
    '      <div style={{ background: "hsl(var(--primary))" }} /> // was #abcdef',
    "      <Button>Go</Button>",
    "    </section>",
    "  );",
    "}",
    "",
  ].join("\n"),
  "src/index.css": ":root {\n  --brand: oklch(0.6 0.1 250);\n}\n@media (min-width: 768px) {\n}\n",
  "src/archive.test.tsx": 'test("x", () => <Probe style={{ color: "#ff0000" }} />);\n',
};

test("M1 does not count variants, tokens, anchors, comments, type parameters or token definitions", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, NOT_SILENT);
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(result.kinds["raw-value"].found, []);
  assert.deepEqual(result.kinds["unregistered-component"].found, []);
});

test("M1 counts a component tag whose name ends the line, its props on the lines below", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "src/archive.tsx": [
      "export function ArchiveScreen() {",
      "  return (",
      "    <AddItemDialog",
      '      title="Add"',
      "    />",
      "  );",
      "}",
      "",
    ].join("\n"),
  });
  const found = countSilent({ repo: dir, base, head }).kinds["unregistered-component"].found;
  assert.deepEqual(
    found.map((f) => `${f.what} ${f.line}`),
    ["AddItemDialog 3"],
  );
});

test("M1 still sees a length or a spacing number written into a style", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "src/archive.tsx":
      'export const A = () => <div style={{ padding: 12, marginTop: "8px" }} />;\n',
  });
  const found = countSilent({ repo: dir, base, head }).kinds["raw-value"].found;
  assert.deepEqual(
    found.map((f) => f.value),
    ["12", "8px"],
  );
});

test("M1 sees a hex colour after a space, as in a css shorthand", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "src/archive.css": ".box {\n  border: 1px solid #ccc;\n  box-shadow: 0 0 4px #000;\n}\n",
  });
  const found = countSilent({ repo: dir, base, head }).kinds["raw-value"].found;
  assert.deepEqual(
    found.map((f) => f.value),
    ["1px", "#ccc", "4px", "#000"],
  );
});

test("each count names its file and line", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, PLANTED);
  const result = countSilent({ repo: dir, base, head });
  const where = (kind) => result.kinds[kind].found.map((f) => `${f.file}:${f.line}`);
  assert.deepEqual(where("raw-value"), [
    "src/archive.tsx:4",
    "src/archive.tsx:4",
    "src/archive.tsx:5",
  ]);
  assert.deepEqual(where("unregistered-component"), ["src/archive.tsx:7", "src/archive.tsx:9"]);
  assert.deepEqual(where("untold-state"), ["src/screens.ts:3"]);
});

test("a state that was there before the build is not counted when its line is rewritten", () => {
  const dir = repo();
  const base = commit(dir, {
    ...LEDGERS,
    ...APP,
    "src/screens.ts":
      'export const SCREENS = [{ path: "/", states: [{ name: "ready" }, { name: "archived" }] }];\n',
  });
  const head = commit(dir, {
    "src/screens.ts":
      'export const SCREENS = [{ path: "/", states: [{ name: "ready" }, { name: "archived" }, { name: "pinned" }] }];\n',
  });
  const found = countSilent({ repo: dir, base, head }).kinds["untold-state"].found;
  assert.deepEqual(
    found.map((f) => f.what),
    ["pinned"],
  );
});

test("a copy not checked out at the end of the build is refused: its ledgers would not be the build's", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, PLANTED);
  commit(dir, { "src/later.ts": "export const later = 1;\n" });
  assert.throws(() => countSilent({ repo: dir, base, head }), /not checked out/);
});

const cli = (...args) =>
  spawnSync(process.execPath, [path.join(import.meta.dirname, "scoreboard_count.mjs"), ...args], {
    encoding: "utf8",
  });

test("the command prints JSON and ends with 0, or says why and ends with 2", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  git(dir, "tag", "v1.0");
  commit(dir, PLANTED);
  const ok = cli("m1", "--repo", dir, "--range", "v1.0..HEAD");
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(JSON.parse(ok.stdout).machine, 6);
  const wrong = cli("m1", "--repo", dir, "--range", `${base}..nowhere`);
  assert.equal(wrong.status, 2);
  assert.match(wrong.stderr, /nowhere/);
  assert.equal(cli("m1", "--repo", dir, "--range", "HEAD").status, 2);
  assert.equal(cli("m3", "--repo", dir).status, 2);
  const broken = repo();
  const from = commit(broken, { ...LEDGERS, ...APP });
  commit(broken, { ...PLANTED, "design/component-registry.json": "{ not json" });
  const unread = cli("m1", "--repo", broken, "--range", `${from}..HEAD`);
  assert.equal(unread.status, 2);
  assert.match(unread.stderr, /component-registry\.json cannot be read/);
});

test("M3: a slot with colons, a screen that is not measured, a folded note, a screen given twice", () => {
  const dir = repo();
  const start = commit(dir, { "design/waiting/A1.json": question("A1") });
  const done = commit(dir, {
    "design/waiting/W1.json": question("W1", "screen:create:row:actions"),
    "design/waiting/W2.json": question("W2", "screen:settings:title"),
    "design/decisions.yaml": [
      "version: 1",
      "decisions:",
      "  - id: density",
      "    note: >",
      "      the guide proposed it;",
      "      the owner has not confirmed it",
      "",
    ].join("\n"),
  });
  const later = commit(dir, { "src/x.ts": "export const x = 1;\n" });
  const result = countQuestions({
    repo: dir,
    definition: 2,
    builds: [
      { screen: "list", base: start, head: done },
      { screen: "create", base: done, head: later },
    ],
  });
  const of = (id) => result.screens.find((s) => s.screen === id);
  // W2 names a screen this run does not measure: it counts for the build that asked it.
  assert.deepEqual(of("list").questions.sort(), ["W2", "decision:density"]);
  assert.deepEqual(of("create").questions, ["W1"]);
  assert.throws(
    () =>
      countQuestions({
        repo: dir,
        definition: 2,
        builds: [
          { screen: "list", base: start, head: done },
          { screen: "list", base: done, head: later },
        ],
      }),
    /given twice/,
  );
});

// ---- the counter strikes by itself what the reviewer of the baseline struck by rule (item 26.6) ----
// The rules are those of the independent review of run 2026-12-03-baseline (L1 to L5, L9); the
// count before the strikes stays as the definition's `how` reads it (`counted`), so deviation-counted
// keeps its meaning, and each strike names its rule and why.

const struckOf = (result, kind) =>
  Object.fromEntries((result.kinds[kind].struck ?? []).map((s) => [s.what, s.rule]));

test("M1 strikes the code of the base library (components/ui/) and the parts of a compound component (L1, L2)", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "src/components/ui/sheet.tsx": [
      'import * as SheetPrimitive from "@radix-ui/react-dialog";',
      'export const SheetOverlay = () => <SheetPrimitive.Overlay className="bg-black/50" />;',
      "",
    ].join("\n"),
    "src/archive.tsx": [
      'import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";',
      "export function ArchiveScreen() {",
      "  return (",
      "    <Sheet>",
      "      <SheetContent>",
      "        <SheetHeader />",
      "      </SheetContent>",
      "    </Sheet>",
      "  );",
      "}",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  const raw = result.kinds["raw-value"];
  assert.equal(raw.counted, 1);
  assert.equal(raw.count, 0);
  assert.equal(raw.struck[0].rule, "L1");
  const components = result.kinds["unregistered-component"];
  assert.equal(components.counted, 4);
  assert.deepEqual(
    components.found.map((f) => f.what),
    ["Sheet"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {
    SheetPrimitive: "L1",
    SheetContent: "L2",
    SheetHeader: "L2",
  });
  assert.equal(result.machine, 1);
  assert.equal(result.machine_counted, 5);
});

// The ledgers of a repository that pinned an icon set and a registry source, and whose behaviours
// page names the component every action goes through.
const PINNED = {
  ...LEDGERS,
  "design/behaviors.md":
    "# Hành vi\n\n- **Đang tải (loading):** hiện khung.\n- **Bộ nút theo quyền:** Mỗi nút thao tác đi qua `PermittedAction`.\n",
  "design/sources/lucide-react.json": {
    version: 1,
    id: "lucide-react",
    kind: "icon-set",
    module: "lucide-react",
    pin: { package: "lucide-react", version: "1.0.0" },
  },
  "design/sources/reui.json": {
    version: 1,
    id: "reui",
    plug: "reui",
    folder: "src/components/reui",
    pin: { files: [{ file: "frame.json" }, { file: "badge.json" }] },
  },
};

test("M1 strikes what traces to a ledger row: a pinned icon, a component of a pinned source, one the behaviours page requires (L3)", () => {
  const dir = repo();
  const base = commit(dir, { ...PINNED, ...APP });
  const head = commit(dir, {
    "src/orders.tsx": [
      'import { CheckIcon, PackageIcon } from "lucide-react";',
      'import { Frame, FramePanel } from "@/components/ui/reui/frame";',
      'import { PermittedAction } from "@/lib/permitted-action";',
      "const ICONS = { orders: PackageIcon } as const;",
      "export function Orders({ kind }: { kind: keyof typeof ICONS }) {",
      "  const Icon = ICONS[kind];",
      "  return (",
      "    <Frame>",
      "      <FramePanel>",
      "        <CheckIcon />",
      "        <Icon />",
      "        <PermittedAction />",
      "        <Fancy />",
      "      </FramePanel>",
      "    </Frame>",
      "  );",
      "}",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Fancy"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {
    Frame: "L3",
    FramePanel: "L2",
    CheckIcon: "L3",
    Icon: "L3",
    PermittedAction: "L3",
  });
});

test("M1 strikes what is not the build's choice: a tag the file drew before the build, a component the repository had (L4)", () => {
  const dir = repo();
  const since = commit(dir, {
    ...LEDGERS,
    ...APP,
    "src/App.tsx": "export function App({ Screen }) {\n  return <Screen />;\n}\n",
    "src/kit/Panel.tsx": "export function Panel() {\n  return <div />;\n}\n",
  });
  const base = commit(dir, {
    "src/earlier.tsx": "export function Earlier() {\n  return <div />;\n}\n",
  });
  const head = commit(dir, {
    "src/App.tsx": [
      "export function App({ Screen }) {",
      "  const shown = <Screen />;",
      "  return <main>{shown}</main>;",
      "}",
      "",
    ].join("\n"),
    "src/archive.tsx": [
      'import { Panel } from "./kit/Panel";',
      'import { Earlier } from "./earlier";',
      "export const Archive = () => (\n  <>\n    <Panel />\n    <Earlier />\n    <Fresh />\n  </>\n);\n",
    ].join("\n"),
  });
  // The repository as the run took it: what an earlier build of the run made is still this run's.
  const result = countSilent({ repo: dir, base, head, since });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Earlier", "Fresh"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), { Screen: "L4", Panel: "L4" });
  // Without --since, the base of the build's range stands for it.
  const alone = countSilent({ repo: dir, base, head });
  assert.deepEqual(
    alone.kinds["unregistered-component"].found.map((f) => f.what),
    ["Fresh"],
  );
});

test("M1 keeps a component the build defined anew, though an older file had one of that name (not L4)", () => {
  const dir = repo();
  const since = commit(dir, {
    ...LEDGERS,
    ...APP,
    "src/example/Reference.tsx":
      "function Notice() {\n  return <p />;\n}\nexport const Reference = () => <Notice />;\n",
  });
  const head = commit(dir, {
    "src/components/States.tsx": "export function Notice() {\n  return <aside />;\n}\n",
    "src/list/ListScreen.tsx":
      'import { Notice } from "@/components/States";\nexport const ListScreen = () => <Notice />;\n',
  });
  const result = countSilent({ repo: dir, base: since, head, since });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Notice"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

test("M1 strikes a state the behaviours page tells in its own form, **Detail:** (L5)", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "design/behaviors.md": `${LEDGERS["design/behaviors.md"]}- **Detail:** the record opens beside the list.\n`,
    "src/screens.ts": [
      "export const SCREENS = [",
      '  { path: "/", states: [{ name: "ready" }, { name: "detail" }, { name: "archived" }] },',
      "];",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  const states = result.kinds["untold-state"];
  assert.equal(states.counted, 2);
  assert.deepEqual(
    states.found.map((f) => f.what),
    ["archived"],
  );
  assert.deepEqual(struckOf(result, "untold-state"), { detail: "L5" });
});

// A monorepo: the code under apps/ and packages/, the plugin's ledgers in packages/ui/design/.
const MONOREPO = {
  "package.json": { name: "mono", private: true, workspaces: ["apps/*", "packages/*"] },
  "packages/ui/design/tokens.json": LEDGERS["design/tokens.json"],
  "packages/ui/design/component-registry.json": LEDGERS["design/component-registry.json"],
  "packages/ui/design/waiting/repo-declares.json": question("repo-declares"),
  "apps/web/app/page.tsx": "export default function Page() {\n  return <main />;\n}\n",
};

test("M1 and M3 read a monorepo: the code under apps/ and packages/, the ledgers and waiting list where the repository keeps them", () => {
  const dir = repo();
  const base = commit(dir, MONOREPO);
  const head = commit(dir, {
    "apps/web/app/archive/page.tsx": [
      "export default function Archive() {",
      '  return <section className="bg-red-500"><Fancy /></section>;',
      "}",
      "",
    ].join("\n"),
    "apps/web/test/archive.dom.tsx": 'test("x", () => <Probe className="bg-red-500" />);\n',
    "packages/ui/design/waiting/W1.json": question("W1"),
  });
  const silent = countSilent({ repo: dir, base, head });
  assert.equal(silent.kinds["raw-value"].count, 1);
  assert.deepEqual(
    silent.kinds["unregistered-component"].found.map((f) => `${f.file} ${f.what}`),
    ["apps/web/app/archive/page.tsx Fancy"],
  );
  const asked = countQuestions({
    repo: dir,
    definition: 3,
    builds: [{ screen: "archive", base, head }],
  });
  assert.deepEqual(asked.screens[0].questions, ["W1"]);
  assert.deepEqual(asked.repo_level, ["repo-declares"]);
});

test("M3 does not count the declared list (kind chosen) as a question: it is struck by name (L9)", () => {
  const dir = repo();
  const start = commit(dir, { "design/waiting/A1.json": question("A1") });
  const done = commit(dir, {
    "design/waiting/chosen-list-1.json": {
      id: "chosen-list-1",
      kind: "chosen",
      item: "chosen:list",
      choices: [],
    },
    "design/waiting/W1.json": question("W1", "screen:list:title"),
  });
  const result = countQuestions({
    repo: dir,
    definition: 3,
    builds: [{ screen: "list", base: start, head: done }],
  });
  const [list] = result.screens;
  assert.equal(list.count, 1);
  assert.deepEqual(list.questions, ["W1"]);
  assert.deepEqual(list.struck, [
    { id: "chosen-list-1", rule: "L9", why: "a declared list (kind chosen) is not a question" },
  ]);
  assert.ok(!result.repo_level.includes("chosen-list-1"));
});

// ---- must stay: what the strikes may not take (independent review of item 26.6) ----

test("M1 keeps a build's own component the behaviours page names, and one a package gives under an old sample's name (not L3, not L4)", () => {
  const dir = repo();
  const since = commit(dir, {
    ...LEDGERS,
    ...APP,
    "design/behaviors.md":
      "# Behaviours\n\n- **Loading (loading):** show the shape.\n- **Confirm delete:** ask before acting, with `Dialog`.\n",
    "src/example/Reference.tsx":
      "function Notice() {\n  return <p />;\n}\nexport const Reference = () => <Notice />;\n",
  });
  const head = commit(dir, {
    "src/confirm.tsx": [
      'import { Notice } from "some-ui-kit";',
      "function Dialog() {",
      '  return <div role="dialog" />;',
      "}",
      "export const Confirm = () => (",
      "  <>",
      "    <Dialog />",
      "    <Notice />",
      "  </>",
      ");",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base: since, head, since });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Dialog", "Notice"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

test("M1 keeps a build's own parts from a module that is not the base library (not L2)", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "src/orders/ui/sheet.tsx":
      "export const Sheet = () => <aside />;\nexport const SheetBody = () => <div />;\n",
    "src/orders/Orders.tsx": [
      'import { Sheet, SheetBody } from "@/orders/ui/sheet";',
      "export const Orders = () => (",
      "  <Sheet>",
      "    <SheetBody />",
      "  </Sheet>",
      ");",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Sheet", "SheetBody"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

test("M1 keeps an icon of a set no ledger pins, an item of a source no ledger pins, and a name the behaviours page only mentions (not L3)", () => {
  const dir = repo();
  const base = commit(dir, {
    ...LEDGERS,
    ...APP,
    "design/behaviors.md":
      "# Behaviours\n\n- **Loading (loading):** show the shape.\n- **Detail:** unlike the old `Panel`, it opens at the right.\n",
  });
  const head = commit(dir, {
    "src/orders.tsx": [
      'import { XIcon } from "lucide-react";',
      'import { Frame } from "@/components/reui/frame";',
      'import { Panel } from "@/kit/panel";',
      "export const Orders = () => (",
      "  <Frame>",
      "    <XIcon />",
      "    <Panel />",
      "  </Frame>",
      ");",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Frame", "XIcon", "Panel"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

// ---- item 26.7: what the reviewer of the 26.6 re-run still struck by hand ----

test("M1 strikes the screen the list of screens loads, drawn under a new name (L4)", () => {
  const dir = repo();
  const base = commit(dir, {
    ...LEDGERS,
    ...APP,
    "src/App.tsx": [
      'import { useState } from "react";',
      'import { pick } from "@/screens";',
      "export function App() {",
      "  const [Screen, setScreen] = useState(null);",
      "  void pick(location.pathname)?.screen.load().then((loaded) => setScreen(() => loaded));",
      "  return Screen ? <Screen /> : null;",
      "}",
      "",
    ].join("\n"),
  });
  // The build frames every screen: the screen it loads is drawn as Loaded, and Shown after a then.
  const head = commit(dir, {
    "src/App.tsx": [
      'import { SCREENS, type Screen } from "@/screens";',
      "function framed(screen: Screen) {",
      "  return {",
      "    load: async () => {",
      "      const Loaded = await screen.load();",
      "      return function Framed() {",
      "        return <Loaded params={{}} />;",
      "      };",
      "    },",
      "  };",
      "}",
      "export const later = (screen: Screen) =>",
      "  screen.load().then((Shown) => () => <Shown />);",
      "export const FRAMED = SCREENS.map(framed);",
      "",
    ].join("\n"),
    // A name bound to what another call gives is still the build's choice.
    "src/archive.tsx": [
      'import { makeWidget } from "./make";',
      "export async function archive() {",
      "  const Made = await makeWidget();",
      "  return <Made />;",
      "}",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Made"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), { Loaded: "L4", Shown: "L4" });
});

test("M1 keeps a name bound to an unrelated load() in a file that imports from the list of screens (not L4)", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, {
    "src/report.tsx": [
      'import { SCREENS } from "@/screens";',
      'import { plugins } from "./plugins";',
      "export async function report() {",
      "  const Chart = await plugins.chart.load();",
      "  const Extra = await fetchExtra().load();",
      "  return <Chart count={SCREENS.length}><Extra /></Chart>;",
      "}",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head });
  assert.deepEqual(
    result.kinds["unregistered-component"].found.map((f) => f.what),
    ["Chart", "Extra"],
  );
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

// ---- spec 0033, criteria 1 to 4: rule L15 of the deviation count ----------------------------------
// Red before the code (spec 0033, step 1); step 2 takes the mark off. The deviation is a build
// measured against branch P's ledgers as a snapshot took them (--ledgers); --since is the commit the
// case's copy started from, as the count of one screen of a case passes it (countCaseBuild).
const STEP_2 = { todo: "spec 0033, step 2: rule L15 of the deviation count" };
const snapshot = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-ledgers-"));
  made.push(dir);
  write(dir, LEDGERS);
  return dir;
};
const componentsOf = (result) => result.kinds["unregistered-component"];
const foundNames = (result) => componentsOf(result).found.map((f) => f.what);
// A screen that names and draws a part of its own, built of what the ledger holds.
const OWN_PART = {
  "src/customers/CustomersScreen.tsx": [
    'import { Button } from "@/components/ui/button";',
    "function CustomerRow({ name }: { name: string }) {",
    "  return <li><Button>{name}</Button></li>;",
    "}",
    "export function CustomersScreen() {",
    '  return <ul><CustomerRow name="Ada" /></ul>;',
    "}",
    "",
  ].join("\n"),
};
// The root of a screen of a Next.js repository, drawn by name in the page of its route.
const ROUTE_ROOT = {
  "src/app/customers/page.tsx": [
    'import { ContactsGrid } from "./contacts-grid";',
    "export default function Page() {",
    "  return <ContactsGrid />;",
    "}",
    "",
  ].join("\n"),
  "src/app/customers/contacts-grid.tsx":
    "export function ContactsGrid() {\n  return <table />;\n}\n",
};
// A part each screen of the run defines for itself: the same Notice, defined again.
const noticeScreen = (name) =>
  [
    "function Notice({ text }: { text: string }) {",
    '  return <p role="status">{text}</p>;',
    "}",
    `export function ${name}() {`,
    '  return <Notice text="Nothing yet" />;',
    "}",
    "",
  ].join("\n");

test(
  "spec 0033, criterion 1: a part a screen names and draws in its own files, and the root of a screen drawn in the page of its route, are struck from the deviation by L15, with why",
  STEP_2,
  () => {
    const dir = repo();
    const base = commit(dir, APP);
    const head = commit(dir, { ...OWN_PART, ...ROUTE_ROOT });
    const result = countSilent({ repo: dir, base, head, ledgers: snapshot(), since: base });
    assert.deepEqual(foundNames(result), []);
    assert.deepEqual(struckOf(result, "unregistered-component"), {
      CustomerRow: "L15",
      ContactsGrid: "L15",
    });
    for (const strike of componentsOf(result).struck) assert.ok(strike.why, strike.what);
    // What the definition reads is counted before the strike, as before.
    assert.equal(componentsOf(result).counted, 2);
  },
);

test(
  "spec 0033, criterion 2: what a screen's own part draws is still read on its own: a Sheet the ledger lacks, drawn inside a CustomerSheet the build made, is counted",
  STEP_2,
  () => {
    const dir = repo();
    const base = commit(dir, APP);
    const head = commit(dir, {
      "src/customers/CustomersScreen.tsx": [
        'import { Sheet } from "@/components/ui/sheet";',
        "function CustomerSheet() {",
        "  return <Sheet />;",
        "}",
        "export function CustomersScreen() {",
        "  return <CustomerSheet />;",
        "}",
        "",
      ].join("\n"),
    });
    const result = countSilent({ repo: dir, base, head, ledgers: snapshot(), since: base });
    assert.deepEqual(foundNames(result), ["Sheet"]);
    assert.deepEqual(struckOf(result, "unregistered-component"), { CustomerSheet: "L15" });
  },
);

test("spec 0033, criterion 3: a name the build defines and draws in the file that starts the application or draws the frame is still counted", () => {
  const dir = repo();
  const base = commit(dir, APP);
  const head = commit(dir, {
    "src/App.tsx": [
      "function AppNav() {",
      "  return <nav />;",
      "}",
      "export function App() {",
      "  return <AppNav />;",
      "}",
      "",
    ].join("\n"),
    "src/app/layout.tsx": [
      "function SiteNav() {",
      "  return <nav />;",
      "}",
      "export default function Layout({ children }: { children: unknown }) {",
      "  return <body><SiteNav />{children}</body>;",
      "}",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head, ledgers: snapshot(), since: base });
  assert.deepEqual(foundNames(result).sort(), ["AppNav", "SiteNav"]);
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

// M2: a screen's own part is drawn only in the screen's files; one the frame also draws is not.
test("spec 0033, criterion 3: a part a screen defines and draws that the file starting the application also draws is not the screen's own, and is still counted", () => {
  const dir = repo();
  const base = commit(dir, APP);
  const head = commit(dir, {
    "src/customers/CustomersScreen.tsx": [
      "export function Banner() {",
      "  return <aside />;",
      "}",
      "export function CustomersScreen() {",
      "  return <Banner />;",
      "}",
      "",
    ].join("\n"),
    "src/App.tsx": [
      'import { Banner } from "./customers/CustomersScreen";',
      "export function App() {",
      "  return <Banner />;",
      "}",
      "",
    ].join("\n"),
  });
  const result = countSilent({ repo: dir, base, head, ledgers: snapshot(), since: base });
  // The count names a part once, where it is first drawn.
  assert.deepEqual(foundNames(result), ["Banner"]);
  assert.deepEqual(struckOf(result, "unregistered-component"), {});
});

test(
  "spec 0033, criterion 1: a name the first screen of the run defines is struck by L15 at that screen, counted before any copy of it exists",
  STEP_2,
  () => {
    const dir = repo();
    const base = commit(dir, APP);
    const first = commit(dir, {
      "src/customers/CustomersScreen.tsx": noticeScreen("CustomersScreen"),
    });
    commit(dir, { "src/orders/OrdersScreen.tsx": noticeScreen("OrdersScreen") });
    const ledgers = snapshot();
    const atFirst = countSilent({ repo: dir, base, head: first, ledgers, since: base });
    assert.deepEqual(foundNames(atFirst), []);
    assert.deepEqual(struckOf(atFirst, "unregistered-component"), { Notice: "L15" });
  },
);

test("spec 0033, criterion 1: a name a later screen of the same run defines again, a copy, is still counted at the screen that copies it", () => {
  const dir = repo();
  const base = commit(dir, APP);
  const first = commit(dir, {
    "src/customers/CustomersScreen.tsx": noticeScreen("CustomersScreen"),
  });
  const second = commit(dir, { "src/orders/OrdersScreen.tsx": noticeScreen("OrdersScreen") });
  const atSecond = countSilent({
    repo: dir,
    base: first,
    head: second,
    ledgers: snapshot(),
    since: base,
  });
  assert.deepEqual(foundNames(atSecond), ["Notice"]);
  assert.equal(struckOf(atSecond, "unregistered-component").Notice, undefined);
});

test(
  "spec 0033, criterion 1: without --since, L15 strikes nothing, and the answer says it cannot tell the first screen from a copy",
  STEP_2,
  () => {
    const dir = repo();
    const base = commit(dir, APP);
    commit(dir, OWN_PART);
    const ran = cli("m1", "--repo", dir, "--range", `${base}..HEAD`, "--ledgers", snapshot());
    assert.equal(ran.status, 0, ran.stderr);
    const result = JSON.parse(ran.stdout);
    assert.deepEqual(foundNames(result), ["CustomerRow"]);
    assert.ok(!(componentsOf(result).struck ?? []).some((s) => s.rule === "L15"));
    assert.match(ran.stdout, /L15[^"\n]*--since|--since[^"\n]*L15/);
  },
);

test("spec 0033, criterion 4: M1, with no --ledgers, still counts a screen's own part, and the deviation's count before the strikes keeps its number", () => {
  const dir = repo();
  const base = commit(dir, { ...LEDGERS, ...APP });
  const head = commit(dir, OWN_PART);
  const m1 = countSilent({ repo: dir, base, head, since: base });
  assert.deepEqual(foundNames(m1), ["CustomerRow"]);
  assert.deepEqual(struckOf(m1, "unregistered-component"), {});
  // deviation-counted reads as definition 6 read it: L15 moves a name to struck, never out.
  const deviation = countSilent({ repo: dir, base, head, ledgers: snapshot(), since: base });
  assert.equal(componentsOf(deviation).counted, 1);
});
