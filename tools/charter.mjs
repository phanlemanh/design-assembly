// Holds new work against the charter, wiki/charter.md (decision 0162): a specification written
// after the charter says, in a section "Charter fit", which goals and principles it serves, and a
// stage added to the plan after it says which goals it serves. What came before is left alone.
// Whether the fit is true is a person's reading; this only holds that it is said, and that what
// it names is in the charter.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The first specification and the first stage written under the charter: the highest numbers on
// the day the owner approved it (2026-12-02) were specification 0024 and stage 25.
export const FIRST_SPEC_UNDER_CHARTER = 25;
export const FIRST_STAGE_UNDER_CHARTER = 26;

const CHARTER_FILE = "wiki/charter.md";
const SPEC_FOLDER = "wiki/specs";
const PLAN_FILE = "docs/plan/plan.json";
const FIT_HEADING = "## Charter fit";

const GOAL_ROW = /^\|\s*(G\d+)\s*\|/gm;
const PRINCIPLE_PARAGRAPH = /^\*\*(N\d+)\./gm;
const NAMED_ID = /\b[GN]\d+\b/g;
const NEXT_HEADING = /^## /m;

const firstGroups = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);

// The goals and the principles the charter names, in the order it gives them.
export function idsOf(charter) {
  return {
    goals: firstGroups(charter, GOAL_ROW),
    principles: firstGroups(charter, PRINCIPLE_PARAGRAPH),
  };
}

// The words of a specification's "Charter fit" section, or null when it has none.
function fitSectionOf(text) {
  const start = text.split("\n").findIndex((line) => line.trim() === FIT_HEADING);
  if (start === -1) return null;
  const rest = text
    .split("\n")
    .slice(start + 1)
    .join("\n");
  const end = rest.search(NEXT_HEADING);
  return end === -1 ? rest : rest.slice(0, end);
}

function specProblems(spec, known) {
  const section = fitSectionOf(spec.text);
  if (section === null) return [`${spec.file} has no section "${FIT_HEADING}"`];
  const named = [...new Set(section.match(NAMED_ID) ?? [])];
  if (named.length === 0)
    return [`${spec.file}: its charter fit names no goal or principle of the charter`];
  const unknown = named.filter((id) => !known.has(id));
  if (unknown.length === 0) return [];
  return [
    `${spec.file}: its charter fit names ${unknown.join(", ")}, which the charter does not have`,
  ];
}

function stageProblems(stage, goals) {
  const serves = Array.isArray(stage.serves) ? stage.serves : [];
  if (serves.length === 0)
    return [`stage ${stage.id} does not say which goal of the charter it serves`];
  const unknown = serves.filter((id) => !goals.has(id));
  if (unknown.length === 0) return [];
  return [`stage ${stage.id} serves ${unknown.join(", ")}, which the charter does not have`];
}

// Every way new work fails to say how it fits the charter, one line each.
export function fitProblems({ charter, specs, plan }) {
  if (charter === null) return [`${CHARTER_FILE} is missing: nothing can be held against it`];
  const { goals, principles } = idsOf(charter);
  const missing = [
    ...(goals.length === 0 ? [`${CHARTER_FILE} names no goal (a table row | G1 | …)`] : []),
    ...(principles.length === 0
      ? [`${CHARTER_FILE} names no principle (a paragraph **N1. …**)`]
      : []),
  ];
  if (missing.length > 0) return missing;
  const known = new Set([...goals, ...principles]);
  const goalSet = new Set(goals);
  return [
    ...specs
      .filter((spec) => spec.number >= FIRST_SPEC_UNDER_CHARTER)
      .flatMap((spec) => specProblems(spec, known)),
    ...(plan.stages ?? [])
      .filter((stage) => stage.id >= FIRST_STAGE_UNDER_CHARTER)
      .flatMap((stage) => stageProblems(stage, goalSet)),
  ];
}

function readRepository(root) {
  const charterPath = path.join(root, CHARTER_FILE);
  const specFolder = path.join(root, SPEC_FOLDER);
  const specs = existsSync(specFolder)
    ? readdirSync(specFolder)
        .filter((name) => /^\d{4}-.*\.md$/.test(name))
        .sort()
        .map((name) => ({
          file: `${SPEC_FOLDER}/${name}`,
          number: Number(name.slice(0, 4)),
          text: readFileSync(path.join(specFolder, name), "utf8"),
        }))
    : [];
  return {
    charter: existsSync(charterPath) ? readFileSync(charterPath, "utf8") : null,
    specs,
    plan: JSON.parse(readFileSync(path.join(root, PLAN_FILE), "utf8")),
  };
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let problems;
  try {
    problems = fitProblems(readRepository(root));
  } catch (error) {
    process.stderr.write(`charter: cannot read the repository: ${error.message}\n`);
    process.exit(2);
  }
  if (problems.length === 0) {
    process.stdout.write(
      "charter: new specifications and stages say how they fit wiki/charter.md\n",
    );
    return;
  }
  for (const problem of problems) process.stderr.write(`charter: ${problem}\n`);
  process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
