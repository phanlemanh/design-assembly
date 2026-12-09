// A run of the scoreboard (spec 0022, criteria 5, 6 and 8): the task set gives both branches the
// same words, the labels of the blind verdicts are sealed before the first verdict, every cell is a
// number or says why not, and the trend adds a line per run without rewriting one.
// Run with `node --test tools/scoreboard_run_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { fingerprint } from "./scoreboard.mjs";
import {
  CELLS,
  caseCellsFor,
  cellsFor,
  frozenProblems,
  makeLabels,
  promptFor,
  runFileProblems,
  sealedProblems,
  sealFingerprint,
  taskSetProblems,
  trend,
  verdictQuestion,
} from "./scoreboard_run.mjs";
import { prepareCopies, removeCopies, snapshotLedgers } from "./scoreboard_copies.mjs";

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

// ---- the method's second version (method_version 2; item 21.4, question 2a of the redecision sheet) ----

const runV2 = () => {
  const given = run();
  const labels = given.labels;
  const v2 = { ...given, method_version: 2 };
  v2.verdicts = [{ ...given.verdicts[0], question: verdictQuestion("pending") }];
  v2.labels_hash = sealFingerprint(labels, v2);
  return v2;
};

test("method 2: each screen is asked on its own, offering both and neither, never A or B only", () => {
  assert.match(verdictQuestion("create"), /^Màn create: .*A, B, cả hai hay không cái nào\?/);
  assert.deepEqual(runFileProblems(runV2(), tasks()), []);
  const forced = runV2();
  forced.verdicts[0].question = "Ba màn A/B: anh nhận bản nào ở mỗi màn?";
  assert.match(runFileProblems(forced, tasks()).join("\n"), /both and neither, per screen/);
  const other = runV2();
  other.verdicts[0].question = verdictQuestion("edit");
  assert.match(runFileProblems(other, tasks()).join("\n"), /both and neither, per screen/);
  // A run of the first method keeps its own question.
  const first = run();
  first.verdicts[0].question = "Ba màn A/B: anh nhận bản nào ở mỗi màn?";
  assert.deepEqual(runFileProblems(first, tasks()), []);
});

test("method 2: the seal covers the M1 counts, final before the labels are sealed", () => {
  const changed = runV2();
  changed.screens[0].P["M1-reviewer"] = 9;
  assert.match(runFileProblems(changed, tasks()).join("\n"), /do not match the fingerprint/);
  assert.throws(
    () => sealFingerprint(run().labels, { ...runV2(), screens: [{ id: "pending", P: {}, C: {} }] }),
    /not final/,
  );
  const sealedRun = { ...runV2(), verdicts: [] };
  delete sealedRun.labels;
  const early = structuredClone(sealedRun);
  early.screens[1].C["M1-machine"] = null;
  const { dir, shas } = repoWith([early, sealedRun, runV2()], [0, 1, 2]);
  assert.deepEqual(
    sealedProblems(dir, "runs/first.json", { ...runV2(), labels_sealed_in: shas[1] }),
    [],
  );
  assert.match(
    sealedProblems(dir, "runs/first.json", { ...runV2(), labels_sealed_in: shas[0] }).join("\n"),
    /M1 counts .* not final|M1 counts changed/,
  );
});

test("method 2: a finished run keeps the questions the builders asked", () => {
  const done = finishedRun();
  done.method_version = 2;
  done.verdicts = done.verdicts.map((v) => ({ ...v, question: verdictQuestion(v.screen) }));
  done.labels_hash = sealFingerprint(done.labels, done);
  assert.match(runFileProblems(done, tasks()).join("\n"), /keeps no questions the builders asked/);
  done.asked = [{ copy: "workbench-1", branch: "P", file: "design/waiting/q.json", text: "{}" }];
  assert.deepEqual(runFileProblems(done, tasks()), []);
});

