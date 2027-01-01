// The places of a rule (spec 0038, slice 3). A row of the decision ledger may say where it holds:
//
//   - id: submit-says-why
//     check: "test:tests/submit.test.tsx"
//     applies_to: "Button disabled, block:FormDialog"
//
// Each item is a component as the screens draw it, with a prop where only some of its places count
// (`Button disabled`), and the prop's value where only that value does (`Button kind=send`).
// `block:` says the component keeps the rule itself, so a place that draws it has nothing left to
// get wrong. The unit is the file: a file that draws the component so is one place of the rule.
//
// What holds the row reaches a place in one of five ways, and the count says how many of them it
// reaches: a test that imports the file, through whatever it imports; a test that reads the source
// as text, by the folder, the pattern or the file it names; a lint rule, which reads every file; and
// the block, once a test the row names tries the block itself; and, for a row that states a size
// (measured-sizes.mjs), the browser test that measures it, at every file a screen it opens is drawn
// from. A row with no check is one a person
// judges: its places are listed, and nothing reaches them.
//
// A place let off, and a place owed, stand in design/rule-places.json, each written by whoever
// builds, with its reason or with the item of work that pays it:
//
//   { "version": 1, "rules": { "submit-says-why": {
//       "except": [{ "file": "src/a.tsx", "why": "it sends nothing" }],
//       "debt": [{ "file": "src/b.tsx", "item": "NQ-F" }] } } }
//
// The same file keeps, under `measured`, where a screen is meant to measure differently from the
// others at one place (measured-places.mjs). This file holds that what is written there reads, and
// lists what a branch adds to it; whether a screen differs is for the browser test to say.
//
// To reach a place is not to try the rule there, and a place not reached may keep the rule all the
// same: what this reading cannot tell is in references/limits.json (`rule-places-*`).
//
// Usage: node tools/design-assembly/rule-places.mjs [--base REF] [--json] [--target DIR]
//   --base   also say what the branch does since REF: the places it adds that nothing reaches, the
//            rules that say where they apply for the first time or say nothing of it, and what it
//            lets off, owes or leaves to a block, each with its words, for the owner's card; what
//            it lets off and owes of the measured places too
// Ends with 0 with an answer, and with 2 on a wrong call or a repository it cannot read. It only
// reads.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import process, { argv, cwd, env, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { adapterOf } from "./adapters/index.mjs";
import { libraryTest } from "./components.mjs";
import { importClosure, importsOf, readSources, resolveImport } from "./governance.mjs";
import {
  isFilled,
  MEASURED_TEST,
  measuredSaid,
  newMeasured,
  readMeasured,
} from "./measured-places.mjs";
import { measuresHere, SIZES_KEY, sizesOf } from "./measured-sizes.mjs";
import { LEDGER, literally, parseLedger, readLedger, TOOL } from "./ledger.mjs";
import { AS_IT_IS, fileAtBase } from "./owner-calls.mjs";
import { REGISTRY } from "./patterns.mjs";
import { ledgerText } from "./screen-fragments.mjs";
import { builtScreens, readScreenLedger } from "./screen-ledger.mjs";
import { pagesOf } from "./screen-pages.mjs";
import {
  aliasesAt,
  drawings,
  importedFrom,
  localNames,
  NOT_A_PLACE,
  readingFrom,
} from "./template-uses.mjs";

export const SCOPE_KEY = "applies_to";
export const PLACES_FILE = "design/rule-places.json";

const lint = adapterOf("lint");
// How many files one line of the gate names, and how many faults.
const SHOWN = 3;
const few = (list) =>
  list.length > SHOWN
    ? `${list.slice(0, SHOWN).join(", ")} and ${list.length - SHOWN} more`
    : list.join(", ");
const plain = (file) => (typeof file === "string" && file ? path.posix.normalize(file) : "");

