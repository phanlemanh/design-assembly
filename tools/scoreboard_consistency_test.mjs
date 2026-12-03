// The consistency measures of definition 4 (item 26.4, choices 1a to 4a of the consistency sheet):
// D1 one need, how many components; D2 screens off the template of their kind; D3 values outside
// the tokens. Each counts what a run built or touched, and beside it the whole repository. Each test
// builds its own sample repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_consistency_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { countConsistency, layoutOf, needOf } from "./scoreboard_consistency.mjs";
import { forbiddenIn } from "./scoreboard_imports.mjs";
import { templatesOf } from "./scoreboard_templates.mjs";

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
    'import { ListFrame } from "@/frames/list";',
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
      'import { ListFrame } from "@/frames/list";',
      'import { Card } from "@/components/ui/card";',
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
const framedScreen = (title, inside = "", imports = []) =>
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
    "app/teams/page.tsx": framedScreen("Teams", "<Spinner />", [
      'import { Spinner } from "@/components/ui/spinner";',
    ]),
    "app/vendors/page.tsx": framedScreen("Vendors", "<Spinner />", [
      'import { Spinner } from "@/components/ui/spinner";',
    ]),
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
      'import { ListLayer } from "../frames/list-frame";',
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

// ---- the third review of PR 276: the kit's rules, and the main render ----

