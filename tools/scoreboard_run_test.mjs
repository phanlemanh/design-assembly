// A run of the scoreboard (spec 0022, criteria 5, 6 and 8): the task set gives both branches the
// same words, the labels of the blind verdicts are sealed before the first verdict, every cell is a
// number or says why not, and the trend adds a line per run without rewriting one.
// Run with `node --test tools/scoreboard_run_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { fingerprint } from "./scoreboard.mjs";
import {
  CELLS,
  frozenProblems,
  makeLabels,
  promptFor,
  runFileProblems,
  sealedProblems,
  taskSetProblems,
  trend,
} from "./scoreboard_run.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tasks = () =>
  JSON.parse(readFileSync(path.join(ROOT, "docs/scoreboard/tasks/v1.json"), "utf8"));

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const measured = (value) => Object.fromEntries(CELLS.map((cell) => [cell, value]));
// A run of the three screens with every cell measured, sealed, judged blind.
const run = () => {
  const labels = {
    salt: "s".repeat(32),
    screens: { pending: { A: "P", B: "C" }, create: { A: "C", B: "P" }, edit: { A: "P", B: "C" } },
  };
  return {
    id: "2026-12-03-first",
    day: "2026-12-03",
    plugin_version: "0.110.0",
    task_set_version: 1,
    definition_version: 2,
    thresholds_version: 3,
    labels_hash: fingerprint(labels),
    labels,
    screens: tasks().screens.map((s) => ({
      id: s.id,
      order: s.order,
      P: measured(1),
      C: measured(2),
    })),
    verdicts: [
      {
        screen: "pending",
        label: "A",
        accepted: true,
        words: "A nhận",
        on: "2026-12-03",
        question: "Màn danh sách: anh nhận A, B, cả hai hay không cái nào?",
      },
    ],
  };
};

test("task set version 1 has at least three screens, each with its own words, and is in order", () => {
  assert.deepEqual(taskSetProblems(tasks()), []);
  const two = tasks();
  two.screens = two.screens.slice(0, 2);
  assert.match(taskSetProblems(two).join("\n"), /at least three screens/);
  const blank = tasks();
  blank.screens[1].prompt = " ";
  assert.match(taskSetProblems(blank).join("\n"), /create has no words/);
});

test("both branches get the very same words for each screen", () => {
  for (const screen of tasks().screens) {
    const forP = promptFor(tasks(), screen.id, "P");
    assert.equal(forP, promptFor(tasks(), screen.id, "C"), screen.id);
    assert.ok(forP.includes(screen.prompt) && forP.includes(tasks().closing));
  }
  assert.throws(() => promptFor(tasks(), "pending", "Q"), /branch/);
  assert.throws(() => promptFor(tasks(), "nowhere", "P"), /nowhere/);
});

test("a screen of the task set cannot carry words for one branch only", () => {
  const split = tasks();
  split.screens[0].P = "Dùng sổ design/ để dựng.";
  assert.match(taskSetProblems(split).join("\n"), /pending .*P/);
});

test("the labels give each screen one build of each branch, under A and B, with a salt", () => {
  const labels = makeLabels(["pending", "create", "edit"]);
  assert.equal(labels.salt.length, 32);
  for (const pair of Object.values(labels.screens))
    assert.deepEqual([pair.A, pair.B].sort(), ["C", "P"]);
});

test("a run in order passes, and every cell is a number or says why it was not measured", () => {
  assert.deepEqual(runFileProblems(run(), tasks()), []);
  const blank = run();
  delete blank.screens[0].P.M2;
  assert.match(runFileProblems(blank, tasks()).join("\n"), /pending P M2 is empty/);
  const silent = run();
  silent.screens[1].C["new-tokens"] = { not_measured: "" };
  assert.match(runFileProblems(silent, tasks()).join("\n"), /create C new-tokens .*reason/);
  const said = run();
  said.screens[2].C.M1 = { not_measured: "nhánh C không có sổ để so" };
  assert.deepEqual(runFileProblems(said, tasks()), []);
  const missing = run();
  missing.screens.pop();
  assert.match(runFileProblems(missing, tasks()).join("\n"), /edit/);
});

