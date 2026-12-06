// Repositories of other shapes (spec 0030, item 27.3): criteria 1 to 5 of the spec on the root of a
// workspace of several packages, shaped like the CRM; on a repository whose default branch is not
// named main, like the CRM's onehub; and on one that keeps no ledger of screens yet. Then a shallow
// or partial clone, where the history a part of the gate reads is not there: the part says it cannot
// tell, and the block ledger at the base is read from the tree or said unreadable, never taken as
// missing. Every repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";

import { TOOL_COPY, treeHash } from "../scripts/stamp.mjs";
import { untoldLine } from "../scripts/release-parts.mjs";
import { readChoice } from "../templates/tools/design-assembly/choose-first.mjs";
import { notesFacts } from "../templates/tools/design-assembly/release-notes.mjs";
import {
  brandedWorkspace,
  CHECK,
  cleanupFixed,
  commitOf,
  committed,
  DAY,
  GIT_ENV,
  gitOf,
  init,
  INPUT_KEYS,
  pretty,
  put,
  run,
  scratch,
  setUpCopy,
  text,
  twoClones,
} from "./helpers/fixed-result.mjs";
import { sampleFloor, withFloorFont } from "./helpers/setup-floor-26-8.mjs";

after(cleanupFixed);

const NO_ONE = { person: false };
const LIBRARY_SETTINGS = "packages/ui/components.json";
const OXLINT = ".oxlintrc.json";
const TOOL_GLOB = "tools/design-assembly/**";
const REGISTRY = [
  "--registry",
  "@reui=https://reui.io/r/{name}.json",
  "--registry-key",
  "@reui=REUI_LICENSE_KEY",
];
const SETUP_BRANCH = "design-assembly/setup";

// The keys of the inputs block of a draft or a commit message, in order.
const keysIn = (lines) =>
  lines.map((line) => /^\s*([a-z-]+): /.exec(line)?.[1]).filter((key) => INPUT_KEYS.includes(key));
const said = (ran) => `${ran.stdout}\n${ran.stderr}`;
const gate = (dir) =>
  spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
    encoding: "utf8",
  });

// The repository's own: a source to clone, on a branch, in one commit.
function source(make, branch = "main") {
  const dir = make();
  committed(dir, branch);
  return dir;
}

// Two copies set up with the same inputs: same tree, message, parent and branch; the commit holds
// the draft's list and nothing is left out; the commit carries its tree and status reads it kept.
function sameCommit(copies, extra = []) {
  const done = copies.map((dir) => setUpCopy(dir, NO_ONE, extra));
  const [a, b] = copies.map(commitOf);
  assert.equal(a.tree, b.tree, "two copies, two trees");
  assert.equal(a.message, b.message);
  assert.equal(a.parent, b.parent);
  assert.equal(a.branch, b.branch);
  for (const dir of copies) assert.equal(gitOf(dir)("status", "--porcelain").stdout, "");
  assert.deepEqual(a.files, done[0].draft.files.map((file) => file.path).sort());
  assert.deepEqual(keysIn(a.message.split("\n")), INPUT_KEYS);
  assert.match(a.message, /^checked: /m);
  assert.match(a.message, new RegExp(`^Design-Assembly-Tree: ${a.tree}$`, "m"));
  assert.match(run("status.mjs", ["--target", copies[0]]).stdout, /^setup: kept/m);
  return { commit: a, draft: done[0].draft };
}

// ---- (a) the root of a workspace of several packages, shaped like the CRM ---------------------------

// The CRM's shape: a root that lists its packages, oxlint's settings at the root, the library's
// settings and its stylesheet in packages/ui, an application in apps/app.
function workspace() {
  const dir = brandedWorkspace();
  put(dir, OXLINT, pretty({ ignorePatterns: ["dist/**"] }));
  return dir;
}