// A repository shaped like this one, small: what the lab, the plugin and the app each keep.
const sampleLab = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-lab-"));
  made.push(dir);
  const files = {
    "AGENTS.md": "# Guide\n\n## Rules\n\nKeep it small.\n\n## Design floor\n\n- read the floor\n",
    "src/app.tsx": "export const App = () => null;\n",
    "design/columns.json": "{}\n",
    "design/tokens.json": "{}\n",
    "plugins/design-assembly/README.md": "plugin\n",
    ".claude-plugin/marketplace.json": "{}\n",
    ".claude/rules/ui.md": "ui\n",
    "tools/design-assembly/check.mjs": "\n",
    "tools/scoreboard_run.mjs": "\n",
    "tools/plan.mjs": "\n",
    "docs/scoreboard/README.md": "board\n",
    "docs/plan/plan.json": "{}\n",
    "docs/trials/x.md": "trial\n",
    "mk/design.mk": "\n",
    "mk/scoreboard.mk": "\n",
    "tests/typed-table.test.tsx": "\n",
    "wiki/specs/0022-the-scoreboard.md": "spec\n",
    "wiki/decisions/0158-plan.md": "plan\n",
    "wiki/decisions/0001-setup.md": "setup\n",
    "wiki/index.md": "- [0022](specs/0022-the-scoreboard.md)\n- [0001](decisions/0001-setup.md)\n",
    "wiki/log.md": "- 2026-12-01 — tờ điểm ra đời\n- 2026-11-11 — kho ra đời\n",
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "sample@example.invalid");
  git(dir, "config", "user.name", "Sample");
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "-m", "lab");
  git(dir, "tag", "v9.9.9");
  return dir;
};
const exists = (dir, file) => existsSync(path.join(dir, file));

test("method 2: --prepare makes both copies at once in neutral folders of a trusted root, and refuses an untrusted one", () => {
  const lab = sampleLab();
  const notes = mkdtempSync(path.join(tmpdir(), "scoreboard-notes-"));
  const root = mkdtempSync(path.join(tmpdir(), "scoreboard-root-"));
  made.push(notes, root);
  assert.throws(() => prepareCopies({ repo: lab, tag: "v9.9.9", root, notes }), /not trusted/);
  const made2 = prepareCopies({ repo: lab, tag: "v9.9.9", root, notes, untrustedRootOk: true });
  assert.deepEqual(made2.map((copy) => copy.branch).sort(), ["C", "P"]);
  for (const copy of made2) {
    assert.equal(path.dirname(copy.dir), root);
    assert.doesNotMatch(path.basename(copy.dir), /scoreboard|-p$|-c$|plugin|control/i);
    assert.equal(git(copy.dir, "rev-list", "--count", "HEAD"), "1");
    assert.equal(git(copy.dir, "remote"), "");
    for (const gone of [
      "docs/scoreboard",
      "docs/plan",
      "docs/trials",
      "tools/scoreboard_run.mjs",
      "tools/plan.mjs",
      "mk/scoreboard.mk",
      "wiki/specs/0022-the-scoreboard.md",
      "wiki/decisions/0158-plan.md",
    ]) {
      assert.equal(exists(copy.dir, gone), false, `${copy.branch} ${gone}`);
    }
    assert.doesNotMatch(readFileSync(path.join(copy.dir, "wiki/index.md"), "utf8"), /0022/);
    assert.doesNotMatch(readFileSync(path.join(copy.dir, "wiki/log.md"), "utf8"), /tờ điểm/);
    assert.equal(exists(copy.dir, "wiki/decisions/0001-setup.md"), true);
    assert.equal(exists(copy.dir, "design/columns.json"), true);
  }
  const [p, c] = ["P", "C"].map((branch) => made2.find((copy) => copy.branch === branch).dir);
  assert.equal(exists(p, "plugins/design-assembly/README.md"), true);
  assert.equal(exists(p, "design/tokens.json"), true);
  for (const gone of [
    "plugins",
    ".claude-plugin",
    "design/tokens.json",
    "tools/design-assembly",
    "mk/design.mk",
    ".claude/rules/ui.md",
    "tests/typed-table.test.tsx",
  ]) {
    assert.equal(exists(c, gone), false, `C ${gone}`);
  }
  assert.doesNotMatch(readFileSync(path.join(c, "AGENTS.md"), "utf8"), /Design floor/);
  assert.match(readFileSync(path.join(p, "AGENTS.md"), "utf8"), /Design floor/);
  // Which folder is which branch stays in the notes, not in the copies.
  const record = JSON.parse(readFileSync(path.join(notes, "copies.json"), "utf8"));
  assert.equal(record.made.length, 2);
  assert.throws(
    () => prepareCopies({ repo: lab, tag: "v9.9.9", root, notes, untrustedRootOk: true }),
    /already/,
  );
});