test("a run names the versions it was measured by", () => {
  const bare = run();
  delete bare.plugin_version;
  delete bare.task_set_version;
  const found = runFileProblems(bare, tasks()).join("\n");
  assert.match(found, /plugin_version/);
  assert.match(found, /task_set_version/);
});

test("a verdict carries the owner's words, the day and the question, and a label of the sealed table", () => {
  const noWords = run();
  delete noWords.verdicts[0].words;
  assert.match(runFileProblems(noWords, tasks()).join("\n"), /pending .*words/);
  const noQuestion = run();
  noQuestion.verdicts[0].question = "";
  assert.match(runFileProblems(noQuestion, tasks()).join("\n"), /question/);
  const noDay = run();
  noDay.verdicts[0].on = "mai";
  assert.match(runFileProblems(noDay, tasks()).join("\n"), /day/);
  const unsealed = run();
  delete unsealed.labels_hash;
  delete unsealed.labels;
  assert.match(runFileProblems(unsealed, tasks()).join("\n"), /no sealed labels/);
});

test("labels that do not match the sealed fingerprint are red", () => {
  const swapped = run();
  swapped.labels.screens.pending = { A: "C", B: "P" };
  assert.match(runFileProblems(swapped, tasks()).join("\n"), /labels do not match/);
});

const git = (dir, ...args) => {
  const out = spawnSync("git", ["-C", dir, ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_COMMITTER_DATE: "2026-12-02T10:00:00",
      GIT_AUTHOR_DATE: "2026-12-02T10:00:00",
    },
  });
  assert.equal(out.status, 0, out.stderr);
  return out.stdout.trim();
};
// A repository whose run file goes through the given steps, each a commit; the steps named in
// `pushed` are pushed to a remote.
const repoWith = (steps, pushed = []) => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-run-"));
  const remote = mkdtempSync(path.join(tmpdir(), "scoreboard-remote-"));
  made.push(dir, remote);
  git(remote, "init", "-q", "--bare");
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "sample@example.invalid");
  git(dir, "config", "user.name", "Sample");
  git(dir, "remote", "add", "origin", remote);
  const shas = steps.map((content, index) => {
    mkdirSync(path.join(dir, "runs"), { recursive: true });
    writeFileSync(path.join(dir, "runs/first.json"), JSON.stringify(content, null, 2));
    git(dir, "add", "-A");
    git(dir, "commit", "-q", "-m", "step");
    if (pushed.includes(index)) git(dir, "push", "-q", "origin", `HEAD:refs/heads/step-${index}`);
    return git(dir, "rev-parse", "HEAD");
  });
  return { dir, shas };
};

test("the fingerprint of the labels is in a commit before the first verdict", () => {
  const sealed = { ...run(), verdicts: [] };
  delete sealed.labels;
  const { dir, shas } = repoWith([sealed, run()], [0, 1]);
  const judged = { ...run(), labels_sealed_in: shas[0] };
  assert.deepEqual(sealedProblems(dir, "runs/first.json", judged), []);
  // Sealed in the same commit as the verdicts: nothing proves the labels came first.
  const late = { ...run(), labels_sealed_in: shas[1] };
  assert.match(sealedProblems(dir, "runs/first.json", late).join("\n"), /already holds verdicts/);
  const nowhere = { ...run(), labels_sealed_in: "0".repeat(40) };
  assert.match(
    sealedProblems(dir, "runs/first.json", nowhere).join("\n"),
    /this branch does not hold/,
  );
  const unsaid = run();
  assert.match(sealedProblems(dir, "runs/first.json", unsaid).join("\n"), /no labels_sealed_in/);
  const option = { ...run(), labels_sealed_in: "--all" };
  assert.match(sealedProblems(dir, "runs/first.json", option).join("\n"), /is a commit id/);
});

