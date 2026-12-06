// What the independent review of item 27.1 found in the setup's way in and way out (spec 0030,
// criteria 4, 5 and 6), each held here: init --abandon and --finish from a folder inside the
// repository; a hook of the repository that refuses the setup's commit, or changes its files as it
// is made; a retry after a red check; the guard's resets after the setup's commit; the lines of
// the commit's message; «giữ» on the cards of the colour roles; and what --check and --registry
// take. Every repository is a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";

import { cleanup as cleanupFamily } from "./helpers/core-family.mjs";
import { cleanupFoundation } from "./helpers/foundation-repo.mjs";
import {
  CHECK,
  cleanupFixed,
  commitOf,
  DAY,
  GIT_ENV,
  gitOf,
  init,
  OWNER,
  pretty,
  put,
  run,
  SAMPLES,
  SCRIPTS,
  scratch,
  sourceOf,
  text,
  twoClones,
} from "./helpers/fixed-result.mjs";

after(cleanupFixed);
after(cleanupFoundation);
after(cleanupFamily);

const SAMPLE = SAMPLES["an empty floor, no one there"];
const SETUP_BRANCH = "design-assembly/setup";
const GUARD = path.join(SCRIPTS, "setup-guard.mjs");
const status = (dir) => JSON.parse(run("status.mjs", ["--target", dir, "--json"]).stdout).setup;
const branchOf = (dir) => gitOf(dir)("rev-parse", "--abbrev-ref", "HEAD").stdout.trim();
const hasBranch = (dir, name) =>
  gitOf(dir)("rev-parse", "--verify", "--quiet", `refs/heads/${name}`).status === 0;
const porcelain = (dir) => gitOf(dir)("status", "--porcelain").stdout;
// The hook as Claude Code calls it: the input on stdin, the reason on stderr with 2.
const hook = (dir, input) =>
  spawnSync(execPath, [GUARD, "--hook"], {
    encoding: "utf8",
    input: JSON.stringify({ cwd: dir, ...input }),
    env: { ...env, ...GIT_ENV },
  });
const bash = (command) => ({ tool_name: "Bash", tool_input: { command } });
// A hook of git in a copy, written as a shell script.
function gitHook(dir, name, body) {
  mkdirSync(path.join(dir, ".git/hooks"), { recursive: true });
  writeFileSync(path.join(dir, ".git/hooks", name), `#!/bin/sh\n${body}\n`);
  chmodSync(path.join(dir, ".git/hooks", name), 0o755);
}
const copies = (count) => {
  const made = [];
  while (made.length < count) made.push(...twoClones(sourceOf(SAMPLE), SAMPLE.prepare));
  return made.slice(0, count);
};

// ---- the way out from a folder inside the repository ----------------------------------------------

test("init --abandon and --finish from a folder inside the repository refuse and name the root", () => {
  const [dir] = copies(1);
  assert.notEqual(init(dir, ["--starter", ...CHECK]).status, 2);
  const changed = porcelain(dir);
  const inside = path.join(dir, "src");
  for (const args of [["--abandon"], ["--abandon", "--dry-run"], ["--finish"]]) {
    const ran = init(inside, args);
    assert.equal(ran.status, 2, `${args.join(" ")}: ${ran.stdout}`);
    assert.ok(ran.stderr.includes(`--target ${dir}`), ran.stderr);
  }
  assert.equal(porcelain(dir), changed, "a call from inside changed a file");
  assert.ok(existsSync(path.join(dir, "src/index.css")));
  // The guard's way out names the root, wherever the session stands.
  const said = hook(inside, bash("git commit -m 'chore: by hand'"));
  assert.equal(said.status, 2);
  assert.ok(said.stderr.includes(`--abandon --target ${dir}`), said.stderr);
  const out = init(dir, ["--abandon"]);
  assert.equal(out.status, 0, out.stderr);
  assert.equal(porcelain(dir), "");
});

// ---- a hook of the repository refuses the setup's commit ------------------------------------------

test("a hook that refuses the setup's commit leaves the setup open where it started, and the way out still works", () => {
  const [refused, died] = copies(2);
  const git = gitOf(refused);
  put(refused, ".gitignore", `${text(refused, ".gitignore")}.claude/settings.json\n`);
  assert.equal(git("commit", "-qam", "chore: the settings ignored").status, 0);
  const settings = pretty({ env: { KEEP: "1" } });
  put(refused, ".claude/settings.json", settings);
  gitHook(refused, "commit-msg", "echo 'commitlint: a line of the body is too long' >&2\nexit 1");
  assert.notEqual(init(refused, ["--starter", ...CHECK]).status, 2);
  const finished = init(refused, ["--finish"]);
  assert.equal(finished.status, 2, finished.stdout);
  assert.match(finished.stderr, /commitlint/);
  assert.equal(branchOf(refused), "main");
  assert.equal(hasBranch(refused, SETUP_BRANCH), false, "the setup's branch was left behind");
  assert.equal(status(refused).journal, "open");
  const out = init(refused, ["--abandon"]);
  assert.equal(out.status, 0, out.stderr);
  assert.equal(text(refused, ".claude/settings.json"), settings);
  assert.equal(porcelain(refused), "");

  // A session that died between making the setup's branch and the commit: still open, and the
  // way out goes back to where the setup started.
  assert.notEqual(init(died, ["--starter", ...CHECK]).status, 2);
  assert.equal(gitOf(died)("checkout", "--quiet", "-b", SETUP_BRANCH).status, 0);
  assert.equal(status(died).journal, "open");
  const back = init(died, ["--abandon"]);
  assert.equal(back.status, 0, back.stderr);
  assert.equal(branchOf(died), "main");
  assert.equal(hasBranch(died, SETUP_BRANCH), false);
  assert.equal(porcelain(died), "");
});