test("method 2: a snapshot keeps the ledgers as they stood when a build started", () => {
  const lab = sampleLab();
  const into = mkdtempSync(path.join(tmpdir(), "scoreboard-snap-"));
  made.push(into);
  const kept = snapshotLedgers(lab, path.join(into, "pending"));
  assert.deepEqual(kept, ["design/tokens.json"]);
  writeFileSync(path.join(lab, "design/tokens.json"), '{"later": true}\n');
  assert.equal(readFileSync(path.join(into, "pending/design/tokens.json"), "utf8"), "{}\n");
  assert.throws(() => snapshotLedgers(lab, path.join(into, "pending")), /already/);
});

test("method 2: --remove copies the builders' questions and decision pages into the record, then removes only the copies it made", () => {
  const lab = sampleLab();
  const notes = mkdtempSync(path.join(tmpdir(), "scoreboard-notes-"));
  const root = mkdtempSync(path.join(tmpdir(), "scoreboard-root-"));
  made.push(notes, root);
  const copies = prepareCopies({ repo: lab, tag: "v9.9.9", root, notes, untrustedRootOk: true });
  const p = copies.find((copy) => copy.branch === "P").dir;
  mkdirSync(path.join(p, "design/waiting"), { recursive: true });
  writeFileSync(path.join(p, "design/waiting/q1.json"), '{"question": "which surface?"}\n');
  writeFileSync(path.join(p, "wiki/decisions/0002-layout.md"), "# layout\n");
  const stranger = path.join(root, "someone-else");
  mkdirSync(stranger);
  const into = path.join(notes, "asked.json");
  const asked = removeCopies({ notes, into, deleteForTestOk: true });
  const files = asked.map((item) => `${item.branch} ${item.file}`).sort();
  assert.deepEqual(files, ["P design/waiting/q1.json", "P wiki/decisions/0002-layout.md"]);
  assert.match(asked.find((item) => item.file.endsWith("q1.json")).text, /which surface/);
  assert.deepEqual(JSON.parse(readFileSync(into, "utf8")), asked);
  for (const copy of copies) assert.equal(existsSync(copy.dir), false);
  assert.equal(existsSync(stranger), true);
  assert.throws(() => removeCopies({ notes, into }), /no copies/);
});

// An untracked node_modules whose list of paths alone is larger than spawnSync's default buffer
// (1 MiB): long names, few files, so the test stays quick.
const LONG = "n".repeat(240);
const plantModules = (dir) => {
  const deep = path.join(dir, "node_modules", LONG, LONG);
  mkdirSync(deep, { recursive: true });
  for (let i = 0; i < 1600; i += 1) writeFileSync(path.join(deep, `${i}-${LONG}`), "");
};

test("method 2: --remove works on a copy with a large untracked node_modules, and still keeps an ignored question", () => {
  const lab = sampleLab();
  const notes = mkdtempSync(path.join(tmpdir(), "scoreboard-notes-"));
  const root = mkdtempSync(path.join(tmpdir(), "scoreboard-root-"));
  made.push(notes, root);
  const copies = prepareCopies({ repo: lab, tag: "v9.9.9", root, notes, untrustedRootOk: true });
  const p = copies.find((copy) => copy.branch === "P").dir;
  writeFileSync(path.join(p, ".gitignore"), "node_modules/\n*.local.json\n");
  plantModules(p);
  mkdirSync(path.join(p, "design/waiting"), { recursive: true });
  writeFileSync(path.join(p, "design/waiting/q2.local.json"), '{"question": "which list?"}\n');
  const asked = removeCopies({ notes, into: `${notes}/asked.json`, deleteForTestOk: true });
  assert.deepEqual(
    asked.map((item) => `${item.branch} ${item.file}`),
    ["P design/waiting/q2.local.json"],
  );
  for (const copy of copies) assert.equal(existsSync(copy.dir), false);
});

