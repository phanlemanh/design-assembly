// The case file a runner writes for one case of a case run, NOTES/case-<id>/case.json (the runner
// brief of item 26.7; item 26.8). Its cells go into the run file, which keeps a cell one way: a
// number, or {"not_measured": "<reason>"} (cellProblem of tools/scoreboard_case_run.mjs). In the 26.7
// re-run one runner wrote cells as objects ({value, counted, file, …}) and another left a cell out, so
// the one merging the files had to read each case its own way. This reader holds the case file to the
// run file's form: whatever else a runner keeps goes beside the cell, under a key of its own.
import { existsSync, readFileSync } from "node:fs";

// The machine cells of both branches of the case, and the setup of branch P (C4 of the charter).
const CASE_CELLS = ["D1-counted", "D2-counted", "D3-counted", "D1-repo", "D2-repo", "D3-repo"];
const SETUP_CELLS = ["questions", "reruns", "commits"];
// The machine cells of a screen, on both branches: branch C writes M3 as not measured.
const SCREEN_CELLS = ["M1-machine", "deviation-counted", "M3", "new-tokens"];
// Cells a runner may write or a reviewer fills later: held to the same form when they are there.
const LATER_CASE_CELLS = ["D1", "D2", "D3"];
const LATER_SCREEN_CELLS = [
  "M1",
  "M1-reviewer",
  "M1-machine-before-strike",
  "M2",
  "M3-right",
  "M3-wrong",
  "M4",
  "deviation",
  "deviation-counted-before-strike",
  "escapes",
  "false-alarms",
  "declared",
  "declared-agreed",
  "declared-changed",
  "time-to-merge",
];
const BRANCHES = ["P", "C"];
const ONE_WAY = 'write a number, or {"not_measured": "<reason>"}';

const filled = (text) => typeof text === "string" && text.trim() !== "";

// What is wrong with one cell, or null: a number of zero or more, or not_measured with its reason
// and nothing beside it.
export const caseCellProblem = (label, value) => {
  if (value === undefined) return `${label} is missing: ${ONE_WAY}`;
  if (value === null) return `${label} is null: ${ONE_WAY}`;
  if (typeof value === "number")
    return Number.isFinite(value) && value >= 0 ? null : `${label} is not a number of zero or more`;
  if (typeof value === "string") return `${label} is text, not a number: ${ONE_WAY}`;
  if (typeof value !== "object" || Array.isArray(value))
    return `${label} is neither a number nor {"not_measured": "<reason>"}`;
  if ("not_measured" in value) {
    if (!filled(value.not_measured)) return `${label} is not measured without a reason`;
    const beside = Object.keys(value).filter((key) => key !== "not_measured");
    return beside.length === 0
      ? null
      : `${label} carries ${beside.join(", ")} beside not_measured: keep them under a key of their own, beside the cell`;
  }
  if ("value" in value)
    return `${label} is an object with value: write the number itself (${JSON.stringify(value.value)}) in the cell, and keep the rest under a key of its own`;
  return `${label} is neither a number nor {"not_measured": "<reason>"}`;
};

const cellsProblems = (label, holder, required, later) => [
  ...required.map((cell) => caseCellProblem(`${label} ${cell}`, holder?.[cell])),
  ...later
    .filter((cell) => holder && cell in holder)
    .map((cell) => caseCellProblem(`${label} ${cell}`, holder[cell])),
];

const caseProblems = (one) =>
  BRANCHES.flatMap((branch) => [
    ...cellsProblems(`case ${branch}`, one?.[branch], CASE_CELLS, LATER_CASE_CELLS),
    ...(branch === "P" ? cellsProblems("case P setup", one?.P?.setup, SETUP_CELLS, []) : []),
  ]);

const screensProblems = (screens, { caseId, screens: expected }) => {
  const found = [];
  const given = Array.isArray(screens) ? screens : [];
  if (!Array.isArray(screens)) found.push("the case file has no list of screens");
  for (const screen of given) {
    if (!expected.includes(screen?.id)) {
      found.push(`${screen?.id} is not a screen of case ${caseId}`);
      continue;
    }
    for (const branch of BRANCHES) {
      found.push(
        ...cellsProblems(
          `${screen.id} ${branch}`,
          screen[branch],
          SCREEN_CELLS,
          LATER_SCREEN_CELLS,
        ),
      );
    }
  }
  const named = new Set(given.map((screen) => screen?.id));
  for (const id of expected.filter((one) => !named.has(one)))
    found.push(`the case file has no screen ${id}`);
  return found;
};

// Every problem of a case file, against the case and the screens the task set gives it.
export const caseFileProblems = (file, expect) => {
  const found = [];
  if (file?.case?.id !== expect.caseId)
    found.push(`the case file names case ${file?.case?.id}, not ${expect.caseId}`);
  return [
    ...found,
    ...caseProblems(file?.case).filter(Boolean),
    ...screensProblems(file?.screens, expect).filter(Boolean),
  ];
};

// A case file, read whole or refused whole, with every problem it has.
export const readCaseFile = (path, expect) => {
  if (!existsSync(path)) throw new Error(`no case file at ${path}`);
  let file;
  try {
    file = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error(`${path} is not JSON: ${error.message}`, { cause: error });
  }
  const found = caseFileProblems(file, expect);
  if (found.length > 0) {
    throw new Error(
      `${found.length} cell(s) of ${path} are not written one way:\n${found.map((line) => `- ${line}`).join("\n")}`,
    );
  }
  return file;
};
