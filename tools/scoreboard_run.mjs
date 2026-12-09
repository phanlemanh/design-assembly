// A run of the scoreboard (spec 0022, criteria 5, 6 and 8; docs/scoreboard/blind-verdicts.md): the
// task set both branches build from, the labels of the blind verdicts, the run file and the trend.
//
//   node tools/scoreboard_run.mjs --prompt SCREEN --branch P|C [--version N] [--case ID]
//     the words a build of SCREEN gets; the same on both branches, their fingerprint on stderr
//   node tools/scoreboard_run.mjs --labels SCREEN,...|judged [--run FILE] [--version N]
//     a new table of labels, and its fingerprint; with the run file of the method's second version,
//     the fingerprint seals the M1 counts with the labels, and it is refused while one is not final;
//     on task set 2, only screens of a case with a decider (choice 7a), "judged" for all of them
//   node tools/scoreboard_run.mjs --question SCREEN [--version N]   what the owner is asked on one screen
//   node tools/scoreboard_run.mjs --prepare --tag TAG --notes DIR [--root DIR]
//   node tools/scoreboard_run.mjs --snapshot --from DIR --into DIR
//   node tools/scoreboard_run.mjs --remove --notes DIR --into FILE
//     the copies of a run, made in trusted folders, the ledgers as a build starts, and the questions
//     kept, with the command the owner runs to delete the copies (tools/scoreboard_copies.mjs)
//   node tools/scoreboard_run.mjs --prepare --case ID --tag TAG --notes DIR [--root DIR] [--repo-setup DIR]
//   node tools/scoreboard_run.mjs --snapshot --case ID --notes DIR --screen SCREEN
//   node tools/scoreboard_run.mjs --builder --case ID --notes DIR --screen SCREEN
//   node tools/scoreboard_run.mjs --remove --case ID --notes DIR --into FILE
//     the same for one case of task set 2, and the command each branch's builder runs for a screen
//     (tools/scoreboard_case_copies.mjs)
//   node tools/scoreboard_run.mjs --prepare --case ID --twin --tag TAG --notes DIR
//   node tools/scoreboard_run.mjs --setup --case ID --notes DIR --words FILE
//     a setup trial (item 27.4): two copies with the plugin from one base commit, and the command each
//     copy's setup session runs, with the same words
//   node tools/scoreboard_run.mjs --trend              one line per run, in the order of their days
//   node tools/scoreboard_run.mjs --check [--root DIR] the task sets and the runs are in order, of
//     this repository or of the copy DIR names
import { spawnSync } from "node:child_process";
import { randomBytes, randomInt } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { fingerprint, historyProblems, versionProblems } from "./scoreboard.mjs";
import {
  askable,
  caseRunProblems,
  cellProblem,
  caseTaskSetProblems,
  judgedOf,
  labelScreens,
  SCREEN_KEYS,
  screensOfTasks,
} from "./scoreboard_case_run.mjs";
import {
  deletionBlock,
  prepareCopies,
  removeCopies,
  snapshotLedgers,
} from "./scoreboard_copies.mjs";
import { caseCommand } from "./scoreboard_case_copies.mjs";
import { verdictChannelProblems, verdictQuestion } from "./scoreboard_verdicts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The scoreboard of a repository: this one, or the copy --check --root names.
const boardOf = (root) => path.join(root, "docs/scoreboard");
const BOARD = boardOf(ROOT);

export const BRANCHES = ["P", "C"];
// The cells of each branch of each screen of a run measured by definition 1 or 2.
export const CELLS = [
  "M1",
  "M1-machine",
  "M1-reviewer",
  "deviation",
  "M2",
  "M3",
  "escapes",
  "false-alarms",
  "new-tokens",
  "time-to-merge",
];
// The cells of a run measured by definition 3 (item 22.4, choice 1a): those of definition 2, the
// owner's words per screen (M4), the questions split right and wrong, the deviation counted before
// the reviewer struck it, and the declared list. definition.json names the same in each measure's
// cells; a test holds the two together.
const CELLS_THREE = [
  "M1",
  "M1-machine",
  "M1-reviewer",
  "M2",
  "M3",
  "M3-right",
  "M3-wrong",
  "M4",
  "deviation",
  "deviation-counted",
  "escapes",
  "false-alarms",
  "declared",
  "declared-agreed",
  "declared-changed",
  "new-tokens",
  "time-to-merge",
];
// Definition 4 (item 26.4, choice 1a of the consistency sheet) keeps the screen cells of definition
// 3 and adds the consistency measures, a number of each branch of each case: the count the machine
// gave, the number after the reviewer struck its mistakes, and the whole repository beside.
const CASE_CELLS_FOUR = ["D1", "D2", "D3"].flatMap((id) => [id, `${id}-counted`, `${id}-repo`]);
// Definitions 5, 6 and 7 change who counts a kind of M1 (answer 21a), how D2 reads a template
// screen (decision 0173) and the deviation's strikes (rule L15, spec 0033), not the cells.
const LATER = [3, 4, 5, 6, 7];
const CELLS_BY_DEFINITION = {
  1: CELLS,
  2: CELLS,
  ...Object.fromEntries(LATER.map((version) => [version, CELLS_THREE])),
};
const CASE_CELLS_BY_DEFINITION = Object.fromEntries(
  LATER.filter((version) => version >= 4).map((version) => [version, CASE_CELLS_FOUR]),
);
export const cellsFor = (definitionVersion) => {
  const cells = CELLS_BY_DEFINITION[definitionVersion];
  if (!cells) throw new Error(`the cells of definition version ${definitionVersion} are not known`);
  return cells;
};
export const caseCellsFor = (definitionVersion) =>
  CASE_CELLS_BY_DEFINITION[definitionVersion] ?? [];