test("a workspace root: the draft takes the adopt route and names every input and every file", () => {
  const dir = source(workspace);
  const draft = init(dir, ["--starter", ...CHECK, ...REGISTRY, "--dry-run"]);
  assert.notEqual(draft.status, 2, said(draft));
  assert.match(draft.stdout, /^ {2}route: adopt$/m);
  assert.doesNotMatch(draft.stdout, /route: nothing/);
  const lines = draft.stdout.split("\n");
  const at = lines.indexOf("inputs:");
  assert.deepEqual(keysIn(lines.slice(at + 1, at + 1 + INPUT_KEYS.length)), INPUT_KEYS);
  assert.match(draft.stdout, /^ {2}registry: @reui=https:\/\/reui\.io\/r\/\{name\}\.json/m);
  assert.match(draft.stdout, new RegExp(`^ {2}update ${LIBRARY_SETTINGS}$`, "m"));
  assert.match(draft.stdout, new RegExp(`^ {2}update ${OXLINT.replace(".", "\\.")}$`, "m"));
  assert.equal(gitOf(dir)("status", "--porcelain").stdout, "", "the draft wrote a file");
});

test("a workspace root: the same inputs give the same commit, and it holds every file the setup writes", () => {
  const copies = twoClones(source(workspace));
  sameCommit(copies, REGISTRY);
  const [first] = copies;
  // The registry is in the library's settings, its key the name of a variable; the linters pass
  // over the tool folder. Both in the commit, as the draft said.
  const settings = JSON.parse(text(first, LIBRARY_SETTINGS));
  assert.deepEqual(settings.registries["@reui"], {
    url: "https://reui.io/r/{name}.json",
    headers: { Authorization: "Bearer ${REUI_LICENSE_KEY}" },
  });
  assert.ok(JSON.parse(text(first, OXLINT)).ignorePatterns.includes(TOOL_GLOB));
  const files = commitOf(first).files;
  assert.ok(files.includes(LIBRARY_SETTINGS), files.join(", "));
  assert.ok(files.includes(OXLINT), files.join(", "));
});

test("a workspace root whose library keeps no settings file: --registry is refused before anything is written", () => {
  const dir = workspace();
  rmSync(path.join(dir, LIBRARY_SETTINGS));
  const git = committed(dir);
  const ran = init(dir, ["--starter", ...CHECK, ...REGISTRY, "--finish"]);
  assert.equal(ran.status, 2, said(ran));
  assert.match(ran.stderr, /Nothing was written/);
  assert.equal(git("status", "--porcelain", "--untracked-files=all").stdout, "");
  assert.equal(git("branch", "--show-current").stdout.trim(), "main");
  assert.equal(git("rev-list", "--count", "--all").stdout.trim(), "1", "a commit was made");
});

test("a workspace root: a part of the check the setup turns red stops the commit", () => {
  const dir = workspace();
  // The repository's check, red once the library's settings name a registry.
  put(
    dir,
    "scripts/no-registry.mjs",
    'import { readFileSync } from "node:fs";\n' +
      `if (JSON.parse(readFileSync("${LIBRARY_SETTINGS}", "utf8")).registries) process.exit(1);\n`,
  );
  const git = committed(dir);
  const check = ["--check", "node -e 0 && node scripts/no-registry.mjs"];
  const ran = init(dir, ["--starter", ...check, ...REGISTRY, "--finish"]);
  assert.equal(ran.status, 2, said(ran));
  assert.match(ran.stderr, /red: node scripts\/no-registry\.mjs/);
  assert.equal(git("rev-list", "--count", "--all").stdout.trim(), "1", "a commit was made");
  assert.match(run("status.mjs", ["--target", dir]).stdout, /^setup: open/m);
});

// ---- (b) a default branch not named main, like the CRM's onehub -----------------------------------

