// The checks the rows of the sources ledger call for stay laid whichever command writes the tool
// data again. A source command lays a check beside the shapes of the ledgers once the repository
// has a row of its kind: the pin of an icon set, the pins of a mark and the mark's use. The guide
// writes the whole of the tool data on every run, so it asks the one place that says which checks
// the rows call for; it says each check it lays again or takes off; and status names a row whose
// check the tool data lacks, with the command that lays it. Nothing here reaches the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import * as ledger from "../templates/tools/design-assembly/sources-ledger.mjs";

import {
  adopted,
  blueprint,
  cleanup,
  empty,
  gate,
  guided,
  json,
  listIn,
  put,
  read,
  run,
} from "./helpers/core-family.mjs";

after(cleanup);

const THEME = "design/theme.json";
const SHAPES = "ledger-shapes";
// A made-up icon package and a made-up mark: data of the repositories of these tests only.
const PACKAGE = "@quillmark/glyphs";
const SECOND = "@fernwick/strokes";
const ICON_ROW = `${ledger.SOURCES_FOLDER}/quillmark-glyphs.json`;
const LOGO_ROW = `${ledger.SOURCES_FOLDER}/logo.json`;
const MARK = "public/brand/kite-mark.svg";
const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6"/></svg>\n`;
const LOCKFILE = (packages = { [PACKAGE]: "2.4.1" }) =>
  json({
    name: "kite-app",
    lockfileVersion: 3,
    packages: {
      "": { name: "kite-app" },
      ...Object.fromEntries(
        Object.entries(packages).map(([name, version]) => [
          `node_modules/${name}`,
          { version, license: "ISC" },
        ]),
      ),
    },
  });

const list = listIn();
// Every command runs with the network unreachable.
const command = (script, dir, ...args) =>
  run(script, ["--target", dir, ...args], list, { guard: true });
const said = (result) => result.stdout + result.stderr;
const copy = (dir) => {
  const into = path.join(empty(), path.basename(dir));
  cpSync(dir, into, { recursive: true });
  return into;
};
// Every check of the tool data, as the decision it is laid under and its kind.
const laid = (dir) =>
  Object.entries(read(dir, THEME).checks)
    .flatMap(([id, checks]) => checks.map((check) => `${id}:${check.kind}`))
    .sort();
const shapes = (dir) => read(dir, THEME).checks[SHAPES].map((check) => check.kind);
// How many checks the gate says it holds.
const held = (dir) => {
  const result = gate(dir);
  assert.equal(result.status, 0, said(result));
  return Number(/held by (\d+) checks/.exec(result.stdout)?.[1]);
};

// A repository with an icon set row the command wrote and a person finished.
function withIconSet(base) {
  const dir = copy(base);
  put(dir, "package.json", json({ name: "kite-app", private: true }));
  put(dir, "package-lock.json", LOCKFILE());
  const done = command("icon-source.mjs", dir, "--on", "2026-11-26", "--package", PACKAGE);
  assert.ok([0, 1].includes(done.status), said(done));
  // A person's words carry no licence_from (spec 0028: the command wrote «không nêu» and where).
  const { licence_from: iconRead, ...iconRow } = read(dir, ICON_ROW);
  assert.ok(iconRead);
  put(dir, ICON_ROW, json({ ...iconRow, licence: "ISC, read by the owner." }));
  return dir;
}
// The same with a mark and the exports: every check a command lays beside the guide's own.
function dressed(base) {
  const dir = withIconSet(base);
  put(dir, MARK, MARK_SVG);
  const mark = command(
    "logo-source.mjs",
    dir,
    "--on",
    "2026-11-26",
    "--file",
    `${MARK}:mark:color`,
  );
  assert.ok([0, 1].includes(mark.status), said(mark));
  const { licence_from: logoRule, ...logoRow } = read(dir, LOGO_ROW);
  assert.ok(logoRule);
  put(dir, LOGO_ROW, json({ ...logoRow, licence: "Ours, drawn for this product." }));
  const out = command("bring-out.mjs", dir);
  assert.equal(out.status, 0, said(out));
  return dir;
}
const guide = (dir, ...args) => {
  if (!existsSync(path.join(dir, "design/blueprint.json"))) {
    put(dir, "design/blueprint.json", json(blueprint()));
  }
  return command("apply.mjs", dir, ...args);
};

// ---- the defect: the guide wrote the tool data again without the check of the pin ---------------

