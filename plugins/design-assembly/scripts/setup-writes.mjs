// What the setup writes that a session wrote by hand before spec 0030 (mechanism 2): a registry
// the owner named, in the library's settings, and the place where the repository's linters and
// formatter pass over the plugin's tool folder. Each is written by init and declared, one line of
// the setup's list each. A registry that needs a key names the variable of the environment that
// keeps it, never its value: a value that looks like a key is refused and never said back.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { URL } from "node:url";

import { adapterOf } from "../templates/tools/design-assembly/adapters/index.mjs";
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { Refusal } from "./command.mjs";
import { setupLine } from "./setup-declared.mjs";
import { workspaceDeclaration, workspaceOf } from "./workspace.mjs";

// The plugin's tool folder, as each kind of ignore file names it.
const TOOL_GLOB = "tools/design-assembly/**";
const TOOL_LINE = "tools/design-assembly/";
// The ignore files of one line per pattern the setup adds the folder to, where the repository has
// them; and oxlint's settings, which keep a list.
const LINE_FILES = [".eslintignore", ".prettierignore"];
const OXLINT = ".oxlintrc.json";
const THEME = "design/theme.json";
// A registry's name and its address, and the name of a variable of the environment.
const REGISTRY = /^(@[\w.-]+)=(https?:\/\/\S+)$/;
const VARIABLE = /^[A-Z_][A-Z0-9_]*$/;
const KEY_GIVEN = /^(@[\w.-]+)=(.*)$/;

// Whether an address may carry a secret: a name and password before the host, or a query string.
function carriesSecret(url) {
  try {
    const read = new URL(url.replaceAll("{name}", "name"));
    return read.username !== "" || read.password !== "" || read.search !== "";
  } catch {
    return true;
  }
}

const readText = (root, file) =>
  existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;

// The registries the session named with --registry, each with the variable --registry-key names
// for it. A key given as a value, not as the name of a variable, is refused without saying it.
export function registriesOf(flags) {
  const keys = new Map();
  for (const given of flags["--registry-key"] ?? []) {
    const match = KEY_GIVEN.exec(given);
    const name = match?.[1] ?? null;
    if (!match || !VARIABLE.test(match[2])) {
      throw new Refusal(
        `--registry-key ${name ? `${name}=…` : "…"} names no variable of the environment: give the name of the variable that keeps the key (as @reui=REUI_LICENSE_KEY), never the key itself. What was given is not repeated here. Nothing was written`,
      );
    }
    keys.set(name, match[2]);
  }
  const registries = (flags["--registry"] ?? []).map((given) => {
    const match = REGISTRY.exec(given);
    if (!match) {
      throw new Refusal(
        `--registry ${given} is not <name>=<address>, as @reui=https://reui.io/r/{name}.json. Nothing was written`,
      );
    }
    if (carriesSecret(match[2])) {
      throw new Refusal(
        `--registry ${match[1]} gives an address with a name and password, or a query string: an address that may carry a key is never written into the library's settings, and is not repeated here. Give the address alone, and the key with --registry-key ${match[1]}=<VARIABLE>. Nothing was written`,
      );
    }
    return { name: match[1], url: match[2], key: keys.get(match[1]) ?? null };
  });
  const strangers = [...keys.keys()].filter(
    (name) => !registries.some((each) => each.name === name),
  );
  if (strangers.length > 0) {
    throw new Refusal(
      `--registry-key names ${strangers.join(", ")}, which no --registry names. Nothing was written`,
    );
  }
  return registries;
}

// The package that keeps the library where the root is a workspace's: as the tool data declares it
// once adopting has, or as the workspace's packages say before. Null where the root is none.
function libraryPackageOf(root) {
  let declared;
  try {
    declared = JSON.parse(readText(root, THEME) ?? "null")?.workspace?.library ?? null;
  } catch {
    // A theme that does not parse is the gate's to say; here it declares nothing.
    declared = null;
  }
  if (typeof declared === "string" && declared !== "") return declared;
  const space = workspaceOf(root);
  return space ? (workspaceDeclaration(space)?.library ?? null) : null;
}

// The library's settings file the registries go into: at the root, or in the package that keeps
// the library where the root is a workspace's. Null where there is none.
function settingsFileOf(root) {
  const file = adapterOf("components")?.settingsFile ?? "components.json";
  if (existsSync(path.join(root, file))) return file;
  const library = libraryPackageOf(root);
  const inLibrary = library ? path.posix.join(library, file) : null;
  return inLibrary && existsSync(path.join(root, inLibrary)) ? inLibrary : null;
}

const NO_SETTINGS =
  "--registry names a registry, and the repository keeps no settings of the component library (components.json) at its root or in the package of its library: lay the library first. Nothing was written";

// Why the registries named cannot be written here, asked before the setup writes anything: the
// repository keeps no settings of the library for them. Null where they can, or none was named.
export function registriesProblem(root, registries) {
  return registries.length > 0 && settingsFileOf(root) === null ? NO_SETTINGS : null;
}

const registryEntry = (registry) =>
  registry.key
    ? { url: registry.url, headers: { Authorization: `Bearer \${${registry.key}}` } }
    : registry.url;

