// Rules about the system itself, read from source: which part of the code may import which, and
// the record of what slipped past the checks.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { LAYERS } from "./ledger.mjs";
import { globPattern, KINDS_FOLDER, ofAKind } from "./screens.mjs";
import { leftOut, sourceFolder } from "./source-folders.mjs";

// The file a person owns: the parts of the code, listed from the top down. A file is of the first
// part that names it, and imports only its own part and the parts listed after it.
export const PARTS_FILE = "design/parts.json";
// The file a person owns: one line per fault that every check let through.
export const SLIPS_FILE = "design/escapes.md";
export const SOURCE_FOLDER = "src";

const SOURCE = /\.(?:[cm]?[jt]sx?)$/;

// Every source file of a folder, by path: screens, components and plain modules alike. With no
// folder given, the folder the package keeps its source in (source-folders.mjs).
export function readSources(root, folder = sourceFolder(root).folder) {
  const found = {};
  const walk = (dir) => {
    const full = path.join(root, dir);
    if (!existsSync(full)) return;
    for (const name of readdirSync(full).sort()) {
      const relative = path.posix.join(dir, name);
      if (leftOut(folder, relative)) continue;
      if (statSync(path.join(root, relative)).isDirectory()) walk(relative);
      else if (SOURCE.test(name) && !name.endsWith(".d.ts")) {
        found[relative] = readFileSync(path.join(root, relative), "utf8");
      }
    }
  };
  walk(folder);
  return found;
}

// The parts a repository would start from: the files that start the application, the screens its
// pages of kinds name, its components, and everything else underneath.
export function starterParts(componentsFolder) {
  // The repository's own components, shared by its screens, live beside the component library:
  // above it, below the screens. Where the library has no folder around it there is no such place.
  const around = path.posix.dirname(componentsFolder);
  const shared =
    around !== SOURCE_FOLDER && around !== "."
      ? [{ name: "shared", files: [`${around}/**`], except: [`${componentsFolder}/**`] }]
      : [];
  return {
    version: 1,
    parts: [
      { name: "app", files: [`${SOURCE_FOLDER}/*.ts`, `${SOURCE_FOLDER}/*.tsx`] },
      { name: "screens", kinds: KINDS_FOLDER },
      ...shared,
      { name: "components", files: [`${componentsFolder}/**`] },
      { name: "base", files: [`${SOURCE_FOLDER}/**`] },
    ],
  };
}

// The text with its block comments and its whole-line comments taken out. A block comment is only
// one outside a string: a glob or an address in quotes can hold the signs of one.
function withoutComments(text) {
  let code = "";
  let quote = null;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quote) {
      code += c;
      if (c === "\\") code += text[++i] ?? "";
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === "`") {
      quote = c;
      code += c;
    } else if (c === "/" && text[i + 1] === "*") {
      const close = text.indexOf("*/", i + 2);
      i = close === -1 ? text.length : close + 1;
    } else code += c;
  }
  return code.replace(/^\s*\/\/.*$/gm, "");
}

