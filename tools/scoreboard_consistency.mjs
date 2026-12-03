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
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isByHand } from "../plugins/design-assembly/templates/tools/design-assembly/intake-ledger.mjs";
import { withoutComments as blankComments } from "../plugins/design-assembly/templates/tools/design-assembly/patterns.mjs";
import {
  frontMatter,
  globPattern,
  KEY,
  KINDS_FOLDER,
  readKinds,
  readPages,
} from "../plugins/design-assembly/templates/tools/design-assembly/screens.mjs";
import { readIntake, readTheme } from "../plugins/design-assembly/scripts/store.mjs";
import { addedLines, isComment, rawValuesOf } from "./scoreboard_count.mjs";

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

// ---- D2: the layout of a screen, and the template of its kind ----

// The end of a tag that starts at `from`: the `>` outside braces and quotes, and whether it closes
// itself.
const tagEnd = (code, from) => {
  let depth = 0;
  for (let i = from; i < code.length; i += 1) {
    const char = code[i];
    if (char === '"' || char === "'" || char === "`") {
      let end = i + 1;
      while (end < code.length && code[end] !== char) end += code[end] === "\\" ? 2 : 1;
      i = end;
    } else if (char === "{") depth += 1;
    else if (char === "}") depth -= 1;
    else if (char === ">" && depth === 0) return { end: i, closes: code[i - 1] === "/" };
  }
  return { end: code.length, closes: true };
};

// The JSX of a source as a forest of named nodes.
const jsxForest = (text) => {
  const code = blankComments(text);
  const roots = [];
  const stack = [];
  const add = (node) => (stack.length > 0 ? stack.at(-1).children.push(node) : roots.push(node));
  const OPEN =
    /(?<![\w$.)\]])<(?:([A-Za-z][A-Za-z0-9]*)(?:\.[A-Za-z0-9.]+)?(?!\s+extends\b)(?=[\s/>])|>)/y;
  const CLOSE = /<\/([A-Za-z][A-Za-z0-9.]*)?\s*>/y;
  for (let i = code.indexOf("<"); i !== -1; i = code.indexOf("<", i + 1)) {
    CLOSE.lastIndex = i;
    const closing = CLOSE.exec(code);
    if (closing) {
      const name = (closing[1] ?? "").split(".")[0];
      const at = stack.map((node) => node.name).lastIndexOf(name);
      if (at !== -1) stack.length = at;
      continue;
    }
    OPEN.lastIndex = i;
    const opening = OPEN.exec(code);
    if (!opening) continue;
    const node = { name: opening[1] ?? "", children: [] };
    add(node);
    if (opening[1] === undefined) {
      stack.push(node);
      continue;
    }
    const { end, closes } = tagEnd(code, i + opening[0].length);
    if (!closes) stack.push(node);
    i = end;
  }
  return roots;
};

const size = (node) => node.children.reduce((total, child) => total + 1 + size(child), 0);
const allNames = (nodes) => nodes.flatMap((node) => [node.name, ...allNames(node.children)]);

// The layout of a screen's source: the frame its main render is drawn in (the outermost element of
// the largest tree, so a small helper does not stand for it) and the order of the frame's own parts,
// a part repeated in a row once, an overlay left out.
// When the page of the kind names a frame, the main render is the largest tree that draws the frame,
// so a larger helper of the same file (a section drawn into one of the frame's slots) does not
// stand for the screen.
// The frame's names are its name and its presentation layers; a screen drawing a layer is shown as
// drawing the frame.
export function layoutOf(text, frame = null) {
  const frames = Array.isArray(frame) ? frame : frame ? [frame] : [];
  const roots = jsxForest(text);
  if (roots.length === 0) return { frame: null, parts: [] };
  const holds = (node) => frames.includes(node.name) || node.children.some(holds);
  const framed = frames.length > 0 ? roots.filter(holds) : [];
  const main = (framed.length > 0 ? framed : roots).reduce((best, node) =>
    size(node) >= size(best) ? node : best,
  );
  const parts = main.children
    .map((child) => child.name || "Fragment")
    .filter((name) => !OVERLAYS.has(needOf(name)))
    .filter((name, index, all) => index === 0 || all[index - 1] !== name);
  return { frame: frames.includes(main.name) ? frames[0] : main.name || "Fragment", parts };
}