// Choice 6a of the consistency sheet: each case builds two screens of one kind, on both branches.
const SCREENS_PER_CASE = 2;
const DECIDERS = ["owner", "none"];
const VERSIONS = ["plugin_version", "task_set_version", "definition_version", "thresholds_version"];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const NOT_MEASURED = "chưa đo";

// The method's second version (item 21.4, question 2a of the redecision sheet), named by the run
// file's method_version: each screen asked on its own, the M1 counts sealed with the labels, the
// builders' questions kept. A run that names none was measured by the first. The definition and
// the five thresholds are the same under both: only how a run is taken changes.
export const METHOD_TWO = 2;
const secondMethod = (run) => Number(run?.method_version ?? 1) >= METHOD_TWO;
// The method's third version (item 22.4, choices 4a and 8a of the threshold sheet): the
// repository-level words the owner gave before the first screen are kept apart, and the deviation
// the reviewer struck in both branches is sealed with the labels too. It measures by definition 3.
export const METHOD_THREE = 3;
const METHODS = [1, METHOD_TWO, METHOD_THREE];
const thirdMethod = (run) => Number(run?.method_version ?? 1) >= METHOD_THREE;
// The counts a reviewer and the machine give before anyone sees a build: sealed with the labels.
const SEALED_CELLS = ["M1-machine", "M1-reviewer"];
const SEALED_CELLS_THREE = [...SEALED_CELLS, "deviation-counted", "deviation"];
const sealedCellsOf = (run) => (thirdMethod(run) ? SEALED_CELLS_THREE : SEALED_CELLS);
// Under the third method, a run of definition 4 seals the consistency measures of each case too: the
// count the machine gave and the number the reviewer struck, like the deviation.
const SEALED_CASE_CELLS = ["D1", "D2", "D3"].flatMap((id) => [`${id}-counted`, id]);
const sealedCaseCellsOf = (run) =>
  thirdMethod(run) && caseCellsFor(run?.definition_version).length > 0 ? SEALED_CASE_CELLS : [];

// What the owner is asked on one screen (both builds may be taken, or neither) lives with the
// channel his verdicts go through.
export { verdictQuestion };
// A method-2 verdict answers the very words of its screen's question.
const ASKS_EACH = (question, screenId) => question.trim() === verdictQuestion(screenId);

const filled = (text) => typeof text === "string" && text.trim() !== "";

export const taskSetProblems = (tasks) => {
  const found = [];
  const screens = tasks?.screens ?? [];
  if (!Number.isInteger(tasks?.version)) found.push("the task set has no version number");
  if (screens.length < 3) found.push("the task set needs at least three screens");
  if (!filled(tasks?.closing)) found.push("the task set has no closing words");
  const ids = new Set();
  screens.forEach((screen, index) => {
    if (ids.has(screen.id)) found.push(`the screen ${screen.id} is named twice`);
    ids.add(screen.id);
    if (screen.order !== index + 1) found.push(`${screen.id} is not in order: orders run 1, 2, 3`);
    if (!filled(screen.prompt)) found.push(`${screen.id} has no words`);
    // Words for one branch only would make the two builds answer two tasks.
    for (const key of Object.keys(screen).filter((k) => !SCREEN_KEYS.includes(k))) {
      found.push(
        `${screen.id} has ${key}: a screen gives both branches the same words, nothing else`,
      );
    }
  });
  return found;
};

