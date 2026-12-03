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
// that a screen draw the frame somewhere in its file; D2 asks that the screen's main render draw it as
// its outermost element, from the file the page names.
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
    };
    add(node);
    if (opening[1] === undefined) {
      stack.push(node);
      continue;
    }
    const { end, closes } = tagEnd(code, i + opening[0].length);
    node.inner = end + 1;
    node.empty = closes;
    if (!closes) stack.push(node);
    i = end;
  }
  return roots;
};

const size = (node) => node.children.reduce((total, child) => total + 1 + size(child), 0);
const allNames = (nodes) => nodes.flatMap((node) => [node.name, ...allNames(node.children)]);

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
    if (namespace) namespaces.push(namespace[1]);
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
// The file a source takes a component from, through a file that only passes it on (an index that
// re-exports it); null for a package.
const importedFile = (repo, file, text, name, depth = 0) => {
  const found = new RegExp(
    `(?:import|export)\\s*(?:type\\s+)?(?:\\{[^}]*\\b${escapeRe(name)}\\b[^}]*\\}|${escapeRe(name)})\\s*from\\s*["']([^"']+)["']`,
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
// The main render of a component: its final return, the last tree of JSX it draws (an early return
// comes before it).
const finalRender = (roots, item) =>
  roots.filter((root) => root.at >= item.at && root.at < item.end).at(-1) ?? null;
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

// The element that stands for a screen in one source: the main render, through a fragment that holds
// one element (beside what it draws on a condition, or an overlay), and through a component of the
// same file given nothing between its tags (a KhungKr that draws the frame). A component that wraps
// what it is given ({page}) is the outermost element itself.
const outermostIn = (code, file, frames, isOverlay, wanted) => {
  const roots = jsxForest(code);
  const components = componentsOf(code);
  const main = mainComponent(components, roots, file, wanted);
  let node = main ? finalRender(roots, main) : largestRender(roots, frames);
  const { spec } = importsOf(code);
  for (let step = 0; node && step <= FOLLOW; step += 1) {
    const original = spec.get(node.name)?.original ?? node.name;
    if (frames.includes(original)) break;
    if (node.name === "") {
      const held = node.children.filter((child) => !child.inExpression && !isOverlay(child.name));
      if (held.length !== 1) break;
      [node] = held;
      continue;
    }
    const own = node.empty && components.find((item) => item.name === node.name);
    if (!own) break;
    node = finalRender(roots, own) ?? node;
  }
  return node;
};

// ---- the layout of a screen ----

const shownName = (node, original, frames) =>
  frames.includes(original) ? frames[0] : node?.name || "Fragment";

// The layout of a source: the element its main render draws outermost (the frame, when it is the
// frame or one of its presentation layers) and the order of that element's own parts, a part
// repeated in a row once, an overlay left out.
export function layoutIn(text, frame, isOverlay) {
  const frames = Array.isArray(frame) ? frame : frame ? [frame] : [];
  const node = outermostIn(blankComments(text), null, frames, isOverlay, null);
  if (!node) return { frame: null, parts: [] };
  return { frame: shownName(node, node.name, frames), parts: partsOf(node, isOverlay) };
}

// A screen as one file stands for it: the files read to its main render (a thin page that only draws
// a component of its own, given nothing between its tags, is read through to it), the element drawn outermost, where that element
// comes from, the parts of its own the files draw (one level down, not the base library), and the
// forbidden components each of those files uses by the kit's rule.
const screenLayout = (repo, file, template, ctx) => {
  const frames = template?.frames ?? [];
  const read = [];
  let at = file;
  let wanted = null;
  let found = null;
  for (let step = 0; step <= FOLLOW && at; step += 1) {
    const text = readAt(repo, at);
    if (text === null) return null;
    read.push(at);
    const code = blankComments(text);
    const node = outermostIn(code, at, frames, ctx.isOverlay, wanted);
    const entry = node ? importsOf(code).spec.get(node.name) : null;
    const original = entry?.original ?? node?.name ?? null;
    found = { node, original, file: at, text, from: entry?.from ?? null };
    if (!node || frames.includes(original)) break;
    const thin = /^[A-Z]/.test(node.name) && node.empty;
    const next = thin ? importedFile(repo, at, text, node.name) : null;
    if (!next || ctx.library.test(next) || read.includes(next)) break;
    at = next;
    wanted = original;
  }
  const frameFile = template?.frameFile ?? null;
  const ownParts = new Set();
  for (const where of read) {
    const text = readAt(repo, where);
    for (const name of new Set(allNames(jsxForest(text)))) {
      if (!/^[A-Z]/.test(name)) continue;
      const part = importedFile(repo, where, text, name);
      if (part && !ctx.library.test(part) && !read.includes(part) && part !== frameFile) {
        ownParts.add(part);
      }
    }
  }
  const parts_read = [...ownParts].sort();
  const checked = [...read, ...parts_read].filter((where) => where !== frameFile);
  const forbidden = [];
  const dynamic = [];
  for (const where of checked) {
    const result = template ? forbiddenIn(template, readAt(repo, where)) : { found: [] };
    if (result.dynamic) dynamic.push(where);
    for (const item of result.found) {
      if (!template.excused(where, item.name)) forbidden.push({ ...item, file: where });
    }
  }
  const node = found?.node ?? null;
  return {
    frame: node ? shownName(node, found.original, frames) : null,
    parts: node ? partsOf(node, ctx.isOverlay) : [],
    read,
    parts_read,
    drawn: found,
    forbidden,
    dynamic,
  };
};

export const shown = (layout) => `${layout.frame} > ${layout.parts.join(", ") || "(no part)"}`;
const asList = (value) =>
  Array.isArray(value) ? value : value == null || value === "" ? [] : [value];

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

// Why the element a screen draws outermost is not the page's frame, or null: it must be the frame or
// one of its presentation layers, taken from the file the page names (khuon.nhap), not a frame of the
// same name from elsewhere.
const frameProblem = (repo, screen, layout, template) => {
  const drawn = layout.drawn;
  const page = template.page;
  if (!drawn?.node || !template.frames.includes(drawn.original)) {
    const what = drawn?.node ? `${drawn.node.name || "a fragment"} (${drawn.file})` : "no JSX";
    return `${screen}: the main render does not draw the frame ${template.frame} of ${page}; it draws ${what}`;
  }
  if (!template.frameImport) return null;
  const named = template.frameFile ?? template.frameImport;
  if (drawn.from === null) {
    return drawn.file === template.frameFile
      ? null
      : `${screen} draws a ${drawn.original} of its own (${drawn.file}), not the frame of ${page} from ${named}`;
  }
  const hit = importedFile(repo, drawn.file, drawn.text, drawn.node.name);
  const same = template.frameFile
    ? hit === template.frameFile
    : drawn.from === template.frameImport;
  return same
    ? null
    : `${screen} draws ${drawn.original} from ${hit ?? drawn.from}, not the frame of ${page} from ${named}`;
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
  const frame = template?.frame ? frameProblem(repo, screen, layout, template) : null;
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
  return why.length > 0 ? why.join("; ") : null;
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
    const why = offTemplate(repo, screen.file, layout, template, reference);
    return {
      id: screen.id,
      kind: screen.kind,
      file: screen.file,
      read: layout.read,
      parts_read: layout.parts_read,
      layout: shown(layout),
      template_from: !template ? "first-screen" : fromPage ? "page" : "page+first-screen",
      reference: reference.file,
      off: why !== null,
      ...(why ? { why } : {}),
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
      const why = offTemplate(repo, file, layout, template, reference);
      if (why) off.push(why);
    }
  }
  return { count: off.length, off, unread };
}