const SHEET_PAGE = (extra = []) =>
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
const PARTS = lines(
  'import { Spinner } from "@/components/ui/spinner";',
  "export function SheetFrame(props) {",
  "  return <aside>{props.loading ? <Spinner /> : props.body}</aside>;",
  "}",
  "export function SheetLayer(props) {",
  "  return <SheetFrame {...props} />;",
  "}",
);
const DEAL = lines(
  'import { SheetFrame } from "./parts";',
  "export function DealSheet() {",
  '  return <SheetFrame title="Deal" />;',
  "}",
);
// A repository with the sheet kind and its reference screen; each test adds one built screen.
const sheetCase = (files, extra = []) => {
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
const builtSheet = (D2) => D2.screens.find((screen) => screen.id !== "deal");

test("D2 (kit's rule): a forbidden component the screen imports counts, even drawn only inside a prop of the frame", () => {
  const D2 = sheetCase({
    "app/sheets/busy-sheet.tsx": lines(
      'import { Spinner } from "@/components/ui/spinner";',
      'import { SheetFrame } from "./parts";',
      "export function BusySheet({ busy }) {",
      '  return <SheetFrame title="x" actions={busy ? <Spinner /> : null} />;',
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /Spinner/);
});

test("D2 (kit's rule): a forbidden component drawn in a slot, or by a helper of the same file, counts", () => {
  const slot = sheetCase({
    "app/sheets/slot-sheet.tsx": lines(
      'import { Dialog, DialogContent } from "@/components/ui/dialog";',
      'import { SheetFrame } from "./parts";',
      "export function SlotSheet() {",
      "  return (",
      '    <SheetFrame title="x" body={<Dialog open><DialogContent>hi</DialogContent></Dialog>} />',
      "  );",
      "}",
    ),
  });
  assert.equal(builtSheet(slot).off, true, JSON.stringify(slot.screens));
  assert.match(builtSheet(slot).why, /Dialog/);
  const helper = sheetCase({
    "app/sheets/helper-sheet.tsx": lines(
      'import { Dialog } from "@/components/ui/dialog";',
      'import { SheetFrame } from "./parts";',
      "function Body() {",
      "  return <Dialog open />;",
      "}",
      "export function HelperSheet() {",
      '  return <SheetFrame title="x" body={<Body />} />;',
      "}",
    ),
  });
  assert.equal(builtSheet(helper).off, true, JSON.stringify(helper.screens));
});

test("D2 (kit's rule): cam_ho forbids a family: a part of a forbidden component counts too", () => {
  const D2 = sheetCase(
    {
      "app/sheets/family-sheet.tsx": lines(
        'import { SheetContent } from "@/components/ui/sheet";',
        'import { SheetFrame } from "./parts";',
        "export function FamilySheet() {",
        '  return <SheetFrame title="x" body={<SheetContent />} />;',
        "}",
      ),
    },
    ["cam_ho: [Sheet]"],
  );
  assert.equal(builtSheet(D2).off, true, JSON.stringify(D2.screens));
  assert.match(builtSheet(D2).why, /SheetContent/);
});

test("D2: a main render that does not draw the frame is off, even when an early return draws it", () => {
  const D2 = sheetCase({
    "app/sheets/rogue-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function RogueSheet({ loading }) {",
      '  if (loading) return <SheetFrame loading title="x" />;',
      "  return (",
      "    <div>",
      "      <h1>Rogue</h1>",
      "      <section><p>a</p><p>b</p></section>",
      "      <table><tbody><tr><td>1</td></tr></tbody></table>",
      "      <footer>f</footer>",
      "    </div>",
      "  );",
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /main render/);
});

test("D2: a frame of the same name from another file is not the page's frame", () => {
  const D2 = sheetCase({
    "app/sheets/own-frame.tsx": lines(
      "export function SheetFrame({ title }) {",
      "  return <div>{title}</div>;",
      "}",
    ),
    "app/sheets/fake-sheet.tsx": lines(
      'import { SheetFrame } from "./own-frame";',
      "export function FakeSheet() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /app\/sheets\/parts\.tsx/);
});

test("D2: a presentation layer named at the top level of the page (lop_trinh_bay) is the frame too, as the kit reads it", () => {
  const D2 = sheetCase(
    {
      "app/sheets/layer-sheet.tsx": lines(
        'import { SheetLayer } from "./parts";',
        "export function LayerSheet() {",
        '  return <SheetLayer title="x" />;',
        "}",
      ),
    },
    ["lop_trinh_bay: SheetLayer"],
  );
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
  assert.equal(builtSheet(D2).layout, "SheetFrame > (no part)");
});

test("D2: a screen that draws, in a fragment, one component of its own file that draws the frame, and a dialog on a condition, is on the frame", () => {
  const D2 = sheetCase({
    "app/sheets/kr-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function KhungKr({ title }) {",
      "  return <SheetFrame title={title} />;",
      "}",
      "export function KrSheet({ open }) {",
      "  return (",
      "    <>",
      '      <KhungKr title="Kr" />',
      "      {open ? <Picker /> : null}",
      "    </>",
      "  );",
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, false, JSON.stringify(D2.screens));
  assert.equal(built.layout, "SheetFrame > (no part)");
});

test("D2: with the frame's own file as reference, a main render that holds the frame is on, one that does not is off", () => {
  const page = (extra) =>
    SHEET_PAGE(extra).replace(
      "  tep: app/sheets/deal-sheet.tsx\n",
      "  tep: app/sheets/parts.tsx\n",
    );
  const run = (files) => {
    const dir = repo();
    const base = commit(dir, {
      "design/patterns/sheet.md": page([]),
      "app/sheets/parts.tsx": PARTS,
      "app/sheets/deal-sheet.tsx": DEAL,
    });
    const head = commit(dir, files);
    const screens = [
      { id: "deal", kind: "sheet", file: "app/sheets/deal-sheet.tsx" },
      { id: "built", kind: "sheet", file: Object.keys(files)[0] },
    ];
    return countConsistency({ repo: dir, base, head, screens }).D2;
  };
  const wrapped = run({
    "app/sheets/wild-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function WildSheet() {",
      "  return (",
      "    <div>",
      "      <aside>side</aside>",
      "      <section><h2>Chart</h2></section>",
      '      <SheetFrame title="x" />',
      "      <footer>f</footer>",
      "    </div>",
      "  );",
      "}",
    ),
  });
  // The frame drawn beside other parts inside a wrapper is held by the main render (the fourth review's
  // rule): with the frame's own file as reference there is no layout to compare, so it is on.
  assert.deepEqual(
    wrapped.screens.map((screen) => screen.off),
    [false, false],
    JSON.stringify(wrapped.screens),
  );
  const early = run({
    "app/sheets/wild2-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function Wild2Sheet({ empty }) {",
      '  if (empty) return <SheetFrame title="x" />;',
      "  return <main><h1>Other</h1><ul><li>a</li></ul></main>;",
      "}",
    ),
  });
  assert.deepEqual(
    early.screens.map((screen) => screen.off),
    [false, true],
    JSON.stringify(early.screens),
  );
});

test("the counter refuses a path with a space git does not follow, and a screen git ignores", () => {
  const { dir, base, head } = plain();
  write(dir, { "app/odd name/page.tsx": lines("export default function Page() {}") });
  assert.throws(() => countConsistency({ repo: dir, base, head, screens: LISTS }), /not follow/);
  rmSync(path.join(dir, "app/odd name"), { recursive: true });
  const ignored = repo();
  const from = commit(ignored, { ".gitignore": "app/hidden/\n", ...BEFORE });
  const to = commit(ignored, BUILT);
  write(ignored, { "app/hidden/page.tsx": lines("export default function Page() {}") });
  const screens = [...LISTS, { id: "hidden", kind: "list", file: "app/hidden/page.tsx" }];
  assert.throws(
    () => countConsistency({ repo: ignored, base: from, head: to, screens }),
    /not in the commit/,
  );
});

// The kit's rule of forbidden components, ported (decision 0165): the same answers on the same
// sources. Where the kit is installed beside this checkout, its own function gives them too.
const KIT_CASES = [
  {
    text: 'import { Spinner as Loading } from "@/components/ui/spinner";\nconst a = <Loading />;\nconst b = <Loading size="s" />;\n',
    found: [{ name: "Spinner", times: 2 }],
  },
  {
    text: 'import { Dialog } from "@/components/ui/dialog";\n',
    found: [{ name: "Dialog", times: 1 }],
  },
  {
    text: 'import type { Sheet } from "@/components/ui/sheet";\n',
    found: [{ name: "Sheet", times: 1 }],
  },
  {
    text: 'import Spinner from "./spinner";\nconst a = <Spinner />;\n',
    found: [{ name: "Spinner", times: 1 }],
  },
  {
    text: 'import * as Ui from "@/components/ui";\nconst a = <Ui.Dialog />;\nconst b = Ui.SheetContent;\n',
    found: [
      { name: "Dialog", times: 1 },
      { name: "SheetContent", times: 1 },
    ],
  },
  {
    text: 'import { SheetContent, SheetHeader, Button } from "@/components/ui/sheet";\nconst a = <SheetContent><SheetHeader /></SheetContent>;\n',
    found: [
      { name: "SheetContent", times: 1 },
      { name: "SheetHeader", times: 1 },
    ],
  },
  { text: 'const Chart = dynamic(() => import("./chart"));\n', dynamic: true },
  { text: 'const x = require("./x");\n', dynamic: true },
];
const KIT_RULES = { forbidden: ["Spinner", "Dialog", "Sheet"], families: ["Sheet"] };

test("D2 (kit's rule, ported): forbidden components by the imports, their families and namespaces; an import on the fly is not read", () => {
  for (const item of KIT_CASES) {
    const result = forbiddenIn(KIT_RULES, item.text);
    assert.equal(result.dynamic, Boolean(item.dynamic), item.text);
    assert.deepEqual(result.found, item.found ?? [], item.text);
  }
});

const KIT = path.join(
  homedir(),
  ".claude/plugins/marketplaces/delivery-loop/plugins/acceptance-gate/scripts/ban-do-khuon.cjs",
);
test(
  "D2 (kit's rule, ported): the kit's own lechTrongTep gives the same answers, where it is installed",
  { skip: existsSync(KIT) ? false : `the kit is not installed at ${KIT}` },
  () => {
    const { lechTrongTep } = createRequire(import.meta.url)(KIT);
    const kind = {
      khuon: { ten: "SheetFrame", nhap: "", lop_trinh_bay: [] },
      cam_ngoai_khuon: KIT_RULES.forbidden,
      cam_ho: KIT_RULES.families,
      thay_cho: {},
      khe_bat_buoc: [],
      don_vi: "man",
    };
    for (const item of KIT_CASES) {
      const kit = lechTrongTep(kind, "a.tsx", item.text);
      assert.equal(kit.khong_do.includes("nhập động"), Boolean(item.dynamic), item.text);
      assert.deepEqual(
        kit.lech
          .filter((row) => row.loai === "cam")
          .map((row) => ({ name: row.khoi, times: row.so })),
        item.found ?? [],
        item.text,
      );
    }
  },
);

// ---- the fourth review of PR 276: the main render holds the frame ----

test("D2: a main render that holds the frame under a page header, a guard, Suspense or a wrapper of no box is on", () => {
  const D2 = sheetCase({
    "app/sheets/guard.tsx": lines(
      "export function Guard({ children }) {",
      "  return <>{children}</>;",
      "}",
    ),
    "app/sheets/header-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      'import { Guard } from "./guard";',
      'import { Suspense } from "react";',
      "export function HeaderSheet() {",
      "  return (",
      "    <>",
      "      <h1>Head</h1>",
      "      <Guard>",
      "        <Suspense fallback={null}>",
      '          <div className="contents">',
      '            <SheetFrame title="x" />',
      "          </div>",
      "        </Suspense>",
      "      </Guard>",
      "    </>",
      "  );",
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, false, JSON.stringify(D2.screens));
  assert.equal(built.layout, "SheetFrame > (no part)");
});

test("D2: a ternary main render is judged on both branches: a branch that draws no frame is off", () => {
  const D2 = sheetCase({
    "app/sheets/both-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function BothSheet({ a }) {",
      '  return a ? <SheetFrame title="x" /> : <SheetFrame title="y" loading />;',
      "}",
    ),
    "app/sheets/half-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function HalfSheet({ a }) {",
      '  return a ? <SheetFrame title="x" /> : <div>nope</div>;',
      "}",
    ),
  });
  const off = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen.off]));
  assert.deepEqual(
    off,
    { deal: false, "both-sheet": false, "half-sheet": true },
    JSON.stringify(D2.screens),
  );
});

test("D2: a main render that draws the frame through a variable of the component, or one component of the repository's own (one file down), holds it", () => {
  const D2 = sheetCase({
    "app/sheets/var-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function VarSheet({ stand }) {",
      "  const page = (",
      "    <>",
      "      <h1>Head</h1>",
      '      <SheetFrame title="x" />',
      "    </>",
      "  );",
      "  return stand ? <Roles>{page}</Roles> : page;",
      "}",
    ),
    "app/sheets/grid.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function Grid() {",
      '  return <SheetFrame title="g" />;',
      "}",
    ),
    "app/sheets/grid-sheet.tsx": lines(
      'import { Grid } from "./grid";',
      "export default function Page() {",
      "  return (",
      "    <>",
      "      <h1>Sent</h1>",
      "      <Grid />",
      "    </>",
      "  );",
      "}",
    ),
  });
  const off = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen.off]));
  assert.deepEqual(
    off,
    { deal: false, "var-sheet": false, "grid-sheet": false },
    JSON.stringify(D2.screens),
  );
});

