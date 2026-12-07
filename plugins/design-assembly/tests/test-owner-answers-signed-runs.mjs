// Which runs of continuous integration judge the signed layer, and what git may not swap under them
// (spec 0031, item 28.2; the sixth review of PR 310). A run with no pull request's base branch is
// judged only on the default branch itself: a review, a comment, a deployment, a merge queue or a
// run started by hand on a pull request's merge commit is red, as a push of another branch is. A
// merge commit's history no longer hides a branch with the keys from a base that never held them.
// And git reads the base as it is: a replacement object (refs/replace/) or a graft never stands for
// the main branch's commit.
//
// The keys are throwaway ones made in the test's own folder (tests/helpers/signed-repo.mjs), and
// the commands run with no ssh-agent.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env } from "node:process";
import { after, test } from "node:test";

import {
  ANSWER_SPACE,
  ANSWERS,
  answer,
  cleanup,
  commitAll,
  DAY,
  git,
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
} from "./helpers/signed-repo.mjs";
import { ciSheet, eventSheet, pullRequests, run } from "./helpers/pull-request.mjs";

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-runs-"));
after(() => {
  rmSync(scratch, { recursive: true, force: true });
  cleanup();
});

const FIRST = `${ANSWERS}/${DAY}-1.json`;
const { folder, pullRequest, pushOf } = pullRequests(scratch);
const RED_RUN = /the signed layer is checked on the pull request run/;
const forgeSignature = (dir) =>
  put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));

// The remote: HEAD on `head`, the pull request of `from` into `into` merged under refs/pull/1/merge.
function hostedPull(dir, { head, from, into }) {
  const bare = path.join(folder("host"), "acme", "shop.git");
  run("clone", "--quiet", "--bare", dir, bare);
  run("-C", bare, "symbolic-ref", "HEAD", `refs/heads/${head}`);
  const merging = folder("merging");
  run("clone", "--quiet", bare, merging);
  run("-C", merging, "checkout", "--quiet", into);
  const who = ["-c", "user.name=Host", "-c", "user.email=host@example.com"];
  run("-C", merging, ...who, "merge", "--quiet", "--no-ff", "--no-edit", `origin/${from}`);
  run("-C", merging, "push", "--quiet", "origin", "HEAD:refs/pull/1/merge");
  return bare;
}

// The default branch develop, which never held keys; the owner's keys on main; an answer signed by
// the agent's key committed on develop itself, and the pull request of develop into main.
function developIntoMain() {
  const dir = sample();
  git(dir, "checkout", "--quiet", "main");
  git(dir, "branch", "develop");
  keysOnMain(dir);
  git(dir, "checkout", "--quiet", "develop");
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  forgeSignature(dir);
  commitAll(dir, "an answer the agent signed, on develop itself");
  return hostedPull(dir, { head: "develop", from: "develop", into: "main" });
}

const EVENTS = [
  "pull_request_review",
  "pull_request_review_comment",
  "deployment",
  "merge_group",
  "workflow_dispatch",
];

for (const event of EVENTS) {
  test(
    `a ${event} run on a pull request's merge commit, with no base branch named, is red`,
    SIGNS,
    () => {
      const bare = developIntoMain();
      for (const full of [false, true]) {
        const how = full ? "in full" : "at depth 1";
        const said = eventSheet(pullRequest(bare, { full }), { event, ref: "refs/pull/1/merge" });
        assert.match(said ?? "", RED_RUN, how);
      }
    },
  );
}

test(
  "a review's run reads the pull request's base branch from the run's event, as GITHUB_BASE_REF",
  SIGNS,
  () => {
    const bare = developIntoMain();
    const eventPath = path.join(folder("event"), "event.json");
    mkdirSync(path.dirname(eventPath), { recursive: true });
    writeFileSync(eventPath, JSON.stringify({ pull_request: { base: { ref: "main" } } }));
    for (const full of [false, true]) {
      const said = eventSheet(pullRequest(bare, { full }), {
        event: "pull_request_review",
        ref: "refs/pull/1/merge",
        eventPath,
      });
      assert.match(
        said ?? "",
        /not signed by|repo is not named|design\/owner-keys/,
        full ? "in full" : "at depth 1",
      );
      assert.doesNotMatch(said ?? "", RED_RUN);
    }
  },
);

