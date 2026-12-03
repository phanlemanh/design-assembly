// A run on the case set of stage 26 (item 26.4, docs/trials/stage-26-4-baseline-sheet.md): the task
// set of version 2 gives each case two screens of one kind (choice 6a), the same words on both
// branches; the run file keeps, per case and branch, the seven parts audit --parts prints before and
// after, and the setup of branch P (C4 of the charter); case e, with no decider, has no verdict, no
// label and no measured screen cell (choice 7a); K2 adds up the screens taken at once over the cases
// with a decider (choice 5a). tools/scoreboard_run.mjs reads a task set and a run through here.

// The seven parts of spec 0025, as plugins/design-assembly/scripts/release-parts.mjs names them; a
// test holds the two together.
export const PART_IDS = ["P1", "P2", "P3", "P4", "P5", "P6", "P7"];
export const PART_STATES = ["tới", "lùi", "chưa tới"];
// C4 of the charter: what setting the plugin up took on branch P.
export const SETUP_CELLS = ["questions", "reruns", "commits"];
const BRANCHES = ["P", "C"];
export const SCREEN_KEYS = ["id", "order", "kind", "route", "prompt"];
const CASE_KEYS = ["id", "kind", "screens"];
const SCREENS_PER_CASE = 2;
const NO_DECIDER = "none";
const COPY_FROM = ["floor", "clone"];
const COMMIT = /^[0-9a-f]{7,40}$/;

const filled = (text) => typeof text === "string" && text.trim() !== "";
const measuredNumber = (value) => Number.isFinite(value) && value >= 0;
const notMeasured = (value) =>
  value !== null && typeof value === "object" && filled(value.not_measured);
// A measured cell: a number, or not_measured with its reason. Both task sets read cells through here.
export const cellProblem = (label, value) => {
  if (value === undefined || value === null)
    return `${label} is empty: a number, or not_measured with its reason`;
  if (typeof value === "object")
    return notMeasured(value) ? null : `${label} is not measured without a reason`;
  return measuredNumber(value) ? null : `${label} is not a number`;
};

// Every screen of a task set, each with the case it belongs to: task set 1 lists its screens,
// task set 2 lists them under its cases.
export const screensOfTasks = (tasks) =>
  Array.isArray(tasks?.cases)
    ? tasks.cases.flatMap((one) =>
        (one?.screens ?? []).map((screen) => ({ ...screen, case: one.id })),
      )
    : (tasks?.screens ?? []);

const deciderOf = (caseSet, id) =>
  (caseSet?.cases ?? []).find((one) => one.id === id)?.axes?.decider;