test("a seal that names another fingerprint, was never pushed, or is dated after the first verdict is red", () => {
  const other = { ...run(), verdicts: [], labels_hash: "f".repeat(64) };
  delete other.labels;
  const swapped = repoWith([other, run()], [0, 1]);
  assert.match(
    sealedProblems(swapped.dir, "runs/first.json", {
      ...run(),
      labels_sealed_in: swapped.shas[0],
    }).join("\n"),
    /sealed another fingerprint/,
  );
  const sealed = { ...run(), verdicts: [] };
  delete sealed.labels;
  const local = repoWith([sealed, run()], []);
  assert.match(
    sealedProblems(local.dir, "runs/first.json", {
      ...run(),
      labels_sealed_in: local.shas[0],
    }).join("\n"),
    /never pushed/,
  );
  const early = { ...run(), labels_sealed_in: local.shas[0] };
  early.verdicts = [{ ...early.verdicts[0], on: "2026-12-01" }];
  assert.match(
    sealedProblems(local.dir, "runs/first.json", early).join("\n"),
    /after the first verdict day/,
  );
});

// The run when it is done: the labels open, each build of each screen judged, M2 from the verdicts.
const finishedRun = () => {
  const done = { ...run(), finished: true };
  done.verdicts = done.screens.flatMap((s) =>
    ["A", "B"].map((label) => ({ ...run().verdicts[0], screen: s.id, label, accepted: true })),
  );
  done.screens = done.screens.map((s) => ({ ...s, P: { ...s.P, M2: 0 }, C: { ...s.C, M2: 0 } }));
  return done;
};

test("a finished run opens its labels, settles each build and ties M2 to the verdicts", () => {
  assert.deepEqual(runFileProblems(finishedRun(), tasks()), []);
  const closed = finishedRun();
  delete closed.labels;
  assert.match(runFileProblems(closed, tasks()).join("\n"), /labels still closed/);
  const unsettled = finishedRun();
  unsettled.verdicts = unsettled.verdicts.filter((v) => !(v.screen === "edit" && v.label === "B"));
  assert.match(runFileProblems(unsettled, tasks()).join("\n"), /no verdict that settles edit B/);
  const claimed = finishedRun();
  // A list of changes first, then taken: one round, while the cell says 0.
  claimed.verdicts.unshift({ ...claimed.verdicts[0], accepted: false, words: "Sửa nút" });
  assert.match(
    runFileProblems(claimed, tasks()).join("\n"),
    /pending P M2 is 0, the verdicts under A give/,
  );
  const untold = run();
  delete untold.verdicts[0].accepted;
  assert.match(runFileProblems(untold, tasks()).join("\n"), /whether the owner took it/);
});

test("the labels give every screen of the run one build of each branch", () => {
  const twice = run();
  twice.labels = structuredClone(twice.labels);
  twice.labels.screens.pending = { A: "P", B: "P" };
  twice.labels_hash = fingerprint(twice.labels);
  assert.match(
    runFileProblems(twice, tasks()).join("\n"),
    /pending do not give one build of each branch/,
  );
  const short = run();
  short.labels = structuredClone(short.labels);
  delete short.labels.screens.edit;
  short.labels_hash = fingerprint(short.labels);
  assert.match(
    runFileProblems(short, tasks()).join("\n"),
    /the labels name create, pending, the run/,
  );
});

test("the trend prints one line per run, in the order of their days, and a second run adds a line", () => {
  const first = run();
  const second = {
    ...run(),
    id: "2026-12-20-second",
    day: "2026-12-20",
    plugin_version: "0.111.0",
  };
  second.screens[0].P = { ...second.screens[0].P, M3: { not_measured: "phiên dựng bị cắt" } };
  const one = trend([first]);
  const two = trend([second, first]);
  assert.equal(two.length, one.length + 1);
  assert.deepEqual(two.slice(0, one.length), one);
  assert.match(two.at(-1), /0\.111\.0/);
  assert.match(two.at(-1), /chưa đo/);
  assert.match(trend([{ ...run(), screens: [] }])[0], /M1 P cao nhất chưa đo/);
});

test("a finished run on the main branch is never rewritten", () => {
  const done = { ...run(), finished: true };
  assert.deepEqual(frozenProblems([done], [done]), []);
  const changed = structuredClone(done);
  changed.screens[0].P.M1 = 0;
  assert.match(frozenProblems([done], [changed]).join("\n"), /2026-12-03-first .*rewritten/);
  // An unfinished run may still be filled in.
  const open = { ...run(), finished: false };
  assert.deepEqual(frozenProblems([open], [{ ...open, verdicts: [] }]), []);
});
