// A repository as a released version of the plugin left it (item 27.2): the plugin of that release
// taken from this repository's own history, at the commit tests/helpers/released-repos.json names,
// whose scripts and templates are the trees references/releases.json records for the version; the
// floor's stylesheet and Makefile of that same commit; and the stylesheet laid out the way the real
// repository on that version lays it, its colour roles naming the brand's variables of a file it
// imports, which imports the dark mode in turn. That plugin's own adopt then writes the ledgers, the
// tool and the stamp, and the repository is committed on main. Nothing is copied from the real
// repository; the network is unreachable for every command.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { committed, PLUGIN, pretty, put, scratch } from "./fixed-result.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(PLUGIN, "../..");
const NO_NETWORK = path.join(HERE, "no-network.mjs");
const RECORDED = JSON.parse(readFileSync(path.join(PLUGIN, "references/releases.json"), "utf8"));

// The releases a real repository stands on, as the test suite lists them.
export const STANDING = JSON.parse(
  readFileSync(path.join(HERE, "released-repos.json"), "utf8"),
).releases;

// Where the repository keeps its stylesheet, its brand's variables and its dark mode, as the real
// one on these versions does: the entry the component library names, and two files it imports.
export const SHEET = "src/app/globals.css";
export const BRAND = "src/styles/brand.css";
export const DARK = "src/styles/dark.css";

const git = (...args) =>
  execFileSync("git", ["-C", ROOT, ...args], { encoding: "utf8", maxBuffer: 1 << 30 });

// The record of the version in references/releases.json.
export const recordOf = (version) => {
  const found = RECORDED.releases.find((release) => release.version === version);
  assert.ok(found, `references/releases.json records no ${version}`);
  return found;
};

// The plugin of a release, whole, as the commit the list names holds it, in a folder of its own.
const plugins = {};
export function pluginAt(entry) {
  if (plugins[entry.version]) return plugins[entry.version];
  const record = recordOf(entry.version);
  for (const folder of ["scripts", "templates"]) {
    const tree = git("rev-parse", `${entry.commit}:plugins/design-assembly/${folder}`).trim();
    assert.equal(
      tree,
      record[folder],
      `the ${folder} of ${entry.commit} are not ${entry.version}'s`,
    );
  }
  const dir = path.join(scratch(`plugin-${entry.version}`), "design-assembly");
  mkdirSync(dir, { recursive: true });
  const archive = execFileSync(
    "git",
    ["-C", ROOT, "archive", entry.commit, "plugins/design-assembly"],
    {
      maxBuffer: 1 << 30,
    },
  );
  execFileSync("tar", ["-x", "-C", dir, "--strip-components=2"], { input: archive });
  plugins[entry.version] = dir;
  return dir;
}

// A script of the plugin of a release, the network unreachable.
export const runAt = (entry, script, args) =>
  spawnSync(
    execPath,
    ["--import", NO_NETWORK, path.join(pluginAt(entry), "scripts", script), ...args],
    {
      encoding: "utf8",
      env: { ...env, DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json") },
    },
  );

// A colour declared with its literal value: a name and the value.
const LITERAL = /--([a-z0-9-]+): ((?:oklch\(|#)[^;]+);/g;

// The floor's stylesheet of the commit, laid out as the real repository lays its own, without the
// block the guide writes. The brand's
// file keeps every literal colour, the light ones and the dark ones, and the entry's roles of :root
// name them. The dark mode that holds is a :root.dark block of a file the brand's file imports, its
// roles naming the brand's dark colours; the entry still keeps a .dark block of its own, older, that
// says the light colours. :root.dark outranks .dark across files, so a reading that lost that
// override would read the light colours in the dark mode, and the gate and the values would say so.
function laidOut(floor) {
  // The floor ran the guide, so its entry ends with the block the guide writes, whose literal
  // colours would win over everything above; a repository that adopted the plugin has none.
  const css = floor.replace(
    /\n*\/\* design-assembly:tokens:start[\s\S]*design-assembly:tokens:end \*\/\n?/,
    "\n",
  );
  assert.notEqual(css, floor, "the floor's stylesheet has no block of the guide");
  const root = /:root \{([^}]*)\}/.exec(css);
  const dark = /\.dark \{([^}]*)\}/.exec(css);
  assert.ok(root && dark, "the floor's stylesheet has no :root or no .dark");
  const brand = [];
  const light = {};
  const roles = root[1].replace(LITERAL, (_, name, value) => {
    brand.push(`  --brand-${name}: ${value};`);
    light[name] = value;
    return `--${name}: var(--brand-${name});`;
  });
  const darkRoles = dark[1].replace(LITERAL, (_, name, value) => {
    brand.push(`  --brand-dark-${name}: ${value};`);
    return `--${name}: var(--brand-dark-${name});`;
  });
  assert.notEqual(darkRoles, dark[1], "the floor's .dark names no literal colour");
  const stale = dark[1].replace(LITERAL, (line, name) =>
    name in light ? `--${name}: ${light[name]};` : line,
  );
  return {
    [SHEET]: css
      .replace(root[1], roles)
      .replace(dark[1], stale)
      .replace(/^(@import "tailwindcss";\n)/m, `$1@import "../styles/brand.css";\n`),
    [BRAND]: `@import "./dark.css";\n\n:root {\n${brand.join("\n")}\n}\n`,
    [DARK]: `:root.dark {${darkRoles}}\n`,
  };
}

// The repository a release left, committed on main. Gives the folder.
export function repoAt(entry) {
  const dir = path.join(scratch(`on-${entry.version}`), "app");
  mkdirSync(dir, { recursive: true });
  for (const [file, content] of Object.entries(
    laidOut(git("show", `${entry.commit}:src/index.css`)),
  )) {
    put(dir, file, content);
  }
  put(dir, "Makefile", git("show", `${entry.commit}:Makefile`));
  put(
    dir,
    "components.json",
    pretty({
      style: "base-nova",
      tailwind: { css: SHEET, cssVariables: true },
      aliases: { components: "@/components", ui: "@/components/ui" },
    }),
  );
  const adopted = runAt(entry, "adopt.mjs", [
    "--target",
    dir,
    "--conformance-level",
    "AA",
    "--product-type",
    "application",
  ]);
  assert.ok([0, 1].includes(adopted.status), adopted.stderr);
  assert.ok(existsSync(path.join(dir, "design/tool-stamp.json")), adopted.stdout);
  committed(dir);
  return dir;
}