const DEFAULT = "onehub";
// The repository's own rule, written on its default branch, that a builder may point decide at.
const RULE_FILE = "docs/design.md";
const RULE = "The primary action of a sheet is its one filled button, at the end of the sheet.";
const floorOnOnehub = () => {
  const dir = withFloorFont(sampleFloor());
  put(dir, RULE_FILE, `${RULE}\n`);
  return dir;
};
// decide --convention on a copy: the row is written where the line is on the default branch, and
// refused where this branch adds it.
function conventionHolds(dir) {
  const kept = run("decide.mjs", [
    "--target",
    dir,
    "--convention",
    "primary-action",
    "--where",
    `${RULE_FILE}:1`,
  ]);
  assert.notEqual(kept.status, 2, said(kept));
  assert.match(text(dir, "design/decisions.yaml"), /docs\/design\.md:1/);
  put(dir, "docs/added.md", "A rule this branch writes itself.\n");
  const added = run("decide.mjs", [
    "--target",
    dir,
    "--convention",
    "action-not-allowed",
    "--where",
    "docs/added.md:1",
  ]);
  assert.equal(added.status, 2, said(added));
  assert.match(added.stderr, /not on the main branch/);
}

// The kinds of check that compare a branch with the default one (references/checks.md).
const COMPARING = [
  "decision-sheet",
  "owner-calls",
  "choose-first",
  "release-notes",
  "structure-first",
];

// Every check of the tool data that compares a branch names the default branch, so the gate needs
// no origin/HEAD; and with the remote's HEAD taken away, as a checkout of continuous integration
// has none, the gate is still green.
function namedOnChecks(dir) {
  const checks = Object.values(JSON.parse(text(dir, "design/theme.json")).checks ?? {}).flat();
  const comparing = checks.filter((check) => COMPARING.includes(check?.kind));
  assert.ok(comparing.length > 0, "no check compares a branch");
  assert.deepEqual(
    comparing.filter((check) => check.main !== DEFAULT).map((check) => check.kind),
    [],
    "a check that compares a branch does not name the default branch",
  );
  assert.equal(gitOf(dir)("remote", "set-head", "origin", "-d").status, 0);
  const ran = gate(dir);
  assert.equal(ran.status, 0, `${ran.stdout}\n${ran.stderr}`);
}

test("a default branch not named main, read from origin/HEAD: the draft says it, and the setup ends green", () => {
  const copies = twoClones(source(floorOnOnehub, DEFAULT), withFloorFont);
  const remote = gitOf(copies[0])("symbolic-ref", "--short", "refs/remotes/origin/HEAD");
  assert.equal(remote.stdout.trim(), `origin/${DEFAULT}`);
  const draft = init(copies[0], ["--starter", ...CHECK, "--dry-run"]);
  assert.match(draft.stdout, new RegExp(`^ {2}default-branch: ${DEFAULT}$`, "m"));
  const { commit } = sameCommit(copies);
  assert.equal(commit.branch, SETUP_BRANCH);
  assert.match(commit.message, new RegExp(`^Design-Assembly-Start: ${DEFAULT}$`, "m"));
  assert.match(commit.message, /^checked: .*design-assembly/m);
  assert.equal(gate(copies[0]).status, 0, gate(copies[0]).stdout);
  namedOnChecks(copies[0]);
  conventionHolds(copies[0]);
});

test("the CRM's own case, a workspace root on onehub: the same commit twice, and the gate green without origin/HEAD", () => {
  const copies = twoClones(source(workspace, DEFAULT));
  const draft = init(copies[0], ["--starter", ...CHECK, ...REGISTRY, "--dry-run"]);
  assert.match(draft.stdout, /^ {2}route: adopt$/m);
  assert.match(draft.stdout, new RegExp(`^ {2}default-branch: ${DEFAULT}$`, "m"));
  const { commit } = sameCommit(copies, REGISTRY);
  assert.equal(commit.branch, SETUP_BRANCH);
  assert.ok(commit.files.includes(LIBRARY_SETTINGS), commit.files.join(", "));
  assert.ok(commit.files.includes("design/theme.json"), commit.files.join(", "));
  namedOnChecks(copies[0]);
});

