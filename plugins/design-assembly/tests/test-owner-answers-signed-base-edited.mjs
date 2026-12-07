// The keys come from the default branch only, whatever the pull request's base is (spec 0031, item
// 28.2; the final review of PR 310). The person who opens a pull request can edit its base at any
// time: pointed at a branch that holds the agent's keys, a run with that base would judge the
// agent's answers by the agent's keys, and editing the base back starts no run of the default
// pull_request types. The pull request's base still says what the branch changed; the keys, and
// whether the signed layer is on, are read on the default branch. A base other than the default
// branch is taken only where its keys and their signature are the default branch's, byte for byte.
// And what such a base carries that the default branch does not, a file of
// answers or the owner's words, is judged as the branch's own, as if the base were the default
// branch: a pull request needs no run of the edited type to keep an answer the agent signed, put on
// a base first, out (the review of PR 310 at 05537bd).
//
// The keys are throwaway ones made in the test's own folder (tests/helpers/signed-repo.mjs), and
// the commands run with no ssh-agent.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
  KEY,
  KEYS,
  KEYS_SIG,
  keysOnMain,
  keysText,
  KEYS_SPACE,
  put,
  read,
  sample,
  signed,
  SIGNS,
} from "./helpers/signed-repo.mjs";
import { ciSheet, eventSheet, pullRequests } from "./helpers/pull-request.mjs";

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-base-edited-"));
after(() => {
  rmSync(scratch, { recursive: true, force: true });
  cleanup();
});

const FIRST = `${ANSWERS}/${DAY}-1.json`;
const { folder, hosted, pullRequest } = pullRequests(scratch);
const KEYS_ON_DEFAULT = /the keys are read on the default branch only/;
const DEPTHS = [false, true];
const depth = (full) => (full ? "in full" : "at depth 1");

// The owner's keys on main, the default branch; `stage`, main with `onStage` done on it; and
// `feat`, cut from main, with an answer, signed by the agent's key where `forged`.
function stageAndFeat({ onStage, forged }) {
  const dir = sample();
  keysOnMain(dir);
  git(dir, "checkout", "--quiet", "-b", "stage");
  onStage(dir);
  commitAll(dir, "stage");
  git(dir, "checkout", "--quiet", "main");
  git(dir, "checkout", "--quiet", "-b", "feat");
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  if (forged) put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));
  commitAll(dir, "an answer");
  return dir;
}
// The agent's own keys, signed by the agent's key, on stage.
function agentsKeys(dir) {
  const text = keysText([["Owner", "agent"]]);
  put(dir, KEYS, text);
  put(dir, KEYS_SIG, signed(text, KEY.agent, KEYS_SPACE));
}
const anotherFile = (dir) => put(dir, "notes.md", "# Stage\n");

// The file of a pull_request_review run's event, its base `base`.
function reviewEvent(base) {
  const file = path.join(folder("event"), "event.json");
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ pull_request: { base: { ref: base } } }));
  return file;
}

test(
  "a base edited to a branch with the agent's keys never judges the answers by them",
  SIGNS,
  () => {
    const dir = stageAndFeat({ onStage: agentsKeys, forged: true });
    const intoMain = hosted(dir, { head: "main", base: "main" });
    const intoStage = hosted(dir, { head: "main", base: "stage" });
    for (const full of DEPTHS) {
      assert.notEqual(ciSheet(pullRequest(intoMain, { full }), "main"), null, depth(full));
      const said = ciSheet(pullRequest(intoStage, { full }), "stage") ?? "";
      assert.match(said, KEYS_ON_DEFAULT, `${depth(full)}: synchronize, base stage`);
      assert.match(said, /stage/, depth(full));
    }
  },
);

test("a review's run with the base edited to a branch with the agent's keys is red", SIGNS, () => {
  const dir = stageAndFeat({ onStage: agentsKeys, forged: true });
  const intoStage = hosted(dir, { head: "main", base: "stage" });
  const eventPath = reviewEvent("stage");
  for (const full of DEPTHS) {
    const said = eventSheet(pullRequest(intoStage, { full }), {
      event: "pull_request_review",
      ref: "refs/pull/1/merge",
      eventPath,
    });
    assert.match(said ?? "", KEYS_ON_DEFAULT, depth(full));
  }
});

test(
  "a pull request into a base other than the default branch, with its keys byte for byte, stays green",
  SIGNS,
  () => {
    const dir = stageAndFeat({ onStage: anotherFile, forged: false });
    const intoStage = hosted(dir, { head: "main", base: "stage" });
    for (const full of DEPTHS) {
      assert.equal(ciSheet(pullRequest(intoStage, { full }), "stage"), null, depth(full));
    }
  },
);

test(
  "a pull request into a base with keys, where the default branch holds none, is red",
  SIGNS,
  () => {
    // develop, the default branch, never held keys; main holds the owner's; feat answers for real.
    const dir = sample();
    git(dir, "checkout", "--quiet", "main");
    git(dir, "branch", "develop");
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "-b", "feat");
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    commitAll(dir, "the owner's answer");
    const intoMain = hosted(dir, { head: "develop", base: "main" });
    for (const full of DEPTHS) {
      const said = ciSheet(pullRequest(intoMain, { full }), "main") ?? "";
      assert.match(said, KEYS_ON_DEFAULT, depth(full));
      assert.match(said, /develop/, depth(full));
    }
  },
);

// The owner's keys on main, the default branch; `stage`, main with an answer on it, signed by the
// agent's key where `forged`, or with only the words the answer wrote where `wordsOnly`; and `feat`,
// stage with a change that is no answer.
function answerOnStage({ forged = false, wordsOnly = false }) {
  const dir = sample();
  keysOnMain(dir);
  git(dir, "checkout", "--quiet", "-b", "stage");
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  if (forged) put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));
  if (wordsOnly) {
    rmSync(path.join(dir, FIRST));
    rmSync(path.join(dir, `${FIRST}.sig`));
  }
  commitAll(dir, "an answer on stage");
  git(dir, "checkout", "--quiet", "-b", "feat");
  put(dir, "notes.md", "# A change that is no answer\n");
  commitAll(dir, "a change that is no answer");
  return hosted(dir, { head: "main", base: "stage" });
}

test(
  "an answer the agent signed, put on a base other than the default branch first, is still red",
  SIGNS,
  () => {
    const intoStage = answerOnStage({ forged: true });
    for (const full of DEPTHS) {
      const said = ciSheet(pullRequest(intoStage, { full }), "stage") ?? "";
      assert.match(said, /not signed by/, depth(full));
      assert.match(said, new RegExp(FIRST.replace(/[.]/g, "\\.")), depth(full));
    }
  },
);

test(
  "the owner's words put on a base other than the default branch with no answer are still red",
  SIGNS,
  () => {
    const intoStage = answerOnStage({ wordsOnly: true });
    for (const full of DEPTHS) {
      assert.notEqual(ciSheet(pullRequest(intoStage, { full }), "stage"), null, depth(full));
    }
  },
);

test("the owner's own answers on a base other than the default branch stay green", SIGNS, () => {
  const intoStage = answerOnStage({});
  for (const full of DEPTHS) {
    assert.equal(ciSheet(pullRequest(intoStage, { full }), "stage"), null, depth(full));
  }
});
