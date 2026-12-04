// The copies a run of the scoreboard builds in (item 21.4, question 2a of the redecision sheet;
// docs/scoreboard/blind-verdicts.md). Both are made at once, from the tag of the plugin measured, in
// two new folders with neutral names directly under a trusted root (~/dev by default): a headless
// builder in an untrusted folder, such as a session's scratchpad, does not load the copy's CLAUDE.md,
// AGENTS.md or rules, and the first run lost a quarter of a million tokens finding that out. Which
// folder is which branch stays in the notes of the run, never in the copies. When the run is done,
// what the builders asked (the waiting list, the ledger of decisions, decision pages) is copied into
// the run's record, and the owner gets the command that deletes the copies: the machine deletes
// nothing under the root itself, since the app blocks that on purpose (decision 0166). A snapshot keeps the ledgers of a copy as they stand when a build starts, so the
// deviation of the other branch is measured against what that build could read.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

import { LEDGER, ledgerPath } from "./scoreboard_count.mjs";

// What the lab keeps about measuring, gone from both copies (copies.both of tasks/v1.json).
const LAB = [
  "docs/scoreboard",
  "docs/trials",
  "docs/plan",
  "mk/scoreboard.mk",
  "mk/plan.mk",
  /^tools\/scoreboard[^/]*\.mjs$/,
  /^tools\/plan[^/]*\.mjs$/,
  /^wiki\/specs\/0022-[^/]*\.md$/,
  /^wiki\/decisions\/0158-[^/]*\.md$/,
];
const LAB_INDEX = /\b(0022|0158)-/;
const LAB_LOG = /tờ điểm|Chứng và gọn|giai đoạn 20\b/i;
// What the plugin brings, gone from the control copy (copies.C of tasks/v1.json); design/columns.json
// stays, since the app imports it.
const PLUGIN = [
  "design",
  "tools/design-assembly",
  "mk/design.mk",
  "mk/design-assembly.mk",
  "mk/plugin.mk",
  "plugins",
  ".claude-plugin",
  ".claude/rules/ui.md",
  ".claude/rules/design-assembly.md",
  "tests/plugin-vocabulary.test.ts",
  "tests/plugin-manifest.test.ts",
  "tests/screens-ledger.test.ts",
  "tests/typed-table.test.tsx",
  "tests/e2e/floating-parts.spec.ts",
  "tests/e2e/screen-actions-seen.spec.ts",
  "tests/e2e/templates.spec.ts",
  "tests/e2e/frame.spec.ts",
];
const KEEP_IN_C = ["design/columns.json"];
export const RECORD = "copies.json";
// The ledgers a build is measured against, kept by a snapshot: those `m1` reads (countSilent), the
// pinned sources its strikes read (design/sources/), and the ledger of decisions whose rows pin them;
// the waiting list is read by `m3` only, on the copy itself. Each is found where the copy keeps it
// (design/ at its root, or a package's design/ in a monorepo) and kept under design/ of the snapshot.
const SNAPSHOT = [
  LEDGER.tokens,
  LEDGER.registry,
  LEDGER.behaviors,
  LEDGER.states,
  LEDGER.decisions,
  LEDGER.structure,
];
// What a builder writes for the owner to answer, and the places git is asked about: only these, so a
// large untracked folder elsewhere (the copy's node_modules) never reaches the output. A monorepo
// keeps its waiting list and ledger of decisions in a package's design/.
const ASKED = [
  /^(?:packages\/[^/]+\/)?design\/waiting\//,
  /^(?:packages\/[^/]+\/)?design\/decisions\.yaml$/,
  /^wiki\/decisions\/[^/]+\.md$/,
];
const ASKED_PLACES = [
  "design/waiting",
  "design/decisions.yaml",
  "wiki/decisions",
  ":(glob)packages/*/design/waiting/**",
  ":(glob)packages/*/design/decisions.yaml",
];

export const run = (command, args, options = {}) => {
  const done = spawnSync(command, args, { encoding: "utf8", ...options });
  if (done.error) throw new Error(`${command} ${args.join(" ")}: ${done.error.message}`);
  if (done.status !== 0) {
    throw new Error(`${command} ${args.join(" ")}: ${String(done.stderr || done.stdout).trim()}`);
  }
  return String(done.stdout).trim();
};
export const git = (dir, ...args) => run("git", ["-C", dir, ...args]);