// The registries written into the library's settings, with a line of the setup's list each.
function registryWrites(root, registries) {
  if (registries.length === 0) return { files: {}, lines: [] };
  const file = settingsFileOf(root);
  if (!file) throw new Refusal(NO_SETTINGS);
  let settings;
  try {
    settings = JSON.parse(readText(root, file));
  } catch (error) {
    throw new Refusal(`${file} cannot be read (${error.message}). Nothing was written`);
  }
  const added = Object.fromEntries(registries.map((each) => [each.name, registryEntry(each)]));
  const next = { ...settings, registries: { ...(settings.registries ?? {}), ...added } };
  return {
    files: { [file]: renderJson(next, lineWidth(root)) },
    lines: registries.map((each) =>
      setupLine({
        what: `the registry ${each.name} is ${each.url}${each.key ? `, its key read from the variable ${each.key}` : ""}`,
        where: `${file}:registries.${each.name}`,
        basis: `the session named it with --registry${each.key ? " and --registry-key" : ""}; the setup writes the name of a variable, never a key, and fetches nothing from the registry (spec 0030, M4)`,
        change: `take ${each.name} out of registries in ${file}, or run init.mjs again with another --registry`,
      }),
    ),
  };
}

const ignoreLine = (file, where) =>
  setupLine({
    what: `${file} passes over the plugin's tool folder (${TOOL_LINE})`,
    where,
    basis:
      "the tool folder is the plugin's copy, written in the plugin's style; the repository's check reads it otherwise (spec 0030, mechanism 2)",
    change: `take ${where.split(":").at(-1)} out of ${file}`,
  });

// The plugin's tool folder added to the ignores the repository keeps, with a line each.
function ignoreWrites(root) {
  const files = {};
  const lines = [];
  for (const file of LINE_FILES) {
    const text = readText(root, file);
    if (text === null) continue;
    const has = text.split("\n").some((line) => [TOOL_LINE, TOOL_GLOB].includes(line.trim()));
    if (!has)
      files[file] = `${text}${text === "" || text.endsWith("\n") ? "" : "\n"}${TOOL_LINE}\n`;
    lines.push(ignoreLine(file, `${file}:${TOOL_LINE}`));
  }
  const oxlint = readText(root, OXLINT);
  if (oxlint !== null) {
    let settings;
    try {
      settings = JSON.parse(oxlint);
    } catch (error) {
      throw new Refusal(`${OXLINT} cannot be read (${error.message}). Nothing was written`);
    }
    const patterns = Array.isArray(settings.ignorePatterns) ? settings.ignorePatterns : [];
    if (!patterns.includes(TOOL_GLOB)) {
      files[OXLINT] = renderJson(
        { ...settings, ignorePatterns: [...patterns, TOOL_GLOB] },
        lineWidth(root),
      );
    }
    lines.push(ignoreLine(OXLINT, `${OXLINT}:ignorePatterns:${TOOL_GLOB}`));
  }
  return { files, lines };
}

// The kinds of check that compare a branch with the default one, each reading "main" where the
// default branch has another name (references/checks.md); and the names they find alone.
const BRANCH_CHECKS = [
  "decision-sheet",
  "owner-calls",
  "choose-first",
  "release-notes",
  "structure-first",
];
const MAINS = ["main", "master"];

// The default branch named on the checks that compare a branch with it, where it is not main or
// master (spec 0030, item 27.3): the CRM's onehub. Without it those checks find no branch to
// compare with where the remote's HEAD is not there, as on a checkout of continuous integration.
function mainWrites(root, branch) {
  const none = { files: {}, lines: [] };
  if (!branch || MAINS.includes(branch)) return none;
  const text = readText(root, THEME);
  if (text === null) return none;
  let theme;
  try {
    theme = JSON.parse(text);
  } catch (error) {
    throw new Refusal(`${THEME} cannot be read (${error.message}). Nothing was written`);
  }
  const checks = theme?.checks && typeof theme.checks === "object" ? theme.checks : {};
  const comparing = (check) => BRANCH_CHECKS.includes(check?.kind);
  if (!Object.values(checks).flat().some(comparing)) return none;
  const named = Object.fromEntries(
    Object.entries(checks).map(([id, list]) => [
      id,
      Array.isArray(list)
        ? list.map((check) =>
            comparing(check) && check.main === undefined ? { ...check, main: branch } : check,
          )
        : list,
    ]),
  );
  const next = renderJson({ ...theme, checks: named }, lineWidth(root));
  return {
    files: next === text ? {} : { [THEME]: next },
    lines: [
      setupLine({
        what: `the gate compares each branch with ${branch}, the default branch`,
        where: `${THEME}:checks.main`,
        basis:
          "the default branch is not named main or master: the remote's HEAD names it, or the session named it with --default-branch (spec 0030, item 27.3)",
        change: `name another branch with "main" on those checks in ${THEME}`,
      }),
    ],
  };
}

// Everything this module writes in a setup: the files, and the lines of the setup's list.
// `defaultBranch` is the default branch the inputs name, or null.
export function setupWrites(root, registries, { defaultBranch = null } = {}) {
  const registry = registryWrites(root, registries);
  const ignores = ignoreWrites(root);
  const main = mainWrites(root, defaultBranch);
  return {
    files: { ...registry.files, ...ignores.files, ...main.files },
    lines: [...registry.lines, ...ignores.lines, ...main.lines],
  };
}