// ---- a hook of the repository changes the setup's files as the commit is made ---------------------

test("a hook that changes the setup's files as the commit is made leaves no commit that does not hold its tree", () => {
  const [changing, settling] = copies(2);
  // A hook that changes the blueprint each time: no commit is left, and the setup stays open.
  gitHook(
    changing,
    "pre-commit",
    "printf '\\n' >> design/blueprint.json && git add design/blueprint.json",
  );
  const base = gitOf(changing)("rev-parse", "HEAD").stdout.trim();
  const once = init(changing, ["--starter", ...CHECK, "--finish"]);
  assert.equal(once.status, 2, once.stdout);
  assert.match(once.stderr, /design\/blueprint\.json/);
  assert.match(once.stderr, /init(\.mjs)? --abandon/);
  assert.equal(gitOf(changing)("rev-parse", "HEAD").stdout.trim(), base);
  assert.equal(status(changing).journal, "open");

  // A hook that settles the file (a formatter): run again, the commit holds the tree it says.
  const settle =
    "node -e \"const fs=require('fs');const f='design/blueprint.json';fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/\\n*$/,'\\n\\n'))\" && git add design/blueprint.json";
  gitHook(settling, "pre-commit", settle);
  assert.equal(init(settling, ["--starter", ...CHECK, "--finish"]).status, 2);
  const again = init(settling, ["--finish"]);
  assert.notEqual(again.status, 2, again.stderr);
  assert.equal(status(settling).state, "kept");
  const made = commitOf(settling);
  assert.match(made.message, new RegExp(`^Design-Assembly-Tree: ${made.tree}$`, "m"));
});

// ---- a retry after a red check --------------------------------------------------------------------

test("--finish again after a red check is not stopped by what the check wrote", () => {
  const [dir] = copies(1);
  const flag = path.join(scratch("flag"), "red");
  const check = `mkdir -p test-results && node -e "require('fs').writeFileSync('test-results/'+Date.now()+Math.random()+'.txt','x')" && test ! -f ${flag}`;
  assert.notEqual(init(dir, ["--starter", "--check", check]).status, 2);
  writeFileSync(flag, "red\n");
  const red = init(dir, ["--finish"]);
  assert.equal(red.status, 2, red.stdout);
  assert.match(red.stderr, /\bred: /);
  rmSync(flag);
  const green = init(dir, ["--finish"]);
  assert.notEqual(green.status, 2, green.stderr);
  assert.equal(status(dir).state, "kept");
  assert.equal(
    gitOf(dir)("ls-tree", "-r", "--name-only", "HEAD", "test-results").stdout,
    "",
    "what the check wrote was committed",
  );
});

// ---- the guard's resets after the setup's commit --------------------------------------------------

test("after the setup's commit the guard stops only a reset that moves HEAD", () => {
  const [dir] = copies(1);
  assert.notEqual(init(dir, ["--starter", ...CHECK, "--finish"]).status, 2);
  const parent = gitOf(dir)("rev-parse", "HEAD^").stdout.trim();
  for (const command of [
    "git reset",
    "git reset -q",
    "git reset HEAD",
    "git reset HEAD src/index.css",
    "git reset -- src/index.css",
    "git reset --hard",
    "git reset --hard HEAD",
    "git reset src/index.css",
    `git reset ${parent} -- src/index.css`,
  ]) {
    const said = hook(dir, bash(command));
    assert.equal(said.status, 0, `${command}: ${said.stderr}`);
  }
  for (const command of [
    "git reset --hard HEAD~1",
    "git reset --soft HEAD^",
    `git reset ${parent}`,
    "git status && git reset --keep HEAD~1",
  ]) {
    const said = hook(dir, bash(command));
    assert.equal(said.status, 2, `${command} was let through`);
    assert.match(said.stderr, /init\.mjs --abandon --target /);
  }
});

// ---- the lines of the setup's commit ---------------------------------------------------------------