// What a row says it applies to: each component with its prop, the prop's value and whether the
// component keeps the rule itself; or why it does not read.
export function readScope(text) {
  const items = [];
  for (const part of String(text ?? "").split(",")) {
    const [first = "", ...rest] = part.trim().split(/\s+/);
    const name = /^(block:)?([A-Z][\w$]*(?:\.[A-Z][\w$]*)?)$/.exec(first);
    if (!name) return { items, problem: `${part.trim() || "(nothing)"} names no component` };
    if (rest.length > 1) {
      return { items, problem: `${part.trim()} names more than one prop: write one prop an item` };
    }
    const prop = rest.length === 0 ? [] : /^([A-Za-z_$][\w$:-]*)(?:=([^=\s]+))?$/.exec(rest[0]);
    if (!prop) return { items, problem: `${part.trim()} is not a component, a prop and its value` };
    items.push({
      block: Boolean(name[1]),
      name: name[2],
      prop: prop[1] ?? null,
      value: prop[2] ?? null,
    });
  }
  return { items, problem: null };
}

// The files that declare a component and hand it out, and the names a file knows it by. Where no
// file of the source declares it, it is a package's, known by the name each file imports.
function componentOf(name, read) {
  const [head, ...rest] = name.split(".");
  const declared = new RegExp(
    `^(export\\s+(?:default\\s+)?)?(?:async\\s+)?(?:function|const|class)\\s+${literally(head)}\\b`,
    "m",
  );
  const listed = new RegExp(
    `^\\s*export\\s*\\{[^}]*\\b${literally(head)}\\b[^}]*\\}(?!\\s*from)`,
    "m",
  );
  const files = Object.keys(read.code).filter((file) => {
    const found = NOT_A_PLACE.test(file) ? null : declared.exec(read.code[file]);
    return found !== null && (Boolean(found[1]) || listed.test(read.code[file]));
  });
  const namesAt = (file) => {
    const locals =
      files.length > 0
        ? files.flatMap((from) => localNames(file, { name: head, file: from }, read))
        : importedFrom(read.code[file]).flatMap((entry) =>
            entry.names.filter((item) => item.name === head).map((item) => item.local),
          );
    return [...new Set(locals)].map((local) => [local, ...rest].join("."));
  };
  return { files, namesAt };
}

// Whether one drawing is of the scope: yes, no, or null where the source does not tell.
function inScope({ prop, value }, drawn) {
  if (prop === null) return true;
  if (!(prop in drawn.props)) return drawn.spread ? null : false;
  if (value === null) return true;
  return "value" in drawn.props[prop] ? String(drawn.props[prop].value) === value : null;
}

// The places of a scope: each file with the items it is a place of, and the files where a value
// that is computed, or an object spread whole, hides whether they are.
function placesOf(items, components, read, isPlace) {
  const places = new Map();
  const unread = new Set();
  for (const item of items) {
    const { files, namesAt } = components.get(item.name);
    for (const file of Object.keys(read.code).filter(
      (one) => isPlace(one) && !files.includes(one),
    )) {
      const seen = namesAt(file)
        .flatMap((local) => drawings(read.code[file], local))
        .map((drawn) => inScope(item, drawn));
      if (seen.includes(true)) places.set(file, [...(places.get(file) ?? []), item]);
      else if (seen.includes(null)) unread.add(file);
    }
  }
  return {
    places: new Map([...places].sort(([a], [b]) => (a < b ? -1 : 1))),
    unread: [...unread].filter((file) => !places.has(file)).sort(),
  };
}

