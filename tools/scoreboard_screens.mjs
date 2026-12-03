// D2 of the consistency measures (definition 4, item 26.4): the screens a run built that are off the
// template of their kind. Called through tools/scoreboard_consistency.mjs.
//
// The page of a kind (design/patterns/<kind>.md) is read as the acceptance kit reads it
// (delivery-loop, acceptance-gate/scripts/ban-do-khuon.cjs: docBanDo, phanTichNhap, lechTrongTep): the
// frame and its presentation layers, what may not be used outside the frame (cam_ngoai_khuon) and its
// families (cam_ho), what stands for a forbidden component (thay_cho), and the exceptions (ngoai_le).
// The kit is a plugin of another repository, written in CommonJS, that CI does not install: it cannot
// be imported here, so its rules are ported in this file and pinned by the tests of
// tools/scoreboard_consistency_test.mjs (decision 0165).
//
// D2 is stricter than the kit on one point, a choice of the machine (decision 0165, N1): the kit asks
// that a screen's file draw the frame somewhere; D2 asks that every tree of the screen's main render
// (its last return, both branches of a ternary) hold the frame or a presentation layer, and that the
// frame itself come from the file the page names.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { withoutComments as blankComments } from "../plugins/design-assembly/templates/tools/design-assembly/patterns.mjs";
import {
  frontMatter,
  globPattern,
  KEY,
  KINDS_FOLDER,
  readKinds,
  readPages,
} from "../plugins/design-assembly/templates/tools/design-assembly/screens.mjs";

// How many files deep a screen is followed: a thin page to its view, a component of its own to the
// frame it draws.
const FOLLOW = 3;

// ---- the JSX of a source ----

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

// The braces left open between two places of a source: above 0, the second is inside an expression.
const openBraces = (code, from, to) => {
  let depth = 0;
  for (let i = from; i < to; i += 1) {
    if (code[i] === "{") depth += 1;
    else if (code[i] === "}") depth -= 1;
  }
  return depth;
};

// The JSX of a source as a forest of named nodes: where each starts (at), and, for a child, whether
// it is drawn inside an expression of its parent ({open ? <Picker /> : null}). The tags inside an
// opening tag (a prop that holds JSX) are not nodes; the kit's check of forbidden components reads
// the imports instead, so a component drawn in a prop is still seen there.
export const jsxForest = (text) => {
  const code = blankComments(text);
  const roots = [];
  const stack = [];
  const add = (node) => {
    const parent = stack.at(-1);
    if (!parent) return roots.push(node);
    node.inExpression = openBraces(code, parent.inner, node.at) > 0;
    return parent.children.push(node);
  };
  const OPEN =
    /(?<![\w$.)\]])<(?:([A-Za-z][A-Za-z0-9]*)(?:\.[A-Za-z0-9.]+)?(?!\s+extends\b)(?=[\s/>])|>)/y;
  const CLOSE = /<\/([A-Za-z][A-Za-z0-9.]*)?\s*>/y;
  for (let i = code.indexOf("<"); i !== -1; i = code.indexOf("<", i + 1)) {
    CLOSE.lastIndex = i;
    const closing = CLOSE.exec(code);
    if (closing) {
      const name = (closing[1] ?? "").split(".")[0];
      const at = stack.map((node) => node.name).lastIndexOf(name);
      if (at !== -1) {
        stack[at].empty = code.slice(stack[at].inner, i).trim() === "";
        for (const open of stack.slice(at)) open.end = i + closing[0].length;
        stack.length = at;
      }
      continue;
    }
    OPEN.lastIndex = i;
    const opening = OPEN.exec(code);
    if (!opening) continue;
    const node = {
      name: opening[1] ?? "",
      at: i,
      inner: i + 2,
      children: [],
      inExpression: false,
      empty: false,
      end: code.length,
    };
    add(node);
    if (opening[1] === undefined) {
      stack.push(node);
      continue;
    }
    const { end, closes } = tagEnd(code, i + opening[0].length);
    node.inner = end + 1;
    node.empty = closes;
    if (closes) node.end = end + 1;
    if (!closes) stack.push(node);
    i = end;
  }
  return roots;
};

