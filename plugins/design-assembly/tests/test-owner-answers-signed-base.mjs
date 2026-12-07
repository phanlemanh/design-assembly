// The signed layer reads the owner's keys from the main branch, and a branch cannot choose which
// (spec 0031, item 28.2; the review of PR 310). The main branch the gate, decide and status compare
// with is named in design/theme.json as the main branch holds it, never as the branch writes it: a
// branch that names HEAD, itself, a commit or another branch is red. A branch cut before the keys
// reached the main branch is judged with the keys the main branch holds now, and decide signs there
// too. status says the layer and counts the signed answers as the gate reads them.
//
// The keys are throwaway ones made in the test's own folder (tests/helpers/signed-repo.mjs), and
// the commands run with no ssh-agent.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import {
  AGENT_HOME,
  ANSWER_SPACE,
  ANSWERS,
  answer,
  answersFiles,
  cleanup,
  commitAll,
  DAY,
  decide,
  git,
  json,
  KEY,
  KEYS,
  KEYS_SIG,
  keysOnMain,
  put,
  read,
  sample,
  sheet,
  signed,
  SIGNS,
  signedRepo,
  skAnswer,
  skRepo,
  status,
  THEME,
  THEME_FILE,
} from "./helpers/signed-repo.mjs";

after(cleanup);

const FIRST = `${ANSWERS}/${DAY}-1.json`;
// The theme with the main branch named on the decision sheet's check.
const themeNaming = (main) =>
  json({
    ...THEME,
    checks: {
      ...THEME.checks,
      "decision-sheet": [{ ...THEME.checks["decision-sheet"][0], main }],
    },
  });
// An answer the owner's key would sign, its signature made by the agent's key instead.
function forged(dir) {
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));
}

test("a branch cannot name the main branch the gate reads the owner's keys from", SIGNS, () => {
  const names = {
    HEAD: () => "HEAD",
    "the branch's own name": () => "answers",
    "a commit of the main branch before the keys": (dir) => git(dir, "rev-parse", "main~1").trim(),
    "another branch, cut before the keys": (dir) => {
      git(dir, "branch", "before-keys", "main~1");
      return "before-keys";
    },
  };
  for (const [what, named] of Object.entries(names)) {
    const dir = signedRepo();
    forged(dir);
    assert.match(sheet(dir) ?? "", /not signed by Owner's key/, what);
    put(dir, THEME_FILE, themeNaming(named(dir)));
    commitAll(dir, "the main branch, named by the branch");
    assert.match(sheet(dir) ?? "", /design\/theme\.json/, `${what}: the gate takes it`);
  }
});

test(
  "a branch that names an older main and drops the keys gets no unsigned answer past the gate",
  SIGNS,
  () => {
    const dir = signedRepo();
    put(dir, THEME_FILE, themeNaming(git(dir, "rev-parse", "main~1").trim()));
    rmSync(path.join(dir, KEYS));
    rmSync(path.join(dir, KEYS_SIG));
    const ran = answer(dir, ["source-color giữ"], { home: AGENT_HOME });
    assert.equal(ran.status, 2, ran.stdout);
    assert.deepEqual(answersFiles(dir), []);
    assert.notEqual(sheet(dir), null);
  },
);

test("a main branch the main branch's own theme names stays the one compared with", SIGNS, () => {
  const dir = sample({ [THEME_FILE]: themeNaming("main") });
  keysOnMain(dir);
  // On the main branch itself, the name it holds is its own: nothing to compare, nothing red.
  assert.equal(sheet(dir), null);
  git(dir, "checkout", "--quiet", "-b", "answers");
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.deepEqual(answersFiles(dir), [`${DAY}-1.json`, `${DAY}-1.json.sig`]);
  assert.equal(sheet(dir), null);
});

test(
  "a branch cut before the keys reached the main branch is signed and judged with them",
  SIGNS,
  () => {
    const dir = sample();
    git(dir, "checkout", "--quiet", "main");
    git(dir, "branch", "old");
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "old");
    // The agent's home holds no key of the owner: nothing is written.
    const refused = answer(dir, ["source-color giữ"], { home: AGENT_HOME });
    assert.equal(refused.status, 2, refused.stdout);
    assert.deepEqual(answersFiles(dir), []);
    // The owner's home signs, with the keys the main branch holds now.
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    assert.deepEqual(answersFiles(dir), [`${DAY}-1.json`, `${DAY}-1.json.sig`]);
    assert.equal(sheet(dir), null);
    // Without its signature the answer is not taken on that branch either.
    rmSync(path.join(dir, `${FIRST}.sig`));
    assert.match(sheet(dir) ?? "", /2026-12-06-1\.json: .*no signature/);
  },
);

test("status reads the layer and the keys from the main branch, as the gate does", SIGNS, () => {
  // A branch that takes the keys away is still on the signed layer.
  const away = signedRepo();
  rmSync(path.join(away, KEYS));
  rmSync(path.join(away, KEYS_SIG));
  const awaySaid = status(away);
  assert.equal(awaySaid.answers.layer, "signed");
  assert.equal(awaySaid.owner_key.keys[0].name, "Owner");
  assert.notEqual(sheet(away), null);
  // Keys written on a branch, not on the main branch yet: the default layer.
  const written = sample();
  const wrote = decide(written, ["--owner-key", `${KEY.owner}.pub`, "--by", "Owner"]);
  assert.equal(wrote.status, 0, wrote.stderr);
  assert.equal(status(written).answers.layer, "default");
});

test("status counts only the signatures that check over their file", SIGNS, () => {
  const dir = signedRepo();
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.equal(status(dir).owner_key.answers_signed, 1);
  put(dir, `${FIRST}.sig`, signed("other bytes", KEY.owner, ANSWER_SPACE));
  assert.equal(status(dir).owner_key.answers_signed, 0);
  assert.notEqual(sheet(dir), null);
  // A security key's signature with the touch, carried over to another file, is not counted.
  const sk = skRepo();
  skAnswer(sk);
  put(sk, `${ANSWERS}/${DAY}-2.json`, read(sk, FIRST).replace('"n": 1', '"n": 2'));
  put(sk, `${ANSWERS}/${DAY}-2.json.sig`, read(sk, `${FIRST}.sig`));
  const said = status(sk).owner_key;
  assert.equal(said.answers_signed, 1);
  assert.equal(said.without_touch, 0);
});