const READS_FOLDER =
  /\b(?:readdir|readdirSync|opendir|opendirSync|glob|globSync|rglob|walk|walkSync|fg|ls-files)\b\s*(?:[.\w]*\s*)?[(<"'\s]/;
const READS_FILE = /\b(?:readFile|readFileSync|read_text|open)\s*\(/;

// The paths a file of tests names, from the top of the repository: the words put together in one
// `join` or `resolve` are one path, and the dots a path starts with are left out. The name of an
// attribute asked of an element is no path.
function pathsNamed(text) {
  let code = text.replace(/ttribute\(\s*["'][^"']*["']/g, "ttribute(");
  // A call inside the call hides where it ends: the innermost ones are taken first.
  const call = /([\w$.]*)\(([^()]*)\)/g;
  for (let before = null; before !== code;) {
    before = code;
    code = code.replace(call, (_, name, inside) => {
      const words = [...inside.matchAll(/["'`]([^"'`\n]*)["'`]/g)].map((word) => word[1]);
      const joined = /(?:^|\.)(?:join|resolve)$/.test(name) && words.length > 0;
      return joined ? ` "${words.join("/")}" ` : ` ${words.map((word) => `"${word}"`).join(" ")} `;
    });
  }
  return [...code.matchAll(/["'`]([^"'`\n]*)["'`]/g)]
    .map(([, word]) => word.replace(/^\$\{[^}]*\}\/?/, "").replace(/^(?:\.{0,2}\/)+/, ""))
    .filter((word) => word !== "" && !/\s/.test(word))
    .map((word) => {
      const wild = word.search(/[*?{[]/);
      return (wild === -1 ? word : word.slice(0, wild)).replace(/\/[^/]*$/, (end) =>
        wild === -1 && end !== "/" ? end : "",
      );
    })
    .filter(Boolean);
}

// How what holds a row reaches the files of the source: `imported`, the files its test imports;
// `asText`, whether it reads a file as text; `tries`, whether the test imports a component itself.
function reachOf(check, read, { tests, aliases }) {
  const [prefix, ...rest] = String(check).split(":");
  if (prefix === lint.prefix) {
    return { lint: true, imported: new Set(), asText: () => false, tries: () => false };
  }
  const { files } = importClosure([rest.join(":")], read.sources, aliases);
  // What stands on the side of the tests: the source the test imports reads nothing for the test.
  const side = [...files].filter((file) => file in tests || NOT_A_PLACE.test(file));
  const folders = side
    .filter((file) => READS_FOLDER.test(read.code[file]))
    .flatMap((file) => pathsNamed(read.code[file]));
  const listed = side
    .filter((file) => READS_FILE.test(read.code[file]))
    .flatMap((file) => pathsNamed(read.code[file]));
  return {
    lint: false,
    imported: files,
    asText: (file) =>
      folders.some((folder) => file === folder || file.startsWith(`${folder}/`)) ||
      listed.includes(file),
    tries: (component) => side.some((file) => component.namesAt(file).length > 0),
  };
}

// How a place is reached, or null.
function wayOf(file, items, components, reach) {
  if (reach === null) return null;
  if (reach.measured?.has(file)) return "measured";
  if (reach.lint) return "lint";
  const kept = (item) => item.block && reach.tries(components.get(item.name));
  if (items.every(kept)) return "block";
  if (reach.imported.has(file)) return "import";
  return reach.asText(file) ? "text" : null;
}

// The entries of the file of places, by rule: `except` and `debt`, and what is wrong with them.
const GROUPS = {
  except: { says: "why", lacks: "no reason (why)" },
  debt: { says: "item", lacks: "no item of work that pays it (item)" },
};
function readSaid(text, rules) {
  const found = { of: new Map(), measured: readMeasured(), problems: [] };
  if (text === null || text === undefined) return found;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    found.problems.push(`${PLACES_FILE} is not valid JSON`);
    return found;
  }
  const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const only = isMap(data) && data.rules === undefined && data.measured !== undefined;
  if (!isMap(data) || !(isMap(data.rules) || only)) {
    found.problems.push(`${PLACES_FILE} holds no rules`);
    return found;
  }
  found.measured = readMeasured(data.measured);
  found.problems.push(...found.measured.problems.map((line) => `${PLACES_FILE}, ${line}`));
  for (const [id, entry] of Object.entries(data.rules ?? {})) {
    const wrong = (words) => found.problems.push(`${PLACES_FILE}, ${id}: ${words}`);
    if (!rules.has(id)) {
      wrong(`no row of the decision ledger by that name says ${SCOPE_KEY}`);
      continue;
    }
    if (!isMap(entry)) {
      wrong("is not a list of places let off and owed");
      continue;
    }
    for (const key of Object.keys(entry)) if (!(key in GROUPS)) wrong(`unknown key ${key}`);
    const kept = { except: [], debt: [] };
    const seen = new Set();
    for (const [group, { says, lacks }] of Object.entries(GROUPS)) {
      for (const one of Array.isArray(entry[group]) ? entry[group] : []) {
        const file = plain(one?.file);
        const words = typeof one?.[says] === "string" ? one[says].trim() : "";
        if (!file) wrong(`an entry of ${group} names no file`);
        else if (seen.has(file)) wrong(`names ${file} twice`);
        else if (!words) wrong(`${file} has ${lacks}`);
        if (file) seen.add(file);
        if (file && words) kept[group].push({ file, [says]: words });
      }
    }
    found.of.set(id, kept);
  }
  return found;
}

// The rules that say where they apply, with their places: from the rows of the ledger, the sources,
// the files the tests are made of, the text of the file of places, the prefixes the build reads as
// a folder, and which files are the component library's. No source is read where no row says it.
export function rulePlacesFrom(given) {
  const { sizes, problems } = sizesOf(given.rows);
  const found = { rules: [], problems, own: [], measured: { let_off: [], owed: [] }, sizes };
  found.measuring = given.measuring ?? false;
  const saying = given.rows.filter((row) => row[SCOPE_KEY] !== undefined);
  const said = readSaid(given.said, new Set(saying.map((row) => String(row.id))));
  found.problems.push(...said.problems);
  found.measured = { let_off: said.measured.except, owed: said.measured.debt };
  if (saying.length === 0) return found;
  const { sources, tests = {}, aliases, library = () => false } = given;
  const read = readingFrom({ ...sources, ...tests }, aliases);
  const components = new Map();
  const isPlace = (file) => !(file in tests) && !NOT_A_PLACE.test(file) && !library(file);
  for (const row of saying) {
    const id = String(row.id);
    const { items, problem } = readScope(row[SCOPE_KEY]);
    if (problem) {
      found.problems.push(`${id}: ${SCOPE_KEY} «${row[SCOPE_KEY]}» does not read: ${problem}`);
      continue;
    }
    if (row.check === TOOL) {
      found.own.push(id);
      continue;
    }
    for (const { name } of items) {
      if (!components.has(name)) components.set(name, componentOf(name, read));
    }
    const known = ({ name }) =>
      components.get(name).files.length > 0 ||
      Object.keys(read.code).some((file) => components.get(name).namesAt(file).length > 0);
    const lost = items.filter((item) => !known(item)).map((item) => item.name);
    if (lost.length > 0) {
      found.problems.push(
        `${id}: ${SCOPE_KEY} names ${lost.join(", ")}, which no file of the source declares or imports`,
      );
      continue;
    }
    const { places, unread } = placesOf(items, components, read, isPlace);
    const reach = row.check ? reachOf(row.check, read, { tests, aliases }) : null;
    // The size is held by measuring, so what the test itself imports is no place it tries.
    if (reach && sizes.some((one) => one.rule === id) && measuresHere(tests[testOf(row)]))
      reach.measured = given.opened ?? new Set();
    const listed = [...places].map(([file, of]) => ({
      file,
      by: wayOf(file, of, components, reach),
    }));
    const { except, debt } = said.of.get(id) ?? { except: [], debt: [] };
    const missing = new Set(listed.filter((place) => place.by === null).map((place) => place.file));
    const off = new Set([...except, ...debt].map((one) => one.file));
    found.rules.push({
      id,
      check: row.check ?? null,
      scope: row[SCOPE_KEY],
      total: listed.length,
      kept: listed.length - missing.size,
      places: listed,
      open: [...missing].filter((file) => !off.has(file)),
      unread: unread.filter((file) => !off.has(file)),
      let_off: except.filter((one) => missing.has(one.file)),
      owed: debt.filter((one) => missing.has(one.file)),
      stale: [...off].filter((file) => !missing.has(file) && !unread.includes(file)),
    });
  }
  return found;
}

// Why what the rows and the file of places say does not read, or null.
export function rulePlacesProblem(facts) {
  const problems = facts?.problems ?? [];
  if (problems.length === 0) return null;
  const more = problems.length > SHOWN ? `; and ${problems.length - SHOWN} more` : "";
  return `${problems.slice(0, SHOWN).join("; ")}${more}`;
}

const placed = (count) => `${count} place${count === 1 ? "" : "s"}`;

// What the gate says of each rule that has a place its check does not reach, one line a rule.
export function rulePlacesNotes(facts) {
  const lines = (facts?.rules ?? []).map((rule) => {
    const said = [
      rule.open.length > 0 && `${rule.check ? "not reached" : "they are"}: ${few(rule.open)}`,
      rule.unread.length > 0 && `cannot tell whether it applies at ${few(rule.unread)}`,
      rule.let_off.length > 0 && `${rule.let_off.length} let off with a reason`,
      rule.owed.length > 0 && `owed: ${few(rule.owed.map((one) => `${one.file} (${one.item})`))}`,
      rule.stale.length > 0 && `no longer needed: ${few(rule.stale)} in ${PLACES_FILE}`,
    ].filter(Boolean);
    // A place let off is settled: alone it is nothing to say on every run.
    const speaks = said.length > (rule.let_off.length > 0 ? 1 : 0);
    const head = rule.check
      ? `its check reaches ${rule.kept} of ${placed(rule.total)} (${rule.scope})`
      : `no check holds it, and it applies at ${placed(rule.total)} (${rule.scope})`;
    return speaks ? `${rule.id}: ${head}; ${said.join("; ")}` : null;
  });
  const own = (facts?.own ?? []).map(
    (id) => `${id}: this tool holds the rule itself, so its places are not counted`,
  );
  // A size is held only by drawing the screens: with no test that does, the row holds nothing.
  const idle = facts?.measuring
    ? []
    : [...new Set((facts?.sizes ?? []).map((one) => one.rule))].map(
        (id) => `${id}: states a size, and no browser test here measures it (${MEASURED_TEST})`,
      );
  return [...lines.filter(Boolean), ...own, ...idle];
}

// How many of its places the check of a rule reaches, as the rate says it beside the check.
export function reachedWords(facts) {
  const of = new Map((facts?.rules ?? []).map((rule) => [rule.id, rule]));
  return (id) => (of.has(id) ? `, ${of.get(id).kept} of ${placed(of.get(id).total)}` : "");
}

// The rules whose check reaches every place, those it reaches in part and those a person judges,
// counted apart for the audit: a key of its answer, and none where no row says where it applies.
export function rulePlacesKey(root, ledger) {
  const { rules } = rulePlacesAt(root, ledger);
  if (rules.length === 0) return {};
  const checked = rules.filter((rule) => rule.check !== null);
  const judged = rules.filter((rule) => rule.check === null);
  const inPart = checked
    .filter((rule) => rule.kept < rule.total)
    .map(({ id, kept, total }) => ({ id, kept, total }));
  const inFull = checked.length - inPart.length;
  const names = inPart.map((rule) => `${rule.id} ${rule.kept} of ${rule.total}`).join(", ");
  const at = placed(judged.reduce((sum, rule) => sum + rule.total, 0));
  const said = [
    `rule places: ${rules.length} rule${rules.length === 1 ? " says where it applies" : "s say where they apply"}`,
    `${inFull} reached by the check at every place`,
    `${inPart.length} at only some${names ? ` (${names})` : ""}`,
    ...(judged.length > 0 ? [`${judged.length} judged by a person, at ${at}`] : []),
  ].join("; ");
  return { rule_places: { in_full: inFull, in_part: inPart, judged: judged.length, said } };
}

// The file of the test a row names, or undefined where a lint rule or nobody holds it.
const testOf = (row) => /^(?:test|e2e|tool):(.+)$/.exec(String(row.check ?? ""))?.[1];
const textAt = (root, file) => {
  const full = path.join(root, file);
  return existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
};

// The files the tests of these rows are made of that are not of the source: each test a row names,
// and what it imports from beside the source, file by file, as long as the names lead to one.
function testsAt(root, rows, sources, aliases) {
  const tests = {};
  const waiting = rows.map(testOf).filter((file) => file && file !== TOOL.slice("tool:".length));
  // Whether a file is there is asked of the disk, one name at a time.
  const onDisk = new Proxy({}, { has: (_, file) => textAt(root, String(file)) !== null });
  while (waiting.length > 0) {
    const file = waiting.pop();
    if (file in sources || file in tests) continue;
    const text = textAt(root, file);
    if (text === null) continue;
    tests[file] = text;
    for (const name of importsOf(text, { wide: true })) {
      const next = resolveImport(file, name, onDisk, { aliases, wide: true });
      if (next !== null && !next.startsWith("..")) waiting.push(next);
    }
  }
  return tests;
}

// The files the screens the browser test opens are drawn from. A screen whose route has a part to
// fill in and that lists no address is not opened, so its files are not among them.
function openedAt(root, sources, aliases) {
  const text = ledgerText(root);
  const ledger = text === null || text === undefined ? null : readScreenLedger(text);
  const addresses = new Map((ledger?.screens ?? []).map((one) => [one.id, one.addresses]));
  const pages = pagesOf(root, { registryText: textAt(root, REGISTRY), sources, ledgerText: text });
  const opened = builtScreens(ledger).filter(
    ({ id, path: route }) => !isFilled(route) || (addresses.get(id) ?? []).length > 0,
  );
  return importClosure(
    opened.flatMap((screen) => pages(screen.path)),
    sources,
    aliases,
  ).files;
}

// What the repository on disk gives the reading above. The source is read where a row asks for it.
function givenAt(root, ledger = readLedger(root)) {
  const rows = ledger ?? [];
  const given = { rows, said: textAt(root, PLACES_FILE), sources: {}, tests: {}, aliases: [] };
  const sized = rows.filter((row) => row[SIZES_KEY] !== undefined);
  given.measuring = [MEASURED_TEST, ...sized.map(testOf).filter(Boolean)].some((file) =>
    measuresHere(textAt(root, file)),
  );
  const saying = rows.filter((row) => row[SCOPE_KEY] !== undefined);
  if (saying.length === 0) return given;
  const aliases = aliasesAt(root);
  const sources = readSources(root);
  const tests = testsAt(root, saying, sources, aliases);
  const opened = saying.some((row) => sized.includes(row))
    ? openedAt(root, sources, aliases)
    : new Set();
  return { ...given, sources, tests, aliases, opened, library: libraryTest(root) };
}
export const rulePlacesAt = (root, ledger) => rulePlacesFrom(givenAt(root, ledger));

// The sizes the rows state, for the browser test that holds the screens to them.
export const sizesAt = (root) => sizesOf(readLedger(root));

// What the file of places says of the measured ones, for the browser test that compares them. What
// is wrong in the words of a rule is the gate's to say, not that test's.
export function measuredAt(root) {
  const text = textAt(root, PLACES_FILE);
  if (text === null) return readMeasured();
  try {
    return readMeasured(JSON.parse(text)?.measured);
  } catch {
    return { ...readMeasured(), problems: [`${PLACES_FILE} is not valid JSON`] };
  }
}

// The check under the ledger-shapes row, as the gate runs it: red only for what is written wrong. A
// place not reached is said and never red: on the repository this was tried on, far fewer than half
// of those places break the rule (decision 0202, which says when that is to be asked again).
export const RULE_PLACES_CHECK = { kind: "rule-places" };
export const RULE_PLACES = {
  run: (state) => rulePlacesProblem(state.rulePlaces),
  notes: (state) => rulePlacesNotes(state.rulePlaces),
  // A row that names no component where it says it applies.
  change: (state) => ({
    ...state,
    rulePlaces: rulePlacesFrom({ rows: [{ id: "changed-copy", [SCOPE_KEY]: "every button" }] }),
  }),
};

class Refusal extends Error {}

// A row that has a place to say and says none: one a check of the repository's own holds, or one a
// person judges. A row that names a plug or what the repository declares is about no screen.
const saysNoPlace = (row) =>
  row[SCOPE_KEY] === undefined &&
  (row.check
    ? /^(?:test|e2e):/.test(row.check)
    : row.kind === "judgment" && !/^(?:plug|declares|leave):/.test(String(row.source ?? "")));

// What the branch does to the places of the rules since the commit `ref` names.
export function branchPlaces(root, ref) {
  const git = (...args) =>
    spawnSync("git", ["-C", root, ...args], {
      encoding: "utf8",
      maxBuffer: 1 << 30,
      env: { ...env, ...AS_IT_IS },
    });
  const listed = (...args) => {
    const run = git(...args);
    if (run.error || run.status !== 0) {
      const said = String(run.error?.message ?? run.stderr ?? "");
      throw new Refusal(`git could not list the changes (${said.trim().split("\n")[0]})`);
    }
    return run.stdout.split("\0").filter(Boolean);
  };
  const named = ref.startsWith("-")
    ? { status: 1 }
    : git("rev-parse", "--verify", "--quiet", "--end-of-options", `${ref}^{commit}`);
  if (named.error || named.status !== 0) throw new Refusal(`${ref} is not a commit git knows`);
  const base = named.stdout.trim();
  const given = givenAt(root);
  const now = rulePlacesFrom(given);
  const before = { ...given.sources };
  for (const file of [
    ...listed("diff", "--name-only", "--no-renames", "--relative", "-z", base, "--"),
    ...listed("ls-files", "--others", "--exclude-standard", "-z"),
  ]) {
    // A file taken away since is no place of today, so only what is read today is read there.
    if (!(file in given.sources)) continue;
    const text = fileAtBase(git, base, file);
    if (text === null) delete before[file];
    else before[file] = text;
  }
  const ledgerThen = fileAtBase(git, base, LEDGER);
  const rowsThen = new Map(
    (ledgerThen === null ? [] : parseLedger(ledgerThen)).map((row) => [String(row.id), row]),
  );
  const sizesThen = sizesOf([...rowsThen.values()]).sizes;
  // Read with the rows of today: where each rule applies now, in the source as it was.
  const was = new Map(
    rulePlacesFrom({ ...given, sources: before, said: null }).rules.map((rule) => [
      rule.id,
      new Set(rule.places.map((place) => place.file)),
    ]),
  );
  const saidThen = readSaid(
    fileAtBase(git, base, PLACES_FILE),
    new Set(now.rules.map((r) => r.id)),
  );
  const added = (rule, group, words) => {
    const old = saidThen.of.get(rule.id)?.[group] ?? [];
    return rule[group === "except" ? "let_off" : "owed"]
      .filter((one) => !old.some((was) => was.file === one.file && was[words] === one[words]))
      .map((one) => ({ rule: rule.id, ...one }));
  };
  const isNew = (rule) => rowsThen.get(rule.id)?.[SCOPE_KEY] !== rule.scope;
  const blocksOf = (scope) =>
    readScope(scope)
      .items.filter((item) => item.block)
      .map((item) => item.name);
  return {
    now,
    base,
    branch: {
      new_rules: now.rules.filter(isNew).map((rule) => rule.id),
      new_open: now.rules.flatMap((rule) =>
        rule.open
          .filter((file) => isNew(rule) || !was.get(rule.id)?.has(file))
          .map((file) => ({ rule: rule.id, file })),
      ),
      // A repository whose first ledger this branch writes says it all at once: no row is singled out.
      no_scope:
        ledgerThen === null
          ? []
          : given.rows
              .filter((row) => !rowsThen.has(String(row.id)) && saysNoPlace(row))
              .map((row) => String(row.id)),
      let_off: now.rules.flatMap((rule) => added(rule, "except", "why")),
      owed: now.rules.flatMap((rule) => added(rule, "debt", "item")),
      blocks: now.rules.flatMap((rule) => {
        const old = blocksOf(rowsThen.get(rule.id)?.[SCOPE_KEY] ?? "");
        return blocksOf(rule.scope)
          .filter((name) => !old.includes(name))
          .map((block) => ({ rule: rule.id, block }));
      }),
      measured: newMeasured(
        { except: now.measured.let_off, debt: now.measured.owed },
        saidThen.measured,
      ),
      // A size a branch states, or states anew, is what every screen is then held to.
      sizes: now.sizes.filter(
        (one) => !sizesThen.some((was) => JSON.stringify(was) === JSON.stringify(one)),
      ),
    },
  };
}

const USAGE = "Usage: rule-places.mjs [--base REF] [--json] [--target DIR]\n";
export const RULE_PLACES_VERSION = 3;

function readCall(args) {
  if (args.includes("--help") || args.includes("-h")) return { help: true };
  const found = {};
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    if (flag === "--json") found.json = true;
    else if (flag === "--base" || flag === "--target") {
      const value = args[(index += 1)];
      if (value === undefined || value.startsWith("--"))
        return { problem: `${flag} needs a value` };
      found[flag.slice(2)] = value;
    } else return { problem: `${flag} is not a flag of this command` };
  }
  const target = path.resolve(found.target ?? cwd());
  if (textAt(target, LEDGER) === null) return { problem: `${target} has no ${LEDGER}` };
  return { ...found, target };
}

const HOW = {
  import: "the test imports it",
  text: "the test reads it as text",
  lint: "the lint rule reads it",
  block: "the block keeps the rule",
  measured: "the browser test measures its screen",
};

const sizeWords = ({ rule, place, sizes }) =>
  `${place} ${Object.entries(sizes)
    .map(([measure, want]) => `${measure}=${want.join("|")}`)
    .join(" ")} (${rule})`;

// What a person reads: one block a rule, one line a place, then what the branch does.
function textOf({ rules, problems, own, measured, sizes, branch }) {
  const lines = [
    `rule places: ${rules.length} rule${rules.length === 1 ? "" : "s"} say${rules.length === 1 ? "s" : ""} where ${rules.length === 1 ? "it applies" : "they apply"}`,
  ];
  for (const rule of rules) {
    const words = new Map([
      ...rule.let_off.map((one) => [one.file, `let off: ${one.why}`]),
      ...rule.owed.map((one) => [one.file, `owed: ${one.item}`]),
    ]);
    lines.push(
      `  ${rule.id} (${rule.scope}), ${rule.check ?? "judged by a person"}: ${rule.kept} of ${placed(rule.total)} reached`,
    );
    for (const { file, by } of rule.places)
      lines.push(`    ${file}: ${by ? HOW[by] : (words.get(file) ?? "not reached")}`);
    for (const file of rule.unread) lines.push(`    ${file}: cannot tell whether the rule applies`);
  }
  for (const id of own) lines.push(`  ${id}: this tool holds the rule itself; not counted`);
  const counts = [
    measured.let_off.length > 0 && `${measured.let_off.length} let off`,
    measured.owed.length > 0 && `${measured.owed.length} owed`,
  ].filter(Boolean);
  if (counts.length > 0) lines.push(`measured places: ${counts.join(", ")}`);
  lines.push(...sizes.map((one) => `stated size: ${sizeWords(one)}`));
  for (const line of problems) lines.push(`  does not read: ${line}`);
  for (const { rule, file } of branch?.new_open ?? [])
    lines.push(`this branch adds ${file} to the places of ${rule} that nothing reaches`);
  for (const { rule, file, why } of branch?.let_off ?? [])
    lines.push(`this branch lets off ${file} from ${rule}: ${why}`);
  for (const { rule, file, item } of branch?.owed ?? [])
    lines.push(`this branch owes ${file} to ${rule}: ${item}`);
  for (const { rule, block } of branch?.blocks ?? [])
    lines.push(`this branch says the block ${block} keeps ${rule} at every place that draws it`);
  lines.push(...(branch?.measured.let_off ?? []).map(measuredSaid.letOff));
  lines.push(...(branch?.measured.owed ?? []).map(measuredSaid.owed));
  lines.push(...(branch?.sizes ?? []).map((one) => `this branch states ${sizeWords(one)}`));
  for (const id of branch?.no_scope ?? [])
    lines.push(
      `this branch adds the rule ${id}, which does not say where it applies (${SCOPE_KEY})`,
    );
  return `${lines.join("\n")}\n`;
}

function main(args) {
  const call = readCall(args);
  if (call.problem) {
    stderr.write(`design-assembly: ${call.problem}\n${USAGE}`);
    return 2;
  }
  if (call.help) {
    stdout.write(USAGE);
    return 0;
  }
  const { now, base, branch } =
    call.base === undefined
      ? { now: rulePlacesAt(call.target), base: null, branch: null }
      : branchPlaces(call.target, call.base);
  const answer = { version: RULE_PLACES_VERSION, base, ...now, branch };
  // For the gate to say, not a key of the answer.
  delete answer.measuring;
  stdout.write(call.json ? `${JSON.stringify(answer, null, 2)}\n` : textOf(answer));
  return 0;
}

// Runs only when this file is the script. Anything it cannot read ends with 2, never with a trace.
if (argv[1] && realpathSync(argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(argv.slice(2));
  } catch (error) {
    stderr.write(
      `design-assembly: ${error instanceof Refusal ? error.message : `this repository cannot be read: ${String(error.message).split("\n")[0]}`}\n`,
    );
    process.exitCode = 2;
  }
}
