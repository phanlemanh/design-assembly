// The consistency measures of definition 4 (item 26.4, choices 1a to 4a of the consistency sheet):
// D1 one need, how many components; D2 screens off the template of their kind; D3 values outside
// the tokens. Each counts what a run built or touched, and beside it the whole repository. Each test
// builds its own sample repository; no network, no file of another repository.
// D2 is tested in tools/scoreboard_screens_test.mjs, and the kit's rule of forbidden components in
// tools/scoreboard_imports_test.mjs. Run with `node --test tools/scoreboard_consistency_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { countConsistency, needOf } from "./scoreboard_consistency.mjs";
import {
  git,
  write,
  repo,
  commit,
  lines,
  BEFORE,
  BUILT,
  plain,
  LISTS,
  PAGE,
  ledgered,
  LEDGERED_SCREENS,
} from "./scoreboard_consistency_fixtures.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

// ---- the second review of PR 276 ----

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

// ---- the third review of PR 276: the kit's rules, and the main render ----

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
