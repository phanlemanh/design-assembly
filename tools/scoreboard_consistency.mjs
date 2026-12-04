// The consistency measures of definition 4 (item 26.4; docs/trials/stage-26-4-consistency-sheet.md,
// choices 1a to 4a): what one branch of one case built, read as a range of commits BASE..HEAD of its
// copy, in any repository (a fresh floor, Next.js, a monorepo), with or without the plugin's ledgers.
//
//   D1  one need, how many components: for each need the built code uses, the components the build
//       added for it beyond those the repository already used for it (at least one).
//   D2  screens off the template of their kind: the built screens whose layout differs from the
//       template of their kind.
//   D3  values outside the tokens: raw colours, sizes, spacing and radii in the lines the build added,
//       read by the same rule as M1's raw-value kind.
//
// Choice 1a judges only what the run built or touched; the number of the whole repository at HEAD is
// written beside each (repo), as a diagnostic. Where an input cannot be read, the output says what it
// fell back to (needs_from, template_from) or why it gives no number (not_compared): never a guess.
// It counts; it judges nothing. Called through `node tools/scoreboard_count.mjs consistency`.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isByHand } from "../plugins/design-assembly/templates/tools/design-assembly/intake-ledger.mjs";
import { readIntake, readTheme } from "../plugins/design-assembly/scripts/store.mjs";
import { addedLines, isComment, rawValuesOf } from "./scoreboard_count.mjs";
import { jsxForest } from "./scoreboard_jsx.mjs";
import { countRepositoryScreens, countScreens, layoutIn } from "./scoreboard_screens.mjs";
import { templatesOf } from "./scoreboard_templates.mjs";

const BUFFER = 512 * 1024 * 1024;
const git = (repo, ...args) =>
  spawnSync("git", ["-C", repo, "-c", "core.quotepath=false", ...args], {
    encoding: "utf8",
    maxBuffer: BUFFER,
  });
const revision = (repo, rev) => {
  const found = git(repo, "rev-parse", "--verify", "--quiet", `${rev}^{commit}`);
  if (found.status !== 0) throw new Error(`git cannot read the revision ${rev} in ${repo}`);
  return found.stdout.trim();
};

// The code a run writes: these extensions, and not what is never a decision of a screen.
const EXTENSIONS = ["tsx", "ts", "jsx", "js", "mjs", "css"];
const SOURCE = new RegExp(`\\.(${EXTENSIONS.join("|")})$`);
const NOT_SOURCE = [
  /(^|\/)(node_modules|dist|build|out|coverage|\.next|\.turbo|generated)\//,
  /(^|\/)(tests?|__tests__|e2e)\//,
  /\.(test|spec|stories)\.[cm]?[jt]sx?$/,
  /\.d\.ts$/,
  /(^|\/)[^/]*\.config\.[cm]?[jt]s$/,
];
// The base library a repository takes in whole (the shadcn convention): its values are the
// source's, and its tags define components rather than use them for a need.
const LIBRARY = /(^|\/)(components\/ui|packages\/ui)\//;
const LEFT_OUT = [
  "tests, stories, configuration (*.config.*), type declarations (.d.ts), generated code and build folders (node_modules, dist, build, out, coverage, .next, .turbo, generated)",
  "the base library taken in whole: every file under a components/ui/ folder (the shadcn convention) or under packages/ui/ (the ui package of a monorepo)",
  "the plugin's own tool: a file under tools/design-assembly/ whose content is a version of the plugin's file at that path in the history of the design-assembly checkout the counter runs from (a blob of plugins/design-assembly/templates/tools/design-assembly/ that its HEAD reaches); a file there that this history never held is the run's, and is counted",
];

// ---- the plugin's own tool, as it ships it ----