const caseScreensProblems = (one, seen) => {
  const found = [];
  const screens = one.screens ?? [];
  if (screens.length === 0) return [`case ${one.id} has no screens`];
  if (screens.length !== SCREENS_PER_CASE) {
    found.push(
      `case ${one.id} has ${screens.length} screens: choice 6a builds two screens of one kind`,
    );
  }
  const kinds = [...new Set([one.kind, ...screens.map((screen) => screen.kind)])];
  if (kinds.length !== 1 || !filled(kinds[0])) {
    found.push(`case ${one.id} builds ${kinds.join(" and ")}: choice 6a builds one kind`);
  }
  screens.forEach((screen, index) => {
    if (seen.has(screen.id)) found.push(`${screen.id} is named twice`);
    seen.add(screen.id);
    if (!String(screen.id).startsWith(`${one.id}-`))
      found.push(`${screen.id} does not begin with the name of its case, ${one.id}-`);
    if (screen.order !== index + 1) found.push(`${screen.id} is not in order: orders run 1, 2`);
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

const copiesProblems = (tasks, ids) => {
  const copies = tasks?.copies ?? {};
  const found = [];
  if (!filled(copies.root)) found.push("copies say no root to make the copies under");
  for (const id of ids) {
    const spec = copies.cases?.[id];
    if (!spec) {
      found.push(`case ${id}: copies say nothing of how its two copies are made`);
      continue;
    }
    if (!COPY_FROM.includes(spec.from))
      found.push(`case ${id}: a copy comes from ${COPY_FROM.join(" or ")}, not ${spec.from}`);
    if (spec.from === "clone" && !filled(spec.source))
      found.push(`case ${id}: a clone names its source`);
    if (spec.from === "clone" && spec.commit === undefined)
      found.push(`case ${id}: a clone names the commit it is pinned at`);
    else if (spec.commit !== undefined && !COMMIT.test(String(spec.commit)))
      found.push(`case ${id}: ${spec.commit} is not a commit id`);
    if (spec.licence === true && !filled(copies.licence?.from))
      found.push(`case ${id}: the licence line has no source file`);
  }
  if (ids.some((id) => copies.cases?.[id]?.from === "floor") && !filled(copies.floor?.preset))
    found.push("copies say no floor to lay");
  return found;
};

// Task set 2: the cases of the case set, each with two screens of one kind, and how its copies are
// made.
export const caseTaskSetProblems = (tasks, caseSet) => {
  const found = [];
  if (!Number.isInteger(tasks?.version)) found.push("the task set has no version number");
  if (!filled(tasks?.closing)) found.push("the task set has no closing words");
  const known = (caseSet?.cases ?? []).map((one) => one.id);
  const ids = [];
  const seen = new Set();
  for (const one of tasks?.cases ?? []) {
    if (!known.includes(one.id)) found.push(`case ${one.id} is not in the case set`);
    ids.push(one.id);
    for (const key of Object.keys(one).filter((k) => !CASE_KEYS.includes(k))) {
      found.push(`case ${one.id} has ${key}: a case gives its kind and its screens, nothing else`);
    }
    found.push(...caseScreensProblems(one, seen));
  }
  for (const id of known.filter((k) => !ids.includes(k))) found.push(`case ${id} has no screens`);
  found.push(...copiesProblems(tasks, ids));
  return found;
};

const findScreen = (tasks, screenId) => {
  const screen = screensOfTasks(tasks).find((one) => one.id === screenId);
  if (!screen) throw new Error(`the task set has no screen ${screenId}`);
  return screen;
};

// The screens the owner judges: those of the cases with a decider, never case e (choice 7a).
export const judgedScreenIds = (tasks, caseSet) =>
  screensOfTasks(tasks)
    .filter((screen) => deciderOf(caseSet, screen.case) !== NO_DECIDER)
    .map((screen) => screen.id);

// A screen the owner is asked about, or the reason it is not.
export const askable = (tasks, caseSet, screenId) => {
  const screen = findScreen(tasks, screenId);
  if (screen.case !== undefined && deciderOf(caseSet, screen.case) === NO_DECIDER) {
    throw new Error(
      `${screenId} is a screen of case ${screen.case}, which has no decider: choice 7a draws no label for it and asks no verdict`,
    );
  }
  return screenId;
};

// The screens a table of labels covers: "judged" for every screen the owner judges, or a list. A
// task set with no cases (version 1) takes only its own screens, so a screen of a case is refused.
export const labelScreens = (tasks, caseSet, list) => {
  const ids = String(list ?? "")
    .split(",")
    .filter(Boolean);
  if (!Array.isArray(tasks?.cases)) {
    const own = screensOfTasks(tasks).map((screen) => screen.id);
    for (const id of ids.filter((one) => !own.includes(one))) {
      throw new Error(
        `${id} is not a screen of task set ${tasks?.version}: the screens of a case are drawn with --version 2`,
      );
    }
    return ids;
  }
  return list === "judged"
    ? judgedScreenIds(tasks, caseSet)
    : ids.map((id) => askable(tasks, caseSet, id));
};

// The cases of a run with no decider, and the screens the owner judged: those of the others.
const undecidedOf = (run) =>
  new Set((run?.cases ?? []).filter((one) => one.decider === NO_DECIDER).map((one) => one.id));
export const judgedOf = (run) => {
  const undecided = undecidedOf(run);
  return (run?.screens ?? []).filter((screen) => !undecided.has(screen.case));
};

// K2 over the cases with a decider (choice 5a): the screens each branch had taken at once, added up,
// and each case beside; null while one M2 of a judged screen is not a number.
export const takenAtOnce = (run) => {
  const judged = judgedOf(run);
  const counts = (screens) => ({
    screens: screens.length,
    ...Object.fromEntries(
      BRANCHES.map((branch) => [branch, screens.filter((s) => s[branch]?.M2 === 0).length]),
    ),
  });
  if (judged.some((screen) => BRANCHES.some((b) => !measuredNumber(screen[b]?.M2)))) return null;
  const cases = [...new Set(judged.map((screen) => screen.case))].sort();
  return {
    ...counts(judged),
    cases: Object.fromEntries(
      cases.map((id) => [id, counts(judged.filter((screen) => screen.case === id))]),
    ),
  };
};

const partsProblems = (label, parts) => {
  if (!parts) return [`${label}: parts before and after are missing`];
  return ["before", "after"].flatMap((when) => {
    const lines = parts[when];
    if (lines === undefined) return [`${label}: the parts ${when} are missing`];
    if (notMeasured(lines)) return [];
    if (!Array.isArray(lines)) return [`${label}: the parts ${when} are seven lines`];
    const ids = lines.map((line) => line?.id);
    if (ids.join() !== PART_IDS.join())
      return [`${label}: the parts ${when} are P1 to P7 in order, not ${ids.join(",")}`];
    return lines.flatMap((line) => {
      const found = [];
      if (!PART_STATES.includes(line.state))
        found.push(
          `${label}: ${line.id} ${when} is ${PART_STATES.join(", ").replace(/, (?=[^,]*$)/, " or ")}, not ${line.state}`,
        );
      if (!filled(line.reason)) found.push(`${label}: ${line.id} ${when} gives no reason`);
      return found;
    });
  });
};

const setupProblems = (label, setup) => {
  if (!setup) return [`${label}: setup (C4) is missing: questions, reruns and commits`];
  return SETUP_CELLS.map((cell) => cellProblem(`${label} setup ${cell}`, setup[cell])).filter(
    Boolean,
  );
};

const casesAgainstTasks = (run, tasks, caseSet) => {
  const found = [];
  const named = (run.cases ?? []).map((one) => one.id);
  for (const one of tasks.cases ?? []) {
    if (!named.includes(one.id)) found.push(`the run has no line for case ${one.id}`);
  }
  for (const one of run.cases ?? []) {
    const decider = deciderOf(caseSet, one.id);
    if (decider !== undefined && one.decider !== decider)
      found.push(`case ${one.id}: the case set says its decider is ${decider}, not ${one.decider}`);
    for (const branch of BRANCHES) {
      found.push(...partsProblems(`case ${one.id} ${branch}`, one[branch]?.parts));
    }
    found.push(...setupProblems(`case ${one.id} P`, one.P?.setup));
  }
  const planned = new Map(screensOfTasks(tasks).map((screen) => [screen.id, screen]));
  for (const screen of run.screens ?? []) {
    const task = planned.get(screen.id);
    if (task && (task.case !== screen.case || task.kind !== screen.kind)) {
      found.push(
        `${screen.id} is a ${task.kind} screen of case ${task.case} in the task set, not ${screen.kind} of ${screen.case}`,
      );
    }
  }
  return found;
};

// Choice 7a: a case with no decider has no verdict, and no cell of its screens is measured.
const scopeProblems = (run, cells) => {
  const undecided = undecidedOf(run);
  const found = [];
  for (const screen of run.screens ?? []) {
    if (!undecided.has(screen.case)) continue;
    for (const branch of BRANCHES) {
      for (const cell of cells) {
        if (!notMeasured(screen[branch]?.[cell])) {
          found.push(
            `${screen.id} ${branch} ${cell}: case ${screen.case} has no decider, so choice 7a measures no cell of its screens (not_measured with the reason)`,
          );
        }
      }
    }
  }
  const ofScreen = new Map((run.screens ?? []).map((screen) => [screen.id, screen.case]));
  for (const verdict of run.verdicts ?? []) {
    const inCase = ofScreen.get(verdict.screen);
    if (undecided.has(inCase)) {
      found.push(
        `the verdict on ${verdict.screen} ${verdict.label}: case ${inCase} has no decider, and choice 7a asks no verdict`,
      );
    }
  }
  return found;
};

// Choice 5a: once every judged screen has its M2, the run adds K2 up over the cases with a decider.
const k2Problems = (run) => {
  const sum = takenAtOnce(run);
  if (sum === null) {
    if (run.finished === true && !notMeasured(run.k2))
      return [
        `k2: a finished case run adds up K2 over the cases with a decider, or says why not (not_measured)`,
      ];
    return [];
  }
  if (run.k2 === undefined)
    return run.finished === true
      ? [`k2: a finished case run adds up K2 over the cases with a decider`]
      : [];
  return JSON.stringify(run.k2) === JSON.stringify(sum)
    ? []
    : [
        `k2 is not the sum of the screens taken at once over cases ${Object.keys(sum.cases).join(", ")}: it is ${JSON.stringify(sum)}`,
      ];
};

// What a run on the case set keeps beyond the cells of definition 4. `cells` are the cells of one
// screen of one branch, as the run's definition names them.
export const caseRunProblems = (run, tasks, caseSet, cells) => {
  if (!Array.isArray(tasks?.cases)) return [];
  return [
    ...casesAgainstTasks(run, tasks, caseSet),
    ...scopeProblems(run, cells),
    ...k2Problems(run),
  ];
};
