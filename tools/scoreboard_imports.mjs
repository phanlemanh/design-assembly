// The imports of a source and the files they reach, for D2 of the consistency measures (definition 4,
// item 26.4). The kit's reading of imports and forbidden components (delivery-loop,
// acceptance-gate/scripts/ban-do-khuon.cjs: phanTichNhap, lechTrongTep) is ported here, since the kit is
// a plugin of another repository, in CommonJS, that CI does not install; the tests of
// tools/scoreboard_consistency_test.mjs pin the port against it (decision 0165). Import paths are read
// as TypeScript reads them: a relative path, the nearest tsconfig.json's paths and baseUrl, then `@/`
// and a path from the repository's root.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { jsxForest } from "./scoreboard_jsx.mjs";

// How many files deep a screen is followed: a thin page to its view, a component of its own to the
// frame it draws.
export const FOLLOW = 3;

// ---- the kit's reading of imports and forbidden components (ban-do-khuon.cjs) ----

const DYNAMIC = /\bimport\s*\(|\brequire\s*\(/;
export const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

export const readAt = (repo, file) => {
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
export const sourceOf = (repo, file, spec) => {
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
export const resolveSpec = (repo, file, spec, name, depth = 0) => {
  const hit = sourceOf(repo, file, spec);
  if (!hit) return null;
  const next = readAt(repo, hit);
  if (jsxForest(next).length === 0 && depth < FOLLOW) {
    return importedFile(repo, hit, next, name, depth + 1) ?? hit;
  }
  return hit;
};
// The file a source takes a component from; null for a package.
export const importedFile = (repo, file, text, name, depth = 0) => {
  const found = new RegExp(
    `(?:import|export)\\s*(?:type\\s+)?(?:\\{[^}]*\\b${escapeRe(name)}\\b[^}]*\\}|${escapeRe(name)})\\s*from\\s*["']([^"']+)["']`,
  ).exec(text);
  return found ? resolveSpec(repo, file, found[1], name, depth) : null;
};