// The setup the plugin writes into a repository is the run's work and is counted (src/, design/),
// except its tool: tools/design-assembly/ is copied whole from one version of the plugin, and a
// person never edits it by hand. A file there is the plugin's when its blob is one the plugin has
// shipped at the same path; any other file there is code the run wrote.
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHIPPED_FROM = "plugins/design-assembly/templates/tools/design-assembly/";
const SHIPPED_TO = "tools/design-assembly/";
const shippedBlobs = (pluginRepo) => {
  const log = git(
    pluginRepo,
    "log",
    "HEAD",
    "--format=",
    "--raw",
    "--no-abbrev",
    "--no-renames",
    "--",
    SHIPPED_FROM,
  );
  if (log.status !== 0) {
    throw new Error(`git cannot read the plugin's tool in ${pluginRepo}: ${log.stderr}`);
  }
  // Both sides of each change: a version a merge brought in shows only as the side a later change
  // left. The tree as it stands adds the versions no change has left yet.
  const shipped = new Set();
  const add = (file, blob) => {
    if (file.startsWith(SHIPPED_FROM) && !/^0+$/.test(blob)) {
      shipped.add(`${file.slice(SHIPPED_FROM.length)}\0${blob}`);
    }
  };
  for (const line of log.stdout.split("\n")) {
    const found = /^:\d+ \d+ ([0-9a-f]+) ([0-9a-f]+) \w+\t(.+)$/.exec(line);
    if (found) [found[1], found[2]].forEach((blob) => add(found[3], blob));
  }
  const now = git(pluginRepo, "ls-tree", "-r", "HEAD", "--", SHIPPED_FROM);
  for (const line of now.stdout.split("\n")) {
    const found = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line);
    if (found) add(found[2], found[1]);
  }
  return shipped;
};
const pluginFilesAt = (repo, rev, shipped) => {
  const listed = git(repo, "ls-tree", "-r", rev, "--", SHIPPED_TO);
  if (listed.status !== 0)
    throw new Error(`git cannot list ${SHIPPED_TO} at ${rev}: ${listed.stderr}`);
  return new Set(
    listed.stdout
      .split("\n")
      .map((line) => /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line))
      .filter((found) => found && shipped.has(`${found[2].slice(SHIPPED_TO.length)}\0${found[1]}`))
      .map((found) => found[2]),
  );
};

// ---- D1: the needs, from the closed list and the catalog ----

// The closed list of needs a component's name or an HTML element tells, when no catalog says it.
// Read in this order; a part of a component (DialogContent, TableRow) answers no need of its own.
const TYPE = (rest) => /\btype=["']([a-z-]+)["']/.exec(rest ?? "")?.[1] ?? "text";
const NEEDS = [
  {
    need: "date",
    element: (tag, rest) =>
      tag === "input" && ["date", "datetime-local", "month", "week", "time"].includes(TYPE(rest)),
    name: /^(?:\w*DatePicker|\w*DateRangePicker|DateInput|DateField|Calendar)$/,
  },
  {
    need: "checkbox",
    element: (tag, rest) => tag === "input" && TYPE(rest) === "checkbox",
    name: /^\w*Checkbox$/,
  },
  {
    need: "radio",
    element: (tag, rest) => tag === "input" && TYPE(rest) === "radio",
    name: /^\w*Radio(?:Group)?$/,
  },
  { need: "confirm", name: /^(?:AlertDialog|Confirm(?:Dialog|ation)?)$/ },
  { need: "dialog", element: (tag) => tag === "dialog", name: /^(?!Alert)\w*(?:Dialog|Modal)$/ },
  { need: "side-panel", name: /^(?:\w*Sheet|\w*Drawer|SidePanel)$/ },
  {
    need: "button",
    element: (tag, rest) =>
      tag === "button" || (tag === "input" && ["submit", "button", "reset"].includes(TYPE(rest))),
    name: /^(?!.*(?:Radio|Toggle))\w*Button$/,
  },
  {
    need: "select",
    element: (tag) => tag === "select",
    name: /^(?:\w*Select|Combobox|Autocomplete)$/,
  },
  {
    need: "text-field",
    element: (tag, rest) =>
      tag === "textarea" ||
      (tag === "input" && !["hidden", "file", "range", "color", "image"].includes(TYPE(rest))),
    name: /^(?!.*Date)(?:\w*Input|Textarea|TextArea|TextField)$/,
  },
  { need: "switch", name: /^(?:Switch|Toggle)$/ },
  { need: "table", element: (tag) => tag === "table", name: /^(?:\w*Table|DataGrid)$/ },
  { need: "notice", name: /^(?:Alert|\w*Banner|Callout|Notice)$/ },
  { need: "empty", name: /^(?:Empty|\w*EmptyState|NoResults?)$/ },
  { need: "badge", name: /^(?:\w*Badge|Pill|Chip|Tag)$/ },
];
const ELEMENTS = new Set(["button", "input", "select", "textarea", "table", "dialog"]);
// A layer over the page, not a part of its layout.
const OVERLAYS = new Set(["dialog", "confirm", "side-panel"]);

// The need of one tag by the closed list, or null. `rest` is what follows the tag on its line.
export function needOf(tag, rest = "") {
  if (!tag) return null;
  const element = /^[a-z]/.test(tag);
  for (const entry of NEEDS) {
    if (element ? entry.element?.(tag, rest) : entry.name.test(tag)) return entry.need;
  }
  return null;
}

// A JSX tag: a component (with its member, <Dialog.Root>) or an element; a name that follows an
// identifier is a type argument (useState<Item>), and one followed by extends a type parameter.
const TAG =
  /(?<![\w$.)\]])<([A-Za-z][A-Za-z0-9]*)(?:\.[A-Za-z0-9.]+)?(?!\s+extends\b)(?=[\s/>]|$)/g;
