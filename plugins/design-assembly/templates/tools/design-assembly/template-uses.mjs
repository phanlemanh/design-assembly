// The uses of each template (spec 0038, slice 1): for each template a page of a screen kind names
// as its frame, every place of the source that draws it, the screens that reach that place and the
// props the place passes, with the value where the value is written out. Nothing is kept in a
// file: the answer is read from the source each time it is asked, so it cannot fall behind it.
//
// The unit is the template, not the kind: a file that draws the template is a use of it whether or
// not a page of a kind lists the file. A place is one drawing of the template in one file, so many
// screens drawn through one wrapping file are one place.
//
// What is not read is said in references/limits.json: a value that is not written out is `given`,
// a place that spreads an object may pass more than is listed, a file of tests is not a place, and
// a screen "reaches" a place when its imports do, which a file that hands many modules on widens.
//
// Usage: node tools/design-assembly/template-uses.mjs [--base REF | --files FILE,...] [--json]
//          [--target DIR]
//   --base   answer for the templates the branch touches since REF: the template's own files or a
//            place that draws it; also says the props the branch added that one place passes
//   --files  the same for the files named, when the caller knows what changed; what the branch
//            added cannot be said then
// With neither, every template is answered. Ends with 0 with an answer, and with 2 on a wrong call
// or a repository it cannot read. It only reads.
import { spawnSync } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import process, { argv, cwd, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { closing, withoutComments } from "./components.mjs";
import { importsOf, readSources, resolveImport } from "./governance.mjs";
import { pastTypeArguments, withoutTextMarks } from "./jsx-text.mjs";
import { readKinds, readPages } from "./screens.mjs";
import { settingsPrefixes, sourceFolder } from "./source-folders.mjs";

// A file of tests or of a component workbench: it draws a template to try it, not to show it.
export const NOT_A_PLACE = /(?:\.(?:test|spec|stories)\.[cm]?[jt]sx?$)|(?:^|\/)__tests__\//;
// Props of the library that draws, not of the template.
const NOT_A_PROP = new Set(["key", "ref"]);
const NAME = /^[A-Za-z_$][\w$]*/;

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The value an attribute is given, when it is written out: a string, a number, true, false or
// null. Anything computed is not read, and undefined is returned.
function written(text) {
  const value = text.trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  const quoted = /^(?:"([^"\\]*)"|'([^'\\]*)')$/.exec(value);
  if (quoted) return quoted[1] ?? quoted[2];
  const plain = /^`([^`$\\]*)`$/.exec(value);
  return plain ? plain[1] : undefined;
}

// The props of one opening tag, from the text after the tag's name: each name with `{ value }`
// where the value is written out and `{ given: true }` where it is computed, and whether the tag
// spreads an object, which may pass props this reading does not see. The object may also replace
// what is written before it, so such a value is `given` too. A bracket that never closes hides the
// rest of the tag: what stands behind it is not seen either.
export function tagProps(tag) {
  const props = {};
  let spread = false;
  const unseen = () => {
    spread = true;
    for (const name of Object.keys(props)) props[name] = { given: true };
  };
  let at = 0;
  const skipSpace = () => {
    while (at < tag.length && /\s/.test(tag[at])) at += 1;
  };
  while (at < tag.length) {
    skipSpace();
    if (at >= tag.length) break;
    if (tag[at] === "{") {
      const end = closing(tag, at);
      if (end === -1 || /^\{\s*\.\.\./.test(tag.slice(at, end))) {
        unseen();
      }
      if (end === -1) break;
      at = end + 1;
      continue;
    }
    const name = /^[A-Za-z_$][\w$:.-]*/.exec(tag.slice(at));
    if (!name) {
      at += 1;
      continue;
    }
    at += name[0].length;
    skipSpace();
    let value = { value: true };
    if (tag[at] === "=") {
      at += 1;
      skipSpace();
      if (tag[at] === "{") {
        const end = closing(tag, at);
        if (end === -1) {
          props[name[0]] = { given: true };
          unseen();
          break;
        }
        const read = written(tag.slice(at + 1, end));
        value = read === undefined ? { given: true } : { value: read };
        at = end + 1;
      } else if (tag[at] === '"' || tag[at] === "'") {
        const end = tag.indexOf(tag[at], at + 1);
        if (end === -1) break;
        value = { value: tag.slice(at + 1, end) };
        at = end + 1;
      } else value = { given: true };
    }
    if (!NOT_A_PROP.has(name[0])) props[name[0]] = value;
  }
  return {
    props: Object.fromEntries(Object.entries(props).sort(([a], [b]) => (a < b ? -1 : 1))),
    spread,
  };
}

// The text of an opening tag's attributes from `from`, to the `>` that closes the tag.
function attributes(text, from) {
  let end = from;
  for (; end < text.length; end += 1) {
    const char = text[end];
    if (char === '"' || char === "'") {
      const close = text.indexOf(char, end + 1);
      end = close === -1 ? text.length : close;
    } else if (char === "{") {
      // What is in braces is skipped whole, strings read as strings.
      const close = closing(text, end);
      end = close === -1 ? text.length : close;
    } else if (char === ">") break;
  }
  return text.slice(from, end).replace(/\/\s*$/, "");
}

// A file's text as the readers below take it: no comment, and no quote, bracket or slash of the
// words a screen shows. A plain TypeScript file holds no tag, whatever its text looks like.
export const codeOf = (file, text) =>
  withoutComments(/\.[cm]?ts$/.test(file) ? text : withoutTextMarks(text));

// Every drawing of the component a file calls `local`, in the order written: the props of each.
// A name written as a type (`useRef<Name>`) is not a drawing.
export function drawings(code, local) {
  const found = [];
  const tag = new RegExp(`<${escaped(local)}(?=[\\s/>]|<)`, "g");
  for (const match of code.matchAll(tag)) {
    const before = code[match.index - 1] ?? "";
    if (/[\w$.)\]]/.test(before)) continue;
    const from = pastTypeArguments(code, match.index + match[0].length);
    found.push(tagProps(attributes(code, from)));
  }
  return found;
}

// What a file brings in, one entry per import statement: the module as written, each name with
// the name the file calls it by, the default's name and the name of the whole module.
export function importedFrom(code) {
  const found = [];
  for (const match of code.matchAll(
    /^\s*import\s+(?!type\b)([^"';]*?)\s+from\s*["']([^"']+)["']/gm,
  )) {
    const [, clause, spec] = match;
    const names = [];
    const list = /\{([^}]*)\}/.exec(clause);
    for (const item of list ? list[1].split(",") : []) {
      const [name, local = name] = item
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/);
      if (name) names.push({ name, local });
    }
    const rest = clause.replace(/\{[^}]*\}/, "");
    const whole = /\*\s+as\s+([A-Za-z_$][\w$]*)/.exec(rest)?.[1] ?? null;
    const first = whole ? null : (NAME.exec(rest.trim())?.[0] ?? null);
    found.push({ spec, names, default: first, whole });
  }
  return found;
}

// The reading keeps what it has worked out once: what each file brings in, and the file each
// import names. A repository's sources are read once per run, and asked about many times.
const importsAt = (file, read) => {
  if (!read.imports.has(file)) read.imports.set(file, importedFrom(read.code[file]));
  return read.imports.get(file);
};
const handedAt = (file, name, read) => {
  const key = `${file}\n${name}`;
  if (!read.handed.has(key)) read.handed.set(key, handsOn(read.code[file], name));
  return read.handed.get(key);
};
const fileOf = (from, spec, read) => {
  const key = `${from}\n${spec}`;
  if (!read.resolved.has(key)) {
    read.resolved.set(
      key,
      resolveImport(from, spec, read.sources, { aliases: read.aliases, wide: true }),
    );
  }
  return read.resolved.get(key);
};

// Whether a file declares a component of this name itself.
const declares = (code, name) =>
  new RegExp(
    `^(?:export\\s+)?(?:default\\s+)?(?:async\\s+)?(?:function|const|class)\\s+${escaped(name)}\\b`,
    "m",
  ).test(code);

// The modules a file hands a name on from: a list exported from another file under that name, a
// whole module exported again, or a name the file imports and exports in a list of its own. Each
// with the name the other file knows the component by.
function handsOn(code, name) {
  const found = [];
  // Most files export nothing in a list and hand nothing on.
  if (!/^\s*export\s*[{*]/m.test(code)) return found;
  for (const list of code.matchAll(/^\s*export\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/gm)) {
    for (const item of list[1].split(",")) {
      const [inner, outer = inner] = item.trim().split(/\s+as\s+/);
      if (outer === name) found.push({ spec: list[2], name: inner === "default" ? null : inner });
    }
  }
  for (const star of code.matchAll(/^\s*export\s*\*\s*from\s*["']([^"']+)["']/gm)) {
    found.push({ spec: star[1], name });
  }
  // A list of the file's own: the name it exports stands for a name it imported.
  const locals = [...code.matchAll(/^\s*export\s*\{([^}]*)\}(?!\s*from)/gm)].flatMap((list) =>
    list[1]
      .split(",")
      .map((item) => item.trim().split(/\s+as\s+/))
      .filter(([local, outer = local]) => outer === name)
      .map(([local]) => local),
  );
  for (const local of locals) {
    for (const entry of importedFrom(code)) {
      const hit = entry.names.find((item) => item.local === local);
      if (hit) found.push({ spec: entry.spec, name: hit.name });
      else if (entry.default === local) found.push({ spec: entry.spec, name: null });
    }
  }
  return found;
}

// The file that declares the component a name stands for at `file`, through the files that only
// hand it on; null when the trail leaves the sources read. A null name is the file's default.
function declaredAt(file, name, read, seen = new Set()) {
  if (file === null || seen.has(`${file} ${name}`)) return null;
  seen.add(`${file} ${name}`);
  const code = read.code[file];
  if (name === null) return /^\s*export\s+default\b/m.test(code) ? file : null;
  if (declares(code, name)) return file;
  for (const next of handedAt(file, name, read)) {
    const hit = declaredAt(fileOf(file, next.spec, read), next.name, read, seen);
    if (hit) return hit;
  }
  return null;
}

// The templates the pages of kinds name, by name: the kinds that name each, and the file that
// declares it. The file is found through the import the page writes (`khuon.nhap`); where the page
// writes none that reads, it is the one file of the source that declares and exports the name.
export function templatesOf(pages, read) {
  const byName = new Map();
  for (const kind of readKinds(pages)) {
    const { name } = kind.template;
    if (!name) continue;
    const entry = byName.get(name) ?? { name, kinds: [], imports: [] };
    entry.kinds.push(kind.name);
    if (kind.template.import) entry.imports.push(kind.template.import);
    byName.set(name, entry);
  }
  return [...byName.values()]
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .map(({ name, kinds, imports }) => {
      let file = null;
      for (const spec of imports) {
        file = declaredAt(fileOf("", spec, read), name, read);
        if (file) break;
      }
      if (file === null) {
        const exported = new RegExp(
          `^\\s*export\\s+(?:default\\s+)?(?:async\\s+)?(?:function|const|class)\\s+${escaped(name)}\\b`,
          "m",
        );
        const hits = Object.keys(read.code).filter((item) => exported.test(read.code[item]));
        if (hits.length === 1) [file] = hits;
      }
      return { name, kinds: kinds.sort(), file };
    });
}

// Whether a file's default export is the component of this name.
const defaultIs = (code, name) =>
  new RegExp(
    `^\\s*export\\s+default\\s+(?:async\\s+)?(?:function\\s+)?${escaped(name)}\\b`,
    "m",
  ).test(code);

// Whether the name a file exports is the template: at the template's own file, its name or its
// default; at a file that hands it on, through the name the next file knows it by. Another
// component the template's file declares is not the template.
function isTemplate(file, name, template, read, seen = new Set()) {
  if (file === null) return false;
  const key = `${template.file}\n${template.name}\n${file}\n${name}`;
  if (read.known.has(key)) return read.known.get(key);
  if (seen.has(key)) return false;
  seen.add(key);
  let found = false;
  if (file === template.file) {
    found = name === null ? defaultIs(read.code[file], template.name) : name === template.name;
  } else if (name !== null) {
    found = handedAt(file, name, read).some((next) =>
      isTemplate(fileOf(file, next.spec, read), next.name, template, read, seen),
    );
  }
  read.known.set(key, found);
  return found;
}

// The names a file calls a template by: through a named import, a default import, or the whole of
// a module that hands the template on (`UI.Template`).
export function localNames(file, template, read) {
  const found = new Set();
  for (const entry of importsAt(file, read)) {
    const from = fileOf(file, entry.spec, read);
    if (from === null) continue;
    for (const item of entry.names) {
      if (isTemplate(from, item.name, template, read)) found.add(item.local);
    }
    if (entry.default && isTemplate(from, null, template, read)) found.add(entry.default);
    if (entry.whole && isTemplate(from, template.name, template, read)) {
      found.add(`${entry.whole}.${template.name}`);
    }
  }
  return [...found];
}

// The sources of the repository as this tool reads them: the text of each file, the text without
// its comments, and the prefixes the build reads as a folder.
export function readingOf(root, aliases) {
  const sources = readSources(root);
  return readingFrom(sources, aliases);
}

// The same reading from sources already in hand, as the gate has them.
export function readingFrom(sources, aliases) {
  const code = Object.fromEntries(
    Object.entries(sources).map(([file, text]) => [file, codeOf(file, text)]),
  );
  return {
    sources,
    code,
    aliases,
    imports: new Map(),
    resolved: new Map(),
    known: new Map(),
    handed: new Map(),
  };
}

// The files a template is made of besides its own: what its file loads by a path from its own
// folder, and what those load the same way. A change to one of them is a change to the template.
export function partsOf(file, read) {
  const found = new Set();
  const waiting = [file];
  while (waiting.length > 0) {
    const from = waiting.pop();
    for (const spec of importsOf(read.sources[from] ?? "")) {
      if (!spec.startsWith("./")) continue;
      const to = fileOf(from, spec, read);
      if (to && to !== file && !found.has(to)) {
        found.add(to);
        waiting.push(to);
      }
    }
  }
  return [...found].sort();
}

// The uses as the source gives them now. `screens` is each built screen with the files it is
// drawn from (the reach tool's reading), or null where the repository has no ledger of screens:
// then which screens reach a place cannot be said, and each place says null.
export function usesOf(pages, read, screens) {
  const templates = templatesOf(pages, read);
  return {
    templates: templates.map((template) => {
      const uses = [];
      if (template.file !== null) {
        for (const file of Object.keys(read.code).sort()) {
          if (file === template.file || NOT_A_PLACE.test(file)) continue;
          const names = localNames(file, template, read);
          const drawn = names.flatMap((local) => drawings(read.code[file], local));
          drawn.forEach((item, index) => {
            uses.push({
              file,
              render: index + 1,
              screens:
                screens === null
                  ? null
                  : screens
                      .filter((screen) => screen.files.has(file))
                      .map((screen) => String(screen.id)),
              props: item.props,
              spread: item.spread,
            });
          });
        }
      }
      return {
        name: template.name,
        kinds: template.kinds,
        file: template.file,
        uses,
      };
    }),
  };
}

// Across the places of one template, the props the places do not pass alike, and the props no
// reading can compare. A prop differs when some place passes it and another does not, when two
// places write out two values, or when one writes a value out and another computes it. A prop
// every place computes is `unread`: alike or not, this tool cannot say.
export function compared(uses) {
  const names = [...new Set(uses.flatMap((use) => Object.keys(use.props)))].sort();
  const differs = [];
  const unread = [];
  for (const name of names) {
    const passed = uses.filter((use) => name in use.props).map((use) => use.props[name]);
    const values = new Set(
      passed.filter((item) => "value" in item).map((item) => JSON.stringify(item.value)),
    );
    const given = passed.filter((item) => item.given).length;
    if (passed.length < uses.length || values.size > 1 || (values.size === 1 && given > 0)) {
      differs.push(name);
    } else if (given === uses.length) unread.push(name);
  }
  return { differs, unread };
}

// The count the audit prints: the templates with places, the places, and the props the places do
// not pass alike.
export function usesCount(data) {
  const drawn = data.templates.filter((template) => template.uses.length > 0);
  return {
    templates: drawn.length,
    places: drawn.reduce((sum, template) => sum + template.uses.length, 0),
    differing: drawn.reduce((sum, template) => sum + compared(template.uses).differs.length, 0),
  };
}

// The uses of the repository at `root`, with the reading they came from. `reach` is the reach
// tool's reading (`{ screens, aliases }`), handed in so this file does not load the gate.
export function usesAt(root, reach) {
  const pages = readPages(root);
  const read = readingOf(root, reach.aliases);
  return { data: usesOf(pages, read, reach.screens), read };
}

// The prefixes the build reads as a folder: every `prefix/*` the repository's TypeScript settings
// map to one folder, and `@/` for the source folder where the settings do not say.
export function aliasesAt(root) {
  const own = settingsPrefixes(root).map(([prefix, folder]) => [
    prefix,
    folder === "." ? "" : `${folder}/`,
  ]);
  return own.some(([prefix]) => prefix === "@/")
    ? own
    : [["@/", `${sourceFolder(root).folder}/`], ...own];
}

// How many pages of kinds the repository has.
export const kindPages = (root) => Object.keys(readPages(root)).length;

// What the audit counts on the pages of kinds: the files left out of a kind on purpose, and the
// uses of the templates the pages name, with the line that says them. A source that cannot be
// read counts no use.
export function kindCounts(root) {
  const pages = readPages(root);
  const left = readKinds(pages).reduce((sum, kind) => sum + kind.exceptions, 0);
  let uses = { templates: 0, places: 0, differing: 0 };
  try {
    uses = usesCount(usesOf(pages, readingOf(root, aliasesAt(root)), null));
  } catch {
    // Counted as none: the audit says what it could read.
  }
  const said = `template uses: ${uses.templates} template(s) drawn at ${uses.places} place(s), ${uses.differing} prop(s) not passed alike across the places of one template (template-uses.mjs lists them)`;
  return { left, template_uses: { ...uses, said } };
}

// The shape of the answer a caller reads, such as an acceptance kit.
export const TEMPLATE_USES_VERSION = 1;
const USAGE = "Usage: template-uses.mjs [--base REF | --files FILE,...] [--json] [--target DIR]\n";

class Refusal extends Error {}

// The reach tool's reading of the repository: the screens with the files each is drawn from.
// Loaded when asked, so this file does not load the gate.
export async function reachOf(root) {
  const { screensOf } = await import("./affected.mjs");
  return { screens: screensOf(root).screens, aliases: aliasesAt(root) };
}

// The props the branch added that one place passes: passed by exactly one place now, and by no
// place as the base had the files. The files read at the base are the places of today and the
// files the branch changed, each under the names the template goes by there. `textAtBase` gives a
// file's text at the base, or null where it was not there.
function addedAtOnePlace(template, changed, textAtBase) {
  const before = new Set();
  const files = new Set([
    ...template.uses.map((use) => use.file),
    ...changed.filter((file) => /\.[jt]sx$/.test(file)),
  ]);
  for (const file of files) {
    const text = textAtBase(file);
    if (text === null) continue;
    const code = codeOf(file, text);
    const names = new Set([
      template.name,
      ...importedFrom(code).flatMap((entry) =>
        entry.names.filter((item) => item.name === template.name).map((item) => item.local),
      ),
    ]);
    for (const local of names) {
      for (const drawn of drawings(code, local)) {
        for (const name of Object.keys(drawn.props)) before.add(name);
      }
    }
  }
  const passedBy = (name) => template.uses.filter((use) => name in use.props).length;
  return [...new Set(template.uses.flatMap((use) => Object.keys(use.props)))]
    .filter((name) => passedBy(name) === 1 && !before.has(name))
    .sort();
}

// The answer for the repository at `root`: every template, or the ones the changed files touch.
// `change` is `{ base, files }`, or null for every template; `textAtBase` reads a file at the base,
// where a base was named.
export function answerOf(root, reach, change = null, textAtBase = null) {
  const made = usesAt(root, reach);
  const { templates } = made.data;
  const changed = change ? new Set(change.files) : null;
  const answered = templates
    .map((template) => {
      const own = template.file ? [template.file, ...partsOf(template.file, made.read)] : [];
      const touched =
        changed === null
          ? null
          : [...own, ...template.uses.map((use) => use.file)].filter(
              (file, index, all) => changed.has(file) && all.indexOf(file) === index,
            );
      return { template, touched };
    })
    .filter(({ touched }) => touched === null || touched.length > 0)
    .map(({ template, touched }) => ({
      name: template.name,
      kinds: template.kinds,
      file: template.file,
      touched_by: touched,
      uses: template.uses,
      ...compared(template.uses),
      // Null where no commit to compare with was named: what the branch added cannot be said.
      new_single_use:
        textAtBase && template.file ? addedAtOnePlace(template, change.files, textAtBase) : null,
    }));
  return {
    version: TEMPLATE_USES_VERSION,
    base: change?.base ?? null,
    changed: change ? change.files : null,
    // False where the repository has no ledger of screens: each place's screens are null.
    screens_known: reach.screens !== null,
    templates: answered,
    // Templates a page names whose file this tool could not find: their places are not known.
    not_found: templates.filter((template) => template.file === null).map((item) => item.name),
  };
}

// The call, read against this command's flags and the ones every command takes.
function readCall(args) {
  if (args.includes("--help") || args.includes("-h")) return { help: true };
  const found = { files: [] };
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    if (flag === "--json") {
      found.json = true;
      continue;
    }
    if (!["--target", "--base", "--files"].includes(flag)) {
      return { problem: `${flag} is not a flag of this command` };
    }
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--")) return { problem: `${flag} needs a value` };
    index += 1;
    // The files are repeated or split by commas, as the reach command takes them.
    if (flag === "--files") {
      found.named = true;
      found.files.push(...value.split(",").filter(Boolean));
    } else found[flag.slice(2)] = value;
  }
  if (found.named && found.base !== undefined) {
    return { problem: "--base and --files are two ways to say what changed: give one" };
  }
  const target = path.resolve(found.target ?? cwd());
  if (!existsSync(target) || !statSync(target).isDirectory()) {
    return { problem: `${target} is not a folder` };
  }
  return { ...found, target };
}

const shown = (item) => ("value" in item ? `=${JSON.stringify(item.value)}` : "");

// What a person reads: one block per template, one line per place.
function textOf(result) {
  const places = result.templates.reduce((sum, template) => sum + template.uses.length, 0);
  const lines = [
    `template uses: ${result.templates.length} template${result.templates.length === 1 ? "" : "s"}${result.changed ? " this change touches" : ""}, ${places} place${places === 1 ? "" : "s"}`,
  ];
  for (const template of result.templates) {
    lines.push(
      `  ${template.name} (${template.kinds.join(", ")}), ${template.file ?? "its file was not found"}: ${template.uses.length} place${template.uses.length === 1 ? "" : "s"}`,
    );
    for (const use of template.uses) {
      const screens =
        use.screens === null
          ? "screens cannot be said"
          : use.screens.length === 0
            ? "no screen reaches it"
            : `screens: ${use.screens.join(", ")}`;
      const props = Object.entries(use.props).map(([name, item]) => `${name}${shown(item)}`);
      lines.push(
        `    ${use.file}${use.render > 1 ? ` (drawing ${use.render})` : ""}; ${screens}; passes: ${props.join(", ") || "nothing"}${use.spread ? ", and an object spread whole" : ""}`,
      );
    }
    if (template.differs.length > 0) {
      lines.push(`    not passed alike: ${template.differs.join(", ")}`);
    }
    if (template.unread.length > 0) {
      lines.push(`    computed at every place, not compared: ${template.unread.join(", ")}`);
    }
    if (template.new_single_use?.length > 0) {
      lines.push(
        `    added since ${result.base} and passed at one place: ${template.new_single_use.join(", ")}`,
      );
    }
  }
  if (result.not_found.length > 0) {
    lines.push(
      `a page names a template whose file was not found: ${result.not_found.join(", ")}; its places are not known`,
    );
  }
  return `${lines.join("\n")}\n`;
}

async function main(args) {
  const call = readCall(args);
  if (call.problem) {
    stderr.write(`design-assembly: ${call.problem}\n${USAGE}`);
    return 2;
  }
  if (call.help) {
    stdout.write(USAGE);
    return 0;
  }
  const reach = await reachOf(call.target);
  let change = null;
  let textAtBase = null;
  if (call.named) change = { base: null, files: call.files };
  else if (call.base !== undefined) {
    const { changedFiles } = await import("./affected.mjs");
    change = changedFiles(call.target, call.base);
    // A file at the base is read by the one reader the gate uses, once per file.
    const { fileAtBase } = await import("./owner-calls.mjs");
    const run = (...args) =>
      spawnSync("git", ["-C", call.target, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
    const seen = new Map();
    textAtBase = (file) => {
      if (!seen.has(file)) seen.set(file, fileAtBase(run, change.base, file));
      return seen.get(file);
    };
  }
  const result = answerOf(call.target, reach, change, textAtBase);
  stdout.write(call.json ? `${JSON.stringify(result, null, 2)}\n` : textOf(result));
  return 0;
}

// Runs only when this file is the script. Anything it cannot read ends with 2, never with a trace.
// Not awaited here: the command loads the gate late, and the gate reads this file, so it would wait
// for a line that waits for it.
if (argv[1] && realpathSync(argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  main(argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      stderr.write(
        `design-assembly: ${error instanceof Refusal ? error.message : `this repository cannot be read: ${String(error.message).split("\n")[0]}`}\n`,
      );
      process.exitCode = 2;
    },
  );
}
