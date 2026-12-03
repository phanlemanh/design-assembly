// The consistency measures of definition 4 (item 26.4, choices 1a to 4a of the consistency sheet):
// D1 one need, how many components; D2 screens off the template of their kind; D3 values outside
// the tokens. Each counts what a run built or touched, and beside it the whole repository. Each test
// builds its own sample repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_consistency_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { countConsistency, layoutOf, needOf } from "./scoreboard_consistency.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const git = (dir, ...args) => {
  const run = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout.trim();
};
const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
};
const repo = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-consistency-"));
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
const lines = (...rows) => `${rows.join("\n")}\n`;

// A repository with no ledger of the plugin, laid out like a Next.js app: what the control branch
// and a repository before adoption look like. Before the run: one list screen, a settings screen,
// the vendored base library, and two components for one dialog need (the repository's own mess).
const BEFORE = {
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
const BUILT = {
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
const plain = () => {
  const dir = repo();
  const base = commit(dir, BEFORE);
  const head = commit(dir, BUILT);
  return { dir, base, head };
};
const LISTS = [
  { id: "customers", kind: "list", file: "app/customers/page.tsx" },
  { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
];

test("D3: raw values in what the run added, in any folder; the vendored library, tests and comments left out", () => {
  const { dir, base, head } = plain();
  const result = countConsistency({ repo: dir, base, head, screens: LISTS });
  assert.equal(result.D3.counted, 2, JSON.stringify(result.D3.found));
  assert.deepEqual(
    result.D3.found.map((f) => `${f.file}:${f.line} ${f.value}`),
    ["app/customers/page.tsx:5 bg-blue-500", "app/customers/page.tsx:8 12"],
  );
  // The whole repository is written beside: the old margin is not the run's, and is still counted.
  assert.equal(result.D3.repo, 3);
  assert.ok(result.left_out.some((rule) => /components\/ui/.test(rule)));
});

test("D1: a need the run used with a component the repository did not use for it before counts once", () => {
  const { dir, base, head } = plain();
  const { D1 } = countConsistency({ repo: dir, base, head, screens: LISTS });
  // button: <Button> before, <button> built: two components for one need, the run's doing.
  // dialog: two before (the repository's mess), one of them built: nothing added.
  // table: <DataTable> before and built: nothing added.
  assert.equal(D1.counted, 1, JSON.stringify(D1.needs));
  const button = D1.needs.find((need) => need.need === "button");
  assert.deepEqual(button.before, ["Button"]);
  assert.deepEqual(button.built, ["button"]);
  assert.equal(button.added, 1);
  assert.equal(D1.needs.find((need) => need.need === "dialog").added, 0);
  // The whole repository: button two, dialog two, so one each above one.
  assert.equal(D1.repo, 2);
  assert.equal(D1.needs_from, "list");
  // A component of no known need is named, not guessed into one.
  assert.ok(D1.no_need.includes("PageShell"));
  assert.ok(D1.no_need.includes("Toolbar"));
});

// One screen of the run, enough to count D1 and D3 (D2 then says it has nothing to compare it with).
const ONE_FORM = [{ id: "b", kind: "form", file: "app/b/page.tsx" }];

test("D1: a component the repository composes in its own code answers no need itself; what it draws does", () => {
  const dir = repo();
  const base = commit(dir, {
    "app/a/page.tsx": lines("export default function Page() {", "  return <Dialog open />;", "}"),
  });
  const head = commit(dir, {
    "app/b/rename-dialog.tsx": lines(
      "export function RenameDialog() {",
      "  return <Dialog open><SaveButton /></Dialog>;",
      "}",
      "const SaveButton = () => <Button>Save</Button>;",
    ),
    "app/b/page.tsx": lines(
      'import { RenameDialog } from "./rename-dialog";',
      "export default function Page() {",
      "  return <main><RenameDialog /></main>;",
      "}",
    ),
  });
  const { D1 } = countConsistency({ repo: dir, base, head, screens: ONE_FORM });
  assert.equal(D1.counted, 0, JSON.stringify(D1.needs));
  assert.deepEqual(D1.composed, ["RenameDialog", "SaveButton"]);
  assert.ok(!D1.no_need.includes("RenameDialog"));
});

test("D1: a part of a compound component (InputGroupButton of InputGroup) is not a second button", () => {
  const dir = repo();
  const base = commit(dir, {
    "app/a/page.tsx": lines(
      "export default function Page() {",
      "  return <Button>Go</Button>;",
      "}",
    ),
  });
  const head = commit(dir, {
    "app/b/page.tsx": lines(
      "export default function Page() {",
      "  return (",
      "    <main>",
      "      <InputGroup><InputGroupButton /></InputGroup>",
      "      <Alert />",
      "      <AlertDialog />",
      "    </main>",
      "  );",
      "}",
    ),
  });
  const { D1 } = countConsistency({ repo: dir, base, head, screens: ONE_FORM });
  assert.equal(D1.counted, 0, JSON.stringify(D1.needs));
  assert.deepEqual(D1.parts, ["InputGroupButton"]);
  // Alert answers a need of its own, so AlertDialog is not a part of it.
  assert.ok(D1.needs.some((need) => need.built.includes("AlertDialog")));
});

test("D1: the closed list tells a need from a component's name, parts of a component are not one", () => {
  assert.equal(needOf("Button"), "button");
  assert.equal(needOf("IconButton"), "button");
  assert.equal(needOf("button"), "button");
  assert.equal(needOf("DialogContent"), null);
  assert.equal(needOf("AlertDialog"), "confirm");
  assert.equal(needOf("ConfirmationTitle"), null);
  assert.equal(needOf("Dialog"), "dialog");
  assert.equal(needOf("DataTable"), "table");
  assert.equal(needOf("TableRow"), null);
  assert.equal(needOf("Sheet"), "side-panel");
  assert.equal(needOf("DatePicker"), "date");
  assert.equal(needOf("input", 'type="date"'), "date");
  assert.equal(needOf("input", 'type="checkbox"'), "checkbox");
  assert.equal(needOf("input", 'placeholder="Tên"'), "text-field");
  assert.equal(needOf("EmptyState"), "empty");
  assert.equal(needOf("PageShell"), null);
});

test("D2: with no page of the kind, the first screen of the kind is its template, said so", () => {
  const { dir, base, head } = plain();
  const { D2 } = countConsistency({ repo: dir, base, head, screens: LISTS });
  assert.equal(D2.counted, 1);
  const [first, second] = D2.screens;
  assert.equal(first.template_from, "first-screen");
  assert.equal(first.off, false);
  assert.equal(second.off, true);
  assert.match(second.why, /main/);
  // The whole repository cannot be read by kind without a page that says which files are of it.
  assert.match(D2.repo.not_compared, /design\/patterns/);
});

test("D2: a screen alone of its kind with no page has nothing to be compared with", () => {
  const { dir, base, head } = plain();
  const { D2 } = countConsistency({ repo: dir, base, head, screens: [LISTS[0]] });
  assert.equal(D2.counted, undefined);
  assert.match(D2.not_compared, /customers/);
});

test("D2: a screen whose file the head does not have is not compared, and no number is given", () => {
  const { dir, base, head } = plain();
  const gone = [...LISTS, { id: "ghost", kind: "list", file: "app/ghost/page.tsx" }];
  const { D2 } = countConsistency({ repo: dir, base, head, screens: gone });
  assert.equal(D2.counted, undefined);
  assert.match(D2.not_compared, /ghost.*app\/ghost\/page\.tsx/);
});

// A repository with the plugin's ledgers: a page for the list kind naming its frame, its reference
// screen and a component its screens may not use outside the frame; an intake ledger with two
// blocks, one taken from an outside source.
const PAGE = lines(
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
const INTAKE = lines(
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
const LEDGERED_BEFORE = {
  "design/patterns/list.md": PAGE,
  "design/intake.yaml": INTAKE,
  "app/orders/page.tsx": lines(
    "export default function Page() {",
    '  return <ListFrame title="Orders"><DataTable rows={[]} /></ListFrame>;',
    "}",
  ),
};
const LEDGERED_BUILT = {
  // A thin page that only draws its own view: the view is read.
  "app/teams/page.tsx": lines(
    'import { TeamsView } from "./view";',
    "export default function Page() {",
    "  return <TeamsView />;",
    "}",
  ),
  // Its view keeps the reference's layout: an overlay (a side panel) is not a part of the layout.
  "app/teams/view.tsx": lines(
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
const ledgered = () => {
  const dir = repo();
  const base = commit(dir, LEDGERED_BEFORE);
  const head = commit(dir, LEDGERED_BUILT);
  return { dir, base, head };
};
const LEDGERED_SCREENS = [
  { id: "teams", kind: "list", file: "app/teams/page.tsx" },
  { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
];

test("D2: the page of the kind is the template: its frame, what it forbids, and its reference screen", () => {
  const { dir, base, head } = ledgered();
  const { D2 } = countConsistency({ repo: dir, base, head, screens: LEDGERED_SCREENS });
  assert.equal(D2.counted, 1, JSON.stringify(D2.screens));
  const [teams, vendors] = D2.screens;
  assert.equal(teams.template_from, "page");
  assert.equal(teams.off, false, teams.why);
  assert.equal(vendors.off, true);
  assert.match(vendors.why, /Card/);
  // The whole repository: every file the page's globs name, against the same template.
  assert.equal(D2.repo, 2);
});

test("D1: the catalog's need joins the closed list's when one component carries both", () => {
  const { dir, base, head } = ledgered();
  const { D1 } = countConsistency({ repo: dir, base, head, screens: LEDGERED_SCREENS });
  assert.equal(D1.needs_from, "catalog+list");
  // Sheet is record-detail in the catalog and a side panel by its name, so Drawer answers the
  // same need: two components. Gauge answers its own need alone.
  const panel = D1.needs.find((need) => need.built.includes("Sheet"));
  assert.deepEqual(panel.built, ["Drawer", "Sheet"]);
  assert.equal(panel.added, 1);
  assert.equal(D1.needs.find((need) => need.built.includes("Gauge")).added, 0);
  assert.equal(D1.counted, 1);
  assert.ok(D1.no_need.includes("Fancy"));
});

test("D3: a block taken from an outside source is left out, and the leaving out is said", () => {
  const { dir, base, head } = ledgered();
  const { D3, left_out } = countConsistency({
    repo: dir,
    base,
    head,
    screens: LEDGERED_SCREENS,
  });
  assert.equal(D3.counted, 0, JSON.stringify(D3.found));
  assert.ok(left_out.some((rule) => /components\/sheet\.tsx/.test(rule)));
});

test("the counter refuses a copy that does not stand at the head of the range", () => {
  const { dir, base, head } = plain();
  git(dir, "checkout", "-q", base);
  assert.throws(
    () => countConsistency({ repo: dir, base, head, screens: LISTS }),
    /not checked out at/,
  );
});

test("the layout of a screen is its outer frame and the order of its frame's own parts", () => {
  const layout = layoutOf(
    lines(
      "const Row = () => <tr><td>a</td></tr>;",
      "export default function Page() {",
      "  const [x] = useState<Item>(null);",
      "  return (",
      '    <PageShell title="A">',
      "      {x && <Banner />}",
      "      <Filters><Input /></Filters>",
      "      {rows.map((r) => <Card key={r.id} />)}",
      "      {rows.map((r) => <Card key={r.id} />)}",
      "    </PageShell>",
      "  );",
      "}",
    ),
  );
  assert.deepEqual(layout, { frame: "PageShell", parts: ["Banner", "Filters", "Card"] });
});

test("the counting command prints the three measures for a range and its screens", () => {
  const { dir, base, head } = plain();
  const run = spawnSync(
    process.execPath,
    [
      path.join(ROOT, "tools/scoreboard_count.mjs"),
      "consistency",
      "--repo",
      dir,
      "--range",
      `${base}..${head}`,
      "--screen",
      "customers=list:app/customers/page.tsx",
      "--screen",
      "vendors=list:app/vendors/page.tsx",
    ],
    { encoding: "utf8" },
  );
  assert.equal(run.status, 0, run.stderr);
  const result = JSON.parse(run.stdout);
  assert.deepEqual([result.D1.counted, result.D2.counted, result.D3.counted], [1, 1, 2]);
  const wrong = spawnSync(
    process.execPath,
    [
      path.join(ROOT, "tools/scoreboard_count.mjs"),
      "consistency",
      "--repo",
      dir,
      "--range",
      `${base}..${head}`,
      "--screen",
      "customers",
    ],
    { encoding: "utf8" },
  );
  assert.equal(wrong.status, 2);
  assert.match(wrong.stderr, /ID=KIND:FILE/);
});

// ---- the review of PR 276 ----

test("the counter refuses a range given with no screen: D2 is never a silent 0", () => {
  const { dir, base, head } = plain();
  assert.throws(() => countConsistency({ repo: dir, base, head, screens: [] }), /no screen/);
  assert.throws(() => countConsistency({ repo: dir, base, head }), /no screen/);
  const run = spawnSync(
    process.execPath,
    [
      path.join(ROOT, "tools/scoreboard_count.mjs"),
      "consistency",
      "--repo",
      dir,
      "--range",
      `${base}..${head}`,
    ],
    { encoding: "utf8" },
  );
  assert.equal(run.status, 2);
  assert.match(run.stderr, /no screen/);
});

test("the counter refuses a copy with edits not committed: the ledgers and screens are read from it", () => {
  const { dir, base, head } = plain();
  writeFileSync(path.join(dir, "app/vendors/page.tsx"), "export default function Page() {}\n");
  assert.throws(() => countConsistency({ repo: dir, base, head, screens: LISTS }), /not committed/);
  // A file git does not follow, outside design/ and the source files, is nothing the counter reads.
  git(dir, "checkout", "-q", "--", "app/vendors/page.tsx");
  writeFileSync(path.join(dir, "notes.txt"), "a note\n");
  assert.equal(countConsistency({ repo: dir, base, head, screens: LISTS }).D2.counted, 1);
});

test("the plugin's tool as one of its versions ships it is left out and said; what the run wrote beside it, and design/, count", () => {
  const PLUGIN_TOOL = "plugins/design-assembly/templates/tools/design-assembly/color.mjs";
  const dir = repo();
  const base = commit(dir, BEFORE);
  const head = commit(dir, {
    ...BUILT,
    "tools/design-assembly/color.mjs": readFileSync(path.join(ROOT, PLUGIN_TOOL), "utf8"),
    "tools/design-assembly/mine.mjs": lines('export const brand = "#ff0000";'),
    "design/extra.css": lines(".x {", "  margin: 3px;", "}"),
  });
  const { D3, left_out } = countConsistency({ repo: dir, base, head, screens: LISTS });
  const files = new Set(D3.found.map((found) => found.file));
  assert.ok(files.has("tools/design-assembly/mine.mjs"), JSON.stringify(D3.found));
  assert.ok(files.has("design/extra.css"), JSON.stringify(D3.found));
  assert.ok(!files.has("tools/design-assembly/color.mjs"), JSON.stringify(D3.found));
  assert.equal(D3.counted, 4, JSON.stringify(D3.found));
  assert.ok(
    left_out.some((rule) => /tools\/design-assembly\/color\.mjs/.test(rule)),
    JSON.stringify(left_out),
  );
});

test("D1: a component the repository defines over one element of a need answers that need, so a raw element beside it counts", () => {
  const dir = repo();
  const base = commit(dir, {
    "src/components/Button.tsx": lines(
      "export function Button(props) {",
      '  return <button type="button" {...props} />;',
      "}",
    ),
    "src/app/a/page.tsx": lines(
      'import { Button } from "@/components/Button";',
      "export default function Page() {",
      "  return <main><Button>Go</Button></main>;",
      "}",
    ),
  });
  const head = commit(dir, {
    "src/app/b/page.tsx": lines(
      "export default function Page() {",
      "  return <main><button>Go</button></main>;",
      "}",
    ),
  });
  const screens = [{ id: "b", kind: "form", file: "src/app/b/page.tsx" }];
  const { D1 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D1.counted, 1, JSON.stringify(D1.needs));
  const button = D1.needs.find((need) => need.need === "button");
  assert.deepEqual(button.before, ["Button"]);
  assert.deepEqual(button.built, ["button"]);
  assert.deepEqual(D1.wrappers, [{ name: "Button", need: "button" }]);
  // The whole repository: Button and the raw button, two components for one need.
  assert.equal(D1.repo, 1);
});

test("D1: a name that starts with another component's is a part only when drawn inside it (IconButton is no part of Icon)", () => {
  const dir = repo();
  const base = commit(dir, {
    "app/a/page.tsx": lines(
      "export default function Page() {",
      '  return <main><Icon name="x" /><Button>Go</Button></main>;',
      "}",
    ),
  });
  const head = commit(dir, {
    "app/b/page.tsx": lines(
      "export default function Page() {",
      "  return <main><IconButton /></main>;",
      "}",
    ),
    // A part drawn in a helper of its own, outside its head: the head is a compound all the same,
    // since another part of no need holds it.
    "app/b/nav.tsx": lines(
      "export function Nav() {",
      "  const entry = () => <SidebarMenuSubButton>Go</SidebarMenuSubButton>;",
      "  return (",
      "    <SidebarMenuSubItem>",
      "      <SidebarMenuSub>{entry()}</SidebarMenuSub>",
      "    </SidebarMenuSubItem>",
      "  );",
      "}",
    ),
  });
  const { D1 } = countConsistency({ repo: dir, base, head, screens: ONE_FORM });
  assert.deepEqual(D1.parts, ["SidebarMenuSubButton", "SidebarMenuSubItem"]);
  const button = D1.needs.find((need) => need.need === "button");
  assert.deepEqual(button.built, ["IconButton"]);
  assert.equal(D1.counted, 1);
});

test("D2: a screen laid out as its template that uses a component the page forbids is off", () => {
  const dir = repo();
  const base = commit(dir, LEDGERED_BEFORE);
  const head = commit(dir, {
    ...LEDGERED_BUILT,
    "app/partners/page.tsx": lines(
      "export default function Page() {",
      "  return (",
      '    <ListFrame title="Partners">',
      "      <DataTable rows={[]}>",
      "        <Card />",
      "      </DataTable>",
      "    </ListFrame>",
      "  );",
      "}",
    ),
  });
  const screens = [
    { id: "teams", kind: "list", file: "app/teams/page.tsx" },
    { id: "partners", kind: "list", file: "app/partners/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  const partners = D2.screens.find((screen) => screen.id === "partners");
  assert.equal(partners.layout, "ListFrame > DataTable");
  assert.equal(partners.off, true);
  assert.match(partners.why, /Card.*forbids/);
  assert.equal(D2.counted, 1);
});

test("D2: a page whose reference screen is not at the head keeps its frame, and says the first screen stood in", () => {
  const { dir, base } = ledgered();
  git(dir, "rm", "-q", "app/orders/page.tsx");
  git(dir, "commit", "-q", "-m", "drop the reference");
  const head = git(dir, "rev-parse", "HEAD");
  const { D2 } = countConsistency({ repo: dir, base, head, screens: LEDGERED_SCREENS });
  const [teams] = D2.screens;
  assert.equal(teams.template_from, "page+first-screen");
  assert.equal(teams.reference, "app/teams/page.tsx");
});

// ---- the second review of PR 276 ----

// A page whose frame the repository draws in its own code; the frame itself draws a component the
// page forbids screens to use directly.
const FRAMED_PAGE = (extra = []) =>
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
const FRAME = lines(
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
const framedScreen = (title, inside = "") =>
  lines(
    'import { ListFrame } from "../frames/list-frame";',
    "export default function Page() {",
    "  return (",
    `    <ListFrame title="${title}">`,
    `      <DataTable rows={[]}>${inside}</DataTable>`,
    "    </ListFrame>",
    "  );",
    "}",
  );
const FRAMED_SCREENS = [
  { id: "orders", kind: "list", file: "app/orders/page.tsx" },
  { id: "teams", kind: "list", file: "app/teams/page.tsx" },
];

test("D2: what the frame itself draws is no use of a forbidden component by its screens", () => {
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": FRAMED_PAGE(["ngoai_le: []"]),
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, { "app/teams/page.tsx": framedScreen("Teams") });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  assert.ok(D2.screens.every((screen) => screen.off === false));
});

test("D2: an exception of the page lets one file use a forbidden component, and only that file", () => {
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": FRAMED_PAGE([
      "ngoai_le:",
      "  - tep: app/teams/page.tsx",
      "    khoi: Spinner",
      "    ly_do: the loading of one section inside a body already loaded",
    ]),
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, {
    "app/teams/page.tsx": framedScreen("Teams", "<Spinner />"),
    "app/vendors/page.tsx": framedScreen("Vendors", "<Spinner />"),
  });
  const screens = [
    ...FRAMED_SCREENS,
    { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  const off = D2.screens.filter((screen) => screen.off).map((screen) => screen.id);
  assert.deepEqual(off, ["vendors"], JSON.stringify(D2.screens));
  assert.match(D2.screens.find((screen) => screen.id === "vendors").why, /Spinner/);
});

test("D2-repo: a kind whose page names its screens through a registry, not file patterns, is not compared", () => {
  const dir = repo();
  const page = FRAMED_PAGE(["ngoai_le: []"]).replace(
    'nhan_dien:\n  - "app/*/page.tsx"\n',
    "nhan_dien:\n  dang_ky: app/host.tsx\n  kind: [orders, teams]\n",
  );
  assert.match(page, /dang_ky/);
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, { "app/teams/page.tsx": framedScreen("Teams") });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.equal(D2.counted, 0);
  assert.equal(typeof D2.repo, "object", JSON.stringify(D2.repo));
  assert.match(D2.repo.not_compared, /list.*app\/host\.tsx/);
});

test("the counter refuses a copy with files git does not follow where it reads: a screen or design/", () => {
  const { dir, base, head } = plain();
  write(dir, { "app/extra/page.tsx": lines("export default function Page() {}") });
  assert.throws(() => countConsistency({ repo: dir, base, head, screens: LISTS }), /not follow/);
  rmSync(path.join(dir, "app/extra"), { recursive: true });
  write(dir, { "design/patterns/list.md": PAGE });
  assert.throws(() => countConsistency({ repo: dir, base, head, screens: LISTS }), /not follow/);
});

test("D1: a component of the base library's shape outside its folder (Slot or one element) answers the element's need", () => {
  const dir = repo();
  const base = commit(dir, {
    "src/components/button.tsx": lines(
      'import { Slot } from "@radix-ui/react-slot";',
      "function Button({ asChild = false, ...props }) {",
      '  const Comp = asChild ? Slot : "button";',
      '  return <Comp data-slot="button" {...props} />;',
      "}",
      "export { Button };",
    ),
    "src/app/a/page.tsx": lines(
      "export default function Page() {",
      "  return <main><Button>Go</Button></main>;",
      "}",
    ),
  });
  const head = commit(dir, {
    "src/app/b/page.tsx": lines(
      "export default function Page() {",
      "  return <main><button>Go</button></main>;",
      "}",
    ),
  });
  const screens = [{ id: "b", kind: "form", file: "src/app/b/page.tsx" }];
  const { D1 } = countConsistency({ repo: dir, base, head, screens });
  assert.deepEqual(D1.wrappers, [{ name: "Button", need: "button" }]);
  assert.equal(D1.counted, 1, JSON.stringify(D1.needs));
});

test("D2: with a frame named by the page, a screen's layout is read at the tree that draws it, not at a larger helper", () => {
  const sheet = (title, helper) =>
    lines(
      'import { ListFrame } from "../frames/list-frame";',
      "export default function Page() {",
      `  return <ListFrame title="${title}" body={<Body />} />;`,
      "}",
      "function Body() {",
      "  return (",
      ...helper,
      "  );",
      "}",
    );
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": FRAMED_PAGE(["ngoai_le: []"]),
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": sheet("Orders", [
      "    <section><DataTable rows={[]} /><Pager /></section>",
    ]),
  });
  const head = commit(dir, {
    "app/teams/page.tsx": sheet("Teams", [
      "    <div>",
      "      <Stats />",
      "      <History />",
      "      <section><Notes /></section>",
      "    </div>",
    ]),
  });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.deepEqual(
    D2.screens.map((screen) => screen.layout),
    ["ListFrame > (no part)", "ListFrame > (no part)"],
  );
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  assert.deepEqual(layoutOf("<A><B /></A>; <C />", "C"), { frame: "C", parts: [] });
});

test("D2: a screen that draws the frame's presentation layer the page names (lop_trinh_bay) draws the frame", () => {
  const dir = repo();
  const page = FRAMED_PAGE(["ngoai_le: []"]).replace(
    "  nhap: app/frames/list-frame.tsx\n",
    "  nhap: app/frames/list-frame.tsx\n  lop_trinh_bay: ListLayer\n",
  );
  assert.match(page, /lop_trinh_bay/);
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": lines(
      'import { ListFrame } from "../frames/list-frame";',
      "export default function Page() {",
      '  return <ListFrame title="Orders" />;',
      "}",
    ),
  });
  const head = commit(dir, {
    "app/teams/page.tsx": lines(
      'import { ListLayer } from "../frames/list-layer";',
      "export default function Page() {",
      '  return <ListLayer title="Teams" />;',
      "}",
    ),
  });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.deepEqual(
    D2.screens.map((screen) => [screen.layout, screen.off]),
    [
      ["ListFrame > (no part)", false],
      ["ListFrame > (no part)", false],
    ],
    JSON.stringify(D2.screens),
  );
});

test("D2: a page whose reference screen is the frame's own file makes the frame the template: a screen drawing it is on it", () => {
  const dir = repo();
  const page = FRAMED_PAGE(["ngoai_le: []"]).replace(
    "  tep: app/orders/page.tsx\n",
    "  tep: app/frames/list-frame.tsx\n",
  );
  assert.match(page, /tep: app\/frames\/list-frame\.tsx/);
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, { "app/teams/page.tsx": framedScreen("Teams") });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  assert.ok(D2.screens.every((screen) => screen.reference === "app/frames/list-frame.tsx"));
});