const everyTagOfLine = (text) =>
  [...text.matchAll(TAG)].map((m) => ({ name: m[1], rest: text.slice(m.index + m[0].length) }));
const tagsOfLine = (text) =>
  everyTagOfLine(text).filter(({ name }) => /^[A-Z]/.test(name) || ELEMENTS.has(name));

// One set of labels joined when one component carries two of them: the catalog's need and the
// closed list's need of the same component are one need.
const unionFind = () => {
  const parent = new Map();
  const top = (label) => {
    if (!parent.has(label)) parent.set(label, label);
    return parent.get(label) === label ? label : top(parent.get(label));
  };
  const join = (a, b) => parent.set(top(b), top(a));
  return { top, join };
};

const sorted = (set) => [...set].sort();

// A component the repository defines in its own code (not the base library, not a block taken from
// an outside source) is a composition: it answers no need itself, and the tags it draws are counted
// where it is defined. A RenameDialog drawn from Dialog is one dialog, not a second one.
const DEFINES = /\b(?:function|const|let|class)\s+([A-Z][A-Za-z0-9]*)\b/g;
const definedIn = (lines) =>
  new Set(lines.flatMap((line) => [...line.text.matchAll(DEFINES)].map((m) => m[1])));

const byFile = (lines) => {
  const files = new Map();
  for (const line of lines) {
    if (!files.has(line.file)) files.set(line.file, []);
    files.get(line.file).push(line);
  }
  return files;
};

// A component the repository defines over one element of a need, and nothing else (a Button that
// draws one <button>), is the repository's own component for that need: it answers the need, and
// the element inside its definition is its own, not a second use. A definition runs from a line that
// starts with it at the left margin to the next such line.
const TOP =
  /^(?:export\s+(?:default\s+)?)?(?:async\s+)?(?:function|const|let|var|class|type|interface)\s+([A-Za-z_$][\w$]*)/;
// The element a definition draws: the tag itself, or, in the base library's shape, the element a
// local name stands for when it is chosen between a Slot and that element
// (const Comp = asChild ? Slot : "button").
const elementOf = (tag, rows) => {
  if (/^[a-z]/.test(tag)) return tag;
  const chosen = new RegExp(
    `\\b(?:const|let|var)\\s+${tag}\\s*=[^;]*?\\?\\s*(?:\\w*Slot\\w*\\s*:\\s*["']([a-z]+)["']|["']([a-z]+)["']\\s*:\\s*\\w*Slot\\w*)`,
  );
  const found = rows.map((row) => chosen.exec(row.text)).find(Boolean);
  return found ? (found[1] ?? found[2]) : null;
};
const wrappersIn = (lines) => {
  const wrappers = new Map();
  const absorbed = new Set();
  for (const [file, rows] of byFile(lines)) {
    const definitions = [];
    for (const row of [...rows].sort((a, b) => a.line - b.line)) {
      const top = TOP.exec(row.text);
      if (top) definitions.push({ name: top[1], rows: [] });
      definitions.at(-1)?.rows.push(row);
    }
    for (const { name, rows: own } of definitions) {
      if (!/^[A-Z]/.test(name)) continue;
      const drawn = own.flatMap((row) =>
        everyTagOfLine(row.text).map((tag) => ({ ...tag, at: `${file}:${row.line}` })),
      );
      if (drawn.length !== 1) continue;
      const need = needOf(elementOf(drawn[0].name, own), drawn[0].rest);
      if (!need) continue;
      wrappers.set(name, need);
      absorbed.add(drawn[0].at);
    }
  }
  return { wrappers, absorbed };
};

