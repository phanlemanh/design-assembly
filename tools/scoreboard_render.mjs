// The main render of a source, for D2 of the consistency measures (definition 4, item 26.4): the
// component that stands for the file, its last return at the shallowest depth (both branches of a
// ternary, the tree of a returned variable), and the element it draws outermost (decision 0165).
import path from "node:path";

import { withoutComments as blankComments } from "../plugins/design-assembly/templates/tools/design-assembly/patterns.mjs";
import { escapeRe, FOLLOW, importsOf } from "./scoreboard_imports.mjs";
import { jsxForest, size } from "./scoreboard_jsx.mjs";

// ---- the main render of a source ----

// A definition at the left margin runs to the next one.
const DEFINITION =
  /^(export\s+(?:default\s+)?)?(?:async\s+)?(function|const|let|var|class|type|interface)\s+([A-Za-z_$][\w$]*)/gm;
const pascal = (file) =>
  path.posix
    .basename(file ?? "", path.posix.extname(file ?? ""))
    .split(/[-_.]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
const componentsOf = (code) => {
  const found = [...code.matchAll(DEFINITION)].map((match) => ({
    name: match[3],
    at: match.index,
    exported: Boolean(match[1]),
    byDefault: /default/.test(match[1] ?? ""),
    code: !["type", "interface"].includes(match[2]),
  }));
  const named = new Set(
    [...code.matchAll(/^export\s*\{([^}]*)\}\s*;?\s*$/gm)].flatMap((match) =>
      match[1].split(",").map((item) => item.trim().split(/\s+as\s+/)[0]),
    ),
  );
  const byDefault = /^export\s+default\s+(?:\w+\()?([A-Z][\w$]*)\)?\s*;?\s*$/m.exec(code)?.[1];
  return found
    .map((item, index) => ({
      ...item,
      end: found[index + 1]?.at ?? code.length,
      exported: item.exported || named.has(item.name),
      byDefault: item.byDefault || item.name === byDefault,
    }))
    .filter((item) => item.code && /^[A-Z]/.test(item.name));
};
// The component that stands for a file: the one asked for (a page draws it by that name), the
// default export, the exported one named as the file (kr-sheet.tsx: KrSheet), else the first
// exported one that draws, else the first that draws.
const mainComponent = (components, roots, file, wanted) => {
  const draws = (item) => roots.some((root) => root.at >= item.at && root.at < item.end);
  const choices = [
    (item) => item.name === wanted,
    (item) => item.byDefault,
    (item) => item.exported && item.name === pascal(file),
    (item) => item.exported,
    () => true,
  ];
  for (const choice of choices) {
    const found = components.find((item) => choice(item) && draws(item));
    if (found) return found;
  }
  return null;
};

// The depth of braces at each place of a source, strings and template literals skipped; a quote
// right after a letter is text of JSX (it's), not a string.
const braceDepths = (code) => {
  const depths = new Int32Array(code.length + 1);
  let depth = 0;
  const skip = (from, to) => {
    for (let k = from; k <= to && k < code.length; k += 1) depths[k] = depth;
  };
  for (let i = 0; i < code.length; i += 1) {
    const char = code[i];
    depths[i] = depth;
    if ((char === '"' || char === "'") && !/[\p{L}\p{N}_$]/u.test(code[i - 1] ?? "")) {
      let end = i + 1;
      while (end < code.length && code[end] !== char && code[end] !== "\n") {
        end += code[end] === "\\" ? 2 : 1;
      }
      if (code[end] === char) {
        skip(i, end);
        i = end;
      }
    } else if (char === "`") {
      let end = i + 1;
      while (end < code.length && code[end] !== "`") end += code[end] === "\\" ? 2 : 1;
      skip(i, end);
      i = end;
    } else if (char === "{") depth += 1;
    else if (char === "}") depth -= 1;
  }
  depths[code.length] = depth;
  return depths;
};

