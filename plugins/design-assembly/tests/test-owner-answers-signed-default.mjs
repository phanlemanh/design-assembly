// The default branch the signed layer compares with is the one the remote names, never one a branch
// names (spec 0031, item 28.2; the second review of PR 310). A repository whose default branch is
// not main or master (develop, here) names it with "main" in design/theme.json; a branch that names
// itself there is red on its own checkout and as continuous integration checks a pull request out:
// the merge commit alone, detached, with no origin/HEAD, at depth 1 and in full. A main branch that
// holds the keys and no design/theme.json yet is the default branch all the same.
//
// A branch's own claim never chooses the base branch, and a remote that cannot be asked is red in a
// whole checkout as in a shallow one, where the signed layer shows (the third review of PR 310); the
// pull request's base branch, as the hosting service names it, is the base (the fourth review).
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
  json,
  keepOriginHead,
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
  THEME,
  THEME_FILE,
} from "./helpers/signed-repo.mjs";
import { ciSheet, pullRequests, run } from "./helpers/pull-request.mjs";

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-default-"));
after(() => {
  rmSync(scratch, { recursive: true, force: true });
  cleanup();
});

const FIRST = `${ANSWERS}/${DAY}-1.json`;
const { checkouts, hosted } = pullRequests(scratch);
// The theme with the main branch named on every check.
const themeNaming = (main) =>
  json({
    ...THEME,
    checks: Object.fromEntries(
      Object.entries(THEME.checks).map(([id, checks]) => [
        id,
        checks.map((check) => ({ ...check, main })),
      ]),
    ),
  });

// The sample with the owner's keys on a default branch named `name` (its theme naming it), and a
// branch `feat` that starts there, where the owner answers.
function onDefault(name) {
  const dir = sample(name === "main" ? {} : { [THEME_FILE]: themeNaming(name) });
  keysOnMain(dir);
  if (name !== "main") git(dir, "branch", "-m", "main", name);
  git(dir, "checkout", "--quiet", "-b", "feat");
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  return dir;
}
// The agent's signature over the owner's answer, and the branch naming itself the main branch.
function forgeAndNameItself(dir) {
  put(dir, `${FIRST}.sig`, signed(read(dir, FIRST), KEY.agent, ANSWER_SPACE));
  put(dir, THEME_FILE, themeNaming("feat"));
  commitAll(dir, "the answer, and the branch named the main branch");
}
test(
  "a default branch named develop: an honest signed answer is green as a pull request is checked out",
  SIGNS,
  () => {
    const dir = onDefault("develop");
    for (const [how, ci] of Object.entries(checkouts(hosted(dir, { head: "develop" })))) {
      assert.equal(sheet(ci), null, how);
    }
  },
);

test(
  "a default branch named develop: a branch that names itself the main branch is red, here and as a pull request",
  SIGNS,
  () => {
    const dir = onDefault("develop");
    forgeAndNameItself(dir);
    // Here git knows no default branch, and the keys are in the history: the branch names none.
    assert.match(sheet(dir) ?? "", /default branch/, "on the branch");
    for (const [how, ci] of Object.entries(checkouts(hosted(dir, { head: "develop" })))) {
      assert.match(sheet(ci) ?? "", /design\/theme\.json on this branch names feat/, how);
    }
  },
);

test(
  "a main branch with the keys and no design/theme.json yet: a branch that names itself is red, detached too",
  SIGNS,
  () => {
    const dir = sample();
    git(dir, "checkout", "--quiet", "main");
    git(dir, "rm", "--quiet", THEME_FILE);
    commitAll(dir, "no design/theme.json yet");
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "-b", "feat");
    put(dir, THEME_FILE, json(THEME));
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, ran.stderr);
    forgeAndNameItself(dir);
    // On the branch it was red before; detached, as continuous integration runs, it was not.
    assert.match(sheet(dir) ?? "", /design\/theme\.json/, "on the branch");
    for (const [how, ci] of Object.entries(checkouts(hosted(dir, { head: "main" })))) {
      assert.match(sheet(ci) ?? "", /design\/theme\.json on this branch names feat/, how);
    }
  },
);

// The owner's answer on `feat`, then made unsigned, with the keys taken away from the branch.
function unsignedWithoutKeys(dir) {
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  for (const file of [`${FIRST}.sig`, KEYS, KEYS_SIG])
    rmSync(path.join(dir, file), { force: true });
}

test(
  "the keys on main, the remote's HEAD on develop with no theme: a branch that names develop and drops the keys is red",
  SIGNS,
  () => {
    const dir = sample();
    git(dir, "checkout", "--quiet", "main");
    git(dir, "checkout", "--quiet", "-b", "develop");
    git(dir, "rm", "--quiet", THEME_FILE);
    commitAll(dir, "develop, with no design/theme.json");
    keysOnMain(dir);
    git(dir, "checkout", "--quiet", "-b", "feat");
    unsignedWithoutKeys(dir);
    put(dir, THEME_FILE, themeNaming("develop"));
    commitAll(dir, "an unsigned answer, the keys taken away, develop named the main branch");
    for (const [how, ci] of Object.entries(
      checkouts(hosted(dir, { head: "develop", base: "main" })),
    )) {
      // The pull request's base branch is main, as the hosting service says: never develop.
      assert.ok(ciSheet(ci, "main"), `${how}: the gate takes it`);
    }
    // Without it the base is develop, which never held the keys; main holds them, and this branch,
    // which has main in its history, took them away: red where git has main (at depth 1 it has
    // only the merge commit, and the pull request's base branch is what the gate reads).
    const whole = checkouts(hosted(dir, { head: "develop", base: "main" }))["in full"];
    assert.match(
      ciSheet(whole, null) ?? "",
      /develop, the default branch of origin, has never held/,
    );
    keepOriginHead(dir, "develop");
    assert.match(sheet(dir) ?? "", /develop, the default branch of origin, has never held/);
  },
);

test(
  "the keys on develop, a stale main without them: where the remote cannot be asked, the gate is red, whole or shallow",
  SIGNS,
  () => {
    const dir = sample();
    git(dir, "checkout", "--quiet", "main");
    git(dir, "branch", "stale");
    put(dir, THEME_FILE, themeNaming("develop"));
    keysOnMain(dir);
    git(dir, "branch", "-m", "main", "develop");
    git(dir, "checkout", "--quiet", "-b", "feat");
    unsignedWithoutKeys(dir);
    // The stale main comes after the owner answered: here it is the only main branch git knows.
    git(dir, "branch", "-m", "stale", "main");
    put(dir, THEME_FILE, json(THEME));
    commitAll(dir, "an unsigned answer, the keys taken away, no main branch named");
    for (const [how, ci] of Object.entries(checkouts(hosted(dir, { head: "develop" })))) {
      assert.ok(sheet(ci), `${how}, the remote reachable`);
      run(
        "-C",
        ci,
        "remote",
        "set-url",
        "origin",
        `file://${path.join(scratch, "unreachable", "acme", "shop.git")}`,
      );
      assert.match(sheet(ci) ?? "", /could not (?:ask|fetch)/, `${how}, the remote unreachable`);
    }
  },
);
