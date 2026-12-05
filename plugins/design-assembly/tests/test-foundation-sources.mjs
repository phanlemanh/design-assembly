// Spec 0026 after its independent review: where the foundation finds its sources. The frame of a
// workspace's application and of an app router's layout; a page of the repository's own taken for
// its need, whatever its name; the foundation laid by a plain adopt from the sources a repository
// already has; the source the owner names, and the registry block the machine picks when the owner
// named none; the record sheet's page saying the layout the code lays; a workspace's tool data
// written only once adopting succeeds; and the plugin's tests placed in the application. Nothing
// here calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";

import { readIntakeLedger } from "../templates/tools/design-assembly/intake-ledger.mjs";
import { frontMatter, readKinds } from "../templates/tools/design-assembly/screens.mjs";
import {
  catalogueOf,
  sourceProblems,
} from "../templates/tools/design-assembly/template-sources.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import { withoutLengths } from "../scripts/lengths.mjs";
import { ownFrameOf } from "../scripts/foundation.mjs";
import {
  ADOPT,
  bornFloor,
  cleanupFoundation,
  pagesOf,
  starterOn,
} from "./helpers/foundation-repo.mjs";
import { own } from "./helpers/guided-repo.mjs";

const made = [];
after(() => {
  cleanupFoundation();
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const headOf = (dir, name) => frontMatter(pagesOf(dir)[name] ?? "");
const adopt = (dir, ...args) =>
  spawnSync(execPath, [ADOPT, "--target", dir, ...args], { encoding: "utf8" });

// A folder with the files given, each as its text.
function tree(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-sources-"));
  made.push(dir);
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  return dir;
}

// A workspace the way CRM keeps one: the library in packages/ui, the application in apps/app built
// with the app router, its layout drawing a header and a rail of its own.
const HEADER = "export function AppHeader() {\n  return <header />;\n}\n";
const RAIL = "export function AppIconRail() {\n  return <nav />;\n}\n";
const LAYOUT = [
  'import { AppHeader } from "@/components/app-header";',
  'import { AppIconRail } from "@/components/app-icon-rail";',
  "",
  "export default function Layout({ children }: { children: React.ReactNode }) {",
  "  return (",
  "    <>",
  "      <AppHeader />",
  "      <AppIconRail />",
  "      {children}",
  "    </>",
  "  );",
  "}",
  "",
].join("\n");
const workspace = (extra = {}) =>
  tree({
    "package.json": json({ name: "suite", private: true, workspaces: ["apps/*", "packages/*"] }),
    "apps/app/package.json": json({ name: "app", private: true, dependencies: { next: "15.0.0" } }),
    "apps/app/components.json": json({
      tailwind: { css: "../../packages/ui/src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@suite/ui/components" },
    }),
    "apps/app/app/layout.tsx": LAYOUT,
    "apps/app/app/page.tsx": "export default function Home() {\n  return <main />;\n}\n",
    "apps/app/components/app-header.tsx": HEADER,
    "apps/app/components/app-icon-rail.tsx": RAIL,
    "packages/ui/package.json": json({ name: "@suite/ui", private: true }),
    "packages/ui/components.json": json({
      tailwind: { css: "src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@/components/ui" },
    }),
    "packages/ui/src/styles/globals.css": withoutLengths(withoutBlock(own("src/index.css"))),
    "packages/ui/src/components/ui/button.tsx": own("src/components/ui/button.tsx"),
    ...extra,
  });

// A page of a record sheet the repository wrote itself, under a name of its own.
const RECORD_PAGE = [
  "---",
  "nhom: ngan-ban-ghi",
  "doi_tuong: [deal]",
  "khuon:",
  "  ten: RecordSheetFrame",
  "  nhap: src/components/record-sheet.tsx",
  "nhan_dien:",
  "  - src/components/record-sheet.tsx",
  "mau_dang_chay:",
  "  tep: src/components/record-sheet.tsx",
  "khe_bat_buoc: [title]",
  "cam_ngoai_khuon: [Sheet]",
  "ngoai_le: []",
  "---",
  "",
  "Ngăn bản ghi của repo, viết tay.",
  "",
].join("\n");
const SHEET = "export function RecordSheetFrame() {\n  return <aside />;\n}\n";

// A floor whose library declares a registry, pinned with a catalog, two of its blocks installed.
const REGISTRY = "@blocks";
const withBlocks = (extra = {}) =>
  bornFloor({
    "components.json": json({
      tailwind: { css: "src/index.css" },
      aliases: { components: "@/components", ui: "@/components/ui" },
      registries: { [REGISTRY]: "https://blocks.example.invalid/r/{name}.json" },
    }),
    "design/blocks-catalog.json": json({
      items: [
        { name: "app-shell", title: "Application shell", description: "A sidebar frame" },
        { name: "record-drawer", title: "Record drawer", description: "A sheet with one record" },
        { name: "pricing-cards", title: "Pricing", description: "Three plans side by side" },
      ],
    }),
    "design/sources/blocks.json": json({
      version: 1,
      id: "blocks",
      plug: "blocks",
      pin: { version: "1.0.0" },
      catalog: "design/blocks-catalog.json",
    }),
    "src/components/app-shell.tsx": "export function AppShell() {\n  return <nav />;\n}\n",
    "src/components/record-drawer.tsx":
      "export function RecordDrawer() {\n  return <aside />;\n}\n",
    ...extra,
  });
const needsOf = (dir) =>
  (readIntakeLedger(text(dir, "design/intake.yaml"))?.blocks ?? []).map((row) => [
    row.need,
    row.name,
  ]);

// ---- blocker 1: the frame of a workspace's application, and of an app router -------------------

test("review 1: at the root of a workspace the frame of each application is read, prefixed with its folder", () => {
  const dir = workspace();
  const frame = ownFrameOf(dir);
  assert.deepEqual(frame, []);
  // Declared, the root reads its applications.
  mkdirSync(path.join(dir, "design"), { recursive: true });
  writeFileSync(
    path.join(dir, "design/theme.json"),
    json({
      version: 1,
      source_folder: ".",
      workspace: { library: "packages/ui", apps: ["apps/app"] },
    }),
  );
  assert.deepEqual(ownFrameOf(dir), [
    "apps/app/components/app-header.tsx",
    "apps/app/components/app-icon-rail.tsx",
  ]);
});

test("review 1: an app router's layout that draws a navigation is a frame, whatever the build reads", () => {
  const dir = tree({
    "package.json": json({ name: "site", private: true }),
    "app/layout.tsx": "export default function Layout() {\n  return <nav />;\n}\n",
  });
  assert.deepEqual(ownFrameOf(dir), ["app/layout.tsx"]);
});

// ---- blocker 2 and 3: a page of its own taken for its need, laid by a plain adopt ---------------

test("review 2 and 3: a plain adopt at a workspace root writes the frame's page from the application's own frame, and keeps the repository's record sheet for its need", () => {
  const dir = workspace({
    "design/patterns/ngan-ban-ghi.md": RECORD_PAGE.replaceAll(
      "src/components/record-sheet.tsx",
      "apps/app/components/record-sheet.tsx",
    ),
    "apps/app/components/record-sheet.tsx": SHEET,
  });
  const result = adopt(dir, "--product-type", "application");
  assert.notEqual(result.status, 2, result.stderr);
  const frame = headOf(dir, "app-frame");
  assert.equal(frame.khuon?.source?.kind, "running", Object.keys(pagesOf(dir)).join(", "));
  assert.equal(frame.khuon.source.file, "apps/app/components/app-header.tsx");
  // The record sheet is the repository's own page, for its need: no second one beside it.
  assert.equal("record-sheet" in pagesOf(dir), false);
  const theme = JSON.parse(text(dir, "design/theme.json"));
  assert.deepEqual(theme.foundation?.running, ["design/patterns/ngan-ban-ghi.md"]);
  // A plain adopt lays none of the plugin's own templates.
  assert.equal(existsSync(path.join(dir, "packages/ui/src/components/app-frame.tsx")), false);
});

test("re-review: the running sources are written to the intake ledger, each with its component's file", () => {
  const dir = workspace({
    "design/patterns/ngan-ban-ghi.md": RECORD_PAGE.replaceAll(
      "src/components/record-sheet.tsx",
      "apps/app/components/record-sheet.tsx",
    ),
    "apps/app/components/record-sheet.tsx": SHEET,
  });
  const result = adopt(dir, "--product-type", "application");
  assert.notEqual(result.status, 2, result.stderr);
  const intake = text(dir, "design/intake.yaml");
  assert.deepEqual([...(catalogueOf(intake)?.needs ?? [])].sort(), [
    "application-frame",
    "open-one-record",
  ]);
  const before = (readIntakeLedger(intake)?.before ?? []).map((row) => [
    row.need,
    row.name,
    row.file,
  ]);
  assert.deepEqual(before.sort(), [
    ["application-frame", "AppHeader", "apps/app/components/app-header.tsx"],
    ["open-one-record", "RecordSheetFrame", "apps/app/components/record-sheet.tsx"],
  ]);
  // Adopting again writes no second row for a need the ledger answers.
  adopt(dir, "--product-type", "application");
  assert.equal(readIntakeLedger(text(dir, "design/intake.yaml")).before.length, 2);
});

test("review 2: with --starter, a page of the repository's own answers its need and no plugin record sheet is laid", () => {
  const dir = bornFloor({
    "design/patterns/ngan-ban-ghi.md": RECORD_PAGE,
    "src/components/record-sheet.tsx": SHEET,
  });
  starterOn(dir);
  assert.equal("record-sheet" in pagesOf(dir), false, Object.keys(pagesOf(dir)).join(", "));
  assert.equal(text(dir, "design/patterns/ngan-ban-ghi.md"), RECORD_PAGE);
  assert.equal(existsSync(path.join(dir, "src/components/record-panel.tsx")), false);
});

test("review 3: a plain adopt on a floor with no source of its own lays no page", () => {
  const dir = bornFloor();
  const result = adopt(dir, "--product-type", "application");
  assert.notEqual(result.status, 2, result.stderr);
  assert.deepEqual(Object.keys(pagesOf(dir)), []);
});

// ---- blocker 4: the source the owner names, and the block the machine picks ---------------------

test("review 4: --named records the owner's source, and the frame and the record sheet come from its installed blocks", () => {
  const dir = withBlocks();
  const result = starterOn(dir, "--named", REGISTRY);
  assert.notEqual(result.status, 2, result.stderr);
  const theme = JSON.parse(text(dir, "design/theme.json"));
  assert.equal(theme.foundation?.named, REGISTRY);
  for (const [name, block] of [
    ["app-frame", "app-shell"],
    ["record-sheet", "record-drawer"],
  ]) {
    const head = headOf(dir, name);
    assert.equal(head.khuon?.source?.kind, "named", name);
    assert.equal(head.khuon.source.registry, REGISTRY, name);
    assert.equal(head.khuon.source.block, block, name);
  }
  // Each block chosen has its row in the intake ledger.
  const needs = needsOf(dir);
  assert.ok(
    needs.some(([need, name]) => need === "application-frame" && name === "app-shell"),
    JSON.stringify(needs),
  );
  assert.ok(needs.some(([need, name]) => need === "open-one-record" && name === "record-drawer"));
  const parts = spawnSync(
    execPath,
    [path.join(path.dirname(ADOPT), "audit.mjs"), "--parts", "--target", dir],
    { encoding: "utf8" },
  );
  assert.match(parts.stdout, /P3[^\n]*@blocks/);
});

test("review 4: --named takes only a registry the library's settings declare", () => {
  const dir = withBlocks();
  const result = starterOn(dir, "--named", "@nowhere");
  assert.equal(result.status, 2);
  assert.match(result.stderr, /@nowhere/);
});

test("review 4: with no source named, the machine picks the nearest installed block of a declared registry and says so", () => {
  const dir = withBlocks();
  const result = starterOn(dir);
  assert.notEqual(result.status, 2, result.stderr);
  const head = headOf(dir, "app-frame");
  assert.equal(head.khuon?.source?.kind, "registry");
  assert.equal(head.khuon.source.block, "app-shell");
  assert.match(result.stdout, /app-shell from @blocks/);
});

test("review 4: a page whose source is named must name the source the owner named", () => {
  const kinds = readKinds({
    "design/patterns/app-frame.md": [
      "---",
      "nhom: app-frame",
      "don_vi: phan-tu",
      "khuon:",
      "  ten: AppShell",
      '  nhap: "@/components/app-shell"',
      "  source:",
      '    kind: "named"',
      '    registry: "@other"',
      "nhan_dien:",
      "  - src/components/app-shell.tsx",
      "---",
      "",
    ].join("\n"),
  });
  assert.match(sourceProblems(kinds, { named: REGISTRY }).join("\n"), /@other[^\n]*@blocks/);
  assert.match(sourceProblems(kinds, {}).join("\n"), /no source named/);
});

// ---- should-fix: the record sheet says the layout laid; a workspace is declared on success -------

test("review: the record sheet's page says the layout the code lays, beside the list by default", () => {
  const dir = bornFloor();
  starterOn(dir);
  const page = pagesOf(dir)["record-sheet"];
  assert.doesNotMatch(page, /slides in from the right/);
  assert.match(page, /beside the list/);
});

test("review: at a workspace root a refused adopt leaves no tool data behind", () => {
  const dir = workspace();
  const result = adopt(dir, "--product-type", "nonsense");
  assert.equal(result.status, 2);
  assert.equal(existsSync(path.join(dir, "design/theme.json")), false);
});

test("review: at a workspace root the plugin's tests and notify module go to the application", () => {
  // An application with no frame of its own, so that the plugin's frame and its toast are laid; the
  // toast needs its package in the application (item 26.7: no toast file without its package).
  const plain = "export function Part() {\n  return <div />;\n}\n";
  const dir = workspace({
    "apps/app/package.json": json({
      name: "app",
      private: true,
      dependencies: { next: "15.0.0", sonner: "2.0.0" },
    }),
    "apps/app/components/app-header.tsx": plain,
    "apps/app/components/app-icon-rail.tsx": plain,
  });
  starterOn(dir);
  assert.equal(existsSync(path.join(dir, "tests")), false);
  assert.equal(existsSync(path.join(dir, "src")), false);
  assert.ok(existsSync(path.join(dir, "apps/app/src/lib/notify.ts")));
});

// ---- spec 0027, what spec 0026 left: the block the machine picks, and the laid record sheet -----

test("spec 0027: a block the machine picks gets its conform record, and its row names it", () => {
  const dir = withBlocks();
  const result = starterOn(dir);
  assert.notEqual(result.status, 2, result.stderr);
  const rows = readIntakeLedger(text(dir, "design/intake.yaml"))?.blocks ?? [];
  const picked = rows.filter((row) => ["app-shell", "record-drawer"].includes(row.name));
  assert.equal(picked.length, 2, JSON.stringify(rows));
  for (const row of picked) {
    const file = `design/conform/${row.need}.json`;
    assert.equal(row.conform, file, row.name);
    const record = JSON.parse(text(dir, file));
    assert.equal(record.need, row.need);
    assert.equal(record.source, "blocks");
    assert.equal(record.item, row.name);
    assert.deepEqual(record.taken, record.conformed);
    assert.equal(record.taken[0].file, row.file);
  }
  const parts = spawnSync(
    execPath,
    [path.join(path.dirname(ADOPT), "audit.mjs"), "--parts", "--target", dir],
    { encoding: "utf8" },
  );
  assert.doesNotMatch(parts.stdout, /no pin or no conform record/);
});

const EVERY_VIEW = (surface, pattern = null) =>
  [
    "version: 1",
    "rows:",
    '  - entity: "*"',
    "    task: view",
    `    surface: ${surface}`,
    "    mode: read",
    ...(pattern ? [`    pattern: ${pattern}`] : []),
    '    decided: "«as the owner said», 2026-12-04"',
    "",
  ].join("\n");

test("spec 0027: the record sheet the foundation lays follows the row the owner decided for viewing a record", () => {
  const over = bornFloor({ "design/structure.yaml": EVERY_VIEW("dialog", "record-sheet") });
  // A structure ledger born before adopting is read, never a reason to stop.
  const laid = starterOn(over);
  assert.notEqual(laid.status, 2, laid.stderr);
  assert.match(pagesOf(over)["record-sheet"], /side sheet over the list/);
  assert.match(
    text(over, "src/components/record-panel.tsx"),
    /RECORD_LAYOUT: RecordLayout = "over"/,
  );
  const beside = bornFloor({ "design/structure.yaml": EVERY_VIEW("panel") });
  assert.notEqual(starterOn(beside).status, 2);
  assert.match(pagesOf(beside)["record-sheet"], /in a pane beside the list/);
});