test("the guide keeps the check of the icon set's pin: the gate holds as many checks after it, and a pin the lockfile does not hold turns the gate red", () => {
  const dir = withIconSet(guided());
  assert.ok(shapes(dir).includes("icon-set-pin"), "icon-source laid no check of the pin");
  const before = held(dir);

  const done = guide(dir);
  assert.equal(done.status, 0, said(done));
  assert.ok(
    shapes(dir).includes("icon-set-pin"),
    `the guide wrote ${THEME} again without the check icon-set-pin: ${shapes(dir).join(", ")}`,
  );
  assert.equal(held(dir), before);

  // The row now pins a version the lockfile does not hold.
  const row = read(dir, ICON_ROW);
  put(dir, ICON_ROW, json({ ...row, pin: { ...row.pin, version: "2.3.0" } }));
  const red = gate(dir);
  assert.notEqual(red.status, 0, "the gate passed a pin the lockfile does not hold");
  assert.match(
    said(red),
    /ledger-shapes: design\/sources\/quillmark-glyphs\.json pins @quillmark\/glyphs at 2\.3\.0, and package-lock\.json pins 2\.4\.1/,
  );
});

test("the guide run over what adopt wrote, with --replace, keeps the check of the pin too", () => {
  const dir = withIconSet(adopted());
  assert.ok(shapes(dir).includes("icon-set-pin"));
  const done = guide(dir, "--replace");
  assert.equal(done.status, 0, said(done));
  assert.ok(
    shapes(dir).includes("icon-set-pin"),
    `the guide wrote ${THEME} again without the check icon-set-pin: ${shapes(dir).join(", ")}`,
  );
});

// ---- every check a source command lays, against every command that writes the tool data ---------

// Each command that writes the tool data of a repository that has it already.
const WRITERS = {
  apply: (dir) => guide(dir),
  "apply --replace": (dir) => guide(dir, "--replace"),
  upgrade: (dir) => command("upgrade.mjs", dir),
  adopt: (dir) => command("adopt.mjs", dir),
  "adopt --starter": (dir) => command("adopt.mjs", dir, "--starter"),
  "icon-source, a second set": (dir) => {
    put(dir, "package-lock.json", LOCKFILE({ [PACKAGE]: "2.4.1", [SECOND]: "1.0.0" }));
    return command("icon-source.mjs", dir, "--on", "2026-11-27", "--package", SECOND);
  },
  "logo-source --into": (dir) => {
    put(dir, "public/brand/kite-mono.svg", `${MARK_SVG} `);
    return command(
      "logo-source.mjs",
      dir,
      "--into",
      "logo",
      "--file",
      "public/brand/kite-mono.svg:mark:mono",
    );
  },
  "bring-out": (dir) => command("bring-out.mjs", dir),
};
const SOURCE_CHECKS = [
  "design-exports:export",
  "icons:icon-set-use",
  "ledger-shapes:icon-set-pin",
  "ledger-shapes:logo-pins",
  "ledger-shapes:logo-use",
];

// Over what adopt wrote the guide refuses to run without --replace, and writes nothing.
for (const [name, base, refused] of [
  ["the guide built", guided, []],
  ["adopt wrote", adopted, ["apply"]],
]) {
  test(`on a repository ${name}, no command that writes the tool data again takes off a check a source command laid`, () => {
    const start = dressed(base());
    const before = laid(start);
    for (const check of SOURCE_CHECKS) assert.ok(before.includes(check), `${check} was not laid`);
    for (const [writer, call] of Object.entries(WRITERS)) {
      if (refused.includes(writer)) continue;
      const dir = copy(start);
      const done = call(dir);
      assert.ok([0, 1].includes(done.status), `${writer}: ${said(done)}`);
      const after = laid(dir);
      assert.deepEqual(
        before.filter((check) => !after.includes(check)),
        [],
        `${writer} took a check off ${THEME}`,
      );
    }
  });
}

// ---- one place says which checks the rows call for ----------------------------------------------

test("the checks the rows of the sources ledger call for are read in one place, from the rows", () => {
  const none = guided();
  assert.deepEqual(ledger.sourceRowChecks(none), []);
  const icons = withIconSet(guided());
  assert.deepEqual(ledger.sourceRowChecks(icons), [ledger.ICON_SET_CHECK]);
  assert.deepEqual(ledger.sourceRowChecks(dressed(guided())), [
    ledger.LOGO_PINS_CHECK,
    ledger.LOGO_USE_CHECK,
    ledger.ICON_SET_CHECK,
  ]);
  // What the tool data lacks of them, each with the rows that call for it.
  const theme = read(icons, THEME);
  assert.deepEqual(ledger.sourceChecksLacking(icons, theme), []);
  const stripped = {
    ...theme,
    checks: {
      ...theme.checks,
      [SHAPES]: theme.checks[SHAPES].filter((check) => check.kind !== "icon-set-pin"),
    },
  };
  assert.deepEqual(ledger.sourceChecksLacking(icons, stripped), [
    { kind: "icon-set-pin", rows: [ICON_ROW] },
  ]);
  // Tool data with no row of the ledgers' shapes holds no check to lack: adopt or the guide lays it.
  assert.deepEqual(ledger.sourceChecksLacking(icons, { checks: {} }), []);
});