// The words a build of a screen gets. The branch does not change them; it is asked so a call that
// names no branch, or a third one, is refused. A case named must be the screen's own.
export const promptFor = (tasks, screenId, branch, caseId) => {
  if (!BRANCHES.includes(branch))
    throw new Error(`the branch is one of ${BRANCHES.join(", ")}, not ${branch}`);
  const screen = screensOfTasks(tasks).find((s) => s.id === screenId);
  if (!screen) throw new Error(`the task set has no screen ${screenId}`);
  if (caseId !== undefined && screen.case !== caseId)
    throw new Error(`${screenId} is not a screen of case ${caseId}`);
  return `${screen.prompt}\n\n${tasks.closing}`;
};

// The M1 counts of each screen of each branch, in one order.
const countsOf = (run) =>
  (run?.screens ?? [])
    .map((screen) => ({
      id: screen.id,
      ...Object.fromEntries(
        BRANCHES.map((branch) => [
          branch,
          Object.fromEntries(
            sealedCellsOf(run).map((cell) => [cell, screen[branch]?.[cell] ?? null]),
          ),
        ]),
      ),
    }))
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
// The sealed cells of each case and branch, in one order; none for a run they do not apply to.
const caseCountsOf = (run) =>
  sealedCaseCellsOf(run).length === 0
    ? []
    : (run?.cases ?? [])
        .map((one) => ({
          id: one.id,
          ...Object.fromEntries(
            BRANCHES.map((branch) => [
              branch,
              Object.fromEntries(
                sealedCaseCellsOf(run).map((cell) => [cell, one[branch]?.[cell] ?? null]),
              ),
            ]),
          ),
        }))
        .sort((a, b) => String(a.id).localeCompare(String(b.id)));
const unfinalCounts = (run) => [
  ...countsOf(run).flatMap((screen) =>
    BRANCHES.flatMap((branch) =>
      sealedCellsOf(run).map((cell) =>
        cellProblem(`${screen.id} ${branch} ${cell}`, screen[branch][cell]),
      ),
    ).filter(Boolean),
  ),
  ...caseCountsOf(run).flatMap((one) =>
    BRANCHES.flatMap((branch) =>
      sealedCaseCellsOf(run).map((cell) =>
        cellProblem(`case ${one.id} ${branch} ${cell}`, one[branch][cell]),
      ),
    ).filter(Boolean),
  ),
];

// The seal of the method's second version: the labels and the M1 counts in one fingerprint, so a
// count changed after the labels were drawn no longer matches. Refused while a count is not final.
export const sealFingerprint = (labels, run) => {
  const open = unfinalCounts(run);
  if (open.length > 0) {
    throw new Error(`the M1 counts are not final before the seal: ${open.join("; ")}`);
  }
  const cases = caseCountsOf(run);
  // A run with no case cell to seal keeps the fingerprint it always had.
  return fingerprint({ labels, counts: countsOf(run), ...(cases.length > 0 ? { cases } : {}) });
};
const sealOf = (run) => {
  if (!secondMethod(run)) return fingerprint(run.labels);
  try {
    return sealFingerprint(run.labels, run);
  } catch {
    return null;
  }
};

// For each screen, which build stands under A and which under B, drawn at random, with a salt so the
// fingerprint cannot be undone by trying the few tables there are.
export const makeLabels = (screenIds) => ({
  salt: randomBytes(16).toString("hex"),
  screens: Object.fromEntries(
    screenIds.map((id) => [id, randomInt(2) === 0 ? { A: "P", B: "C" } : { A: "C", B: "P" }]),
  ),
});

const verdictProblems = (run, screens) =>
  (run.verdicts ?? []).flatMap((verdict) => {
    const label = `the verdict on ${verdict.screen} ${verdict.label}`;
    const found = [];
    if (!screens.has(verdict.screen)) found.push(`${label} names no screen of the run`);
    if (!["A", "B"].includes(verdict.label)) found.push(`${label}: the label is A or B`);
    if (!filled(verdict.words)) found.push(`${label} has no words of the owner`);
    if (!DAY.test(verdict.on ?? "")) found.push(`${label} has no day (YYYY-MM-DD)`);
    if (!filled(verdict.question))
      found.push(`${label} does not say the question the words answered`);
    else if (secondMethod(run) && !ASKS_EACH(verdict.question, verdict.screen)) {
      found.push(
        `${label}: the question offers A or B only; ask on ${verdict.screen} alone, offering both and neither, per screen`,
      );
    }
    if (typeof verdict.accepted !== "boolean") {
      found.push(`${label} does not say whether the owner took it`);
    }
    return found;
  });

// The rounds a build took before the owner took it, from the verdicts given under its label in the
// order they were said (the run file lists them so): 0 when
// the first verdict takes it, k when it is taken after k lists of changes, 4 when three lists did
// not get it taken; null while it is still waiting.
export const roundsOf = (verdicts) => {
  const taken = verdicts.findIndex((v) => v.accepted === true);
  if (taken >= 0) return taken;
  return verdicts.length >= 3 ? 4 : null;
};

