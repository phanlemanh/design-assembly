// The independent review of PR 304 (item 27.5): where the indentation of a stylesheet is read. The
// guide writes the generated block in the indentation of the stylesheet's own text, so the gate
// reads it there too, never from the text with its relative imports put in place: a stylesheet in
// tabs that imports a file in two spaces, or the other way round, stays green. An upgrade from a
// release that wrote the generated block in two spaces (0.129.0 and before) says that block again
// in the stylesheet's indentation, whitespace only, so the gate of today is green after it. And a
// stray line of one space does not set the width. Every repository is a fixture in a temporary
// folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";

import { withoutLengths } from "../scripts/lengths.mjs";
import {
  END,
  indentOf,
  readBlock,
  START,
  withoutBlock,
} from "../templates/tools/design-assembly/theme.mjs";
import {
  CHECK,
  cleanupFixed,
  committed,
  DAY,
  GIT_ENV,
  gitOf,
  init,
  scratch,
  text,
  twoClones,
} from "./helpers/fixed-result.mjs";
import { own } from "./helpers/guided-repo.mjs";
import { pluginAt } from "./helpers/released-repo.mjs";
import { sampleFloor, withFloorFont } from "./helpers/setup-floor-26-8.mjs";

after(cleanupFixed);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHEET = "src/index.css";
const VENDOR = "src/vendor.css";
const said = (ran) => `${ran.stdout}\n${ran.stderr}`;
const gate = (dir) =>
  spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
    encoding: "utf8",
  });

// A stylesheet written two spaces a level, said again `unit` a level.
const reindented = (css, unit) =>
  css.replace(/^((?: {2})+)/gm, (lead) => unit.repeat(lead.length / 2));
const floorCss = () => withoutLengths(withoutBlock(own(SHEET)));
// The lines of the generated block whose indentation is not made of `unit`.
const offUnit = (css, unit) =>
  (readBlock(css) ?? "")
    .split("\n")
    .map((line) => /^[ \t]*/.exec(line)[0])
    .filter((lead) => lead !== "" && lead !== unit.repeat(lead.length / unit.length));

// A floor whose stylesheet, in `own`, imports a file of its own in `imported` right after the
// framework, as a repository keeps the parts of a vendor apart.
function importingFloor(own, imported) {
  const css = reindented(floorCss(), own).replace(
    /^(@import "tailwindcss";\n)/m,
    `$1@import "./vendor.css";\n`,
  );
  assert.match(css, /@import "\.\/vendor\.css";/);
  const source = withFloorFont(
    sampleFloor({
      [SHEET]: css,
      [VENDOR]: reindented(".vendor-card {\n  border-radius: 4px;\n  padding: 2px;\n}\n", imported),
    }),
  );
  committed(source);
  const [dir] = twoClones(source, withFloorFont);
  return dir;
}

for (const [own, imported, name] of [
  ["\t", "  ", "in tabs importing a file in two spaces"],
  ["  ", "\t", "in two spaces importing a file in tabs"],
]) {
  test(`a stylesheet ${name}: the guide and the gate read the indentation of the stylesheet alone`, () => {
    const dir = importingFloor(own, imported);
    const ran = init(dir, ["--starter", ...CHECK, "--finish"]);
    assert.equal(ran.status === 2 ? said(ran) : "", "");
    assert.deepEqual(offUnit(text(dir, SHEET), own), []);
    const checked = gate(dir);
    assert.equal(checked.status, 0, said(checked));
  });
}

// A script of the plugin of a release, as the tests run today's: a fixed day, the network
// unreachable, git configured for the test.
const RELEASE_129 = { version: "0.129.0", commit: "72937b070642739a7fae7b89f2cf49085b550866" };
const runAt = (entry, script, args) =>
  spawnSync(
    execPath,
    [
      "--import",
      path.join(HERE, "helpers/no-network.mjs"),
      "--import",
      path.join(HERE, "helpers/fixed-day.mjs"),
      path.join(pluginAt(entry), "scripts", script),
      ...args,
    ],
    {
      encoding: "utf8",
      env: {
        ...env,
        ...GIT_ENV,
        DESIGN_ASSEMBLY_TEST_DAY: DAY,
        DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json"),
      },
    },
  );

for (const unit of ["\t", "    "]) {
  test(`a floor in ${unit === "\t" ? "tabs" : "four spaces"} set up by 0.129.0: the upgrade says the generated block again in its indentation, and the gate is green`, () => {
    const source = withFloorFont(sampleFloor({ [SHEET]: reindented(floorCss(), unit) }));
    committed(source);
    const [dir] = twoClones(source, withFloorFont);
    const old = runAt(RELEASE_129, "init.mjs", [
      "--target",
      dir,
      "--on",
      DAY,
      "--starter",
      ...CHECK,
      "--finish",
    ]);
    assert.equal(old.status === 2 ? said(old) : "", "");
    const before = text(dir, SHEET);
    // What 0.129.0 left: the generated block in two spaces in a stylesheet that is not.
    assert.ok(offUnit(before, unit).length > 0, "0.129.0 wrote the block in the file's own unit");
    const ran = init(dir, ["--starter", ...CHECK, "--finish"]);
    assert.equal(ran.status === 2 ? said(ran) : "", "");
    const after = text(dir, SHEET);
    assert.deepEqual(offUnit(after, unit), []);
    // Whitespace only: the block says the same values.
    const words = (css) => readBlock(css).replace(/^[ \t]+/gm, "");
    assert.equal(words(after), words(before));
    assert.equal(gitOf(dir)("status", "--porcelain").stdout, "");
    const checked = gate(dir);
    assert.equal(checked.status, 0, said(checked));
  });
}

test("a stray line of one space does not set the width: the narrowest run of two spaces or more does", () => {
  const four = ".a {\n    color: red;\n}\n.b {\n color: blue;\n}\n";
  assert.equal(indentOf(four), "    ");
  assert.equal(indentOf(".a {\n color: red;\n}\n"), "  ");
  assert.equal(
    indentOf(`${START} - x */\n:root {\n\t--a: 1;\n}\n${END}\n.a {\n  b: c;\n}\n`),
    "  ",
  );
});