// The trees a component's main render draws: those of its final return, the last `return` at the
// shallowest depth of the component (a function declared after it, or a callback, returns deeper);
// both branches of a ternary are two trees, and the render holds the frame when one of them does, as
// an early return would. An arrow that returns JSX with no `return` draws the shallowest trees it
// holds.
export const mainRootsOf = (source, item) => {
  const inside = source.roots.filter((root) => root.at >= item.at && root.at < item.end);
  if (inside.length === 0) return [];
  const inJsx = (at) => source.roots.some((root) => root.at < at && at < root.end);
  const returns = [...source.code.slice(item.at, item.end).matchAll(/\breturn\b/g)]
    .map((match) => item.at + match.index)
    .filter((at) => !inJsx(at));
  const level = (at) => source.depths[at];
  if (returns.length === 0) {
    const top = Math.min(...inside.map((root) => level(root.at)));
    return inside.filter((root) => level(root.at) === top);
  }
  const top = Math.min(...returns.map(level));
  const last = returns.filter((at) => level(at) === top).at(-1);
  const after = inside.filter((root) => root.at > last && level(root.at) === top);
  if (after.length > 0) return after;
  // `return page;`: the trees the component keeps under that name.
  const named = /^return\s+\(?\s*([A-Za-z_$][\w$]*)\s*\)?\s*;?/.exec(source.code.slice(last));
  return named ? heldRoots(source, named[1], item) : [];
};
// How far back from a tree the text that names it is read.
const NAMING_WINDOW = 200;
// The trees a source keeps under a name: a variable (const page = (<>...</>)), one assigned later
// (content = <X/>, on each branch of an if), useMemo or useCallback of an arrow, a render function
// (const render = () => <X/>, or one whose body starts with its return). A tree inside a larger
// expression (const body = a ? <X/> : null, a call with arguments) is not followed (decision 0165).
// With `scope`, the component that draws the name: a tree of another component of the file is not it.
export const heldRoots = (source, name, scope = null) => {
  const n = escapeRe(name);
  const hook = "(?:(?:React\\.)?(?:useMemo|useCallback)\\(\\s*)?";
  const arrow = "(?:async\\s+)?\\([^()]*\\)\\s*=>\\s*";
  const naming = [
    `\\b${n}\\s*=\\s*\\(?\\s*$`,
    `\\b${n}\\s*=\\s*${hook}${arrow}\\(?\\s*$`,
    `\\b${n}\\s*=\\s*${hook}${arrow}\\{\\s*return\\s*\\(?\\s*$`,
    `\\bfunction\\s+${n}\\s*\\([^()]*\\)\\s*\\{\\s*return\\s*\\(?\\s*$`,
  ].map((pattern) => new RegExp(pattern));
  const within = (root, item) => root.at >= item.at && root.at < item.end;
  // A tree drawn by the component in scope, or by no component of the file (code at its top).
  const drawnBy = (component) => (root) =>
    !component || within(root, component) || !source.components.some((item) => within(root, item));
  const inScope = drawnBy(scope);
  return source.roots.filter((root) => {
    if (!inScope(root)) return false;
    const before = source.code.slice(Math.max(0, root.at - NAMING_WINDOW), root.at);
    return naming.some((pattern) => pattern.test(before));
  });
};
// With no component to read (a fragment of code), the largest tree, or the largest that draws the
// frame.
const largestRender = (roots, frames) => {
  if (roots.length === 0) return null;
  const holds = (node) => frames.includes(node.name) || node.children.some(holds);
  const framed = frames.length > 0 ? roots.filter(holds) : [];
  return (framed.length > 0 ? framed : roots).reduce((best, node) =>
    size(node) >= size(best) ? node : best,
  );
};

export const partsOf = (node, isOverlay) =>
  node.children
    .map((child) => child.name || "Fragment")
    .filter((name) => !isOverlay(name))
    .filter((name, index, all) => index === 0 || all[index - 1] !== name);

// The role of a part of a layout (item 26.6): what the part is for, so that a filter row drawn by
// elements on one screen and by a component on the other is one part, and two details boxes are one.
// A heading element is a heading; a component named for a filter or a search is a filter, one named
// for details is details, else it has the need its name tells (OrderTable: table) or its own name; an
// element has its own need, or that of what it holds: a table, or fields or a filter component with
// no table (a filter row). A part none of this reads keeps its name, so an unknown part still differs.
const FIELD_NEEDS = new Set(["text-field", "select", "checkbox", "radio", "switch", "date"]);
const NAMED_ROLES = [
  ["filter", /Filter|Search/],
  ["details", /Details?(?=[A-Z]|$)/],
];
const namedRole = (name) =>
  NAMED_ROLES.find(([, word]) => /^[A-Z]/.test(name) && word.test(name))?.[0];
// What the parts inside hold: each one's need, and the role its name tells (a StatusFilter inside).
const neededInside = (node, needOf) =>
  node.children.flatMap((child) => [
    needOf(child.name),
    namedRole(child.name ?? ""),
    ...neededInside(child, needOf),
  ]);
export const roleOf = (node, needOf) => {
  const name = node.name || "Fragment";
  if (/^h[1-6]$/.test(name)) return "heading";
  if (/^[A-Z]/.test(name)) {
    return namedRole(name) ?? needOf(name) ?? name;
  }
  const own = needOf(name);
  if (own) return own;
  const inside = new Set(neededInside(node, needOf).filter(Boolean));
  if (inside.has("table")) return "table";
  if (inside.has("filter") || [...inside].some((need) => FIELD_NEEDS.has(need))) return "filter";
  return name;
};
// The roles of a node's own parts, in the order and with the same leaving out as partsOf.
export const rolesOf = (node, isOverlay, needOf) =>
  node.children
    .filter((child) => !isOverlay(child.name || "Fragment"))
    .map((child) => roleOf(child, needOf))
    .filter((role, index, all) => index === 0 || all[index - 1] !== role);

// A source read once: its text, its code without comments, its JSX, its definitions and imports.
export const sourceFrom = (file, text) => {
  const code = blankComments(text);
  return {
    file,
    text,
    code,
    roots: jsxForest(code),
    depths: braceDepths(code),
    components: componentsOf(code),
    imports: importsOf(code),
  };
};
export const nodeAt = (nodes, at) => {
  for (const node of nodes) {
    if (node.at === at) return node;
    const inner = nodeAt(node.children, at);
    if (inner) return inner;
  }
  return null;
};
// The trees that stand for a source: the main render of its main component, or the largest tree.
export const mainOf = (source, frames, wanted = null) => {
  const main = mainComponent(source.components, source.roots, source.file, wanted);
  if (main) return mainRootsOf(source, main);
  const largest = largestRender(source.roots, frames);
  return largest ? [largest] : [];
};

// The element that stands for a tree with no frame to look for: through a fragment that holds one
// element (beside what it draws on a condition, or an overlay), and through a component of the same
// file given nothing between its tags. A component that wraps what it is given ({page}) is the
// outermost element itself.
export const outermostOf = (source, node, isOverlay) => {
  for (let step = 0; node && step <= FOLLOW; step += 1) {
    if (node.name === "") {
      const held = node.children.filter((child) => !child.inExpression && !isOverlay(child.name));
      if (held.length !== 1) break;
      [node] = held;
      continue;
    }
    const own = node.empty && source.components.find((item) => item.name === node.name);
    const next = own ? mainRootsOf(source, own).at(-1) : null;
    if (!next) break;
    node = next;
  }
  return node;
};