// The labels cover the screens the owner judges: every screen, but those of a case with no decider.
const labelProblems = (run) => {
  const found = [];
  const ids = judgedOf(run)
    .map((s) => s.id)
    .sort();
  if (run.finished === true && !run.labels)
    found.push(`${run.id} is finished with its labels still closed`);
  if (!run.labels) return found;
  const labelled = Object.keys(run.labels.screens ?? {}).sort();
  if (labelled.join() !== ids.join())
    found.push(
      `${run.id}: the labels name ${labelled.join(", ")}, the run judges ${ids.join(", ")}`,
    );
  for (const [id, pair] of Object.entries(run.labels.screens ?? {})) {
    if ([pair?.A, pair?.B].sort().join() !== "C,P")
      found.push(`${run.id}: the labels of ${id} do not give one build of each branch`);
  }
  if (run.finished !== true) return found;
  for (const screen of judgedOf(run)) {
    for (const label of ["A", "B"]) {
      const given = (run.verdicts ?? []).filter((v) => v.screen === screen.id && v.label === label);
      const rounds = roundsOf(given);
      const branch = run.labels.screens?.[screen.id]?.[label];
      if (rounds === null)
        found.push(`${run.id} is finished with no verdict that settles ${screen.id} ${label}`);
      else if (branch && screen[branch]?.M2 !== rounds) {
        found.push(
          `${run.id}: ${screen.id} ${branch} M2 is ${screen[branch]?.M2}, the verdicts under ${label} give ${rounds}`,
        );
      }
    }
  }
  return found;
};

// Method 3: the words the owner gave before the first screen, for the whole repository, each with
// the question it answered and its day; counted for no screen.
const repositoryWordsProblems = (run) => {
  if (!thirdMethod(run)) return [];
  if (!Array.isArray(run.repository_words)) {
    return [
      `${run.id}: method 3 keeps the repository-level words apart in repository_words (an empty list when none was given)`,
    ];
  }
  return run.repository_words.flatMap((given, index) => {
    const label = `${run.id}: repository word ${index + 1}`;
    const found = [];
    if (!filled(given?.words)) found.push(`${label} has no words of the owner`);
    if (!DAY.test(given?.on ?? "")) found.push(`${label} has no day (YYYY-MM-DD)`);
    if (!filled(given?.question))
      found.push(`${label} does not say the question the words answered`);
    return found;
  });
};

// Definition 3 promises how its split cells add up (definition.json, reported_as): a whole is the
// sum of its parts, the agreed and changed choices are among those declared, and the reviewer only
// strikes, so deviation after striking is never above the count. Read only when every cell named
// is a number: a cell not measured keeps its reason.
const SUMS_THREE = [
  { whole: "M1", parts: ["M1-machine", "M1-reviewer"], equal: true },
  { whole: "M3", parts: ["M3-right", "M3-wrong"], equal: true },
  { whole: "declared", parts: ["declared-agreed", "declared-changed"], equal: false },
];
const measuredNumber = (value) => Number.isFinite(value) && value >= 0;
const sumProblem = (label, cells, { whole, parts, equal }) => {
  const values = parts.map((part) => cells[part]);
  if (![cells[whole], ...values].every(measuredNumber)) return null;
  const total = values.reduce((a, b) => a + b, 0);
  const named = parts.map((part, i) => `${part} ${values[i]}`).join(" and ");
  if (equal && total !== cells[whole])
    return `${label}: ${named} add up to ${total}, not ${whole} ${cells[whole]}`;
  if (!equal && total > cells[whole])
    return `${label}: ${named} are more than ${whole} ${cells[whole]}`;
  return null;
};
const struckProblem = (label, cells) => {
  const [struck, counted] = [cells.deviation, cells["deviation-counted"]];
  if (!measuredNumber(struck) || !measuredNumber(counted) || struck <= counted) return null;
  return `${label}: deviation ${struck} after striking is more than deviation-counted ${counted}`;
};
const splitProblems = (run) => {
  if (!(run?.definition_version >= 3)) return [];
  return (run.screens ?? []).flatMap((screen) =>
    BRANCHES.flatMap((branch) => {
      const label = `${screen.id} ${branch}`;
      const cells = screen[branch] ?? {};
      return [
        ...SUMS_THREE.map((sum) => sumProblem(label, cells, sum)),
        struckProblem(label, cells),
      ].filter(Boolean);
    }),
  );
};