test("every line of the setup's commit message fits a common commit linter", () => {
  const [dir] = copies(1);
  const parts = Array.from({ length: 12 }, (_, index) => `node -e ${index}`).join(" && ");
  const ran = init(dir, ["--starter", "--check", parts, "--finish"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  const long = commitOf(dir)
    .message.split("\n")
    .filter((line) => line.length > 100);
  assert.deepEqual(long, []);
});

// ---- «giữ» on the cards of the colour roles --------------------------------------------------------

// The setup of a floor with a person there, and the owner's answers from a file.
function setUp(dir) {
  assert.notEqual(init(dir, [...CHECK]).status, 2);
  return dir;
}
function answering(dir, lines, on) {
  const file = path.join(scratch("answers"), "answers.txt");
  writeFileSync(file, lines.map((line) => `${line}\n`).join(""));
  return run("decide.mjs", ["--target", dir, "--answers", file, "--by", OWNER, "--on", on]);
}
const foundationsOf = (dir) => JSON.parse(text(dir, "design/blueprint.json")).layers.foundations;

test("«giữ» on the neutral and status cards writes the value each recommends", () => {
  const person = SAMPLES["an empty floor, a person there"];
  const dir = setUp(twoClones(sourceOf(person), person.prepare)[0]);
  const kept = answering(dir, ["color-roles-neutral giữ", "color-roles-status giữ"], DAY);
  assert.notEqual(kept.status, 2, kept.stderr);
  const foundations = foundationsOf(dir);
  assert.equal(foundations.roles["color-roles-neutral"].source, "formula");
  assert.equal(foundations.roles["color-roles-status"].source, "formula");
  assert.equal(foundations.choice.neutral_family, "grey");
  assert.deepEqual(foundations.choice.status_tones, ["error"]);
});

test("«giữ» answered on a day before the recommendation was given keeps nothing", () => {
  const person = SAMPLES["an empty floor, a person there"];
  const dir = setUp(twoClones(sourceOf(person), person.prepare)[0]);
  const before = text(dir, "design/blueprint.json");
  const old = answering(dir, ["color-roles-neutral giữ"], "2026-11-21");
  assert.equal(old.status, 2, old.stdout);
  assert.match(old.stderr, /color-roles-neutral takes formula or floor/);
  assert.equal(text(dir, "design/blueprint.json"), before);
});

// ---- what --check and --registry take -------------------------------------------------------------

test("--check refuses a part that changes the folder, and --registry an address with a secret", () => {
  const [dir] = copies(1);
  for (const args of [
    ["--check", "cd src && node -e 0"],
    ["--check", "node -e 0 && cd src"],
    ["--registry", "@reui=https://user:secret@reui.io/r/{name}.json"],
    ["--registry", "@reui=https://reui.io/r/{name}.json?token=secret"],
  ]) {
    const ran = init(dir, ["--starter", ...(args[0] === "--check" ? [] : CHECK), ...args]);
    assert.equal(ran.status, 2, `${args.join(" ")}: ${ran.stdout}`);
    assert.equal(ran.stderr.includes("secret"), false, ran.stderr);
    assert.equal(porcelain(dir), "", `${args.join(" ")} wrote a file`);
  }
});

// ---- only the commit this run made is taken back --------------------------------------------------

test("a person's own commits stay on the branch when a hook changes the setup's files", () => {
  const [stale, after] = copies(2);
  // The person commits on top in their own terminal, where no guard is: the journal is stale, and
  // --finish refuses before it commits anything.
  const git = gitOf(stale);
  assert.equal(git("checkout", "--quiet", "-b", "work").status, 0);
  assert.notEqual(init(stale, ["--starter", ...CHECK]).status, 2);
  put(stale, "mine.md", "my work\n");
  assert.equal(git("add", "mine.md").status, 0);
  assert.equal(git("commit", "-qm", "docs: my work").status, 0);
  const mine = git("rev-parse", "HEAD").stdout.trim();
  gitHook(
    stale,
    "pre-commit",
    "printf '\\n' >> design/blueprint.json && git add design/blueprint.json",
  );
  const refused = init(stale, ["--finish"]);
  assert.equal(refused.status, 2, refused.stdout);
  assert.match(refused.stderr, /stale/);
  assert.equal(git("rev-parse", "work").stdout.trim(), mine, "the person's commit left the branch");
  assert.equal(git("status", "--porcelain", "mine.md").stdout, "");

  // A hook that commits after the setup's commit: HEAD is not the commit this run made, so
  // nothing moves, and the hook's commit stays on the branch.
  const other = gitOf(after);
  assert.equal(other("checkout", "--quiet", "-b", "work").status, 0);
  gitHook(
    after,
    "pre-commit",
    "printf '\\n' >> design/blueprint.json && git add design/blueprint.json",
  );
  gitHook(
    after,
    "post-commit",
    "[ -f .git/once ] && exit 0\ntouch .git/once\necho later > later.md && git add later.md && git commit -qm 'docs: later'",
  );
  const ran = init(after, ["--starter", ...CHECK, "--finish"]);
  assert.equal(ran.status, 2, ran.stdout);
  assert.equal(other("log", "-1", "--format=%s", "work").stdout.trim(), "docs: later");
  assert.match(other("log", "-1", "--format=%B", "work^").stdout, /^Design-Assembly-Tree: /m);
});