test("D2: a function declared after the final return is not the main render", () => {
  const D2 = sheetCase({
    "app/sheets/after-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function AfterSheet() {",
      '  return <SheetFrame title="x" />;',
      "  function local() {",
      "    return <div><p /></div>;",
      "  }",
      "}",
    ),
  });
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: a frame drawn through a namespace import (P.SheetFrame) is the frame, from its file only", () => {
  const on = sheetCase({
    "app/sheets/ns-sheet.tsx": lines(
      'import * as P from "./parts";',
      "export function NsSheet() {",
      '  return <P.SheetFrame title="x" />;',
      "}",
    ),
  });
  assert.equal(builtSheet(on).off, false, JSON.stringify(on.screens));
  const off = sheetCase({
    "app/sheets/other.tsx": lines("export function SheetFrame() {", "  return <div />;", "}"),
    "app/sheets/nsx-sheet.tsx": lines(
      'import * as P from "./other";',
      "export function NsxSheet() {",
      '  return <P.SheetFrame title="x" />;',
      "}",
    ),
  });
  assert.equal(builtSheet(off).off, true, JSON.stringify(off.screens));
  assert.match(builtSheet(off).why, /app\/sheets\/parts\.tsx/);
});

test("D2: a presentation layer in a file of its own is checked by its name, as the kit does", () => {
  const D2 = sheetCase(
    {
      "app/sheets/layer.tsx": lines(
        'import { SheetFrame } from "./parts";',
        "export function SheetLayer(props) {",
        "  return <SheetFrame {...props} />;",
        "}",
      ),
      "app/sheets/lay-sheet.tsx": lines(
        'import { SheetLayer } from "./layer";',
        "export function LaySheet() {",
        '  return <SheetLayer title="L" />;',
        "}",
      ),
    },
    ["lop_trinh_bay: SheetLayer"],
  );
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: the top-level presentation layer joins the frame's own (templatesOf)", () => {
  const dir = repo();
  commit(dir, {
    "design/patterns/sheet.md": SHEET_PAGE(["lop_trinh_bay: [SheetLayer, SheetFrame]"]).replace(
      "  nhap: app/sheets/parts.tsx\n",
      "  nhap: app/sheets/parts.tsx\n  lop_trinh_bay: [KhungNgan, SheetLayer]\n",
    ),
    "app/sheets/parts.tsx": PARTS,
  });
  assert.deepEqual(templatesOf(dir).get("sheet").frames, ["SheetFrame", "KhungNgan", "SheetLayer"]);
});