// Which components each component is drawn inside, in the files as they stand.
const nestingIn = (...revisions) => {
  const inside = new Map();
  const walk = (nodes, above) => {
    for (const node of nodes) {
      if (!inside.has(node.name)) inside.set(node.name, new Set());
      above.forEach((name) => inside.get(node.name).add(name));
      walk(node.children, node.name ? [...above, node.name] : above);
    }
  };
  for (const [, rows] of revisions.flatMap((lines) => [...byFile(lines)])) {
    const text = [...rows]
      .sort((a, b) => a.line - b.line)
      .map((row) => row.text)
      .join("\n");
    walk(jsxForest(text), []);
  }
  return inside;
};

// A part of a compound component: a name that starts with the name of another component, the head,
// which answers no need of the list itself and is a compound in the repository: the name is drawn
// inside the head (InputGroupButton inside InputGroup), or another part of no need is drawn with the
// head, one inside the other (SidebarMenuSub inside SidebarMenuSubItem, so SidebarMenuSubButton drawn
// in a helper of its own is a part too). IconButton drawn beside an Icon is no part of it; AlertDialog
// is no part of Alert, which answers a need.
const startsWith = (name, head) =>
  name.length > head.length && name.startsWith(head) && /[A-Z]/.test(name[head.length]);
const partOf = (inside) => {
  const compound = (head) =>
    [...inside].some(
      ([other, above]) =>
        startsWith(other, head) &&
        needOf(other) === null &&
        (above.has(head) || inside.get(head)?.has(other)),
    );
  return (name) => {
    for (const at of [...name.matchAll(/[A-Z]/g)].map((m) => m.index).filter((i) => i > 1)) {
      const head = name.slice(0, at);
      if (needOf(head) !== null || !inside.has(head)) continue;
      if (inside.get(name)?.has(head) || compound(head)) return true;
    }
    return false;
  };
};

function countNeeds({ before, built, head, catalog, composed, wrappers, inside }) {
  const labels = unionFind();
  const isPart = partOf(inside);
  const labelsOf = ({ name, rest }) => {
    if (composed.has(name) || (!catalog.has(name) && !wrappers.has(name) && isPart(name))) {
      return [];
    }
    const listed = wrappers.get(name) ?? needOf(name, rest);
    return [
      ...(catalog.has(name) ? [`catalog:${catalog.get(name)}`] : []),
      ...(listed ? [`list:${listed}`] : []),
    ];
  };
  for (const tag of [...before, ...built, ...head]) {
    const found = labelsOf(tag);
    found.forEach((label) => labels.top(label));
    if (found.length === 2) labels.join(found[0], found[1]);
  }
  const groups = new Map();
  for (const [which, tags] of Object.entries({ before, built, head })) {
    for (const tag of tags) {
      const found = labelsOf(tag);
      if (found.length === 0) continue;
      const root = labels.top(found[0]);
      if (!groups.has(root)) {
        groups.set(root, {
          labels: new Set(),
          before: new Set(),
          built: new Set(),
          head: new Set(),
        });
      }
      const group = groups.get(root);
      found.forEach((label) => group.labels.add(label.replace(/^(catalog|list):/, "")));
      group[which].add(tag.name);
    }
  }
  const named = (group) => sorted(group.labels).join(" + ");
  const needs = [...groups.values()]
    .filter((group) => group.built.size > 0)
    .map((group) => {
      const together = new Set([...group.before, ...group.built]);
      return {
        need: named(group),
        before: sorted(group.before),
        built: sorted(group.built),
        added: Math.max(0, together.size - Math.max(group.before.size, 1)),
      };
    })
    .sort((a, b) => a.need.localeCompare(b.need));
  const repoNeeds = [...groups.values()]
    .filter((group) => group.head.size > 1)
    .map((group) => ({ need: named(group), components: sorted(group.head) }))
    .sort((a, b) => a.need.localeCompare(b.need));
  return {
    counted: needs.reduce((total, need) => total + need.added, 0),
    repo: repoNeeds.reduce((total, need) => total + need.components.length - 1, 0),
    needs,
    repo_needs: repoNeeds,
    no_need: sorted(
      new Set(
        built
          .filter(
            (tag) =>
              /^[A-Z]/.test(tag.name) &&
              !composed.has(tag.name) &&
              !isPart(tag.name) &&
              labelsOf(tag).length === 0,
          )
          .map((tag) => tag.name),
      ),
    ),
    composed: sorted(new Set(built.map((tag) => tag.name).filter((name) => composed.has(name)))),
    wrappers: sorted(
      new Set(
        [...before, ...built, ...head].map((tag) => tag.name).filter((name) => wrappers.has(name)),
      ),
    ).map((name) => ({ name, need: wrappers.get(name) })),
    parts: sorted(
      new Set(
        built
          .map((tag) => tag.name)
          .filter(
            (name) =>
              !composed.has(name) && !catalog.has(name) && !wrappers.has(name) && isPart(name),
          ),
      ),
    ),
  };
}