// ---- a repository already hit: a row, and tool data the guide wrote without its check -----------

// The tool data as the guide of a release before this one left it: the check of the pin gone.
function hit() {
  const dir = withIconSet(guided());
  const theme = read(dir, THEME);
  const checks = {
    ...theme.checks,
    [SHAPES]: theme.checks[SHAPES].filter((check) => check.kind !== "icon-set-pin"),
  };
  put(dir, THEME, json({ ...theme, checks }));
  assert.equal(gate(dir).status, 0);
  return dir;
}

test("status names the row whose check the tool data lacks, and the command that lays it; with the check laid it says nothing of it", () => {
  const dir = hit();
  const status = command("status.mjs", dir);
  assert.match(
    status.stdout,
    /rows of the sources ledger the gate does not hold, though a check of this tool would:/,
  );
  assert.match(
    status.stdout,
    /design\/sources\/quillmark-glyphs\.json: the check icon-set-pin is not laid in design\/theme\.json, so the gate does not compare what the row pins with what the repository holds; next: run \/design-assembly:upgrade, which lays it, or the guide again/,
  );
  const data = JSON.parse(command("status.mjs", dir, "--json").stdout);
  assert.deepEqual(data.unheld_sources, [{ kind: "icon-set-pin", rows: [ICON_ROW] }]);

  const whole = withIconSet(guided());
  const quiet = command("status.mjs", whole);
  assert.equal(status.status, quiet.status);
  assert.doesNotMatch(quiet.stdout, /the gate does not hold, though a check of this tool would/);
  assert.equal(JSON.parse(command("status.mjs", whole, "--json").stdout).unheld_sources, undefined);
  // A repository with no row of the kinds is told nothing.
  assert.doesNotMatch(command("status.mjs", guided()).stdout, /does not hold, though a check/);
});

test("the guide run again lays the check a row calls for, says so in its preview and when it writes, and the gate then holds the pin", () => {
  const dir = hit();
  const preview = guide(dir, "--dry-run");
  assert.equal(preview.status, 0, said(preview));
  assert.match(
    preview.stdout,
    /ledger-shapes: the check icon-set-pin is laid, which the tool data did not hold: a row of design\/sources calls for it/,
  );
  assert.equal(shapes(dir).includes("icon-set-pin"), false, "a preview wrote the tool data");

  const done = guide(dir);
  assert.equal(done.status, 0, said(done));
  assert.match(done.stdout, /ledger-shapes: the check icon-set-pin is laid, which the tool data/);
  assert.ok(shapes(dir).includes("icon-set-pin"));
  assert.equal(held(dir), held(withIconSet(guided())));
  put(dir, "package-lock.json", LOCKFILE({ [PACKAGE]: "2.5.0" }));
  assert.match(
    said(gate(dir)),
    /quillmark-glyphs\.json pins @quillmark\/glyphs at 2\.4\.1, and package-lock\.json pins 2\.5\.0/,
  );
  // Run once more, nothing is laid and nothing is said of it.
  put(dir, "package-lock.json", LOCKFILE());
  assert.doesNotMatch(guide(dir).stdout, /is laid, which|is taken off/);
});

test("upgrade lays the check on a repository already hit, and names it", () => {
  const dir = hit();
  const done = command("upgrade.mjs", dir);
  assert.ok([0, 1].includes(done.status), said(done));
  assert.match(done.stdout, /icon-set-pin/);
  assert.ok(shapes(dir).includes("icon-set-pin"));
});

test("the guide says each check it takes off the row of the ledgers' shapes: no check leaves the tool data unsaid", () => {
  const dir = withIconSet(guided());
  // The row is gone, so no row calls for the check of the pin.
  rmSync(path.join(dir, ICON_ROW));
  const done = guide(dir);
  assert.ok([0, 1].includes(done.status), said(done));
  assert.equal(shapes(dir).includes("icon-set-pin"), false);
  assert.match(
    done.stdout,
    /note: ledger-shapes: the check icon-set-pin is taken off: nothing of the repository calls for it now/,
  );
});