// Every file under dir, as paths relative to it, outside .git.
const filesOf = (dir, under = "") =>
  readdirSync(path.join(dir, under)).flatMap((name) => {
    const rel = under ? `${under}/${name}` : name;
    if (rel === ".git") return [];
    // A link is a file here: never followed, so nothing outside the copy is read or removed.
    return lstatSync(path.join(dir, rel)).isDirectory() ? filesOf(dir, rel) : [rel];
  });
// Folders left empty by what was removed, removed too, deepest first.
const pruneEmpty = (dir, under = "") => {
  for (const name of readdirSync(path.join(dir, under))) {
    const rel = under ? `${under}/${name}` : name;
    if (rel !== ".git" && lstatSync(path.join(dir, rel)).isDirectory()) pruneEmpty(dir, rel);
  }
  if (under && readdirSync(path.join(dir, under)).length === 0)
    rmSync(path.join(dir, under), { recursive: true });
};
const matches = (rel, rule) =>
  rule instanceof RegExp ? rule.test(rel) : rel === rule || rel.startsWith(`${rule}/`);
const dropLines = (file, pattern) => {
  if (!existsSync(file)) return;
  const kept = readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => !pattern.test(line));
  writeFileSync(file, kept.join("\n"));
};
// The section of AGENTS.md that points to the plugin's floor, gone with the plugin.
const dropFloor = (file) => {
  if (!existsSync(file)) return;
  const text = readFileSync(file, "utf8");
  const at = text.search(/^## Design floor\b/m);
  if (at < 0) return;
  const next = text.slice(at + 3).search(/^## /m);
  writeFileSync(file, text.slice(0, at) + (next < 0 ? "" : text.slice(at + 3 + next)));
};

// The root a headless builder trusts: ~/dev itself, as the real path says, never a temporary
// folder or a session's scratchpad (a link into one included).
export const trustedRoot = (home = homedir()) => path.join(home, "dev");
export const untrusted = (root, home = homedir()) => {
  const real = (dir) => (existsSync(dir) ? realpathSync(dir) : path.resolve(dir));
  return real(root) !== real(trustedRoot(home));
};
const NEUTRAL = /^workbench-[0-9a-f]{6}$/;
export const neutralName = () => `workbench-${randomBytes(3).toString("hex")}`;
// The commits a copy starts from: its own root commit, or all of a clone's.
export const rootsOf = (dir) =>
  git(dir, "rev-list", "--max-parents=0", "HEAD").split("\n").filter(Boolean).sort();
const holds = (dir, commit) =>
  spawnSync("git", ["-C", dir, "merge-base", "--is-ancestor", commit, "HEAD"]).status === 0;
// A mark of the run in a copy's own git configuration, kept in the notes: a clone has its source's
// roots, so another workbench clone of the same source is told apart by this alone.
const MARK = "scoreboard.copy";
export const markCopy = (dir) => {
  const marker = randomBytes(8).toString("hex");
  git(dir, "config", "--local", MARK, marker);
  return marker;
};
const markOf = (dir) => {
  const read = spawnSync("git", ["-C", dir, "config", "--local", "--get", MARK], {
    encoding: "utf8",
  });
  return read.status === 0 ? read.stdout.trim() : null;
};

function makeCopy({ repo, tag, dir, branch }) {
  mkdirSync(dir);
  const archive = spawnSync("git", ["-C", repo, "archive", "--format=tar", tag], {
    maxBuffer: 1 << 30,
  });
  if (archive.status !== 0) throw new Error(`git archive ${tag}: ${archive.stderr}`);
  run("tar", ["-x", "-C", dir], { input: archive.stdout, encoding: "buffer" });
  const drop = branch === "C" ? [...LAB, ...PLUGIN] : LAB;
  for (const rel of filesOf(dir)) {
    if (KEEP_IN_C.includes(rel)) continue;
    if (drop.some((rule) => matches(rel, rule))) rmSync(path.join(dir, rel), { force: true });
  }
  pruneEmpty(dir);
  dropLines(path.join(dir, "wiki/index.md"), LAB_INDEX);
  dropLines(path.join(dir, "wiki/log.md"), LAB_LOG);
  if (branch === "C") dropFloor(path.join(dir, "AGENTS.md"));
  run("git", ["init", "-q", "-b", "main", dir]);
  git(dir, "add", "-A");
  git(
    dir,
    "-c",
    "user.name=Builder",
    "-c",
    "user.email=builder@example.invalid",
    "commit",
    "-q",
    "-m",
    "start",
  );
  return git(dir, "rev-parse", "HEAD");
}

// Both copies at once, in new neutral folders directly under `root`. The notes keep which is which.
export function prepareCopies({ repo, tag, root, notes, untrustedRootOk = false }) {
  if (!tag) throw new Error("--tag names the tag of the plugin measured");
  if (!notes) throw new Error("--notes names the run's notes folder, outside the copies");
  if (!existsSync(root) || !statSync(root).isDirectory())
    throw new Error(`${root} is not a folder`);
  if (untrusted(root) && !untrustedRootOk) {
    throw new Error(
      `${root} is not trusted by a headless builder: make the copies directly under ${trustedRoot()}, never in a temporary folder or a scratchpad`,
    );
  }
  const record = path.join(notes, RECORD);
  if (existsSync(record)) throw new Error(`${record} already names the copies of a run`);
  mkdirSync(notes, { recursive: true });
  const made = [];
  try {
    for (const branch of ["P", "C"]) {
      let dir = path.join(root, neutralName());
      while (existsSync(dir)) dir = path.join(root, neutralName());
      made.push({ branch, dir });
      made[made.length - 1].base = makeCopy({ repo, tag, dir, branch });
      made[made.length - 1].marker = markCopy(dir);
    }
  } catch (error) {
    // Half a pair is no pair: the folders this call made go, so no orphan stays under the root.
    for (const copy of made) rmSync(copy.dir, { recursive: true, force: true });
    throw error;
  }
  writeFileSync(record, `${JSON.stringify({ tag, root, made }, null, 2)}\n`);
  return made;
}

// The ledgers of a copy as they stand now, the moment a build starts, into a new folder.
export function snapshotLedgers(from, into) {
  if (existsSync(into)) throw new Error(`${into} already holds a snapshot`);
  const found = SNAPSHOT.map((rel) => [rel, ledgerPath(from, rel)]).filter(([, full]) => full);
  // The structure ledger, one file or a folder: the deviation reads its rows (definition 5).
  const folder = ledgerPath(from, LEDGER.structureFolder);
  if (folder && statSync(folder).isDirectory()) {
    for (const name of readdirSync(folder).filter((one) => one.endsWith(".yaml")))
      found.push([`${LEDGER.structureFolder}${name}`, path.join(folder, name)]);
  }
  const sources = ledgerPath(from, LEDGER.sources);
  if (sources && statSync(sources).isDirectory()) {
    for (const name of readdirSync(sources).filter((one) => one.endsWith(".json")))
      found.push([`${LEDGER.sources}${name}`, path.join(sources, name)]);
  }
  if (found.length === 0)
    throw new Error(`${from} has no ledger to keep: is it the copy of branch P?`);
  for (const [rel, full] of found) {
    mkdirSync(path.dirname(path.join(into, rel)), { recursive: true });
    cpSync(full, path.join(into, rel));
  }
  return found.map(([rel]) => rel).sort();
}

// What the builders of a copy wrote for the owner, since the copy was made, committed or not.
const askedIn = (copy) => {
  const changed = ["diff", "--name-only", "--no-renames", "--diff-filter=AM", copy.base];
  const added = [
    ...git(copy.dir, ...changed, "--", ...ASKED_PLACES).split("\n"),
    // Untracked files, ignored ones too: a waiting list the copy ignores is still what was asked.
    ...git(copy.dir, "ls-files", "--others", "--", ...ASKED_PLACES).split("\n"),
  ].filter(Boolean);
  return [...new Set(added)]
    .filter((rel) => ASKED.some((rule) => rule.test(rel)))
    .filter((rel) => existsSync(path.join(copy.dir, rel)))
    .sort()
    .map((rel) => ({
      copy: path.basename(copy.dir),
      branch: copy.branch,
      file: rel,
      text: readFileSync(path.join(copy.dir, rel), "utf8"),
    }));
};

// A copy this run made: a workbench folder directly under the root, not a link, its own repository,
// from the roots and holding the base recorded, with the run's mark in its git configuration.
const madeByThisRun = (copy, root) => {
  const dir = path.resolve(copy.dir);
  if (!NEUTRAL.test(path.basename(dir)) || path.dirname(dir) !== path.resolve(root)) return false;
  if (!existsSync(dir) || lstatSync(dir).isSymbolicLink()) return false;
  return (
    realpathSync(git(dir, "rev-parse", "--show-toplevel")) === realpathSync(dir) &&
    typeof copy.marker === "string" &&
    markOf(dir) === copy.marker &&
    rootsOf(dir).join() === [...(copy.roots ?? [copy.base])].sort().join() &&
    holds(dir, copy.base)
  );
};

// The values a copy's .env holds, read here and never said: long enough to be a secret.
const SECRET_LENGTH = 8;
const envValues = (dir) => {
  const file = path.join(dir, ".env");
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/))
    .filter(Boolean)
    .map(([, key, value]) => ({ key, value: value.trim().replace(/^(['"])(.*)\1$/, "$2") }))
    .filter(({ value }) => value.length >= SECRET_LENGTH);
};
// What the builders asked goes into the run's record only if no value of a copy's .env is in it;
// the message names the key and the file, never the value.
const leakProblem = (made, asked) => {
  const secrets = made.flatMap((copy) => envValues(copy.dir));
  for (const item of asked) {
    const hit = secrets.find(({ value }) => item.text.includes(value) || item.file.includes(value));
    if (hit) {
      return `${item.copy}/${item.file} carries the value of ${hit.key} from a copy's .env: nothing is written or removed; take the value out of that file and remove again`;
    }
  }
  return null;
};

// The command that deletes the copies, one path a line, for the owner to run.
const quote = (text) => `'${String(text).replaceAll("'", "'\\''")}'`;
const deletionLines = (made) => made.map((copy) => `rm -rf -- ${quote(path.resolve(copy.dir))}`);
export const deletionBlock = (notes) => {
  const record = path.join(notes ?? "", RECORD);
  const kept = existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : {};
  if (!kept.awaiting_deletion) throw new Error(`no copies in ${record} wait for the owner`);
  return ["```bash", ...kept.awaiting_deletion.command, "```"].join("\n");
};

// Copy what the builders asked into `into`, then hand the owner the command that deletes the copies
// the notes name, and only those; the notes say they wait for him. Only a test, in temporary
// folders, deletes them here, and only when it says so.
export function removeCopies({ notes, into, deleteForTestOk = false }) {
  const record = path.join(notes ?? "", RECORD);
  if (!notes || !existsSync(record)) throw new Error(`no copies are recorded in ${record}`);
  if (!into) throw new Error("--into names the file of the run's record that keeps the questions");
  const kept = JSON.parse(readFileSync(record, "utf8"));
  const { root, made } = kept;
  if (kept.awaiting_deletion) {
    throw new Error(
      `the copies of ${record} were handed over on ${kept.awaiting_deletion.since}: they are waiting for the owner to delete them`,
    );
  }
  for (const copy of made) {
    if (!madeByThisRun(copy, root)) {
      throw new Error(
        `${copy.dir} is not a copy this run made (a workbench folder directly under ${root}, not a link, its own repository, holding ${copy.base}, with the run's mark): nothing is removed`,
      );
    }
  }
  const asked = made.flatMap(askedIn);
  const leak = leakProblem(made, asked);
  if (leak) throw new Error(leak);
  mkdirSync(path.dirname(into), { recursive: true });
  writeFileSync(into, `${JSON.stringify(asked, null, 2)}\n`);
  if (deleteForTestOk) {
    for (const copy of made) rmSync(copy.dir, { recursive: true, force: true });
    rmSync(record);
    return asked;
  }
  const since = new Date().toISOString().slice(0, 10);
  const waiting = { since, by: "owner", command: deletionLines(made) };
  writeFileSync(record, `${JSON.stringify({ ...kept, awaiting_deletion: waiting }, null, 2)}\n`);
  return asked;
}
