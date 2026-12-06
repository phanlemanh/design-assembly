// Upgrade from a released version (item 27.2, spec 0030): from every released version of the plugin
// a real repository stands on, listed in tests/helpers/released-repos.json, the setup brings the
// repository up to the plugin of today and ends with its gate green and its values as they were.
// And when the skill and the gate are of different versions, one side says so plainly and no file
// is written that the other cannot read. Every repository is built from this repository's own
// history in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";

import { VERSION } from "../scripts/stamp.mjs";
import { DARK_SCOPES, loadStyles, resolve } from "../templates/tools/design-assembly/styles.mjs";
import {
  CHECK,
  cleanupFixed,
  DAY,
  gitOf,
  init,
  pretty,
  put,
  run,
  text,
} from "./helpers/fixed-result.mjs";
import { BRAND, DARK, recordOf, repoAt, SHEET, STANDING } from "./helpers/released-repo.mjs";

after(cleanupFixed);

const STAMP = "design/tool-stamp.json";
// The repository's gate as its own copy of the tool runs it: the design-assembly step.
const gate = (dir) =>
  spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
    encoding: "utf8",
  });
const said = (done) => `${done.stdout}\n${done.stderr}`;
const stampOf = (dir) => JSON.parse(text(dir, STAMP));

// Every variable the stylesheet declares, in the light mode and in the dark mode, as the cascade
// resolves it: the dark mode's selector that wins first (:root.dark over .dark).
function valuesOf(dir) {
  const styles = loadStyles(dir, SHEET);
  const names = [...new Set([...styles.css.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]))];
  return Object.fromEntries(
    [
      ["light", ":root"],
      ["dark", DARK_SCOPES],
    ].flatMap(([mode, scope]) =>
      names.map((name) => [`${mode} ${name}`, resolve(styles, scope, name)]),
    ),
  );
}

const ASK = [
  "--ask",
  "Which action is the primary one on a screen?",
  "--recommend",
  "the one that saves",
  "--because",
  "the floor's rule",
  "--hard-to-undo",
  "--item",
  "decision:primary-action",
];
const choice = (more = {}) =>
  JSON.stringify({
    what: "a gap of the scale",
    where: "src/app/page.tsx:1",
    basis: "the floor",
    ...more,
  });
// The commands that write the waiting list, each as decide takes it.
const WRITERS = {
  "decide --ask": ASK,
  "decide --chosen --screen setup": [
    "--chosen",
    "--screen",
    "setup",
    "--choice",
    choice({ kind: "setup", change: "take it out of the stylesheet" }),
  ],
  "decide --chosen --screen home": [
    "--chosen",
    "--screen",
    "home",
    "--choice",
    choice({ kind: "token" }),
  ],
};

for (const entry of STANDING) {
  const from = `${entry.version} (${entry.repository})`;

  test(`the repository stands on ${from} as that release left it, its gate green`, () => {
    const dir = repoAt(entry);
    assert.deepEqual(stampOf(dir), { version: entry.version, tree: recordOf(entry.version).tool });
    const green = gate(dir);
    assert.equal(green.status, 0, said(green));
  });

  test(`upgrading from ${from} ends with the gate green and the repository's values kept`, () => {
    const dir = repoAt(entry);
    const git = gitOf(dir);
    const base = git("rev-parse", "HEAD").stdout.trim();
    const values = valuesOf(dir);
    const imported = [BRAND, DARK].map((file) => text(dir, file));
    // The dark mode that holds is the imported :root.dark, not the entry's older .dark, which says
    // the light colours.
    assert.notDeepEqual(values["dark --background"].color, values["light --background"].color);
    // The preview says the gate stays green, and stops nothing.
    const preview = run("upgrade.mjs", ["--target", dir, "--dry-run", "--json"]);
    assert.notEqual(preview.status, 2, preview.stderr);
    const plan = JSON.parse(preview.stdout);
    assert.deepEqual(plan.gate.problems, []);
    assert.deepEqual(plan.blocked, []);
    // The setup on the upgrade route: one command, one commit.
    const ran = init(dir, ["--starter", ...CHECK, "--finish"]);
    assert.notEqual(ran.status, 2, said(ran));
    assert.equal(stampOf(dir).version, VERSION, "the tool was not brought up");
    const green = gate(dir);
    assert.equal(green.status, 0, said(green));
    assert.equal(git("rev-list", "--count", `${base}..HEAD`).stdout.trim(), "1");
    assert.equal(git("status", "--porcelain").stdout, "");
    assert.match(run("status.mjs", ["--target", dir]).stdout, /^setup: kept/m);
    // Every value the repository had reads the same; the files it imports are byte for byte.
    assert.deepEqual(
      [BRAND, DARK].map((file) => text(dir, file)),
      imported,
    );
    const now = valuesOf(dir);
    for (const [name, value] of Object.entries(values)) assert.deepEqual(now[name], value, name);
  });

  test(`a skill newer than the tool of ${from}: decide says to bring the tool up first with init, and writes nothing`, () => {
    const dir = repoAt(entry);
    const git = gitOf(dir);
    for (const [name, args] of Object.entries(WRITERS)) {
      const done = run("decide.mjs", ["--target", dir, ...args, "--on", DAY]);
      assert.equal(done.status, 2, `${name}: ${said(done)}`);
      assert.match(done.stderr, /upgrade/, name);
      assert.match(done.stderr, /\binit\b/, name);
      assert.match(done.stderr, /Nothing was written/, name);
      assert.equal(git("status", "--porcelain", "--ignored").stdout, "", name);
    }
    const green = gate(dir);
    assert.equal(green.status, 0, said(green));
  });
}

// The other way round: a repository brought up to a later version than this plugin. The plugin
// says it is the older one, before it reads anything, and writes nothing.
test("a skill older than the tool: every command that writes says the plugin is older, and writes nothing", () => {
  const dir = repoAt(STANDING[0]);
  const git = gitOf(dir);
  const [major, minor] = VERSION.split(".").map(Number);
  const later = `${major}.${minor + 1}.0`;
  put(dir, STAMP, pretty({ ...stampOf(dir), version: later }));
  git("commit", "-qam", "chore: the repository on a later plugin");
  for (const [name, args] of [
    ...Object.entries(WRITERS).map(([key, rest]) => [key, ["decide.mjs", ...rest, "--on", DAY]]),
    ["init", ["init.mjs", "--starter", ...CHECK, "--on", DAY, "--finish"]],
    ["upgrade", ["upgrade.mjs"]],
  ]) {
    const done = run(args[0], ["--target", dir, ...args.slice(1)]);
    assert.equal(done.status, 2, `${name}: ${said(done)}`);
    assert.match(
      done.stderr,
      new RegExp(`design-assembly ${VERSION.replaceAll(".", "\\.")}, older than the ${later}`),
      name,
    );
    assert.match(done.stderr, /Nothing was read or written/, name);
    assert.equal(git("status", "--porcelain", "--ignored").stdout, "", name);
  }
  assert.equal(JSON.parse(readFileSync(path.join(dir, STAMP), "utf8")).version, later);
});