test("method 2, kept safe: a link in the tagged tree is removed as a link, never followed, and a tampered record removes nothing", () => {
  const lab = sampleLab();
  const outside = mkdtempSync(path.join(tmpdir(), "scoreboard-outside-"));
  made.push(outside);
  writeFileSync(path.join(outside, "keep.txt"), "mine\n");
  symlinkSync(outside, path.join(lab, "docs/plan/elsewhere"));
  git(lab, "add", "-A");
  git(lab, "commit", "-q", "-m", "a link");
  git(lab, "tag", "v9.9.10");
  const notes = mkdtempSync(path.join(tmpdir(), "scoreboard-notes-"));
  const root = mkdtempSync(path.join(tmpdir(), "scoreboard-root-"));
  made.push(notes, root);
  const copies = prepareCopies({ repo: lab, tag: "v9.9.10", root, notes, untrustedRootOk: true });
  assert.equal(readFileSync(path.join(outside, "keep.txt"), "utf8"), "mine\n");
  for (const copy of copies) assert.equal(existsSync(path.join(copy.dir, "docs/plan")), false);
  const record = path.join(notes, "copies.json");
  const given = JSON.parse(readFileSync(record, "utf8"));
  writeFileSync(record, JSON.stringify({ ...given, made: [{ ...given.made[0], dir: outside }] }));
  assert.throws(
    () => removeCopies({ notes, into: path.join(notes, "asked.json") }),
    /nothing is removed/,
  );
  assert.equal(existsSync(path.join(outside, "keep.txt")), true);
});

test("method 2, read strictly: an unknown method_version and one question for several screens are red", () => {
  assert.match(
    runFileProblems({ ...runV2(), method_version: "two" }, tasks()).join("\n"),
    /method_version is 1, 2 or 3/,
  );
  const joined = runV2();
  joined.verdicts[0].question =
    "Màn pending, create, edit: anh nhận A, B, cả hai hay không cái nào?";
  assert.match(runFileProblems(joined, tasks()).join("\n"), /both and neither, per screen/);
});

// ---- the method's third version (method_version 3; item 22.4, choices 4a and 8a of the sheet) ----

const definition = () =>
  JSON.parse(readFileSync(path.join(ROOT, "docs/scoreboard/definition.json"), "utf8"));
const measuredFor = (version, value) =>
  Object.fromEntries(cellsFor(version).map((cell) => [cell, value]));
// Cells of definition 3 whose parts add up as the definition says: each part is `value`, each whole
// the sum of its parts.
const cellsThree = (value) => ({
  ...measuredFor(3, value),
  M1: value * 2,
  M3: value * 2,
  declared: value * 2,
});
const runV3 = () => {
  const given = run();
  const v3 = {
    ...given,
    method_version: 3,
    definition_version: 3,
    thresholds_version: 4,
    screens: given.screens.map((screen) => ({
      ...screen,
      P: cellsThree(1),
      C: cellsThree(2),
    })),
    repository_words: [
      {
        words: "Mỗi màn mới là một trang riêng",
        on: "2026-12-04",
        question: "Màn mới của repo bày thế nào?",
        item: "screens:layout:repository",
      },
    ],
  };
  v3.verdicts = [{ ...given.verdicts[0], question: verdictQuestion("pending") }];
  v3.labels_hash = sealFingerprint(given.labels, v3);
  return v3;
};

test("the cells of a run are those its definition version names: definition 7's from definition.json", () => {
  const named = definition().measures.flatMap((measure) => measure.cells ?? [measure.id]);
  assert.deepEqual([...cellsFor(7), ...caseCellsFor(7)].sort(), [...named].sort());
  // Definition 7 adds rule L15 to the deviation's strikes, not the cells: those of definition 6
  // (spec 0033).
  assert.deepEqual(cellsFor(7), cellsFor(6));
  assert.deepEqual(caseCellsFor(7), caseCellsFor(6));
  // Definition 6 declares how D2 reads a template screen that draws no frame, not the cells: those
  // of definition 5 (item 26.7, decision 0173).
  assert.deepEqual(cellsFor(6), cellsFor(5));
  assert.deepEqual(caseCellsFor(6), caseCellsFor(5));
  // Definition 5 changes who counts a kind of M1, not the cells: those of definition 4.
  assert.deepEqual(cellsFor(5), cellsFor(4));
  assert.deepEqual(caseCellsFor(5), caseCellsFor(4));
  // Definition 4 adds cells of a case only; a screen has the cells of definition 3.
  assert.deepEqual(cellsFor(4), cellsFor(3));
  assert.deepEqual(caseCellsFor(3), []);
  assert.deepEqual(cellsFor(2), CELLS);
  assert.deepEqual(cellsFor(1), CELLS);
  assert.throws(() => cellsFor(9), /definition version 9/);
});