test("D2: an alias of a monorepo app is read through its tsconfig paths; an alias read nowhere is not compared, never off", () => {
  const page = SHEET_PAGE()
    .replace("  nhap: app/sheets/parts.tsx\n", "  nhap: apps/web/sheets/parts.tsx\n")
    .replace('  - "app/sheets/*-sheet.tsx"\n', '  - "apps/web/sheets/*-sheet.tsx"\n')
    .replace("  tep: app/sheets/deal-sheet.tsx\n", "  tep: apps/web/sheets/deal-sheet.tsx\n");
  const run = (screen) => {
    const dir = repo();
    const base = commit(dir, {
      "design/patterns/sheet.md": page,
      "tsconfig.base.json": lines("{", '  "compilerOptions": { "strict": true }', "}"),
      "apps/web/tsconfig.json": lines(
        "{",
        "  // the app's own aliases",
        '  "extends": "../../tsconfig.base.json",',
        '  "compilerOptions": {',
        '    "paths": { "@/*": ["./*"] },',
        "  },",
        "}",
      ),
      "apps/web/sheets/parts.tsx": PARTS,
      "apps/web/sheets/deal-sheet.tsx": DEAL,
    });
    const head = commit(dir, { "apps/web/views/view-sheet.tsx": screen });
    const screens = [
      { id: "deal", kind: "sheet", file: "apps/web/sheets/deal-sheet.tsx" },
      { id: "view", kind: "sheet", file: "apps/web/views/view-sheet.tsx" },
    ];
    return countConsistency({ repo: dir, base, head, screens }).D2;
  };
  const viaAlias = run(
    lines(
      'import { SheetFrame } from "@/sheets/parts";',
      "export function ViewSheet() {",
      '  return <SheetFrame title="v" />;',
      "}",
    ),
  );
  assert.equal(viaAlias.counted, 0, JSON.stringify(viaAlias));
  const unknown = run(
    lines(
      'import { SheetFrame } from "~web/sheets/parts";',
      "export function ViewSheet() {",
      '  return <SheetFrame title="v" />;',
      "}",
    ),
  );
  assert.equal(unknown.counted, undefined, JSON.stringify(unknown));
  assert.match(unknown.not_compared, /~web\/sheets\/parts/);
});