const readAt = (repo, file) => {
  const full = path.join(repo, file);
  return existsSync(full) ? readFileSync(full, "utf8") : null;
};

// The file a source imports a component from, by a path of its own folder or the `@/` alias,
// through a file that only passes it on (an index that re-exports it); null for a package.
const ENDINGS = [
  "",
  ".tsx",
  ".jsx",
  ".ts",
  ".js",
  "/index.tsx",
  "/index.jsx",
  "/index.ts",
  "/index.js",
];
// The source file an import names, from the file that imports it: its own folder, the `@/` alias, or
// a path from the root of the repository; null when none is in the copy.
const sourceOf = (repo, file, spec) => {
  const bases = spec.startsWith(".")
    ? [path.posix.join(path.posix.dirname(file), spec)]
    : spec.startsWith("@/")
      ? [spec.slice(2), `src/${spec.slice(2)}`]
      : [spec];
  return (
    bases
      .flatMap((base) => ENDINGS.map((end) => `${base}${end}`))
      .find((item) => /\.[jt]sx?$/.test(item) && readAt(repo, item) !== null) ?? null
  );
};
const importedFile = (repo, file, text, name, depth = 0) => {
  const found = new RegExp(
    `(?:import|export)\\s*(?:type\\s+)?(?:\\{[^}]*\\b${name}\\b[^}]*\\}|${name})\\s*from\\s*["']([^"']+)["']`,
  ).exec(text);
  const spec = found?.[1];
  if (!spec) return null;
  const hit = spec.startsWith(".") || spec.startsWith("@/") ? sourceOf(repo, file, spec) : null;
  if (!hit) return null;
  const next = readAt(repo, hit);
  // A file with no JSX that names the component again only passes it on.
  if (jsxForest(next).length === 0 && depth < FOLLOW) {
    return importedFile(repo, hit, next, name, depth + 1) ?? hit;
  }
  return hit;
};

// A screen's layout, read through a thin file that only draws one component of its own (a Next.js
// page that renders its view): the files read, and every tag they and their own parts use (a
// component the screen imports from its code, one level down, not from the base library), so a
// frame drawn inside a part of the screen is seen.
const FOLLOW = 3;
const screenLayout = (repo, file, frame = null) => {
  const read = [];
  const used = new Set();
  // Which file draws which component, so what the frame's own file draws is told apart.
  const usedBy = new Map();
  const draws = (where, source) => {
    const names = allNames(jsxForest(source));
    usedBy.set(where, new Set([...(usedBy.get(where) ?? []), ...names]));
    names.forEach((name) => used.add(name));
  };
  let at = file;
  let layout = null;
  let text = null;
  for (let step = 0; step <= FOLLOW && at; step += 1) {
    text = readAt(repo, at);
    if (text === null) return null;
    read.push(at);
    draws(at, text);
    layout = layoutOf(text, frame);
    // A screen that draws the kind's frame is read where it draws it, not in the frame's file.
    const thin =
      layout.parts.length === 0 &&
      /^[A-Z]/.test(layout.frame ?? "") &&
      !(Array.isArray(frame) ? frame : [frame]).includes(layout.frame);
    const next = thin ? importedFile(repo, at, text, layout.frame) : null;
    if (!next) break;
    at = next;
  }
  const from = new Map(
    [...used]
      .filter((name) => /^[A-Z]/.test(name))
      .map((name) => [name, importedFile(repo, at, text, name)])
      .filter(([, part]) => part),
  );
  const parts = [...new Set(from.values())].filter(
    (part) => !LIBRARY.test(part) && !read.includes(part),
  );
  for (const part of parts) draws(part, readAt(repo, part));
  return { ...layout, read, parts_read: parts.sort(), used, usedBy, from };
};

const shown = (layout) => `${layout.frame} > ${layout.parts.join(", ") || "(no part)"}`;
const asList = (value) => (Array.isArray(value) ? value : value ? [value] : []);

