// The sample repositories and fixtures shared by the tests of the consistency measures (definition 4,
// item 26.4): tools/scoreboard_consistency_test.mjs, tools/scoreboard_screens_test.mjs and
// tools/scoreboard_imports_test.mjs. Each test builds its own sample repository; no network, no file of
// another repository. Not a test file itself.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after } from "node:test";

import { countConsistency } from "./scoreboard_consistency.mjs";

export const made = [];

after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

export const git = (dir, ...args) => {
  const run = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout.trim();
};

export const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
};

export const repo = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-consistency-"));
  made.push(dir);
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "sample@example.invalid");
  git(dir, "config", "user.name", "Sample");
  return dir;
};

export const commit = (dir, files) => {
  write(dir, files);
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "--allow-empty", "-m", "step");
  return git(dir, "rev-parse", "HEAD");
};

export const lines = (...rows) => `${rows.join("\n")}\n`;

// A repository with no ledger of the plugin, laid out like a Next.js app: what the control branch
// and a repository before adoption look like. Before the run: one list screen, a settings screen,
// the vendored base library, and two components for one dialog need (the repository's own mess).
export const BEFORE = {
  "app/orders/page.tsx": lines(
    'import { Button } from "@/components/ui/button";',
    "export default function Page() {",
    "  return (",
    '    <PageShell title="Orders">',
    "      <Toolbar>",
    "        <Button>New</Button>",
    "      </Toolbar>",
    "      <DataTable rows={[]} />",
    "    </PageShell>",
    "  );",
    "}",
  ),
  "app/settings/page.tsx": lines(
    "export default function Page() {",
    "  return (",
    "    <main>",
    "      <Dialog open />",
    "      <Modal open />",
    "    </main>",
    "  );",
    "}",
  ),
  "app/orders/old.css": lines(".x {", "  margin: 3px;", "}"),
  "components/ui/button.tsx": lines(
    'export const Button = (p) => <button className="h-[34px]" {...p} />;',
  ),
};
// What the run built: two list screens. customers keeps the layout of the first and writes a raw
// <button> where the repository uses <Button>, a palette colour and a number in a style; vendors
// lays the list out another way. A test file, a comment and the vendored library are not counted.

export const BUILT = {
  "app/customers/page.tsx": lines(
    "export default function Page() {",
    "  return (",
    '    <PageShell title="Customers">',
    "      <Toolbar>",
    '        <button className="bg-blue-500">Add</button>',
    "        {/* a #ff0000 note */}",
    "      </Toolbar>",
    "      <DataTable rows={[]} style={{ padding: 12 }} />",
    "      <Dialog open />",
    "    </PageShell>",
    "  );",
    "}",
  ),
  "app/customers/page.test.tsx": lines('const colour = "#ffffff";'),
  "app/vendors/page.tsx": lines(
    "export default function Page() {",
    "  return (",
    "    <main>",
    "      <h1>Vendors</h1>",
    "      <DataTable rows={[]} />",
    "    </main>",
    "  );",
    "}",
  ),
  "components/ui/badge.tsx": lines(
    'export const Badge = (p) => <span className="text-[11px]" {...p} />;',
  ),
};

export const plain = () => {
  const dir = repo();
  const base = commit(dir, BEFORE);
  const head = commit(dir, BUILT);
  return { dir, base, head };
};

