// The base branch the signed layer compares with is exactly one ref, which no branch can steer
// (spec 0031, item 28.2; the fourth review of PR 310): the pull request's base branch the hosting
// service names (GITHUB_BASE_REF), else the remote's default branch, else none, and then a
// repository that shows the signed layer is red. Never a choice among main and master by name, by
// fork point or by who holds keys: an agent that pushes a branch named main or master of its own,
// with its keys or with none, gets no forged answer past the gate. Each case is read on the
// branch, and as continuous integration checks a pull request out: the merge commit, detached, no
// origin/HEAD, at depth 1 and in full, with GITHUB_BASE_REF and without.
//
// The keys are throwaway ones made in the test's own folder (tests/helpers/signed-repo.mjs), and
// the commands run with no ssh-agent.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import {
  ANSWER_SPACE,
  ANSWERS,
  answer,
  cleanup,
  commitAll,
  DAY,
  git,
  keepOriginHead,
  KEY,
  KEYS,
  KEYS_SIG,
  keysOnMain,
  keysText,
  KEYS_SPACE,
  put,
  read,
  sample,
  sheet,
  signed,
  SIGNS,
  THEME_FILE,
} from "./helpers/signed-repo.mjs";
import { ciSheet, pullRequests, run } from "./helpers/pull-request.mjs";

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-base-ref-"));
after(() => {
  rmSync(scratch, { recursive: true, force: true });
  cleanup();
});

const FIRST = `${ANSWERS}/${DAY}-1.json`;
const { hosted, pullRequest } = pullRequests(scratch);

// The keys of the person Owner, with the key of `who` (owner or agent), signed by that key.
function keysBy(dir, who) {
  const text = keysText([["Owner", who]]);
  put(dir, KEYS, text);
  put(dir, KEYS_SIG, signed(text, KEY[who], KEYS_SPACE));
}
// The owner's answer, made by decide on a branch cut from `base`, then carried to the branch
// checked out: what an agent copies onto a branch of its own.
function carryOwnersAnswer(dir, base) {
  const here = git(dir, "branch", "--show-current").trim();
  git(dir, "checkout", "--quiet", "-b", "answered", base);
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  commitAll(dir, "the owner's answer");
  git(dir, "checkout", "--quiet", here);
  const files = run("-C", dir, "diff", "--name-only", base, "answered").trim().split("\n");
  git(dir, "checkout", "answered", "--", ...files);
  git(dir, "branch", "--quiet", "-D", "answered");
}
const forgeSignature = (dir) =>
  put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));
const dropSignature = (dir) => rmSync(path.join(dir, `${FIRST}.sig`));

// Red for what the branch writes against a base branch git knows, never because git cannot tell
// the base. Without GITHUB_BASE_REF the base is the default branch, and keys kept only on another
// branch are red as unsupported (d0187).
function redOnTheBase(said, how) {
  assert.ok(said, `${how}: the gate takes it`);
  assert.doesNotMatch(said, /cannot tell the base branch/, how);
  assert.match(said, /design\/owner-keys|not signed by/, how);
}

// Each way continuous integration reads the pull request: depth 1 and in full, with
// GITHUB_BASE_REF naming `base` and without it.
function everyCheckout(bare, base) {
  const ways = [];
  for (const full of [false, true]) {
    for (const baseRef of [base, null]) {
      const how = `${full ? "in full" : "at depth 1"}, ${baseRef ?? "no"} GITHUB_BASE_REF`;
      ways.push({ how, sheet: () => ciSheet(pullRequest(bare, { full }), baseRef) });
    }
  }
  return ways;
}

for (const variant of ["its own keys", "no keys"]) {
  test(
    `an agent's branch named master off main, with ${variant}: a forged answer is red`,
    SIGNS,
    () => {
      const dir = sample();
      keysOnMain(dir);
      git(dir, "checkout", "--quiet", "-b", "master");
      if (variant === "no keys") {
        rmSync(path.join(dir, KEYS));
        rmSync(path.join(dir, KEYS_SIG));
      } else keysBy(dir, "agent");
      commitAll(dir, `master, ${variant}`);
      git(dir, "checkout", "--quiet", "-b", "feat");
      carryOwnersAnswer(dir, "main");
      if (variant === "no keys") dropSignature(dir);
      else forgeSignature(dir);
      commitAll(dir, "the forged answer");
      redOnTheBase(sheet(dir), "on the branch");
      for (const way of everyCheckout(hosted(dir, { head: "main" }), "main")) {
        redOnTheBase(way.sheet(), way.how);
      }
    },
  );
}

