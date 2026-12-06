// A font the build's loader fetches has a row of its own (spec 0030, criterion 11, the machine's
// choice M7): `font-source --loader next/font/google` writes the row of a font the code takes from
// that loader, with the family, its weights or that it is variable, and the loader with the
// version of the package the lockfile pins it in, and the variable the call sets, all read from the
// call in the code. The gate holds the row, and no file but the row changes. Every repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { shapeProblems } from "../templates/tools/design-assembly/contract.mjs";
import { NOT_STATED, SOURCES_FOLDER } from "../templates/tools/design-assembly/sources-ledger.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NO_NETWORK = path.join(PLUGIN, "tests/helpers/no-network.mjs");
const DAY = "2026-12-06";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const empty = () => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "design-font-at-build-")));
  made.push(dir);
  return dir;
};
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const pretty = (data) => `${JSON.stringify(data, null, 2)}\n`;
// Every command runs with the network unreachable; what it reached for is written down.
const run = (file, ...args) => {
  const log = path.join(empty(), "reached.log");
  const result = spawnSync(execPath, ["--import", NO_NETWORK, file, ...args], {
    encoding: "utf8",
    env: { ...env, DESIGN_ASSEMBLY_NETWORK_LOG: log },
  });
  return { ...result, reached: existsSync(log) ? readFileSync(log, "utf8") : "" };
};
const script = (name) => path.join(PLUGIN, "scripts", name);
const gate = (dir) => run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
// Every file of a repository with its bytes.
function filesOf(dir, folder = "") {
  const found = {};
  for (const entry of readdirSync(path.join(dir, folder), { withFileTypes: true })) {
    const file = path.posix.join(folder, entry.name);
    if (entry.isDirectory()) Object.assign(found, filesOf(dir, file));
    else found[file] = text(dir, file);
  }
  return found;
}

// A second-stack repository whose layout takes Inter from the build's loader, under a variable
// the stylesheet names, with `next` pinned by its lockfile.
const ROLES = [
  ":root {",
  "  --radius: 0.625rem;",
  "  --background: #ffffff;",
  "  --primary: #0246ff;",
  "  --primary-foreground: #ffffff;",
  "}",
  "",
].join("\n");
const NAMES =
  "@theme inline {\n  --font-sans: var(--font-brand), sans-serif;\n  --font-heading: var(--font-sans);\n}\n";
const LAYOUT = (call) =>
  [
    'import { Inter } from "next/font/google";',
    'import "./globals.css";',
    "",
    `const brand = Inter(${call});`,
    "",
    "export default function RootLayout({ children }) {",
    "  return <html className={brand.variable}>{children}</html>;",
    "}",
    "",
  ].join("\n");
function loaderRepository(call) {
  const dir = empty();
  const files = {
    Makefile: "CHECK_TARGETS := lint\n-include mk/*.mk\ncheck: $(CHECK_TARGETS)\n",
    "package.json": pretty({ name: "sample", dependencies: { next: "16.0.0" } }),
    "package-lock.json": pretty({
      name: "sample",
      lockfileVersion: 3,
      packages: { "": { name: "sample" }, "node_modules/next": { version: "16.0.0" } },
    }),
    "node_modules/next/package.json": pretty({ name: "next", version: "16.0.0", license: "MIT" }),
    "next.config.mjs": "export default {};\n",
    "components.json": JSON.stringify({ tailwind: { css: "app/globals.css" } }),
    "app/globals.css": `${ROLES}${NAMES}`,
    "app/layout.tsx": LAYOUT(call),
  };
  for (const [file, content] of Object.entries(files)) put(dir, file, content);
  // The plugin's tool, laid as adopting lays it: the font is the repository's own, and has no row.
  const adopted = run(script("adopt.mjs"), "--target", dir, "--conformance-level", "AA");
  assert.ok([0, 1].includes(adopted.status), adopted.stderr || adopted.stdout);
  return dir;
}
const ROW = `${SOURCES_FOLDER}/inter.json`;
const fontSource = (dir, ...args) =>
  run(
    script("font-source.mjs"),
    "--target",
    dir,
    "--family",
    "Inter",
    "--loader",
    "next/font/google",
    "--on",
    DAY,
    ...args,
  );

test("a font the loader fetches at build has a row of its own: its weights, the loader and its pinned version", () => {
  const dir = loaderRepository(
    '{ subsets: ["latin"], weight: ["400", "600"], variable: "--font-brand" }',
  );
  const before = filesOf(dir);
  const preview = fontSource(dir, "--dry-run", "--json");
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.deepEqual(filesOf(dir), before);
  const written = fontSource(dir, "--json");
  assert.equal(written.status, 0, written.stderr || written.stdout);
  assert.equal(written.reached, "");
  const row = JSON.parse(text(dir, ROW));
  assert.equal(row.kind, "font");
  assert.equal(row.family, "Inter");
  assert.equal(row.variable, "--font-brand");
  assert.deepEqual(row.pin, {
    package: "next",
    version: "16.0.0",
    loader: "next/font/google",
    weight: ["400", "600"],
  });
  // Nobody is asked a licence: the loader's package says nothing of the font's.
  assert.equal(row.licence, NOT_STATED);
  assert.ok(row.licence_from?.looked, JSON.stringify(row.licence_from));
  assert.deepEqual(row.proposed, { by: "font-source", on: DAY });
  assert.deepEqual(shapeProblems("sources", text(dir, ROW), ROW), []);
  // No file but the row changed.
  const after = filesOf(dir);
  assert.deepEqual(
    Object.keys(after).filter((file) => after[file] !== before[file]),
    [ROW],
  );
  const green = gate(dir);
  assert.equal(green.status, 0, green.stderr || green.stdout);
});

test("a font the loader fetches whole is written as variable", () => {
  const dir = loaderRepository('{ subsets: ["latin"], variable: "--font-brand" }');
  const written = fontSource(dir, "--json");
  assert.equal(written.status, 0, written.stderr || written.stdout);
  assert.equal(JSON.parse(text(dir, ROW)).pin.weight, "variable");
  assert.equal(gate(dir).status, 0, gate(dir).stderr);
});

test("a family the code does not take from that loader gets no row", () => {
  const dir = loaderRepository('{ subsets: ["latin"], variable: "--font-brand" }');
  const before = filesOf(dir);
  const refused = run(
    script("font-source.mjs"),
    "--target",
    dir,
    "--family",
    "Roboto",
    "--loader",
    "next/font/google",
  );
  assert.equal(refused.status, 2, refused.stdout);
  assert.match(refused.stderr, /Roboto/);
  assert.match(refused.stderr, /next\/font\/google/);
  assert.deepEqual(filesOf(dir), before);
});