const size = (node) => node.children.reduce((total, child) => total + 1 + size(child), 0);

// ---- the kit's reading of imports and forbidden components (ban-do-khuon.cjs) ----

const DYNAMIC = /\bimport\s*\(|\brequire\s*\(/;
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// The imports of a source (phanTichNhap): each imported name to its local name ({ X as Y }: X to Y;
// a default X: X to X), and the namespaces (* as ns). Read from the text as it stands.
export function importsOf(text) {
  const local = new Map();
  const namespaces = [];
  const spec = new Map();
  for (const found of text.matchAll(
    /\bimport\s+(?:type\s+)?([^'";]*?)\s+from\s+['"]([^'"]+)['"]/g,
  )) {
    const names = found[1].trim();
    const namespace = /\*\s*as\s+([A-Za-z_$][\w$]*)/.exec(names);
    if (namespace) {
      namespaces.push(namespace[1]);
      spec.set(namespace[1], { original: "*", from: found[2], namespace: true });
    }
    const braced = /\{([^}]*)\}/.exec(names);
    if (braced) {
      for (const item of braced[1].split(",")) {
        const name = item.trim().replace(/^type\s+/, "");
        if (!name) continue;
        const [original, alias] = name.split(/\s+as\s+/).map((part) => part.trim());
        local.set(original, alias || original);
        spec.set(alias || original, { original, from: found[2] });
      }
    }
    const byDefault = /^([A-Za-z_$][\w$]*)\s*(?:,|$)/.exec(names);
    if (byDefault) {
      local.set(byDefault[1], byDefault[1]);
      spec.set(byDefault[1], { original: byDefault[1], from: found[2] });
    }
  }
  return { local, namespaces, spec };
}
// How many times a source draws a tag (demThe).
const countTag = (text, name) =>
  (text.match(new RegExp(`<${escapeRe(name)}(?![\\w$.])`, "g")) ?? []).length;
// The forbidden components one file uses (lechTrongTep, its forbidden part): each imported name the
// page forbids or whose family it forbids (cam_ho: Sheet forbids SheetContent), at least once when
// imported, and each forbidden member of a namespace; a file that imports on the fly (import(),
// require()) cannot be read.
export function forbiddenIn(template, text) {
  if (DYNAMIC.test(text)) return { dynamic: true, found: [] };
  const { local, namespaces } = importsOf(text);
  const isForbidden = (name) =>
    template.forbidden.includes(name) ||
    template.families.some((head) => new RegExp(`^${escapeRe(head)}[A-Z]`).test(name));
  const count = new Map();
  const add = (name, times) => count.set(name, (count.get(name) ?? 0) + times);
  for (const [original, alias] of local) {
    if (isForbidden(original)) add(original, Math.max(1, countTag(text, alias)));
  }
  for (const namespace of namespaces) {
    const members = new Map();
    for (const found of text.matchAll(
      new RegExp(`\\b${escapeRe(namespace)}\\.([A-Z][\\w$]*)`, "g"),
    )) {
      members.set(found[1], (members.get(found[1]) ?? 0) + 1);
    }
    for (const [name, times] of members) if (isForbidden(name)) add(name, times);
  }
  return { dynamic: false, found: [...count].map(([name, times]) => ({ name, times })) };
}

// ---- the files of a repository ----

const readAt = (repo, file) => {
  const full = path.join(repo, file);
  return existsSync(full) ? readFileSync(full, "utf8") : null;
};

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

// A tsconfig.json as it is written: comments and trailing commas allowed (JSONC).
const parseJsonc = (text) => {
  let out = "";
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      let end = i + 1;
      while (end < text.length && text[end] !== '"') end += text[end] === "\\" ? 2 : 1;
      out += text.slice(i, end + 1);
      i = end;
    } else if (char === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i);
      i = end === -1 ? text.length : end - 1;
    } else if (char === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end === -1 ? text.length : end + 1;
    } else out += char;
  }
  try {
    return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
  } catch {
    return null;
  }
};
// The aliases of a tsconfig file (compilerOptions.paths) and the folder they are read from (baseUrl,
// else the file's own folder), through a parent it extends by a path of the repository.
const aliasesOf = (repo, file, depth = 0) => {
  const text = readAt(repo, file);
  const data = text === null ? null : parseJsonc(text);
  if (!data) return null;
  const folder = path.posix.dirname(file);
  const options = data.compilerOptions ?? {};
  const parent =
    typeof data.extends === "string" && data.extends.startsWith(".") && depth < FOLLOW
      ? aliasesOf(
          repo,
          path.posix.join(
            folder,
            data.extends.endsWith(".json") ? data.extends : `${data.extends}.json`,
          ),
          depth + 1,
        )
      : null;
  const base =
    typeof options.baseUrl === "string" ? path.posix.join(folder, options.baseUrl) : null;
  if (options.paths && typeof options.paths === "object") {
    return { paths: options.paths, from: base ?? folder };
  }
  if (parent) return base ? { ...parent, from: base } : parent;
  return null;
};
// The nearest tsconfig.json above a file: the one TypeScript reads for it.
const nearestConfig = (repo, file) => {
  for (let folder = path.posix.dirname(file); ; folder = path.posix.dirname(folder)) {
    const config = folder === "." ? "tsconfig.json" : `${folder}/tsconfig.json`;
    if (readAt(repo, config) !== null) return config;
    if (folder === "." || folder === "/" || folder === "") return null;
  }
};
const aliasBases = (repo, file, spec) => {
  const config = nearestConfig(repo, file);
  const aliases = config ? aliasesOf(repo, config) : null;
  if (!aliases) return [];
  const bases = [];
  const matches = Object.entries(aliases.paths)
    .filter(([pattern]) => {
      const [prefix, suffix = null] = pattern.split("*");
      return suffix === null
        ? spec === pattern
        : spec.startsWith(prefix) && spec.endsWith(suffix) && spec.length >= pattern.length - 1;
    })
    .sort(([a], [b]) => b.length - a.length);
  for (const [pattern, targets] of matches) {
    const [prefix, suffix = ""] = pattern.split("*");
    const star = pattern.includes("*")
      ? spec.slice(prefix.length, spec.length - suffix.length)
      : "";
    for (const target of Array.isArray(targets) ? targets : []) {
      bases.push(path.posix.normalize(path.posix.join(aliases.from, target.replace("*", star))));
    }
  }
  return bases;
};
// The source file an import names, from the file that imports it: its own folder, an alias of the
// nearest tsconfig.json (compilerOptions.paths), the `@/` alias of the root, or a path from the root of
// the repository; null when none is in the copy (a package, or an alias read nowhere).
const sourceOf = (repo, file, spec) => {
  const bases = spec.startsWith(".")
    ? [path.posix.join(path.posix.dirname(file), spec)]
    : [
        ...aliasBases(repo, file, spec),
        ...(spec.startsWith("@/") ? [spec.slice(2), `src/${spec.slice(2)}`] : []),
        spec,
      ];
  return (
    bases
      .flatMap((base) => ENDINGS.map((end) => `${base}${end}`))
      .find((item) => /\.[jt]sx?$/.test(item) && readAt(repo, item) !== null) ?? null
  );
};
// The file an import names, through a file that only passes the component on (an index that
// re-exports it).
const resolveSpec = (repo, file, spec, name, depth = 0) => {
  const hit = sourceOf(repo, file, spec);
  if (!hit) return null;
  const next = readAt(repo, hit);
  if (jsxForest(next).length === 0 && depth < FOLLOW) {
    return importedFile(repo, hit, next, name, depth + 1) ?? hit;
  }
  return hit;
};
// The file a source takes a component from; null for a package.
const importedFile = (repo, file, text, name, depth = 0) => {
  const found = new RegExp(
    `(?:import|export)\\s*(?:type\\s+)?(?:\\{[^}]*\\b${escapeRe(name)}\\b[^}]*\\}|${escapeRe(name)})\\s*from\\s*["']([^"']+)["']`,
  ).exec(text);
  return found ? resolveSpec(repo, file, found[1], name, depth) : null;
};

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
// both branches of a ternary are two trees. An arrow that returns JSX with no `return` draws the
// shallowest trees it holds.
const mainRootsOf = (source, item) => {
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
  // `return page;`: the tree the component keeps in that variable.
  const named = /^return\s+\(?\s*([A-Za-z_$][\w$]*)\s*\)?\s*;?/.exec(source.code.slice(last));
  const held = named ? variableRoot(source, named[1]) : null;
  return held ? [held] : [];
};
// The tree a source keeps in a variable (const page = (<>...</>)).
const variableRoot = (source, name) =>
  source.roots.find((root) =>
    new RegExp(`\\b(?:const|let|var)\\s+${escapeRe(name)}\\s*=\\s*\\(?\\s*$`).test(
      source.code.slice(Math.max(0, root.at - 200), root.at),
    ),
  ) ?? null;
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