test("a default branch git does not know: refused before anything is written", () => {
  const [dir] = twoClones(source(floorOnOnehub, DEFAULT), withFloorFont);
  const git = gitOf(dir);
  const ran = init(dir, ["--starter", ...CHECK, "--default-branch", "trunk", "--finish"]);
  assert.equal(ran.status, 2, said(ran));
  assert.match(ran.stderr, /--default-branch trunk is not a branch git knows/);
  assert.equal(git("status", "--porcelain", "--untracked-files=all").stdout, "");
  assert.equal(git("branch", "--show-current").stdout.trim(), DEFAULT);
});

test("no origin and a stale master beside onehub: the draft says which branch the gate compares with, and why", () => {
  const [dir] = twoClones(source(floorOnOnehub, DEFAULT), (copy) => {
    withFloorFont(copy);
    const git = gitOf(copy);
    assert.equal(git("remote", "remove", "origin").status, 0);
    assert.equal(git("branch", "master").status, 0);
  });
  const draft = init(dir, ["--starter", ...CHECK, "--dry-run"]);
  assert.notEqual(draft.status, 2, said(draft));
  assert.match(draft.stdout, /^ {2}default-branch: none$/m);
  assert.match(
    draft.stdout,
    /^compares with: master: the remote names no default branch \(origin\/HEAD\) and none was given with --default-branch/m,
  );
  assert.match(draft.stdout, /run again with --default-branch NAME/);
  const json = JSON.parse(init(dir, ["--starter", ...CHECK, "--dry-run", "--json"]).stdout);
  assert.deepEqual(json.compares_with.branches, ["master"]);
  // Where the remote names it, the draft has nothing to add.
  const [named] = twoClones(source(floorOnOnehub, DEFAULT), withFloorFont);
  const plain = init(named, ["--starter", ...CHECK, "--dry-run"]);
  assert.doesNotMatch(plain.stdout, /^compares with:/m);
});

test("a default branch the remote does not name: the draft asks for --default-branch, and with it the setup ends green", () => {
  const alone = (dir) => {
    withFloorFont(dir);
    assert.equal(gitOf(dir)("remote", "remove", "origin").status, 0);
  };
  const copies = twoClones(source(floorOnOnehub, DEFAULT), alone);
  const git = gitOf(copies[0]);
  const asked = init(copies[0], ["--starter", ...CHECK, "--dry-run"]);
  assert.equal(asked.status, 2, said(asked));
  assert.match(asked.stderr, /--default-branch/);
  assert.equal(git("status", "--porcelain").stdout, "");
  const named = ["--default-branch", DEFAULT];
  const draft = init(copies[0], ["--starter", ...CHECK, ...named, "--dry-run"]);
  assert.match(draft.stdout, new RegExp(`^ {2}default-branch: ${DEFAULT}$`, "m"));
  const { commit } = sameCommit(copies, named);
  assert.equal(commit.branch, SETUP_BRANCH);
  assert.match(commit.message, /^checked: .*design-assembly/m);
  assert.equal(gate(copies[0]).status, 0, gate(copies[0]).stdout);
  conventionHolds(copies[0]);
});

// ---- (c) a repository with no ledger of screens yet ------------------------------------------------

test("no ledger of screens yet: decide --ask and --chosen write into the waiting list, and the gate reads them", () => {
  const [dir] = twoClones(source(workspace));
  setUpCopy(dir, NO_ONE);
  assert.ok(
    !existsSync(path.join(dir, "design/screens.yaml")),
    "the setup laid a ledger of screens",
  );
  const ask = run("decide.mjs", [
    "--target",
    dir,
    "--ask",
    "Which button is the primary action of the campaign sheet?",
    "--recommend",
    "Save, at the end of the sheet",
    "--because",
    "the sheet is a form that saves",
    "--hard-to-undo",
    "--item",
    "decision:primary-action",
    "--on",
    DAY,
  ]);
  assert.notEqual(ask.status, 2, said(ask));
  assert.ok(existsSync(path.join(dir, "design/waiting/decision-primary-action.json")));
  const choice = JSON.stringify({
    kind: "other",
    what: "the list of campaigns opens sorted by the day it starts",
    where: "apps/app/src/routes/index.tsx:1",
    basis: "the list the CRM shows today",
    change: "sort it by name",
  });
  const chosen = run("decide.mjs", [
    "--target",
    dir,
    "--chosen",
    "--screen",
    "campaigns",
    "--choice",
    choice,
    "--on",
    DAY,
  ]);
  assert.notEqual(chosen.status, 2, said(chosen));
  assert.ok(existsSync(path.join(dir, "design/waiting/chosen-campaigns-1.json")));
  assert.equal(gate(dir).status, 0, gate(dir).stdout);
});