// The key under which a page names a registry of its screens instead of file patterns
// (nhan_dien.dang_ky); the plugin's reader does not read it, and neither does this counter.
const REGISTRY_KEY = "dang_ky";
// The key under which a page names the frame's presentation layers (khuon.lop_trinh_bay), which the
// acceptance kit reads: a screen that draws one draws the frame.
const PRESENTATION_KEY = "lop_trinh_bay";

// The template of each kind a page describes: its frame, what it forbids, its reference screen.
const templatesOf = (repo) => {
  const pages = readPages(repo);
  return new Map(
    readKinds(pages).map((kind) => {
      const data = frontMatter(pages[kind.file]) ?? {};
      const frame = data[KEY.frame] && typeof data[KEY.frame] === "object" ? data[KEY.frame] : {};
      const named = data[KEY.files];
      // An exception that names a component lets one file use it (ngoai_le: tep, khoi).
      const excused = new Map();
      for (const item of asList(data[KEY.exceptions])) {
        if (!item || typeof item !== "object" || typeof item[KEY.file] !== "string") continue;
        const parts = asList(item[KEY.part]).filter((name) => typeof name === "string");
        if (parts.length > 0) {
          excused.set(item[KEY.file], new Set([...(excused.get(item[KEY.file]) ?? []), ...parts]));
        }
      }
      const frameImport = frame[KEY.frameImport];
      const frameName = typeof frame[KEY.frameName] === "string" ? frame[KEY.frameName] : null;
      const layers = asList(frame[PRESENTATION_KEY]).filter((name) => typeof name === "string");
      return [
        kind.name,
        {
          page: kind.file,
          frame: frameName,
          frames: frameName ? [frameName, ...layers] : [],
          frameFile:
            typeof frameImport === "string" ? sourceOf(repo, kind.file, frameImport) : null,
          forbidden: asList(data[KEY.forbidden]).filter((name) => typeof name === "string"),
          excused,
          reference: kind.reference || null,
          globs: kind.globs,
          registry:
            named && typeof named === "object" && typeof named[REGISTRY_KEY] === "string"
              ? named[REGISTRY_KEY]
              : null,
          left: kind.left,
        },
      ];
    }),
  );
};

// Why one screen is off its template, or null.
const offTemplate = (screen, layout, template, reference) => {
  if (template?.frame && !template.frames.some((name) => layout.used.has(name))) {
    return `${screen} does not use the frame ${template.frame} of ${template.page}`;
  }
  // What a screen uses directly: not what the frame's own file draws (the frame may use what its
  // screens may not), and not what an exception of the page lets that file use.
  const frameFiles = new Set(
    [template?.frameFile, ...(template?.frames ?? []).map((name) => layout.from.get(name))].filter(
      Boolean,
    ),
  );
  const forbidden = [
    ...new Set(
      [...layout.usedBy]
        .filter(([file]) => !frameFiles.has(file))
        .flatMap(([file, names]) =>
          (template?.forbidden ?? []).filter(
            (name) => names.has(name) && !template.excused.get(file)?.has(name),
          ),
        ),
    ),
  ];
  if (forbidden.length > 0) {
    return `${screen} uses ${forbidden.join(", ")}, which ${template.page} forbids outside the frame`;
  }
  // A reference screen that is the frame's own file makes the frame itself the template: a screen
  // that draws the frame is laid out on it, and there is no layout of a screen to compare with.
  const frameIsReference = reference && frameFiles.has(reference.file);
  if (
    reference &&
    !frameIsReference &&
    reference.file !== screen &&
    shown(reference.layout) !== shown(layout)
  ) {
    return `${screen} lays out ${shown(layout)} where ${reference.file} lays out ${shown(reference.layout)}`;
  }
  return null;
};

