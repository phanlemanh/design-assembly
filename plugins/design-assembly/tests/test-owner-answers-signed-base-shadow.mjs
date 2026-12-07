// The one base branch is read by its full name, once, as a commit (spec 0031, item 28.2; the fifth
// review of PR 310): git takes a short name such as origin/main as a tag or a local branch of that
// name before the remote's branch, so a tag origin/main the agent pushes, which a checkout of
// continuous integration with its whole history fetches, or a local branch origin/main, would stand
// for the base. And a run of a push of a branch other than the default one is red where the signed
// layer shows: the signed layer is checked on the pull request's run.
//
// The keys are throwaway ones made in the test's own folder (tests/helpers/signed-repo.mjs), and
// the commands run with no ssh-agent.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { branchBase } from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  ANSWER_SPACE,
  ANSWERS,
  answer,
  cleanup,
  commitAll,
  DAY,
  git,
  KEY,
  keysOnMain,
  put,
  read,
  sample,
  sheet,
  signed,
  SIGNS,
} from "./helpers/signed-repo.mjs";
import { ciSheet, pullRequests, run } from "./helpers/pull-request.mjs";

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-base-shadow-"));
after(() => {
  rmSync(scratch, { recursive: true, force: true });
  cleanup();
});

const FIRST = `${ANSWERS}/${DAY}-1.json`;
const { folder, hosted, pullRequest, pushOf } = pullRequests(scratch);

// The owner's keys on main, and a branch feat with the owner's answer, signed by the agent's key
// or with no signature.
function forged(how) {
  const dir = sample();
  keysOnMain(dir);
  git(dir, "checkout", "--quiet", "-b", "feat");
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  if (how === "signed by the agent") {
    put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));
  } else rmSync(path.join(dir, `${FIRST}.sig`));
  commitAll(dir, `the owner's answer, ${how}`);
  return dir;
}

// Red for what the branch writes against the base branch, never because nothing could be compared.
function redOnTheBase(said, how) {
  assert.ok(said, `${how}: the gate takes it`);
  assert.doesNotMatch(said, /cannot be compared/, how);
  assert.match(said, /design\/owner-keys|sign/, how);
}

const FORGERIES = ["signed by the agent", "unsigned"];

for (const how of FORGERIES) {
  test(
    `a tag origin/main the agent pushes at its branch never stands for the base: an answer ${how} is red`,
    SIGNS,
    () => {
      const bare = hosted(forged(how), { head: "main" });
      run("-C", bare, "update-ref", "refs/tags/origin/main", "refs/heads/feat");
      const ci = pullRequest(bare, { full: true });
      assert.equal(
        run("-C", ci, "rev-parse", "refs/tags/origin/main").trim(),
        run("-C", bare, "rev-parse", "refs/heads/feat").trim(),
      );
      for (const baseRef of ["main", null]) {
        redOnTheBase(ciSheet(ci, baseRef), `in full, ${baseRef ?? "no"} GITHUB_BASE_REF`);
      }
      // The wall owner-calls and every other reader take the same base: the remote's main.
      const found = branchBase(ci);
      assert.equal(found.tip, run("-C", ci, "rev-parse", "refs/remotes/origin/main").trim());
      assert.equal(
        found.base,
        run("-C", ci, "merge-base", "HEAD", "refs/remotes/origin/main").trim(),
      );
    },
  );

  test(
    `a local branch origin/main at the branch never stands for the base: an answer ${how} is red`,
    SIGNS,
    () => {
      const bare = hosted(forged(how), { head: "main" });
      const clone = folder("clone");
      run("clone", "--quiet", bare, clone);
      run("-C", clone, "checkout", "--quiet", "-b", "feat", "origin/feat");
      run("-C", clone, "update-ref", "refs/heads/origin/main", "HEAD");
      redOnTheBase(sheet(clone), "a clone with a local branch origin/main");
    },
  );

  test(
    `a tag main never stands for the base: an answer ${how} is red, GITHUB_BASE_REF main and here`,
    SIGNS,
    () => {
      const dir = forged(how);
      git(dir, "tag", "main", "feat");
      redOnTheBase(sheet(dir), "on the branch, with a tag main");
      const bare = hosted(dir, { head: "main" });
      for (const full of [false, true]) {
        redOnTheBase(ciSheet(pullRequest(bare, { full }), "main"), full ? "in full" : "at depth 1");
      }
    },
  );
}

test("with no sign of the signed layer, a tag origin/main still never stands for the main branch", () => {
  const dir = sample();
  git(dir, "checkout", "--quiet", "-b", "feat");
  put(dir, "notes.txt", "a change of the branch\n");
  commitAll(dir, "a change of the branch");
  const bare = hosted(dir, { head: "main" });
  const clone = folder("clone-plain");
  run("clone", "--quiet", bare, clone);
  run("-C", clone, "checkout", "--quiet", "-b", "feat", "origin/feat");
  run("-C", clone, "tag", "origin/main", "HEAD");
  const found = branchBase(clone, { fetch: false });
  const left = run("-C", clone, "merge-base", "HEAD", "refs/remotes/origin/main").trim();
  assert.equal(found.base, left);
});

test(
  "a run of a push of a branch that is not the default one is red where the signed layer shows",
  SIGNS,
  () => {
    const dir = sample();
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "-b", "feat");
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    const bare = hosted(dir, { head: "main" });
    for (const full of [false, true]) {
      const how = full ? "in full" : "at depth 1";
      assert.match(
        ciSheet(pushOf(bare, "feat", { full }), null, { pushed: "feat" }) ?? "",
        /the signed layer is checked on the pull request run .*run push only on the default branch/,
        how,
      );
      assert.equal(
        ciSheet(pushOf(bare, "main", { full }), null, { pushed: "main" }),
        null,
        `${how}: main`,
      );
      assert.equal(ciSheet(pullRequest(bare, { full }), "main"), null, `${how}: the pull request`);
    }
  },
);