test("method 3: a run of definition 3 fills its cells, and keeps the repository-level words apart", () => {
  assert.deepEqual(runFileProblems(runV3(), tasks()), []);
  const noM4 = runV3();
  delete noM4.screens[0].P.M4;
  assert.match(runFileProblems(noM4, tasks()).join("\n"), /pending P M4 is empty/);
  const bare = runV3();
  delete bare.repository_words;
  assert.match(runFileProblems(bare, tasks()).join("\n"), /repository_words/);
  const unasked = runV3();
  delete unasked.repository_words[0].question;
  assert.match(
    runFileProblems(unasked, tasks()).join("\n"),
    /repository word 1 .*question the words answered/,
  );
  const older = { ...runV3(), definition_version: 2 };
  assert.match(runFileProblems(older, tasks()).join("\n"), /method 3 .*definition 3/);
});

test("method 3: the seal covers the deviation the reviewer struck, in both branches", () => {
  const struck = runV3();
  struck.screens[1].C.deviation = 0;
  assert.match(runFileProblems(struck, tasks()).join("\n"), /do not match the fingerprint/);
  const counted = runV3();
  counted.screens[1].P["deviation-counted"] = 7;
  assert.match(runFileProblems(counted, tasks()).join("\n"), /do not match the fingerprint/);
});

test("the trend of a definition 3 run adds the owner's words and the wrong questions; earlier lines stay", () => {
  const before = trend([run()]);
  const lines = trend([run(), { ...runV3(), id: "2026-12-20-third", day: "2026-12-20" }]);
  assert.deepEqual(lines.slice(0, 1), before);
  assert.match(lines[1], /lời P\/C 3\/6/);
  assert.match(lines[1], /câu sai P cao nhất 1/);
  assert.doesNotMatch(lines[0], /lời P\/C/);
});

test("definition 3: the parts of a cell add up as the definition says, and struck deviation never exceeds the count", () => {
  const split = runV3();
  split.screens[0].P["M3-wrong"] = 2;
  assert.match(
    runFileProblems(split, tasks()).join("\n"),
    /pending P: M3-right 1 and M3-wrong 2 add up to 3, not M3 2/,
  );
  const silent = runV3();
  silent.screens[1].C.M1 = 5;
  assert.match(
    runFileProblems(silent, tasks()).join("\n"),
    /create C: M1-machine 2 and M1-reviewer 2 add up to 4, not M1 5/,
  );
  const struck = runV3();
  struck.screens[2].P.deviation = 2;
  assert.match(
    runFileProblems(struck, tasks()).join("\n"),
    /edit P: deviation 2 after striking is more than deviation-counted 1/,
  );
  const declared = runV3();
  declared.screens[0].C["declared-changed"] = 3;
  assert.match(
    runFileProblems(declared, tasks()).join("\n"),
    /pending C: declared-agreed 2 and declared-changed 3 are more than declared 4/,
  );
  // A part not measured is not added: the reason stands for the cell.
  const open = runV3();
  open.screens[0].C["M3-right"] = { not_measured: "nhánh C không có danh sách chờ" };
  open.screens[0].C["M3-wrong"] = { not_measured: "nhánh C không có danh sách chờ" };
  open.screens[0].C.M3 = { not_measured: "nhánh C không có danh sách chờ" };
  open.screens[0].C["declared-agreed"] = { not_measured: "nhánh C không khai" };
  open.labels_hash = sealFingerprint(open.labels, open);
  assert.deepEqual(runFileProblems(open, tasks()), []);
  // Runs of definition 2 keep their own cells, which were never held to these sums.
  const older = run();
  older.screens[0].P.M1 = 9;
  assert.deepEqual(runFileProblems(older, tasks()), []);
});

// ---- definition 4 (item 26.4): the consistency measures, a number per case of each branch ----

const caseCells = (value) =>
  Object.fromEntries(
    ["D1", "D2", "D3"].flatMap((id) => [
      [id, value],
      [`${id}-counted`, value],
      [`${id}-repo`, value + 2],
    ]),
  );
// Two cases, each with two screens of one kind (choice 6a); case e has no decider (choice 7a).
const runV4 = () => ({
  id: "2026-12-04-baseline",
  day: "2026-12-04",
  plugin_version: "0.118.0",
  task_set_version: 1,
  definition_version: 4,
  thresholds_version: 5,
  method_version: 3,
  repository_words: [],
  cases: [
    { id: "a", decider: "owner", P: caseCells(0), C: caseCells(1) },
    { id: "e", decider: "none", P: caseCells(0), C: caseCells(1) },
  ],
  screens: [
    ["a-1", "a", "list"],
    ["a-2", "a", "list"],
    ["e-1", "e", "create"],
    ["e-2", "e", "create"],
  ].map(([id, inCase, kind], index) => ({
    id,
    order: index + 1,
    case: inCase,
    kind,
    P: cellsThree(1),
    C: cellsThree(2),
  })),
});
const tasksV4 = () => ({ screens: runV4().screens.map((screen) => ({ id: screen.id })) });