// ---- shallow and partial clones ---------------------------------------------------------------------

// A floor set up on main, and a feature branch past it that changes the block ledger, so that the
// ledger's text at the base is a blob a partial clone leaves out. The origin stands on main, so a
// clone's origin/HEAD names main.
function setUpOrigin() {
  const dir = withFloorFont(sampleFloor());
  const git = committed(dir);
  assert.notEqual(init(dir, ["--starter", ...CHECK, "--finish"]).status, 2);
  for (const args of [
    ["checkout", "-q", "main"],
    ["merge", "-q", "--ff-only", SETUP_BRANCH],
    ["config", "uploadpack.allowFilter", "true"],
    ["checkout", "-q", "-b", "feature"],
  ]) {
    assert.equal(git(...args).status, 0, args.join(" "));
  }
  put(dir, "design/intake.yaml", `${text(dir, "design/intake.yaml")}# a line the feature adds\n`);
  assert.equal(git("commit", "-q", "-am", "feat: the feature").status, 0);
  assert.equal(git("checkout", "-q", "main").status, 0);
  return dir;
}

function cloneOf(origin, name, how) {
  const dir = path.join(scratch(name), name);
  const cloned = spawnSync(
    "git",
    ["clone", "-q", ...how, "--branch", "feature", `file://${origin}`, dir],
    { encoding: "utf8", env: { ...env, ...GIT_ENV } },
  );
  assert.equal(cloned.status, 0, cloned.stderr);
  return withFloorFont(dir);
}

const gateLine = (dir) => {
  const ran = run("audit.mjs", ["--target", dir, "--parts"]);
  assert.equal(ran.status, 0, ran.stderr);
  return /^P6 .*$/m.exec(ran.stdout)?.[0] ?? "";
};

test("in a shallow or partial clone the gate part says it cannot tell, not that checks fail", () => {
  const origin = setUpOrigin();
  const full = gateLine(cloneOf(origin, "full", []));
  assert.match(full, /^P6 tới — /);
  for (const [name, how] of [
    ["shallow", ["--depth", "1"]],
    ["partial", ["--filter=blob:none"]],
  ]) {
    const line = gateLine(cloneOf(origin, name, how));
    assert.match(line, /cannot be told/, `${name}: ${line}`);
    assert.doesNotMatch(line, /check\(s\) fail/, `${name}: ${line}`);
    assert.doesNotMatch(line, /^P6 tới/, `${name}: ${line}`);
  }
});

test("the first check a clone cannot judge is named with its own reason, not another check's", () => {
  const branch = "git could not read design/blocks.yaml at base";
  const intake = "git could not read design/intake.yaml at base";
  const line = untoldLine(
    [{ id: "choose-first", problem: `the block ledger: ${intake}` }],
    [branch, intake],
    "partial",
  );
  assert.match(line, /^1 check\(s\) cannot be told in this partial clone, first choose-first: /);
  assert.match(line, /first choose-first: git could not read design\/intake\.yaml at base;/);
  assert.equal(untoldLine([], [branch], "shallow"), false);
});