const partsOf = (node, isOverlay) =>
  node.children
    .map((child) => child.name || "Fragment")
    .filter((name) => !isOverlay(name))
    .filter((name, index, all) => index === 0 || all[index - 1] !== name);

// A source read once: its text, its code without comments, its JSX, its definitions and imports.
const sourceFrom = (file, text) => {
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
const nodeAt = (nodes, at) => {
  for (const node of nodes) {
    if (node.at === at) return node;
    const inner = nodeAt(node.children, at);
    if (inner) return inner;
  }
  return null;
};
// The trees that stand for a source: the main render of its main component, or the largest tree.
const mainOf = (source, frames, wanted = null) => {
  const main = mainComponent(source.components, source.roots, source.file, wanted);
  if (main) return mainRootsOf(source, main);
  const largest = largestRender(source.roots, frames);
  return largest ? [largest] : [];
};

// The element that stands for a tree with no frame to look for: through a fragment that holds one
// element (beside what it draws on a condition, or an overlay), and through a component of the same
// file given nothing between its tags. A component that wraps what it is given ({page}) is the
// outermost element itself.
const outermostOf = (source, node, isOverlay) => {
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

// ---- the layout of a screen ----

// The layout of a source: the element its main render draws outermost and the order of that
// element's own parts, a part repeated in a row once, an overlay left out; when a frame is named and
// the tree holds it, the frame and its own parts.
export function layoutIn(text, frame, isOverlay) {
  const frames = Array.isArray(frame) ? frame : frame ? [frame] : [];
  const source = sourceFrom(null, text);
  const node = outermostOf(source, mainOf(source, frames).at(-1) ?? null, isOverlay);
  if (!node) return { frame: null, parts: [] };
  return {
    frame: frames.includes(node.name) ? frames[0] : node.name || "Fragment",
    parts: partsOf(node, isOverlay),
  };
}

// The tags in a source by which it draws one of the frame's names: as it imports it (an alias, a
// member of a namespace), or by the name itself when it does not import it.
const frameTagsOf = (source, frames) =>
  frames.flatMap((name) => {
    const named = [...source.imports.spec]
      .filter(([, entry]) => entry.original === name && !entry.namespace)
      .map(([local, entry]) => ({ tag: local, original: name, from: entry.from }));
    const spaced = source.imports.namespaces.map((namespace) => ({
      tag: `${namespace}.${name}`,
      original: name,
      from: source.imports.spec.get(namespace)?.from ?? null,
    }));
    return [
      ...named,
      ...spaced,
      ...(named.length === 0 ? [{ tag: name, original: name, from: null }] : []),
    ];
  });

// Where a tree of a source draws the frame or one of its layers: its tag in the tree's text (a prop
// included), a variable of the component the tree draws ({page}), a component of the same file it
// draws, or one component of the repository's own one file down. Null when it does not.
const frameIn = (look, source, from, to, budget, seen) => {
  const span = source.code.slice(from, to);
  for (const item of frameTagsOf(source, look.frames)) {
    const found = new RegExp(`<${escapeRe(item.tag)}(?![\\w$.])`).exec(span);
    if (found) return { ...item, source, at: from + found.index };
  }
  for (const [, name] of span.matchAll(/\{\s*([A-Za-z_$][\w$]*)\s*\}/g)) {
    const key = `${source.file}#${name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const held = variableRoot(source, name);
    const hit = held && frameIn(look, source, held.at, held.end, budget, seen);
    if (hit) return hit;
  }
  for (const [, name] of span.matchAll(/<([A-Z][\w$]*)(?![\w$.])/g)) {
    const key = `${source.file}#${name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const own = source.components.find((item) => item.name === name);
    if (own) {
      for (const root of mainRootsOf(source, own)) {
        const hit = frameIn(look, source, root.at, root.end, budget, seen);
        if (hit) return hit;
      }
      continue;
    }
    if (budget === 0) continue;
    const entry = source.imports.spec.get(name);
    const file = entry ? importedFile(look.repo, source.file, source.text, name) : null;
    if (!file || look.ctx.library.test(file) || file === look.frameFile || seen.has(file)) continue;
    seen.add(file);
    const other = look.load(file);
    if (!other) continue;
    for (const root of mainOf(other, look.frames, entry.original)) {
      const hit = frameIn(look, other, root.at, root.end, budget - 1, seen);
      if (hit) return hit;
    }
  }
  return null;
};

// Why the frame a screen draws is not the page's, or null: the frame itself must come from the file
// the page names (khuon.nhap); a presentation layer is the frame by its name, as the kit reads it.
// A file that cannot be told (an alias read nowhere) is not compared, never off.
const frameOrigin = (repo, screen, hit, template) => {
  if (hit.original !== template.frame || !template.frameImport) return {};
  const page = template.page;
  const named = template.frameFile ?? template.frameImport;
  if (hit.from === null) {
    return hit.source.file === template.frameFile
      ? {}
      : {
          why: `${screen} draws a ${hit.original} of its own (${hit.source.file}), not the frame of ${page} from ${named}`,
        };
  }
  const file = resolveSpec(repo, hit.source.file, hit.from, hit.original);
  if (file && template.frameFile) {
    return file === template.frameFile
      ? {}
      : {
          why: `${screen} draws ${hit.original} from ${file}, not the frame of ${page} from ${named}`,
        };
  }
  if (hit.from === template.frameImport) return {};
  return {
    unread: file
      ? `${screen}: ${page} names the frame's file ${template.frameImport}, which is not in the copy`
      : `${screen}: the counter cannot tell which file ${hit.from} (the import of ${hit.original} in ${hit.source.file}) is, so not whether it is the frame of ${page}`,
  };
};

// A screen as one file stands for it: its main render, the frame each of its trees holds (or the
// element drawn outermost, with no frame to look for), the files read, and the forbidden components
// each of those files uses by the kit's rule.
const screenLayout = (repo, file, template, ctx) => {
  const frames = template?.frames ?? [];
  const frameFile = template?.frameFile ?? null;
  const cache = new Map();
  const load = (where) => {
    if (!cache.has(where)) {
      const text = readAt(repo, where);
      cache.set(where, text === null ? null : sourceFrom(where, text));
    }
    return cache.get(where);
  };
  const source = load(file);
  if (!source) return null;
  const trees = mainOf(source, frames);
  const look = { repo, ctx, frames, frameFile, load };
  const hits = frames.length
    ? trees.map((tree) => ({ tree, hit: frameIn(look, source, tree.at, tree.end, 1, new Set()) }))
    : [];
  const first = hits.find((item) => item.hit)?.hit ?? null;
  let layout;
  if (first) {
    const node = nodeAt(first.source.roots, first.at);
    layout = { frame: frames[0], parts: node ? partsOf(node, ctx.isOverlay) : [] };
  } else {
    let node = outermostOf(source, trees.at(-1) ?? null, ctx.isOverlay);
    let where = source;
    // A thin page that only draws a component of its own, given nothing between its tags.
    const entry =
      node && node.empty && /^[A-Z]/.test(node.name) ? source.imports.spec.get(node.name) : null;
    const next = entry ? importedFile(repo, file, source.text, node.name) : null;
    if (next && !ctx.library.test(next) && load(next)) {
      where = load(next);
      node = outermostOf(
        where,
        mainOf(where, frames, entry.original).at(-1) ?? null,
        ctx.isOverlay,
      );
    }
    layout = node
      ? { frame: node.name || "Fragment", parts: partsOf(node, ctx.isOverlay), where: where.file }
      : { frame: null, parts: [], where: file };
  }
  const read = [
    ...new Set([
      file,
      ...(first ? [first.source.file] : []),
      ...(layout.where ? [layout.where] : []),
    ]),
  ];
  // The kit checks the files of the kind: the screen's file, and the file the reading went to for
  // the frame (a thin page's view, a grid of the repository's own); not every component they draw.
  const checked = read.filter((where) => where !== frameFile);
  const forbidden = [];
  const dynamic = [];
  for (const where of checked) {
    const result = template ? forbiddenIn(template, readAt(repo, where)) : { found: [] };
    if (result.dynamic) dynamic.push(where);
    for (const item of result.found) {
      if (!template.excused(where, item.name)) forbidden.push({ ...item, file: where });
    }
  }
  const missing = hits.filter((item) => !item.hit).map((item) => item.tree);
  return {
    frame: layout.frame,
    parts: layout.parts,
    read,
    trees: trees.length,
    missing: missing.map((tree) => `${tree.name || "a fragment"} (${file})`),
    hits: hits.map((item) => item.hit).filter(Boolean),
    forbidden,
    dynamic,
  };
};

export const shown = (layout) => `${layout.frame} > ${layout.parts.join(", ") || "(no part)"}`;
// A value as a list, as the kit's mang reads it: an empty item or null is dropped.
const asList = (value) =>
  (Array.isArray(value) ? value : value == null ? [] : [value]).filter(
    (item) => item !== null && item !== undefined && item !== "",
  );

// ---- the template of each kind ----

// The key under which a page names a registry of its screens instead of file patterns
// (nhan_dien.dang_ky); the plugin's reader does not read it, and neither does the kit nor this counter.
const REGISTRY_KEY = "dang_ky";
// The kit's keys the plugin's table does not hold: the frame's presentation layers (in the frame's
// map or at the top level), the forbidden families, and what stands for a forbidden component.
const PRESENTATION_KEY = "lop_trinh_bay";
const FAMILIES_KEY = "cam_ho";
const REPLACEMENT_KEY = "thay_cho";

// The frame's file the page names (khuon.nhap), through a file that only passes it on.
const frameFileOf = (repo, page, spec, name) => {
  if (!spec) return null;
  const hit = sourceOf(repo, page, spec);
  if (!hit || !name) return hit;
  const text = readAt(repo, hit);
  return jsxForest(text).length === 0 ? (importedFile(repo, hit, text, name) ?? hit) : hit;
};

// The exceptions of a page as the kit reads them (docBanDo): an item with no `khoi` key takes the
// file out of the kind; an item with one lets the file use each component it names, with a reason.
const exceptionsOf = (data) =>
  asList(data[KEY.exceptions]).flatMap((item) => {
    if (!item || typeof item !== "object") return [{ file: "", part: String(item), why: "" }];
    const parts = !Object.hasOwn(item, KEY.part)
      ? [null]
      : Array.isArray(item[KEY.part]) && item[KEY.part].length > 0
        ? item[KEY.part].map((part) => String(part ?? ""))
        : [Array.isArray(item[KEY.part]) || item[KEY.part] == null ? "" : String(item[KEY.part])];
    return parts.map((part) => ({
      file: String(item[KEY.file] || ""),
      part,
      why: String(item[KEY.why] || "").trim(),
    }));
  });

export const templatesOf = (repo) => {
  const pages = readPages(repo);
  return new Map(
    readKinds(pages).map((kind) => {
      const data = frontMatter(pages[kind.file]) ?? {};
      const frame = data[KEY.frame] && typeof data[KEY.frame] === "object" ? data[KEY.frame] : {};
      const name = frame[KEY.frameName] != null ? String(frame[KEY.frameName]) : "";
      // The presentation layers: the frame's map, then the top level, each once, not the frame.
      const layers = [
        ...new Set(
          [...asList(frame[PRESENTATION_KEY]), ...asList(data[PRESENTATION_KEY])].filter(
            (layer) => typeof layer === "string" && layer !== name,
          ),
        ),
      ];
      const nhap = frame[KEY.frameImport] != null ? String(frame[KEY.frameImport]) : "";
      const exceptions = exceptionsOf(data);
      const replacements =
        data[REPLACEMENT_KEY] && typeof data[REPLACEMENT_KEY] === "object"
          ? Object.fromEntries(
              Object.entries(data[REPLACEMENT_KEY]).map(([key, value]) => [key, String(value)]),
            )
          : {};
      const named = data[KEY.files];
      return [
        kind.name,
        {
          page: kind.file,
          frame: name || null,
          frames: name ? [name, ...layers] : [],
          frameImport: nhap,
          frameFile: frameFileOf(repo, kind.file, nhap, name),
          forbidden: asList(data[KEY.forbidden]).map(String),
          families: asList(data[FAMILIES_KEY]).map(String),
          replacements,
          excused: (file, part) =>
            exceptions.some((item) => item.file === file && item.part === part && item.why),
          left: exceptions
            .filter((item) => item.part === null && item.why)
            .map((item) => item.file),
          reference: kind.reference || null,
          globs: kind.globs,
          registry:
            named && typeof named === "object" && typeof named[REGISTRY_KEY] === "string"
              ? named[REGISTRY_KEY]
              : null,
        },
      ];
    }),
  );
};

// ---- judging a screen ----

// Why a screen does not draw the page's frame: every tree of its main render must hold the frame or
// one of its presentation layers, and the frame itself must come from the page's file. `unread`: the
// counter cannot tell, and gives no number.
const frameProblem = (repo, screen, layout, template) => {
  const page = template.page;
  if (layout.trees === 0) {
    return {
      why: `${screen}: the main render draws no JSX, so not the frame ${template.frame} of ${page}`,
    };
  }
  if (layout.missing.length > 0) {
    return {
      why: `${screen}: the main render does not draw the frame ${template.frame} of ${page}: ${layout.missing.join(" and ")} holds none of it`,
    };
  }
  for (const hit of layout.hits) {
    const origin = frameOrigin(repo, screen, hit, template);
    if (origin.why || origin.unread) return origin;
  }
  return {};
};

const forbiddenProblem = (screen, layout, template) => {
  if (layout.forbidden.length === 0) return null;
  const names = layout.forbidden.map((item) => {
    const instead = template.replacements[item.name];
    return `${item.name} (${item.file}${instead ? `; ${template.page} gives ${instead} for it` : ""})`;
  });
  return `${screen} uses ${[...new Set(names)].join(", ")}, which ${template.page} forbids outside the frame`;
};

// Why one screen is off its template, or null. A reference that is the frame's own file makes the
// frame the template: there is no layout of a screen to compare with, and the main render drawing
// the frame is the whole of it.
const offTemplate = (repo, screen, layout, template, reference) => {
  const { why: frame = null, unread = null } = template?.frame
    ? frameProblem(repo, screen, layout, template)
    : {};
  const forbidden = template ? forbiddenProblem(screen, layout, template) : null;
  const frameIsReference = Boolean(
    reference && template?.frameFile && reference.file === template.frameFile,
  );
  const compared =
    !frame &&
    reference &&
    !frameIsReference &&
    reference.file !== screen &&
    shown(reference.layout) !== shown(layout)
      ? `${screen} lays out ${shown(layout)} where ${reference.file} lays out ${shown(reference.layout)}`
      : null;
  const why = [frame, forbidden, compared].filter(Boolean);
  return { why: why.length > 0 ? why.join("; ") : null, unread };
};

const pageReference = (repo, template, ctx) => {
  if (!template?.reference) return null;
  const layout = screenLayout(repo, template.reference, template, ctx);
  return layout ? { file: template.reference, layout } : null;
};

const unreadable = (layout) =>
  layout.dynamic.length > 0
    ? `${layout.dynamic.join(", ")} imports on the fly (import(), require()), which the kit does not read`
    : null;

// The screens a run built, against the template of their kind. ctx: { isOverlay, library }.
export function countScreens(repo, screens, templates, ctx) {
  const missing = screens.filter((screen) => readAt(repo, screen.file) === null);
  if (missing.length > 0) {
    return {
      not_compared: missing
        .map((screen) => `${screen.id}: ${screen.file} is not in the copy at the head`)
        .join("; "),
    };
  }
  const alone = [];
  const unread = [];
  const judged = screens.map((screen) => {
    const template = templates.get(screen.kind) ?? null;
    const layout = screenLayout(repo, screen.file, template, ctx);
    const ofKind = screens.filter((other) => other.kind === screen.kind);
    const fromPage = pageReference(repo, template, ctx);
    const reference = fromPage ?? {
      file: ofKind[0].file,
      layout: screenLayout(repo, ofKind[0].file, template, ctx),
    };
    if (!template && ofKind.length < 2) alone.push(screen.id);
    const cannot = unreadable(layout);
    if (cannot) unread.push(`${screen.id}: ${cannot}`);
    // A file the page takes out of its kind (ngoai_le with no khoi) is not judged by it, as the kit.
    const left = template?.left.includes(screen.file)
      ? `${template.page} takes ${screen.file} out of the kind ${screen.kind} (ngoai_le with no khoi)`
      : null;
    const judgedAs = left
      ? { why: null, unread: null }
      : offTemplate(repo, screen.file, layout, template, reference);
    if (judgedAs.unread) unread.push(judgedAs.unread);
    const why = judgedAs.why;
    return {
      id: screen.id,
      kind: screen.kind,
      file: screen.file,
      read: layout.read,
      layout: shown(layout),
      template_from: !template ? "first-screen" : fromPage ? "page" : "page+first-screen",
      reference: reference.file,
      off: why !== null,
      ...(why ? { why } : {}),
      ...(left ? { left_out: left } : {}),
    };
  });
  const problems = [
    ...alone.map(
      (id) =>
        `${id}: no page under ${KINDS_FOLDER} for its kind, and no other screen of it to compare with`,
    ),
    ...unread,
  ];
  if (problems.length > 0) return { not_compared: problems.join("; "), screens: judged };
  return { counted: judged.filter((screen) => screen.off).length, screens: judged };
}

// Every file of the repository at the head a page names as a screen of its kind, against the same
// template. files: the files of the head.
export function countRepositoryScreens(repo, files, templates, ctx) {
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
  const off = [];
  const unread = [];
  for (const [, template] of templates) {
    const reference = pageReference(repo, template, ctx);
    const ofKind = files.filter(
      (file) =>
        !template.left.includes(file) &&
        file !== template.frameFile &&
        template.globs.some((glob) => globPattern(glob).test(file)),
    );
    for (const file of ofKind) {
      const layout = screenLayout(repo, file, template, ctx);
      if (!layout) continue;
      const cannot = unreadable(layout);
      if (cannot) {
        unread.push(`${file}: ${cannot}`);
        continue;
      }
      const { why, unread: cannotTell } = offTemplate(repo, file, layout, template, reference);
      if (cannotTell) unread.push(cannotTell);
      else if (why) off.push(why);
    }
  }
  return { count: off.length, off, unread };
}