// Definition 4: the cases of the run, each with its decider and the consistency cells of both
// branches; every screen names its case, and each case builds two screens of one kind (6a).
const casesProblems = (run) => {
  const cells = caseCellsFor(run?.definition_version);
  if (cells.length === 0) return [];
  if (!Array.isArray(run.cases) || run.cases.length === 0) {
    return [
      `${run.id}: definition ${run.definition_version} counts the consistency measures per case: list the cases, each with its decider and cells`,
    ];
  }
  const found = [];
  const ids = [];
  for (const one of run.cases) {
    if (!filled(one?.id)) {
      found.push(`${run.id}: a case has no id`);
      continue;
    }
    if (ids.includes(one.id)) found.push(`${run.id}: case ${one.id} is named twice`);
    ids.push(one.id);
    if (!DECIDERS.includes(one.decider)) {
      found.push(`${run.id}: case ${one.id}: decider is ${DECIDERS.join(" or ")}`);
    }
    for (const branch of BRANCHES) {
      for (const cell of cells) {
        const problem = cellProblem(`case ${one.id} ${branch} ${cell}`, one[branch]?.[cell]);
        if (problem) found.push(problem);
      }
      for (const id of ["D1", "D2", "D3"]) {
        const [struck, counted] = [one[branch]?.[id], one[branch]?.[`${id}-counted`]];
        if (measuredNumber(struck) && measuredNumber(counted) && struck > counted) {
          found.push(
            `case ${one.id} ${branch}: ${id} ${struck} after striking is more than ${id}-counted ${counted}`,
          );
        }
      }
    }
  }
  for (const screen of run.screens ?? []) {
    if (!ids.includes(screen.case)) found.push(`${screen.id} names no case of the run`);
  }
  for (const id of ids) {
    const built = (run.screens ?? []).filter((screen) => screen.case === id);
    const kinds = [...new Set(built.map((screen) => screen.kind))];
    if (built.length !== SCREENS_PER_CASE) {
      found.push(
        `case ${id} has ${built.length} screens: choice 6a builds two screens of one kind in each case`,
      );
    } else if (kinds.length !== 1 || !filled(kinds[0])) {
      found.push(
        `case ${id} builds ${kinds.join(" and ") || "no kind"}: choice 6a builds two screens of one kind`,
      );
    }
  }
  return found;
};

// The cells a run fills: those of the definition it names; a definition this file does not know
// is said, and its cells are not read.
const cellsOfRun = (run) => {
  try {
    return { cells: cellsFor(run?.definition_version ?? 1), found: [] };
  } catch (error) {
    return { cells: [], found: [`${run?.id}: ${error.message}`] };
  }
};

export const runFileProblems = (run, tasks, caseSet = caseSetOf(tasks)) => {
  const found = [];
  if (run?.method_version !== undefined && !METHODS.includes(run.method_version)) {
    found.push(
      `${run?.id}: method_version is 1, 2 or 3, not ${JSON.stringify(run.method_version)}`,
    );
  }
  if (thirdMethod(run) && !(run.definition_version >= 3)) {
    found.push(
      `${run.id}: method 3 measures by definition 3 or later, not ${run.definition_version}`,
    );
  }
  const { cells, found: unknown } = cellsOfRun(run);
  found.push(...unknown);
  if (!filled(run?.id)) found.push("a run has no id");
  if (!DAY.test(run?.day ?? "")) found.push(`${run?.id} has no day`);
  for (const key of VERSIONS) {
    const value = run?.[key];
    const given = key === "plugin_version" ? filled(value) : Number.isInteger(value);
    if (!given) found.push(`${run?.id} does not say its ${key}`);
  }
  const screens = new Map((run?.screens ?? []).map((s) => [s.id, s]));
  for (const task of screensOfTasks(tasks)) {
    const screen = screens.get(task.id);
    if (!screen) {
      found.push(`${run?.id} has no line for the screen ${task.id}`);
      continue;
    }
    for (const branch of BRANCHES) {
      for (const cell of cells) {
        const problem = cellProblem(`${task.id} ${branch} ${cell}`, screen[branch]?.[cell]);
        if (problem) found.push(problem);
      }
    }
  }
  found.push(...verdictProblems(run ?? {}, screens));
  if ((run?.verdicts ?? []).length > 0 && !run.labels_hash) {
    found.push(
      `${run.id} has verdicts but no sealed labels: seal the labels before the first verdict`,
    );
  }
  found.push(...labelProblems(run ?? {}));
  found.push(...repositoryWordsProblems(run ?? {}));
  found.push(...splitProblems(run));
  found.push(...casesProblems(run ?? {}));
  found.push(...caseRunProblems(run ?? {}, tasks, caseSet, cells));
  if (secondMethod(run) && run.finished === true && !Array.isArray(run.asked)) {
    found.push(
      `${run.id} keeps no questions the builders asked: copy them into asked before the copies go`,
    );
  }
  if (run?.labels && run.labels_hash !== sealOf(run)) {
    found.push(`${run.id}: the labels do not match the fingerprint sealed before the verdicts`);
  }
  return found;
};