// ---- D2: the layout of a screen (tools/scoreboard_screens.mjs), and the template of its kind ----

const isOverlay = (name) => OVERLAYS.has(needOf(name));
const SCREENS = { isOverlay, library: LIBRARY, needOf };

// The layout of a source: the element its main render draws outermost and the order of its parts.
export const layoutOf = (text, frame = null) => layoutIn(text, frame, isOverlay);

// ---- the lines of a revision, and what is left out ----

// Every line of the source files at one revision, one call.
const linesAt = (repo, rev) => {
  const found = git(
    repo,
    "grep",
    "-n",
    "-z",
    "-I",
    "--no-color",
    "-e",
    "",
    rev,
    "--",
    ...EXTENSIONS.map((ext) => `*.${ext}`),
  );
  if (found.status === 1) return [];
  if (found.status !== 0) throw new Error(`git cannot read ${rev}: ${found.stderr}`);
  return found.stdout
    .split("\n")
    .filter(Boolean)
    .map((record) => {
      const [where, line, text] = record.split("\0");
      return { file: where.slice(rev.length + 1), line: Number(line), text: text ?? "" };
    });
};

// The catalog of needs (the intake ledger as it stands at the head) and the files of blocks taken
// from an outside source.
const catalogOf = (repo) => {
  const intake = readIntake(repo, readTheme(repo));
  if (!intake.ledger) return { needs: new Map(), outside: [], kept: null };
  const live = intake.blocks.filter((block) => !block.retired);
  const needs = new Map(
    live
      .filter((block) => typeof block.name === "string" && typeof block.need === "string")
      .map((block) => [block.name, block.need]),
  );
  const outside = live
    .filter((block) => typeof block.file === "string" && !isByHand(intake.ledger, block))
    .map((block) => ({ file: block.file, name: block.name, source: block.source }));
  return { needs, outside, kept: intake.kept };
};

const screensProblem = (screens) => {
  if (screens.length === 0) {
    return "no screen given: D2 counts the screens the run built, so give each with --screen ID=KIND:FILE";
  }
  const ids = screens.map((screen) => screen.id);
  const bad = screens.find((screen) => ![screen.id, screen.kind, screen.file].every(Boolean));
  if (bad) return `a screen is ID=KIND:FILE: ${JSON.stringify(bad)} lacks one`;
  const twice = ids.find((id, index) => ids.indexOf(id) !== index);
  return twice ? `the screen ${twice} is given twice` : null;
};