// The modules a file imports, as written: `from "x"`, `import "x"` and `import("x")`. `wide` also
// takes `require("x")` and an `import()` written as a template, whose name may hold `${...}`.
export function importsOf(text, { wide = false } = {}) {
  const code = withoutComments(text);
  const found = new Set();
  const forms = [
    /\bfrom\s*["']([^"']+)["']/g,
    /\bimport\s*["']([^"']+)["']/g,
    /\bimport\(\s*["']([^"']+)["']\s*\)/g,
    ...(wide ? [/\brequire\(\s*["']([^"']+)["']\s*\)/g, /\bimport\(\s*`([^`]+)`\s*\)/g] : []),
  ];
  for (const form of forms) for (const match of code.matchAll(form)) found.add(match[1]);
  return [...found];
}

const ENDINGS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.tsx", "/index.js"];
// What the builds of today also take: a name ending as the built file does, and more index files.
const WIDE_ENDINGS = [...ENDINGS, ".cjs", "/index.jsx", "/index.mjs"];
// The alias every repository of the guide has: `@/` is the source folder.
const OWN_ALIAS = [["@/", `${SOURCE_FOLDER}/`]];

// The source file an import names, or null when it names a package or something outside the
// sources read. `aliases` are the prefixes the repository's build reads as a folder; `wide` also
// tries the endings above, and a name ending `.js` for the `.ts` file it is built from.
export function resolveImport(from, name, sources, { aliases = OWN_ALIAS, wide = false } = {}) {
  const alias = aliases.find(([prefix]) => name.startsWith(prefix));
  let base;
  if (alias) base = `${alias[1]}${name.slice(alias[0].length)}`;
  else if (name.startsWith(".")) base = path.posix.join(path.posix.dirname(from), name);
  else return null;
  const bases = wide ? [base, base.replace(/\.[cm]?jsx?$/, "")] : [base];
  const endings = wide ? WIDE_ENDINGS : ENDINGS;
  return (
    bases
      .flatMap((one) => endings.map((ending) => `${one}${ending}`))
      .find((file) => file in sources) ?? null
  );
}

// The path an import of the repository's own names, as written, from the top of the repository.
function fileOf(from, name, aliases) {
  const alias = aliases.find(([prefix]) => name.startsWith(prefix));
  if (alias) return path.posix.normalize(`${alias[1]}${name.slice(alias[0].length)}`);
  return name.startsWith(".") ? path.posix.join(path.posix.dirname(from), name) : null;
}

// Whether an import names something of the repository's own rather than a package: written from
// the file, through an alias, or with a sign no package name starts with.
const ownName = (name, aliases) =>
  name.startsWith(".") || /^[~#]/.test(name) || aliases.some(([prefix]) => name.startsWith(prefix));

// Every source file the files of `roots` reach through their imports, the roots included: what a
// change to any of them may show on the screen they draw. `opaque` lists each import of the
// repository's own that names no file the sources have, or whose name is built while the code runs:
// what lies behind it is not known. A name that is a file of another kind on the disk, as the data
// or the stylesheet a module imports, is reached as it is: `exists` says which are there.
export function importClosure(roots, sources, aliases = OWN_ALIAS, exists = () => false) {
  const files = new Set();
  const opaque = [];
  const waiting = roots.filter((file) => file in sources);
  while (waiting.length > 0) {
    const file = waiting.pop();
    if (files.has(file)) continue;
    files.add(file);
    for (const name of importsOf(sources[file], { wide: true })) {
      const next = name.includes("${")
        ? null
        : resolveImport(file, name, sources, { aliases, wide: true });
      if (next === null && (name.includes("${") || ownName(name, aliases))) {
        const other = name.includes("${") ? null : fileOf(file, name, aliases);
        if (other && exists(other)) files.add(other);
        else opaque.push({ file, name });
      } else if (next && !files.has(next)) waiting.push(next);
    }
  }
  return { files, opaque };
}

function readParts(partsText, file) {
  if (partsText === null || partsText === undefined) return { problem: `${file} is missing` };
  let parts;
  try {
    parts = JSON.parse(partsText).parts;
  } catch {
    return { problem: `${file} is not valid JSON` };
  }
  if (!Array.isArray(parts) || parts.length < 2) {
    return { problem: `${file} lists fewer than two parts, so no direction is measured` };
  }
  const names = parts.map((part) => part?.name);
  if (names.some((name) => typeof name !== "string" || name === "")) {
    return { problem: `${file}: every part has a name` };
  }
  if (new Set(names).size !== names.length) return { problem: `${file} names a part twice` };
  const empty = parts.find((part) => !Array.isArray(part.files) && typeof part.kinds !== "string");
  if (empty) return { problem: `${file}: ${empty.name} names no files and no kinds of screen` };
  return { parts };
}

// The index of the part each source file is of: the first part that names it.
export function partOf(parts, sources, pages) {
  const isScreen = ofAKind(pages);
  const tests = parts.map((part) => {
    const patterns = (part.files ?? []).map(globPattern);
    // `except` leaves out what another part owns inside the same folder.
    const left = (part.except ?? []).map(globPattern);
    return (file) =>
      (patterns.some((pattern) => pattern.test(file)) &&
        !left.some((pattern) => pattern.test(file))) ||
      (Boolean(part.kinds) && isScreen(file));
  });
  return Object.fromEntries(
    Object.keys(sources).map((file) => [file, tests.findIndex((test) => test(file))]),
  );
}

// Why the code does not keep the direction its parts are listed in, or null.
export function importsProblem(partsText, sources, pages, file = PARTS_FILE) {
  const { parts, problem } = readParts(partsText, file);
  if (problem) return problem;
  const of = partOf(parts, sources, pages);
  const none = Object.keys(of).filter((source) => of[source] === -1);
  if (none.length > 0) {
    return `${none.slice(0, 5).join(", ")} ${none.length === 1 ? "is" : "are"} of no part: add ${none.length === 1 ? "it" : "them"} to a part of ${file}`;
  }
  if (new Set(Object.values(of)).size < 2) {
    return `fewer than two parts of ${file} have files, so no direction is measured`;
  }
  const found = [];
  for (const [source, text] of Object.entries(sources)) {
    for (const name of importsOf(text)) {
      const target = resolveImport(source, name, sources);
      if (target === null || of[target] >= of[source]) continue;
      found.push(
        `${source} (${parts[of[source]].name}) imports ${target} (${parts[of[target]].name})`,
      );
    }
  }
  if (found.length === 0) return null;
  return `${found.slice(0, 5).join("; ")}: a part imports only itself and the parts listed after it in ${file}. Move what is shared down, or hand it in from above`;
}

// The same sources with one import that goes against the direction: the lowest part that has a
// file imports a file of the highest.
export function againstDirection(partsText, sources, pages) {
  const { parts } = readParts(partsText, PARTS_FILE);
  if (!parts) return sources;
  const of = partOf(parts, sources, pages);
  const files = Object.keys(sources).filter((file) => of[file] !== -1);
  if (files.length === 0) return sources;
  const by = (pick) => files.reduce((a, b) => (pick(of[b], of[a]) ? b : a));
  const top = by((a, b) => a < b);
  const bottom = by((a, b) => a > b);
  const name = path.posix.relative(path.posix.dirname(bottom), top);
  const written = name.startsWith(".") ? name : `./${name}`;
  return { ...sources, [bottom]: `${sources[bottom]}\nimport "${written}";\n` };
}

// The package of a list a module name is: the package itself, or a module under it.
export const packageOf = (name, packages) =>
  (packages ?? []).find((entry) => name === entry || String(name).startsWith(`${entry}/`)) ?? null;

const DRAWS = /\.[jt]sx$/;
const SVG_ELEMENT = /<svg[\s>/]/;

// Where the code does not take its icons from the icon sets the sources ledger records, one
// sentence per place (spec 0017, criterion 8): a file that imports an icon package no row records,
// and a file that draws a screen and writes an svg element by hand. A file under the folder a row
// records is the set itself and is not read; a part of the component library may draw. `sets` are
// the icon sets of the ledger, `packages` the icon packages the check knows, `library` the parts
// left to the component library.
export function iconUseProblems(sources, { sets, packages, library = () => false }) {
  const recorded = sets.map((set) => set.module ?? set.pin?.package).filter(Boolean);
  const folders = sets.map((set) => set.folder).filter(Boolean);
  const found = [];
  for (const [file, text] of Object.entries(sources)) {
    if (folders.some((folder) => file.startsWith(`${folder}/`))) continue;
    for (const name of importsOf(text)) {
      if (packageOf(name, packages) && !packageOf(name, recorded)) {
        found.push(
          `${file} imports ${name}, an icon package no icon set row of the sources ledger records`,
        );
      }
    }
    if (DRAWS.test(file) && !library(file) && SVG_ELEMENT.test(withoutComments(text))) {
      found.push(`${file} writes an svg element by hand`);
    }
  }
  return found;
}

// The lines of the record: every row of its table after the heading row.
export function readSlips(text) {
  const rows = (text ?? "").split(/\r?\n/).filter((line) => /^\s*\|/.test(line));
  return rows
    .slice(1)
    .filter((line) => !/^\s*\|[\s:|-]+\|\s*$/.test(line))
    .map((line) =>
      line
        .trim()
        .replace(/^\||\|$/g, "")
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim()),
    );
}

// Why the record of what slipped past the checks is not one a person can act on, or null. Each
// line says when, what slipped, which layer should have caught it, and what was done about it.
export function slipsProblem(text, file = SLIPS_FILE, layers = LAYERS) {
  if (text === null || text === undefined) return `${file} is missing`;
  if (!/^\s*\|/m.test(text)) return `${file} has no table to write a line in`;
  const found = [];
  readSlips(text).forEach((cells, index) => {
    const [date = "", what = "", layer = "", done = ""] = cells;
    const line = `${file}, line ${index + 1} of the table`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) found.push(`${line}: no date written as YYYY-MM-DD`);
    else if (what === "") found.push(`${line}: does not say what slipped`);
    else if (!layers.some((name) => new RegExp(`(^|[^\\w-])${name}([^\\w-]|$)`).test(layer))) {
      found.push(
        `${line}: names no layer that should have caught it (one of ${layers.join(", ")})`,
      );
    } else if (done === "") found.push(`${line}: does not say what was done`);
  });
  return found.length > 0 ? found.slice(0, 5).join("; ") : null;
}

// How a line of the record says it is closed: its last cell ends with one or more marks, each
// after a space, and nothing after them: `check:NAME`, a check of the gate that can turn red (a row
// of the tool data, or a kind of check one of its rows holds), `decision:ID`, a row of the decision
// ledger, or `accepted:YYYY-MM-DD` followed directly by the owner's words in «», the owner's
// acceptance not to hold it, on a real day not later than today. A mark among the words, or in
// another cell, closes nothing. Each mark must name something that exists.
const ONE = "`(?:check|decision):[^`\\s]*`|`accepted:[^`\\s]*`\\s*«[^«»]*»";
const TAIL = new RegExp(`(?:^|\\s)((?:${ONE})(?:\\s+(?:${ONE}))*)\\s*$`);
const MARK = /`(check|decision):([^`\s]*)`|`accepted:([^`\s]*)`\s*«([^«»]*)»/g;
const ANY_MARK = /`(?:check|decision|accepted):/;
const LOOSE_ACCEPTED = /`accepted:[^`]*`(?!\s*«[^«»]*»)/;
// The marks that close a line, at the end of its last cell, or null where none closes it.
export const closingTail = (last) => String(last ?? "").match(TAIL)?.[1] ?? null;
// The owner's acceptance as the record writes it.
export const acceptanceMark = (day, words) => `\`accepted:${day}\` «${words}»`;

// Today, written YYYY-MM-DD, as the clock of the place the command runs says it: the day a person
// speaks there, which in Vietnam from 00:00 to 07:00 is a day after the one in UTC.
export function localDay(now = new Date()) {
  const two = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

// Whether `day` is a real calendar day written YYYY-MM-DD, not later than `today`.
export function pastDay(day, today = localDay()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const [year, month, date] = day.split("-").map(Number);
  const real = new Date(Date.UTC(year, month - 1, date));
  return real.toISOString().slice(0, 10) === day && day <= today;
}
export const CLOSE_WAYS =
  "`check:NAME` (a check of the gate), `decision:ID` (a row of the decision ledger) or `accepted:YYYY-MM-DD` «the owner's words»";

// A line of the record as the owner accepts it: its cells, at least four, the last without the
// acceptances it carries. Whatever else changes in the line changes what was accepted.
const ACCEPTANCE = /\s*`accepted:[^`\s]*`\s*«[^«»]*»/g;
export const withoutAcceptance = (last) =>
  String(last ?? "")
    .replace(ACCEPTANCE, "")
    .trim();
const acceptedCells = (cells) => {
  const padded = [...cells, ...Array(Math.max(0, 4 - cells.length)).fill("")];
  return [...padded.slice(0, -1), withoutAcceptance(padded.at(-1))];
};
// The key of a line: a short hash of the line as the owner accepts it. Two lines of one day that
// share their first words have two keys, a line put above another moves no key, and a line changed
// under its acceptance has a new one. `slipOf` is the longer hash a file of answers keeps as `of`.
export const slipOf = (cells) =>
  createHash("sha256")
    .update(JSON.stringify(acceptedCells(cells)))
    .digest("hex")
    .slice(0, 16);
export const slipKey = (cells) => slipOf(cells).slice(0, 8);
// The place in the channel of the owner's acceptance of a line (spec 0031): its day and its key.
export const slipPlace = (cells) => `escape:${cells[0] ?? ""} ${slipKey(cells)}`;

// The first words of what slipped, to name a line by.
export const firstWords = (what) => {
  const words = what.split(/\s+/).filter(Boolean);
  return `${words.slice(0, 6).join(" ")}${words.length > 6 ? "…" : ""}`;
};

// Why a line of the record is not closed one of the three ways, or null. `gate` is the tool data's
// checks, row by row; `ledger` the rows of the decision ledger. The names a check may go by are the
// rows of the gate and the kinds of check they hold. `unmatched` names the places whose owner's words
// a branch writes and no answer of design/answers/ holds (spec 0031, mechanism 2): an acceptance
// there closes nothing.
export function slipsClosedProblem(
  text,
  { gate = {}, ledger = [], unmatched = [] } = {},
  file = SLIPS_FILE,
) {
  if (text === null || text === undefined) return `${file} is missing`;
  const checks = new Set([
    ...Object.keys(gate ?? {}),
    ...Object.values(gate ?? {})
      .flat()
      .map((check) => check?.kind)
      .filter(Boolean),
  ]);
  const decisions = new Set((ledger ?? []).map((row) => String(row?.id ?? "")));
  const found = [];
  for (const cells of readSlips(text)) {
    const [date = "", what = ""] = cells;
    const last = cells.length > 3 ? cells.at(-1) : "";
    // Named by all it says slipped: two lines of a day may share their first words.
    const line = `${file}, the line of ${date || "no date"} «${what}»`;
    const tail = closingTail(last);
    if (tail === null) {
      if (LOOSE_ACCEPTED.test(last)) {
        found.push(`${line} is accepted without «the owner's words» directly after its mark`);
      } else if (ANY_MARK.test(last)) {
        found.push(
          `${line} names a mark among its words, which closes nothing: a closing mark stands at the end of its last cell`,
        );
      } else {
        found.push(`${line} is not closed: write ${CLOSE_WAYS} at the end of its last cell`);
      }
      continue;
    }
    for (const [, way, name, day, words] of tail.matchAll(MARK)) {
      if (way === "check" && !checks.has(name)) {
        found.push(
          `${line} names check ${name || "(none)"}, and the gate holds no check by that name`,
        );
      } else if (way === "decision" && !decisions.has(name)) {
        found.push(
          `${line} names decision ${name || "(none)"}, and the decision ledger has no row ${name}`,
        );
      } else if (way === undefined && !pastDay(day)) {
        found.push(
          `${line} is accepted on ${day || "no day"}, which is not a real day up to today`,
        );
      } else if (way === undefined && !words.trim()) {
        found.push(`${line} is accepted without the owner's words in «»`);
      } else if (way === undefined && unmatched.includes(slipPlace(cells))) {
        found.push(
          `${line} is accepted with words this branch writes that came through no answer of design/answers/: only the owner accepts not to hold a fault, and the words come in through decide --answers, whose sheet asks it; never write that line yourself`,
        );
      }
    }
  }
  if (found.length === 0) return null;
  const more = found.length > 5 ? `; and ${found.length - 5} more` : "";
  return `${found.slice(0, 5).join("; ")}${more}`;
}