const git = (repo, ...args) => spawnSync("git", ["-C", repo, ...args], { encoding: "utf8" });

// The fingerprint of the labels stands in a commit before the first verdict: the run names that
// commit, which the branch holds, and the run file there has the same fingerprint and no verdict.
export const sealedProblems = (repo, file, run) => {
  if ((run.verdicts ?? []).length === 0) return [];
  const at = run.labels_sealed_in;
  if (!filled(at))
    return [
      `${run.id} has verdicts but no labels_sealed_in: name the commit that sealed the labels`,
    ];
  if (!/^[0-9a-f]{7,40}$/.test(at))
    return [`${run.id}: labels_sealed_in is a commit id, not ${at}`];
  if (git(repo, "merge-base", "--is-ancestor", at, "HEAD").status !== 0) {
    return [`${run.id}: the labels were not sealed in ${at}, which this branch does not hold`];
  }
  const shown = git(repo, "show", `${at}:${file}`);
  if (shown.status !== 0)
    return [`${run.id}: ${file} did not exist in ${at}, so the labels were not sealed there`];
  let then;
  try {
    then = JSON.parse(shown.stdout);
  } catch {
    return [`${run.id}: ${file} in ${at} cannot be read, so the labels were not sealed there`];
  }
  const found = [];
  // The seal stood where others could see it, on a day no later than the first verdict.
  const pushed = git(repo, "branch", "-r", "--contains", at);
  if (pushed.status !== 0 || pushed.stdout.trim() === "") {
    found.push(
      `${run.id}: the seal ${at} was never pushed, so nothing shows it stood before the verdicts`,
    );
  }
  const sealedOn = git(repo, "show", "-s", "--format=%cs", at).stdout.trim();
  const firstVerdict = run.verdicts.map((v) => v.on).sort()[0];
  if (sealedOn > firstVerdict) {
    found.push(
      `${run.id}: the seal ${at} is dated ${sealedOn}, after the first verdict day ${firstVerdict}`,
    );
  }
  if (then.labels_hash !== run.labels_hash)
    found.push(`${run.id}: ${at} sealed another fingerprint of the labels`);
  if (secondMethod(run)) {
    const open = unfinalCounts(then);
    if (open.length > 0) {
      found.push(`${run.id}: the M1 counts were not final at the seal ${at}: ${open.join("; ")}`);
    } else if (JSON.stringify(countsOf(then)) !== JSON.stringify(countsOf(run))) {
      found.push(`${run.id}: the M1 counts changed after the seal ${at}`);
    }
  }
  if ((then.verdicts ?? []).length > 0 || then.labels) {
    found.push(
      `${run.id}: ${at} already holds verdicts or the labels: the seal must stand before the first verdict`,
    );
  }
  return found;
};

// A finished run on the main branch stays as it is: a later run adds a file, it never rewrites one.
export const frozenProblems = (onMain, local) =>
  onMain
    .filter((run) => run.finished === true)
    .filter((run) => {
      const now = local.find((r) => r.id === run.id);
      return !now || fingerprint(now) !== fingerprint(run);
    })
    .map((run) => `${run.id} is finished on the main branch and was rewritten or taken away`);

const sum = (screens, branch, cell) => {
  const values = screens.map((s) => s[branch]?.[cell]);
  return values.length > 0 && values.every((v) => Number.isFinite(v))
    ? values.reduce((a, b) => a + b, 0)
    : NOT_MEASURED;
};
const max = (screens, branch, cell) => {
  const values = screens.map((s) => s[branch]?.[cell]);
  return values.length > 0 && values.every((v) => Number.isFinite(v))
    ? Math.max(...values)
    : NOT_MEASURED;
};
const firstTime = (screens, branch) => {
  const values = screens.map((s) => s[branch]?.M2);
  return values.length > 0 && values.every((v) => Number.isFinite(v))
    ? values.filter((v) => v === 0).length
    : NOT_MEASURED;
};
const curve = (screens, branch, cell) =>
  screens
    .map((s) => (Number.isFinite(s[branch]?.[cell]) ? s[branch][cell] : NOT_MEASURED))
    .join("→");