test("D2-repo: the frame's own file is not judged as a screen of its kind", () => {
  const dir = repo();
  const page = SHEET_PAGE().replace('  - "app/sheets/*-sheet.tsx"\n', '  - "app/sheets/*.tsx"\n');
  const base = commit(dir, {
    "design/patterns/sheet.md": page,
    "app/sheets/parts.tsx": PARTS,
    "app/sheets/deal-sheet.tsx": DEAL,
  });
  const head = commit(dir, { "app/sheets/deal-sheet.tsx": DEAL.replace('"Deal"', '"Deal 2"') });
  const screens = [{ id: "deal", kind: "sheet", file: "app/sheets/deal-sheet.tsx" }];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D2.repo, 0, JSON.stringify(D2.repo_off));
});

test("D2: an empty item of cam_ho forbids nothing, as the kit drops it", () => {
  const D2 = sheetCase(
    {
      "app/sheets/plain-sheet.tsx": lines(
        'import { Button } from "@/components/ui/button";',
        'import { SheetFrame } from "./parts";',
        "export function PlainSheet() {",
        '  return <SheetFrame title="x" actions={<Button />} />;',
        "}",
      ),
    },
    ['cam_ho: ["", null]'],
  );
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: a screen the page takes out of its kind (ngoai_le with no khoi) is not counted", () => {
  const D2 = sheetCase(
    {
      "app/sheets/odd-sheet.tsx": lines(
        "export function OddSheet() {",
        "  return <div>odd</div>;",
        "}",
      ),
    },
    ["ngoai_le:", "  - tep: app/sheets/odd-sheet.tsx", "    ly_do: a sheet of another kind"],
  );
  const odd = builtSheet(D2);
  assert.equal(odd.off, false, JSON.stringify(D2.screens));
  assert.match(odd.left_out, /ngoai_le/);
  assert.equal(D2.counted, 0);
});