function countScreens(repo, screens, templates) {
  const missing = screens.filter((screen) => screenLayout(repo, screen.file) === null);
  if (missing.length > 0) {
    return {
      not_compared: missing
        .map((screen) => `${screen.id}: ${screen.file} is not in the copy at the head`)
        .join("; "),
    };
  }
  const alone = [];
  const judged = screens.map((screen) => {
    const template = templates.get(screen.kind) ?? null;
    const layout = screenLayout(repo, screen.file, template?.frames);
    const ofKind = screens.filter((other) => other.kind === screen.kind);
    const pageReference =
      template?.reference && screenLayout(repo, template.reference)
        ? {
            file: template.reference,
            layout: screenLayout(repo, template.reference, template.frames),
          }
        : null;
    const reference = pageReference ?? {
      file: ofKind[0].file,
      layout: screenLayout(repo, ofKind[0].file, template?.frames),
    };
    if (!template && ofKind.length < 2) alone.push(screen.id);
    const why = offTemplate(screen.file, layout, template, reference);
    return {
      id: screen.id,
      kind: screen.kind,
      file: screen.file,
      read: layout.read,
      parts_read: layout.parts_read,
      layout: shown(layout),
      template_from: !template ? "first-screen" : pageReference ? "page" : "page+first-screen",
      reference: reference.file,
      off: why !== null,
      ...(why ? { why } : {}),
    };
  });
  if (alone.length > 0) {
    return {
      not_compared: alone
        .map(
          (id) =>
            `${id}: no page under ${KINDS_FOLDER} for its kind, and no other screen of it to compare with`,
        )
        .join("; "),
      screens: judged,
    };
  }
  return { counted: judged.filter((screen) => screen.off).length, screens: judged };
}

// Every file of the repository a page names as a screen of its kind, against the same template.
function countRepositoryScreens(repo, head, templates) {
  if (templates.size === 0) {
    return { not_compared: `no page under ${KINDS_FOLDER} says which files are of which kind` };
  }
  const unlisted = [...templates].filter(([, template]) => template.globs.length === 0);
  if (unlisted.length > 0) {
    return {
      not_compared: unlisted
        .map(([name, template]) =>
          template.registry
            ? `the kind ${name} names its screens through ${template.registry} (nhan_dien.${REGISTRY_KEY} of ${template.page}), which the counter does not read`
            : `the kind ${name} names no file pattern of its screens in ${template.page}`,
        )
        .join("; "),
    };
  }
  const listed = git(repo, "ls-tree", "-r", "--name-only", head);
  const files = listed.status === 0 ? listed.stdout.split("\n").filter(Boolean) : [];
  const off = [];
  for (const [, template] of templates) {
    const reference =
      template.reference && screenLayout(repo, template.reference)
        ? {
            file: template.reference,
            layout: screenLayout(repo, template.reference, template.frames),
          }
        : null;
    const ofKind = files.filter(
      (file) =>
        !template.left.includes(file) &&
        template.globs.some((glob) => globPattern(glob).test(file)),
    );
    for (const file of ofKind) {
      const layout = screenLayout(repo, file, template.frames);
      const why = layout && offTemplate(file, layout, template, reference);
      if (why) off.push(why);
    }
  }
  return { count: off.length, off };
}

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
  const state = git(repo, "--no-optional-locks", "status", "--porcelain", "--untracked-files=all");
  if (state.status !== 0) throw new Error(`git cannot read the state of ${repo}: ${state.stderr}`);
  const entries = state.stdout.split("\n").filter(Boolean);
  const edits = entries.filter((entry) => !entry.startsWith("?? "));
  if (edits.length > 0) {
    throw new Error(
      `${repo} has edits not committed (${edits.length} file(s)): its ledgers and screens would not be the build's`,
    );
  }
  // A file git does not follow is read like any other where the counter reads (the ledgers under
  // design/, the screens and the files they import): it would be judged though the build has none.
  const strays = entries
    .map((entry) => entry.slice(3))
    .filter((file) => file.startsWith("design/") || SOURCE.test(file));
  if (strays.length > 0) {
    throw new Error(
      `${repo} has files git does not follow where the counter reads (${strays.slice(0, 3).join(", ")}${strays.length > 3 ? ", ..." : ""}): they are not the build's`,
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
  const repoScreens = countRepositoryScreens(repo, to, templates);
  const D2 = {
    ...countScreens(repo, screens, templates),
    repo: repoScreens.not_compared ? repoScreens : repoScreens.count,
    ...(repoScreens.off ? { repo_off: repoScreens.off } : {}),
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