test(
  "a merge commit's history never hides the keys of another branch from a base that never held them",
  SIGNS,
  () => {
    // On a person's machine, with the merge commit checked out and develop the default branch.
    const said = ciSheet(pullRequest(developIntoMain(), { full: true }), null);
    assert.match(
      said ?? "",
      /develop, the default branch of origin, has never held design\/owner-keys/,
    );
  },
);

test(
  "a run of a push of the default branch, with the owner's answers on it, stays green",
  SIGNS,
  () => {
    const dir = sample();
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "-b", "feat");
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    commitAll(dir, "the owner's answer");
    git(dir, "checkout", "--quiet", "main");
    run(
      "-C",
      dir,
      "-c",
      "user.name=Owner",
      "-c",
      "user.email=owner@example.com",
      "merge",
      "--quiet",
      "--no-ff",
      "--no-edit",
      "feat",
    );
    const bare = hostedPull(dir, { head: "main", from: "feat", into: "main" });
    for (const full of [false, true]) {
      assert.equal(
        ciSheet(pushOf(bare, "main", { full }), null, { pushed: "main" }),
        null,
        full ? "in full" : "at depth 1",
      );
    }
  },
);

test(
  "a replacement of the main branch's commit with the agent's keys never stands for it",
  SIGNS,
  () => {
    const dir = sample();
    keysOnMain(dir);
    const owners = run("-C", dir, "rev-parse", "main").trim();
    git(dir, "checkout", "--quiet", "-b", "feat");
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    const agents = keysText([["Owner", "agent"]]);
    const agentsSig = signed(agents, KEY.agent, KEYS_SPACE);
    put(dir, KEYS, agents);
    put(dir, KEYS_SIG, agentsSig);
    forgeSignature(dir);
    commitAll(dir, "the keys as the replacement has them, and an answer the agent signed");
    const bare = hostedPull(dir, { head: "main", from: "feat", into: "main" });
    // The agent's replacement for the owner's commit: the same parent, the agent's keys.
    const making = folder("replacing");
    run("clone", "--quiet", bare, making);
    run("-C", making, "checkout", "--quiet", "--detach", owners);
    put(making, KEYS, agents);
    put(making, KEYS_SIG, agentsSig);
    run("-C", making, "add", "-A");
    const tree = run("-C", making, "write-tree").trim();
    const made = spawnSync(
      "git",
      ["-C", making, "commit-tree", tree, "-p", `${owners}^`, "-m", "The owner's keys"],
      {
        encoding: "utf8",
        env: {
          ...env,
          GIT_AUTHOR_NAME: "A",
          GIT_AUTHOR_EMAIL: "a@example.com",
          GIT_COMMITTER_NAME: "A",
          GIT_COMMITTER_EMAIL: "a@example.com",
        },
      },
    );
    run("-C", making, "push", "--quiet", "origin", `${made.stdout.trim()}:refs/replace/${owners}`);
    const ci = pullRequest(bare, { full: true });
    run("-C", ci, "fetch", "--quiet", "origin", "+refs/replace/*:refs/replace/*");
    assert.notEqual(ciSheet(ci, "main"), null, "the replacement in the checkout");
    // A graft file that makes the owner's commit a root: still the owner's commit.
    const grafted = pullRequest(bare, { full: true });
    writeFileSync(path.join(grafted, ".git", "info", "grafts"), `${owners}\n`);
    assert.notEqual(ciSheet(grafted, "main"), null, "a graft in the checkout");
    assert.notEqual(sheet(dir), null, "on the branch");
  },
);