test(
  "D2 (kit's rule, ported): the kit's own docBanDo reads the pages as the counter does, where it is installed",
  { skip: existsSync(KIT) ? false : `the kit is not installed at ${KIT}` },
  () => {
    const { docBanDo } = createRequire(import.meta.url)(KIT);
    const pages = [
      SHEET_PAGE(),
      SHEET_PAGE([
        "cam_ho: [Sheet]",
        "lop_trinh_bay: SheetLayer",
        "thay_cho:",
        "  Spinner: SheetLoading",
      ]),
      SHEET_PAGE(['cam_ho: ["", Sheet]']).replace(
        "ngoai_le: []\n",
        [
          "ngoai_le:",
          "  - tep: app/sheets/a-sheet.tsx",
          "    khoi: [Spinner, Dialog]",
          "    ly_do: one loading section",
          "  - tep: app/sheets/b-sheet.tsx",
          "    ly_do: another kind",
          "  - tep: app/sheets/c-sheet.tsx",
          "    khoi: Sheet",
          "",
        ].join("\n"),
      ),
    ];
    for (const text of pages) {
      const dir = repo();
      commit(dir, { "design/patterns/sheet.md": text, "app/sheets/parts.tsx": PARTS });
      const mine = templatesOf(dir).get("sheet");
      const kit = docBanDo(text, "design/patterns/sheet.md").nhom;
      assert.equal(mine.frame, kit.khuon.ten);
      assert.equal(mine.frameImport, kit.khuon.nhap);
      assert.deepEqual(mine.frames.slice(1), kit.khuon.lop_trinh_bay);
      assert.deepEqual(mine.forbidden, kit.cam_ngoai_khuon);
      assert.deepEqual(mine.families, kit.cam_ho);
      assert.deepEqual(mine.replacements, kit.thay_cho);
      assert.deepEqual(mine.globs, kit.nhan_dien);
      assert.deepEqual(
        mine.left,
        kit.ngoai_le.filter((item) => item.khoi === null && item.ly_do).map((item) => item.tep),
      );
      for (const item of kit.ngoai_le.filter((entry) => entry.khoi !== null)) {
        assert.equal(mine.excused(item.tep, item.khoi), Boolean(item.ly_do), JSON.stringify(item));
      }
    }
  },
);

test("D2 (kit's rule): a shared component the screen draws is not checked for forbidden components; the kit checks the files of the kind", () => {
  const D2 = sheetCase({
    "app/shared/timeline.tsx": lines(
      'import { Spinner } from "@/components/ui/spinner";',
      "export function Timeline({ busy }) {",
      "  return <ol>{busy ? <Spinner /> : null}</ol>;",
      "}",
    ),
    "app/sheets/history-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      'import { Timeline } from "../shared/timeline";',
      "export function HistorySheet() {",
      "  return (",
      "    <>",
      '      <SheetFrame title="x" />',
      "      <Timeline busy />",
      "    </>",
      "  );",
      "}",
    ),
  });
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});
