// The case set of stage 26 (docs/scoreboard/cases/): which repositories the plugin is tried on, and which of
// the six axes of a case each one covers. It checks that every case is well formed and that a real
// repository is only read, and it reports what the set does not cover, so the gaps are declared, not hidden.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const AXES = {
  stage: ["new", "running-no-ledger", "ledger-older", "ledger-current"],
  foundation: ["floor", "design-file", "repo-code", "ledger"],
  components: ["floor", "registry", "repo-library"],
  frames: ["none", "registry-templates", "repo-code", "ledger"],
  builder: ["claude-code", "delivery-loop"],
  decider: ["owner", "none"],
};

// The routes the plugin offers, by the stage of the repository it starts from.
const ROUTES = {
  new: ["new", "starter"],
  "running-no-ledger": ["adopt"],
  "ledger-older": ["upgrade"],
  "ledger-current": ["build"],
};

// What a repository at each stage can have; an axis left out allows every value. A new repository has no
// ledger and no code of its own; once a ledger exists, the foundation and the frames are read from it; only a
// new repository goes the starter route, where no one decides.
const STAGE_ALLOWS = {
  new: {
    foundation: ["floor", "design-file"],
    components: ["floor", "registry"],
    frames: ["none", "registry-templates"],
  },
  "running-no-ledger": {
    foundation: ["floor", "design-file", "repo-code"],
    frames: ["none", "registry-templates", "repo-code"],
    decider: ["owner"],
  },
  "ledger-older": { foundation: ["ledger"], frames: ["ledger"], decider: ["owner"] },
  "ledger-current": { foundation: ["ledger"], frames: ["ledger"], decider: ["owner"] },
};

const allows = (stage, axis, value) => (STAGE_ALLOWS[stage]?.[axis] ?? AXES[axis]).includes(value);

// A pair of values on two axes is possible when some stage allows both.
function possible(left, leftValue, right, rightValue) {
  const stages = AXES.stage.filter(
    (stage) =>
      (left === "stage" ? stage === leftValue : allows(stage, left, leftValue)) &&
      (right === "stage" ? stage === rightValue : allows(stage, right, rightValue)),
  );
  return stages.length > 0;
}

const KINDS = ["throwaway", "real"];

function axisProblems(entry) {
  const found = [];
  for (const [axis, values] of Object.entries(AXES)) {
    const value = entry.axes?.[axis];
    if (value === undefined) found.push(`case ${entry.id} says nothing on the axis ${axis}`);
    else if (!values.includes(value)) {
      found.push(
        `case ${entry.id} has ${value} on the axis ${axis}, which has ${values.join(", ")}`,
      );
    } else if (AXES.stage.includes(entry.axes.stage) && !allows(entry.axes.stage, axis, value)) {
      found.push(
        `case ${entry.id} has ${axis} ${value}, which a repository at ${entry.axes.stage} cannot have`,
      );
    }
  }
  return found;
}

function routeProblems(entry) {
  const found = [];
  const fits = ROUTES[entry.axes?.stage];
  if (fits && !fits.includes(entry.route)) {
    found.push(
      `case ${entry.id} takes the route ${entry.route}, but a repository at ${entry.axes.stage} takes ${fits.join(" or ")}`,
    );
  }
  const noOne = entry.axes?.decider === "none";
  if (entry.route === "starter" && !noOne) {
    found.push(`case ${entry.id} takes the route starter, which is the one where no one decides`);
  }
  if (noOne && entry.route !== "starter") {
    found.push(`case ${entry.id} has no one to decide, which only the route starter allows`);
  }
  return found;
}

function realProblems(entry) {
  if (entry.kind !== "real") return [];
  const found = [];
  if (entry.read_only !== true)
    found.push(`case ${entry.id} is a real repository and is not read only`);
  if (typeof entry.copy !== "string" || entry.copy.trim() === "") {
    found.push(`case ${entry.id} is a real repository with no copy to run on`);
  }
  if (!entry.repository) found.push(`case ${entry.id} is a real repository with no name`);
  if (!entry.family) found.push(`case ${entry.id} is a real repository with no family`);
  return found;
}

// Every way the set is out of order, one line each. Empty means the set can be run.
export function caseProblems(set) {
  const found = [];
  const seen = new Set();
  for (const entry of set.cases ?? []) {
    if (seen.has(entry.id)) found.push(`the case ${entry.id} is named twice`);
    seen.add(entry.id);
    if (!KINDS.includes(entry.kind))
      found.push(`case ${entry.id} is neither ${KINDS.join(" nor ")}`);
    found.push(...axisProblems(entry), ...routeProblems(entry), ...realProblems(entry));
  }
  if (seen.size === 0) found.push("the set has no case");
  return found;
}

// What the set reaches: axis values no case has, and how many of the possible pairs of values on two axes
// some case has.
export function coverage(set) {
  const cases = set.cases ?? [];
  const missing = Object.fromEntries(
    Object.entries(AXES).map(([axis, values]) => [
      axis,
      values.filter((value) => !cases.some((entry) => entry.axes?.[axis] === value)),
    ]),
  );
  const names = Object.keys(AXES);
  const uncovered = [];
  let total = 0;
  for (let i = 0; i < names.length; i += 1) {
    for (let j = i + 1; j < names.length; j += 1) {
      for (const left of AXES[names[i]]) {
        for (const right of AXES[names[j]]) {
          if (!possible(names[i], left, names[j], right)) continue;
          total += 1;
          const reached = cases.some(
            (entry) => entry.axes?.[names[i]] === left && entry.axes?.[names[j]] === right,
          );
          if (!reached) uncovered.push(`${names[i]}=${left} with ${names[j]}=${right}`);
        }
      }
    }
  }
  return { missing, pairs: { covered: total - uncovered.length, total, uncovered } };
}

// The real repositories of the set, by family: one family alone means no case sits outside it.
export function realFamilies(set) {
  const families = {};
  for (const entry of set.cases ?? []) {
    if (entry.kind !== "real") continue;
    families[entry.family] = [...(families[entry.family] ?? []), entry.repository];
  }
  return families;
}

function main() {
  const path = process.argv[2] ?? "docs/scoreboard/cases/v1.json";
  let set;
  try {
    set = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    console.error(`cases: cannot read ${path}: ${error.message}`);
    process.exit(2);
  }
  const found = caseProblems(set);
  if (found.length > 0) {
    for (const line of found) console.error(`cases: ${line}`);
    process.exit(1);
  }
  const { missing, pairs } = coverage(set);
  const gaps = Object.entries(missing)
    .filter(([, values]) => values.length > 0)
    .map(([axis, values]) => `${axis}=${values.join("|")}`);
  const families = Object.keys(realFamilies(set));
  console.log(
    `cases: ${set.cases.length} cases in order; ${pairs.covered} of ${pairs.total} value pairs reached; ` +
      `no case reaches ${gaps.length ? gaps.join(", ") : "nothing missing"}; ` +
      `real repositories from ${families.length} famil${families.length === 1 ? "y" : "ies"} (${families.join(", ") || "none"})`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