export function countConsistency({ repo, base, head, screens = [], pluginRepo = HERE }) {
  const problem = screensProblem(screens);
  if (problem) throw new Error(problem);
  const from = revision(repo, base);
  const to = revision(repo, head);
  // The ledgers (the catalog, the pages of the kinds) and the screens are read as the copy stands.
  if (revision(repo, "HEAD") !== to) {
    throw new Error(`${repo} is not checked out at ${head}: its ledgers would not be the build's`);
  }
  // -z: a path with a space or a letter outside ASCII is written as it is, not quoted.
  const state = git(
    repo,
    "--no-optional-locks",
    "status",
    "--porcelain",
    "-z",
    "--untracked-files=all",
  );
  if (state.status !== 0) throw new Error(`git cannot read the state of ${repo}: ${state.stderr}`);
  const entries = [];
  const fields = state.stdout.split("\0").filter(Boolean);
  for (let i = 0; i < fields.length; i += 1) {
    entries.push({ code: fields[i].slice(0, 2), file: fields[i].slice(3) });
    // A rename or a copy writes the path it came from after it.
    if (/[RC]/.test(fields[i][0])) i += 1;
  }
  const edits = entries.filter((entry) => entry.code !== "??");
  if (edits.length > 0) {
    throw new Error(
      `${repo} has edits not committed (${edits.length} file(s)): its ledgers and screens would not be the build's`,
    );
  }
  // A file git does not follow is read like any other where the counter reads (the ledgers under
  // design/, the screens and the files they import): it would be judged though the build has none.
  const strays = entries
    .map((entry) => entry.file)
    .filter((file) => file.startsWith("design/") || SOURCE.test(file));
  if (strays.length > 0) {
    throw new Error(
      `${repo} has files git does not follow where the counter reads (${strays.slice(0, 3).join(", ")}${strays.length > 3 ? ", ..." : ""}): they are not the build's`,
    );
  }
  // A screen git ignores is in the copy but not in the commit: the build has no such screen.
  const ignored = screens.filter(
    (screen) =>
      existsSync(path.join(repo, screen.file)) &&
      git(repo, "ls-tree", "--name-only", "HEAD", "--", screen.file).stdout.trim() === "",
  );
  if (ignored.length > 0) {
    throw new Error(
      `${ignored.map((screen) => screen.file).join(", ")} is in the copy but not in the commit at the head (git ignores it): it is not the build's`,
    );
  }
  const catalog = catalogOf(repo);
  const outside = new Set(catalog.outside.map((block) => block.file));
  const shipped = shippedBlobs(pluginRepo);
  const pluginBefore = pluginFilesAt(repo, from, shipped);
  const pluginHead = pluginFilesAt(repo, to, shipped);
  const counted =
    (plugin) =>
    ({ file, text }) =>
      SOURCE.test(file) &&
      !NOT_SOURCE.some((re) => re.test(file)) &&
      !LIBRARY.test(file) &&
      !outside.has(file) &&
      !plugin.has(file) &&
      !isComment(text);
  const built = addedLines(repo, from, to, []).filter(counted(pluginHead));
  const before = linesAt(repo, from).filter(counted(pluginBefore));
  const whole = linesAt(repo, to).filter(counted(pluginHead));
  const ownBefore = wrappersIn(before);
  const ownHead = wrappersIn(whole);
  const tags = (lines, absorbed) =>
    lines.flatMap((line) =>
      absorbed.has(`${line.file}:${line.line}`) ? [] : tagsOfLine(line.text),
    );
  const wrappers = new Map([...ownBefore.wrappers, ...ownHead.wrappers]);

  const D1 = {
    ...countNeeds({
      before: tags(before, ownBefore.absorbed),
      built: tags(built, ownHead.absorbed),
      head: tags(whole, ownHead.absorbed),
      catalog: catalog.needs,
      composed: new Set(
        [...definedIn(before), ...definedIn(whole)].filter((name) => !wrappers.has(name)),
      ),
      wrappers,
      inside: nestingIn(before, whole),
    }),
    needs_from: catalog.kept ? "catalog+list" : "list",
    catalog: catalog.kept,
  };

  const templates = templatesOf(repo);
  const listed = git(repo, "ls-tree", "-r", "--name-only", to);
  if (listed.status !== 0) throw new Error(`git cannot list ${to}: ${listed.stderr}`);
  const repoScreens = countRepositoryScreens(
    repo,
    listed.stdout.split("\n").filter(Boolean),
    templates,
    SCREENS,
  );
  const D2 = {
    ...countScreens(repo, screens, templates, SCREENS),
    repo: repoScreens.not_compared ? repoScreens : repoScreens.count,
    ...(repoScreens.off ? { repo_off: repoScreens.off } : {}),
    ...(repoScreens.unread?.length ? { repo_not_read: repoScreens.unread } : {}),
  };

  const found = built.flatMap(rawValuesOf);
  const wholeValues = whole.flatMap(rawValuesOf);
  const byFile = {};
  for (const value of wholeValues) byFile[value.file] = (byFile[value.file] ?? 0) + 1;
  const D3 = { counted: found.length, found, repo: wholeValues.length, repo_files: byFile };

  return {
    range: `${from}..${to}`,
    scope:
      "counted: the lines the range added and the screens given (choice 1a); repo: the whole repository at the head, a diagnostic",
    left_out: [
      ...LEFT_OUT,
      ...catalog.outside.map(
        (block) =>
          `${block.file}: the block ${block.name} taken from ${block.source} (${catalog.kept}), not code the run wrote`,
      ),
      ...[...pluginHead]
        .sort()
        .map(
          (file) =>
            `${file}: the plugin's tool as one of its versions ships it, not code the run wrote`,
        ),
    ],
    D1,
    D2,
    D3,
  };
}

// A screen given on the command line: ID=KIND:FILE.
export const parseScreen = (text) => {
  const found = /^([^=]+)=([^:]+):(.+)$/.exec(text ?? "");
  if (!found) throw new Error(`a screen is ID=KIND:FILE, not ${text}`);
  return { id: found[1], kind: found[2], file: found[3] };
};