// A small repository whose block ledger and release notes the feature branch changes: a partial
// clone of the feature holds neither as the main branch had them.
function changedLedgers() {
  const dir = path.join(scratch("ledgers"), "ledgers");
  put(dir, "design/intake.yaml", "version: 1\nblocks: []\n");
  put(dir, "design/release-notes.md", "# Release notes\n");
  const git = committed(dir);
  for (const args of [
    ["config", "uploadpack.allowFilter", "true"],
    ["checkout", "-q", "-b", "feature"],
  ]) {
    assert.equal(git(...args).status, 0, args.join(" "));
  }
  put(dir, "design/intake.yaml", "version: 1\nblocks: []\n# changed\n");
  put(dir, "design/release-notes.md", "# Release notes\n\nchanged\n");
  assert.equal(git("commit", "-q", "-am", "feat: both ledgers change").status, 0);
  assert.equal(git("checkout", "-q", "main").status, 0);
  return dir;
}

test("in a partial clone a ledger at the base that git cannot read is said, never taken as missing", () => {
  const origin = changedLedgers();
  const full = cloneOf(origin, "full-ledgers", []);
  assert.equal(
    readChoice(full, { kind: "choose-first" }, { fetch: false }).base.intake,
    "version: 1\nblocks: []\n",
  );
  assert.equal(notesFacts(full, { fetch: false }).base.notes, "# Release notes\n");
  const partial = cloneOf(origin, "partial-ledgers", ["--filter=blob:none"]);
  const choice = readChoice(partial, { kind: "choose-first" }, { fetch: false });
  assert.match(String(choice.problem), /could not read design\/intake\.yaml/);
  const notes = notesFacts(partial, { fetch: false });
  assert.match(String(notes.problem), /could not read design\/release-notes\.md/);
  // A ledger the base does not have is still an absence, not a fault.
  const none = path.join(scratch("no-ledger"), "no-ledger");
  put(none, "README.md", "nothing here\n");
  committed(none);
  assert.equal(readChoice(none, { kind: "choose-first" }, { fetch: false }).base.intake, null);
});

// ---- the version guards, in a workspace aimed at one of its packages ---------------------------------

test("in a workspace aimed at a package, both version guards read the tool where its stamp is", () => {
  const [dir] = twoClones(source(workspace));
  setUpCopy(dir, NO_ONE);
  const git = gitOf(dir);
  const files = () => git("status", "--porcelain", "--untracked-files=all").stdout;
  const declare = () =>
    run("decide.mjs", [
      "--target",
      path.join(dir, "packages/ui"),
      "--chosen",
      "--screen",
      "campaigns",
      "--choice",
      JSON.stringify({
        kind: "other",
        what: "the list of campaigns opens sorted by the day it starts",
        where: "apps/app/src/routes/index.tsx:1",
        basis: "the list the CRM shows today",
        change: "sort it by name",
      }),
      "--on",
      DAY,
    ]);
  // With the tool current, the list goes into the workspace's one waiting list, at its root, where
  // the gate reads it; never into a design folder of the package that no gate reads.
  const current = declare();
  assert.notEqual(current.status, 2, said(current));
  assert.equal(files(), "?? design/waiting/chosen-campaigns-1.json\n");
  assert.ok(!existsSync(path.join(dir, "packages/ui/design")), "a design folder in the package");
  assert.equal(gate(dir).status, 0, gate(dir).stdout);
  // The workspace's copy of the tool, at its root, predates the list a builder declares.
  const reader = `${TOOL_COPY}/waiting.mjs`;
  const kept = text(dir, reader);
  put(dir, reader, kept.replaceAll("CHOICE_KINDS", "CHOICE_LIST"));
  const before = files();
  const predates = declare();
  assert.equal(predates.status, 2, said(predates));
  assert.match(predates.stderr, /predates/);
  assert.equal(files(), before);
  // The copy is a released tool older than this plugin, as its stamp says.
  put(dir, reader, kept);
  put(dir, `${TOOL_COPY}/scale.mjs`, `${text(dir, `${TOOL_COPY}/scale.mjs`)}// older\n`);
  put(
    dir,
    "design/tool-stamp.json",
    pretty({ version: "0.0.1", tree: treeHash(path.join(dir, TOOL_COPY)) }),
  );
  const older = files();
  const refused = declare();
  assert.equal(refused.status, 2, said(refused));
  assert.match(refused.stderr, /older than this plugin/);
  assert.equal(files(), older);
});