// One line per run, ordered by day then id: the plugin version and the measures that answer the two
// hypotheses. A second run adds a line; the lines before it stay as they were.
export const trend = (runs) =>
  [...runs]
    .sort(
      (a, b) =>
        String(a.day).localeCompare(String(b.day)) || String(a.id).localeCompare(String(b.id)),
    )
    .map((run) => {
      // A case with no decider measures no screen cell (choice 7a): the line reads the others, by
      // case in the order the run lists its cases, then in the order of building (each case of task
      // set 2 numbers its own screens 1, 2).
      const caseAt = (screen) => {
        const at = (run.cases ?? []).findIndex((one) => one.id === screen.case);
        return at === -1 ? Number.MAX_SAFE_INTEGER : at;
      };
      const screens = [...judgedOf(run)].sort((a, b) => caseAt(a) - caseAt(b) || a.order - b.order);
      return [
        `${run.day} ${run.id}`,
        `plugin ${run.plugin_version}`,
        `đề v${run.task_set_version}`,
        `M1 P cao nhất ${max(screens, "P", "M1")}`,
        `lệch P/C ${sum(screens, "P", "deviation")}/${sum(screens, "C", "deviation")}`,
        `nhận ngay P/C ${firstTime(screens, "P")}/${firstTime(screens, "C")}`,
        `M3 P ${curve(screens, "P", "M3")}`,
        `token P/C ${sum(screens, "P", "new-tokens")}/${sum(screens, "C", "new-tokens")}`,
        // Definition 3 adds its two numbers; the lines of earlier runs stay as they were.
        ...(run.definition_version >= 3
          ? [
              `lời P/C ${sum(screens, "P", "M4")}/${sum(screens, "C", "M4")}`,
              `câu sai P cao nhất ${max(screens, "P", "M3-wrong")}`,
            ]
          : []),
        // Definition 4 adds the consistency measures, added up over the cases.
        ...(run.definition_version >= 4
          ? [
              `nhất quán P/C ${["D1", "D2", "D3"]
                .map(
                  (id) => `${id} ${sum(run.cases ?? [], "P", id)}/${sum(run.cases ?? [], "C", id)}`,
                )
                .join(" ")}`,
            ]
          : []),
      ].join(" | ");
    });

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

export const readRuns = (board = BOARD) => {
  const folder = path.join(board, "runs");
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => ({
      file: `docs/scoreboard/runs/${name}`,
      run: readJson(path.join(folder, name)),
    }));
};

export const readTasks = (version, board = BOARD) =>
  readJson(path.join(board, `tasks/v${version}.json`));
// The case set a task set of cases is built on (docs/scoreboard/cases/); none for task set 1.
const readCaseSet = (version, board) => readJson(path.join(board, `cases/v${version}.json`));
function caseSetOf(tasks, board = BOARD) {
  return Array.isArray(tasks?.cases) ? readCaseSet(tasks.case_set_version ?? 1, board) : null;
}

const onMain = (file, root = ROOT) => {
  if (git(root, "rev-parse", "--verify", "--quiet", "origin/main").status !== 0) return null;
  const shown = git(root, "show", `origin/main:${file}`);
  return shown.status === 0 ? shown.stdout : null;
};

const taskSetsProblems = (versions, mainVersions, board) => {
  const found = [];
  const sets = readdirSync(path.join(board, "tasks")).filter((name) => /^v\d+\.json$/.test(name));
  for (const name of sets) {
    const tasks = readJson(path.join(board, "tasks", name));
    const shape = Array.isArray(tasks.cases)
      ? caseTaskSetProblems(tasks, caseSetOf(tasks, board))
      : taskSetProblems(tasks);
    found.push(...shape.map((line) => `${name}: ${line}`));
    if (name !== `v${tasks.version}.json`)
      found.push(`${name} says it is version ${tasks.version}`);
    // Each set is its own file: its fingerprint is the one recorded for its version.
    const own = { [tasks.version]: versions.tasks?.[String(tasks.version)] };
    found.push(
      ...versionProblems(`task set ${tasks.version}`, tasks, own).filter(
        (l) => !/none left out/.test(l),
      ),
    );
  }
  found.push(...historyProblems("tasks", versions.tasks, mainVersions.tasks));
  return { found, sets };
};

// Everything one run is held to: its cells and verdicts against its task set, its seal, and the
// verdicts given since the answers channel, read through it (decision 0189). `root` is the
// repository the run file lies in, and `file` its path there.
export const runProblems = (root, file, run, sets) => {
  const board = boardOf(root);
  const found = [];
  if (!sets.includes(`v${run.task_set_version}.json`)) {
    found.push(`${run.id} was built from a task set this repository does not have`);
  } else {
    const tasks = readTasks(run.task_set_version, board);
    found.push(...runFileProblems(run, tasks, caseSetOf(tasks, board)));
  }
  found.push(...sealedProblems(root, file, run));
  found.push(...verdictChannelProblems(root, run, { file }));
  return found;
};