export const LISTS = [
  { id: "customers", kind: "list", file: "app/customers/page.tsx" },
  { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
];

// A repository with the plugin's ledgers: a page for the list kind naming its frame, its reference
// screen and a component its screens may not use outside the frame; an intake ledger with two
// blocks, one taken from an outside source.
export const PAGE = lines(
  "---",
  "nhom: list",
  "doi_tuong: A screen that shows many items of one type.",
  "khuon:",
  "  ten: ListFrame",
  '  nhap: "@/frames/list"',
  "nhan_dien:",
  '  - "app/*/page.tsx"',
  "mau_dang_chay:",
  "  tep: app/orders/page.tsx",
  "khe_bat_buoc: []",
  "cam_ngoai_khuon: [Card]",
  "ngoai_le: []",
  "nhan_viec: Find one item",
  "---",
  "",
  "## Main task",
);

export const INTAKE = lines(
  "version: 1",
  "blocks:",
  "  - name: Sheet",
  "    file: components/sheet.tsx",
  "    source: shadcn",
  "    need: record-detail",
  "  - name: Gauge",
  "    file: components/gauge.tsx",
  "    source: by-hand",
  "    need: meter",
);

export const LEDGERED_BEFORE = {
  "design/patterns/list.md": PAGE,
  "design/intake.yaml": INTAKE,
  "app/orders/page.tsx": lines(
    'import { ListFrame } from "@/frames/list";',
    "export default function Page() {",
    '  return <ListFrame title="Orders"><DataTable rows={[]} /></ListFrame>;',
    "}",
  ),
};

export const LEDGERED_BUILT = {
  // A thin page that only draws its own view: the view is read.
  "app/teams/page.tsx": lines(
    'import { TeamsView } from "./view";',
    "export default function Page() {",
    "  return <TeamsView />;",
    "}",
  ),
  // Its view keeps the reference's layout: an overlay (a side panel) is not a part of the layout.
  "app/teams/view.tsx": lines(
    'import { ListFrame } from "@/frames/list";',
    "export function TeamsView() {",
    "  return (",
    '    <ListFrame title="Teams">',
    "      <DataTable rows={[]} />",
    "      <Sheet />",
    "      <Drawer />",
    "    </ListFrame>",
    "  );",
    "}",
  ),
  // Not a screen: a part the build added, whose components still answer needs.
  "app/teams/detail.tsx": lines(
    "export function Detail() {",
    "  return (",
    "    <div>",
    "      <Gauge />",
    "      <Fancy />",
    "    </div>",
    "  );",
    "}",
  ),
  "app/vendors/page.tsx": lines(
    'import { ListFrame } from "@/frames/list";',
    'import { Card } from "@/components/ui/card";',
    "export default function Page() {",
    '  return <ListFrame title="Vendors"><Card /></ListFrame>;',
    "}",
  ),
  "app/suppliers/page.tsx": lines(
    "export default function Page() {",
    "  return <section><DataTable rows={[]} /></section>;",
    "}",
  ),
  // The block taken from an outside source: its values are the source's, not the run's.
  "components/sheet.tsx": lines(
    'export const Sheet = (p) => <aside className="w-[400px]" {...p} />;',
  ),
};

export const ledgered = () => {
  const dir = repo();
  const base = commit(dir, LEDGERED_BEFORE);
  const head = commit(dir, LEDGERED_BUILT);
  return { dir, base, head };
};

export const LEDGERED_SCREENS = [
  { id: "teams", kind: "list", file: "app/teams/page.tsx" },
  { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
];

// ---- the second review of PR 276 ----

// A page whose frame the repository draws in its own code; the frame itself draws a component the
// page forbids screens to use directly.
export const FRAMED_PAGE = (extra = []) =>
  lines(
    "---",
    "nhom: list",
    "doi_tuong: A screen that shows many items of one type.",
    "khuon:",
    "  ten: ListFrame",
    "  nhap: app/frames/list-frame.tsx",
    "nhan_dien:",
    '  - "app/*/page.tsx"',
    "mau_dang_chay:",
    "  tep: app/orders/page.tsx",
    "khe_bat_buoc: []",
    "cam_ngoai_khuon: [Card, Spinner]",
    ...extra,
    "nhan_viec: Find one item",
    "---",
  );

export const FRAME = lines(
  'import { Card } from "@/components/ui/card";',
  "export function ListFrame({ children }) {",
  "  return (",
  "    <Card>",
  "      <Spinner />",
  "      {children}",
  "    </Card>",
  "  );",
  "}",
);

export const framedScreen = (title, inside = "", imports = []) =>
  lines(
    'import { ListFrame } from "../frames/list-frame";',
    ...imports,
    "export default function Page() {",
    "  return (",
    `    <ListFrame title="${title}">`,
    `      <DataTable rows={[]}>${inside}</DataTable>`,
    "    </ListFrame>",
    "  );",
    "}",
  );

export const FRAMED_SCREENS = [
  { id: "orders", kind: "list", file: "app/orders/page.tsx" },
  { id: "teams", kind: "list", file: "app/teams/page.tsx" },
];

// ---- the third review of PR 276: the kit's rules, and the main render ----

export const SHEET_PAGE = (extra = []) =>
  lines(
    "---",
    "nhom: sheet",
    "doi_tuong: [deal]",
    "khuon:",
    "  ten: SheetFrame",
    "  nhap: app/sheets/parts.tsx",
    "nhan_dien:",
    '  - "app/sheets/*-sheet.tsx"',
    "mau_dang_chay:",
    "  tep: app/sheets/deal-sheet.tsx",
    "khe_bat_buoc: [title]",
    "cam_ngoai_khuon: [Spinner, Dialog, Sheet]",
    "ngoai_le: []",
    ...extra,
    "nhan_viec: Read one record",
    "---",
  );

export const PARTS = lines(
  'import { Spinner } from "@/components/ui/spinner";',
  "export function SheetFrame(props) {",
  "  return <aside>{props.loading ? <Spinner /> : props.body}</aside>;",
  "}",
  "export function SheetLayer(props) {",
  "  return <SheetFrame {...props} />;",
  "}",
);

export const DEAL = lines(
  'import { SheetFrame } from "./parts";',
  "export function DealSheet() {",
  '  return <SheetFrame title="Deal" />;',
  "}",
);
// A repository with the sheet kind and its reference screen; each test adds one built screen.

export const sheetCase = (files, extra = []) => {
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/sheet.md": SHEET_PAGE(extra),
    "app/sheets/parts.tsx": PARTS,
    "app/sheets/deal-sheet.tsx": DEAL,
  });
  const head = commit(dir, files);
  const screens = [
    { id: "deal", kind: "sheet", file: "app/sheets/deal-sheet.tsx" },
    ...Object.keys(files)
      .filter((file) => file.endsWith("-sheet.tsx"))
      .map((file) => ({ id: path.basename(file, ".tsx"), kind: "sheet", file })),
  ];
  return countConsistency({ repo: dir, base, head, screens }).D2;
};

export const builtSheet = (D2) => D2.screens.find((screen) => screen.id !== "deal");