// The default branch `home`, the owner's keys on `real`, and a branch `fake` the agent pushes with
// its own keys, the pull request of feat (off fake) into `real` with an answer the agent signed.
function agentsBranch({ home, real, fake }) {
  const dir = sample();
  git(dir, "checkout", "--quiet", "main");
  if (home !== real) {
    git(dir, "checkout", "--quiet", "-b", home);
    git(dir, "rm", "--quiet", THEME_FILE);
    commitAll(dir, `${home}, with no design/theme.json and no keys`);
  }
  keysOnMain(dir);
  if (real !== "main") {
    git(dir, "branch", "-m", "main", real);
    keepOriginHead(dir, real);
  }
  git(dir, "checkout", "--quiet", "-b", fake, real);
  keysBy(dir, "agent");
  commitAll(dir, "the agent's keys");
  git(dir, "checkout", "--quiet", "-b", "feat");
  carryOwnersAnswer(dir, real);
  forgeSignature(dir);
  commitAll(dir, "the answer the agent signed");
  return dir;
}

for (const [label, shape] of [
  [
    "the default branch develop without keys, the keys on master, the agent's main",
    { home: "develop", real: "master", fake: "main" },
  ],
  [
    "the default branch main with the keys, the agent's master",
    { home: "main", real: "main", fake: "master" },
  ],
  [
    "the default branch develop without keys, the keys on main, the agent's master",
    { home: "develop", real: "main", fake: "master" },
  ],
]) {
  test(`${label}: an answer the agent signed is red`, SIGNS, () => {
    const dir = agentsBranch(shape);
    redOnTheBase(sheet(dir), "on the branch");
    const bare = hosted(dir, { head: shape.home, base: shape.real });
    for (const way of everyCheckout(bare, shape.real)) redOnTheBase(way.sheet(), way.how);
  });
}

test(
  "GITHUB_BASE_REF on the keyed branch while the remote's HEAD, with no keys, is another: red, the keys are read on the default branch only",
  SIGNS,
  () => {
    const build = (forge) => {
      const dir = sample();
      git(dir, "checkout", "--quiet", "main");
      git(dir, "checkout", "--quiet", "-b", "develop");
      git(dir, "rm", "--quiet", THEME_FILE);
      commitAll(dir, "develop, with no design/theme.json and no keys");
      keysOnMain(dir);
      git(dir, "branch", "-m", "main", "master");
      keepOriginHead(dir, "master");
      git(dir, "checkout", "--quiet", "-b", "feat");
      const ran = answer(dir, ["source-color giữ"]);
      assert.notEqual(ran.status, 2, ran.stderr);
      if (forge) forgeSignature(dir);
      return hosted(dir, { head: "develop", base: "master" });
    };
    const honest = build(false);
    const forged = build(true);
    // The final review of PR 310: the keys and whether the signed layer is on come from the default
    // branch only, so keys kept on master alone are not taken, even for the owner's own answer.
    for (const full of [false, true]) {
      const how = full ? "in full" : "at depth 1";
      for (const [who, bare] of [
        ["the owner's", honest],
        ["the agent's", forged],
      ]) {
        const said = ciSheet(pullRequest(bare, { full }), "master") ?? "";
        assert.match(said, /the keys are read on the default branch only/, `${how}: ${who}`);
        assert.match(said, /develop, the default branch of origin/, `${how}: ${who}`);
      }
    }
  },
);

test(
  "keys the owner took away by a commit on the base: the default layer, and a base unknown says so",
  SIGNS,
  () => {
    const dir = sample();
    keysOnMain(dir);
    rmSync(path.join(dir, KEYS));
    rmSync(path.join(dir, KEYS_SIG));
    commitAll(dir, "the owner takes the keys away, on main itself");
    git(dir, "checkout", "--quiet", "-b", "feat");
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    commitAll(dir, "an answer of the default layer, unsigned");
    assert.equal(sheet(dir), null, "on the branch");
    for (const way of everyCheckout(hosted(dir, { head: "main" }), "main")) {
      assert.equal(way.sheet(), null, way.how);
    }
    // Where git cannot tell the base branch, the keys in the history are said as such.
    git(dir, "symbolic-ref", "--delete", "refs/remotes/origin/HEAD");
    const said = sheet(dir) ?? "";
    assert.match(said, /keys the owner took away since/);
    assert.match(said, /git remote set-head origin --auto/);
  },
);

test(
  "GITHUB_BASE_REF naming a branch that cannot be fetched is red, at depth 1 and in full",
  SIGNS,
  () => {
    const dir = sample();
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "-b", "feat");
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    const bare = hosted(dir, { head: "main" });
    for (const full of [false, true]) {
      const said = ciSheet(pullRequest(bare, { full }), "release") ?? "";
      assert.match(said, /could not fetch release/, full ? "in full" : "at depth 1");
    }
  },
);