// The task sets, with their versions, and every run (runProblems), and the finished runs of the main
// branch left as they were; of this repository, or of the one `root` names.
export const checkProblems = (root = ROOT) => {
  const board = boardOf(root);
  const versions = readJson(path.join(board, "versions.json"));
  const mainVersions = JSON.parse(onMain("docs/scoreboard/versions.json", root) ?? "{}");
  const { found, sets } = taskSetsProblems(versions, mainVersions, board);
  const runs = readRuns(board);
  for (const { file, run } of runs) found.push(...runProblems(root, file, run, sets));
  const mainRuns = git(root, "ls-tree", "--name-only", "origin/main", "docs/scoreboard/runs/");
  const finished = (mainRuns.status === 0 ? mainRuns.stdout.split("\n") : [])
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(onMain(file, root) ?? "{}"));
  found.push(
    ...frozenProblems(
      finished,
      runs.map((r) => r.run),
    ),
  );
  return found;
};

const option = (args, name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

const main = (args) => {
  const [flag, value] = args;
  try {
    const tasksAsked = () => readTasks(Number(option(args, "--version", "1")));
    if (
      args.includes("--case") &&
      [
        "--prepare",
        "--setup",
        "--snapshot",
        "--builder",
        "--m1",
        "--deviation",
        "--case-file",
        "--remove",
      ].includes(flag)
    ) {
      // One case of task set 2: its two copies, the ledgers of its copy P, the builders' commands for
      // a screen, the counts of a build from the copy's base, its case file read, its copies gone.
      console.log(caseCommand(flag, args, { lab: ROOT, tasks: readTasks(2), home: homedir() }));
    } else if (flag === "--prompt") {
      // The words, and on the error stream their fingerprint, so both sessions show the same text.
      const caseId = option(args, "--case", undefined);
      const words = promptFor(tasksAsked(), value, option(args, "--branch", ""), caseId);
      console.log(words);
      console.error(`fingerprint ${fingerprint(words)}`);
    } else if (flag === "--labels") {
      const tasks = tasksAsked();
      const screens = labelScreens(tasks, caseSetOf(tasks), value);
      const labels = makeLabels(screens);
      const file = option(args, "--run", null);
      const given = file ? JSON.parse(readFileSync(file, "utf8")) : null;
      const hash = secondMethod(given) ? sealFingerprint(labels, given) : fingerprint(labels);
      console.log(JSON.stringify({ labels, labels_hash: hash }, null, 2));
    } else if (flag === "--question") {
      const tasks = tasksAsked();
      if (Array.isArray(tasks.cases)) askable(tasks, caseSetOf(tasks), value);
      console.log(verdictQuestion(value));
    } else if (flag === "--prepare") {
      const copies = prepareCopies({
        repo: ROOT,
        tag: option(args, "--tag", ""),
        root: option(args, "--root", path.join(homedir(), "dev")),
        notes: option(args, "--notes", ""),
      });
      console.log(JSON.stringify(copies, null, 2));
    } else if (flag === "--snapshot") {
      const kept = snapshotLedgers(option(args, "--from", ""), option(args, "--into", ""));
      console.log(kept.join("\n"));
    } else if (flag === "--remove") {
      const asked = removeCopies({
        notes: option(args, "--notes", ""),
        into: option(args, "--into", ""),
      });
      const block = deletionBlock(option(args, "--notes", ""));
      console.log(
        `${asked.length} file(s) the builders wrote, kept. The machine deletes nothing under the root: run this to delete the copies:\n${block}`,
      );
    } else if (flag === "--trend") {
      const lines = trend(readRuns().map((r) => r.run));
      console.log(lines.length > 0 ? lines.join("\n") : "no run yet");
    } else if (flag === "--check") {
      const found = checkProblems(path.resolve(option(args, "--root", ROOT)));
      for (const line of found) console.error(`scoreboard_run: ${line}`);
      if (found.length === 0) console.log("scoreboard_run: task sets and runs in order");
      return found.length === 0 ? 0 : 1;
    } else {
      throw new Error(
        "usage: node tools/scoreboard_run.mjs --prompt SCREEN --branch P|C [--version N] [--case ID] | --labels SCREEN,...|judged [--run FILE] [--version N] | --question SCREEN [--version N] | --prepare [--case ID [--twin]] --tag TAG --notes DIR [--root DIR] [--repo-setup DIR] | --setup --case ID --notes DIR --words FILE | --snapshot (--from DIR --into DIR | --case ID --notes DIR --screen SCREEN) | --builder --case ID --notes DIR --screen SCREEN | (--m1|--deviation) --case ID --notes DIR --screen SCREEN --branch P|C --range BASE..HEAD [--since REV] | --case-file --case ID --notes DIR | --remove [--case ID] --notes DIR --into FILE | --trend | --check [--root DIR]",
      );
    }
    return 0;
  } catch (error) {
    console.error(`scoreboard_run: ${error.message}`);
    return 2;
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