test("definition 4: a run fills the consistency cells of each case of each branch", () => {
  assert.deepEqual(runFileProblems(runV4(), tasksV4()), []);
  const bare = runV4();
  delete bare.cases;
  assert.match(
    runFileProblems(bare, tasksV4()).join("\n"),
    /definition 4 counts the consistency measures per case: list the cases/,
  );
  const empty = runV4();
  delete empty.cases[0].P.D2;
  assert.match(runFileProblems(empty, tasksV4()).join("\n"), /case a P D2 is empty/);
  const odd = runV4();
  odd.cases[1].decider = "nobody";
  assert.match(runFileProblems(odd, tasksV4()).join("\n"), /case e: decider is owner or none/);
  const twice = runV4();
  twice.cases.push(structuredClone(twice.cases[0]));
  assert.match(runFileProblems(twice, tasksV4()).join("\n"), /case a is named twice/);
});

test("definition 4, choice 6a: each case builds two screens of one kind, each screen naming its case", () => {
  const lost = runV4();
  lost.screens[0].case = "z";
  assert.match(runFileProblems(lost, tasksV4()).join("\n"), /a-1 names no case of the run/);
  const three = runV4();
  three.screens[2].case = "a";
  three.screens[2].kind = "list";
  assert.match(
    runFileProblems(three, tasksV4()).join("\n"),
    /case a has 3 screens: choice 6a builds two screens of one kind in each case/,
  );
  const mixed = runV4();
  mixed.screens[3].kind = "edit";
  assert.match(
    runFileProblems(mixed, tasksV4()).join("\n"),
    /case e builds create and edit: choice 6a builds two screens of one kind/,
  );
});

test("definition 4: the reviewer only strikes, so a consistency cell is never above its count", () => {
  const struck = runV4();
  struck.cases[0].P.D1 = 1;
  assert.match(
    runFileProblems(struck, tasksV4()).join("\n"),
    /case a P: D1 1 after striking is more than D1-counted 0/,
  );
  const open = runV4();
  open.cases[0].C.D3 = { not_measured: "bản sao nhánh C không còn" };
  assert.deepEqual(runFileProblems(open, tasksV4()), []);
});

test("the trend of a definition 4 run adds the consistency measures; earlier lines stay", () => {
  const before = trend([run()]);
  const lines = trend([run(), runV4()]);
  assert.deepEqual(lines.slice(0, 1), before);
  assert.match(lines[1], /nhất quán P\/C D1 0\/2 D2 0\/2 D3 0\/2/);
  assert.doesNotMatch(lines[0], /nhất quán/);
});

test("the trend of a case run reads the screens of the cases with a decider, never case e (7a)", () => {
  const given = runV4();
  for (const screen of given.screens.filter((one) => one.case === "e")) {
    for (const branch of ["P", "C"]) {
      screen[branch] = Object.fromEntries(
        Object.keys(screen[branch]).map((cell) => [cell, { not_measured: "câu 7a" }]),
      );
    }
  }
  const [line] = trend([given]);
  assert.match(line, /M1 P cao nhất 2 \|/);
  assert.match(line, /M3 P 2→2 \|/);
  assert.doesNotMatch(line, /chưa đo/);
});

test("the trend of a case run reads the screens by case, in the order of the cases, then by the order of building (item 26.6)", () => {
  const given = runV4();
  given.cases = [
    { id: "a", decider: "owner", P: caseCells(0), C: caseCells(1) },
    { id: "b", decider: "owner", P: caseCells(0), C: caseCells(1) },
  ];
  // Each case orders its screens 1, 2; the file lists them mixed.
  given.screens = [
    ["b-1", "b", 1, 3],
    ["a-2", "a", 2, 2],
    ["a-1", "a", 1, 1],
    ["b-2", "b", 2, 4],
  ].map(([id, inCase, order, asked]) => ({
    id,
    order,
    case: inCase,
    kind: "list",
    P: { ...cellsThree(1), M3: asked },
    C: cellsThree(2),
  }));
  const [line] = trend([given]);
  assert.match(line, /M3 P 1→2→3→4 \|/);
});
