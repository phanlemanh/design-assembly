// The scoreboard of spec 0022 (wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md):
// what each measure counts and the thresholds a run is judged by, each file with a version number.
// It lives in this repository only; no gate of a repository that uses the plugin runs it.
//
//   node tools/scoreboard.mjs --check   the definition, the thresholds and their versions are in order
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BOARD = path.join(ROOT, "docs/scoreboard");

const REQUIRED_MEASURES = {
  key: ["M1", "M2", "M3"],
  consistency: [],
  comparison: ["deviation"],
  diagnostic: ["escapes", "false-alarms"],
  guard: ["new-tokens", "time-to-merge"],
};
// What later definitions add: definition 3 (item 22.4, choice 1a) the owner's words per screen and
// the declared list; definition 4 (item 26.4, choice 1a of the consistency sheet) the three
// consistency measures, counted per case.
const ADDED = {
  3: { key: ["M4"], diagnostic: ["declared"] },
  4: { consistency: ["D1", "D2", "D3"] },
};
const requiredMeasures = (version) =>
  Object.fromEntries(
    Object.entries(REQUIRED_MEASURES).map(([kind, ids]) => [
      kind,
      [
        ...ids,
        ...Object.entries(ADDED)
          .filter(([from]) => version >= Number(from))
          .flatMap(([, added]) => added[kind] ?? []),
      ],
    ]),
  );
const MEASURE_KINDS = Object.keys(REQUIRED_MEASURES);
// Each of these measures has a threshold a run is judged by.
const JUDGED_MEASURES = ["M1", "deviation", "M2", "M3", "new-tokens"];
const judgedMeasures = (version) => [
  ...JUDGED_MEASURES,
  ...(version >= 3 ? ["M4"] : []),
  ...(version >= 4 ? ["D1", "D2", "D3"] : []),
];
const BRANCHES = ["P", "C"];
const COUNTERS = ["machine", "reviewer", "owner"];
const STATUSES = ["proposed", "settled"];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const LIVES = "sống";
const DIES = "chết";

const filled = (text) => typeof text === "string" && text.trim() !== "";

// JSON with its keys sorted, so the same content always gives the same fingerprint.
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
};

export const fingerprint = (value) => createHash("sha256").update(canonical(value)).digest("hex");

// A file of the scoreboard and the fingerprints recorded for each of its versions: its content
// must be the one recorded for its version, versions run 1, 2, 3 with none left out, and no later
// version is recorded.
export const versionProblems = (name, doc, recorded = {}) => {
  const version = doc?.version;
  if (!Number.isInteger(version) || version < 1) return [`${name} has no version number`];
  const found = [];
  const expected = recorded[String(version)];
  if (!expected) found.push(`${name} version ${version} has no fingerprint in versions.json`);
  else if (expected !== fingerprint(doc)) {
    found.push(
      `${name} version ${version} changed without a new version: raise its version and record the new fingerprint`,
    );
  }
  for (const key of Object.keys(recorded)) {
    if (Number(key) > version) {
      found.push(`${name} version ${key} is recorded, but the file says ${version}`);
    }
  }
  for (let earlier = 1; earlier < version; earlier += 1) {
    if (!recorded[String(earlier)]) {
      found.push(
        `${name} version ${earlier} has no fingerprint: versions run 1, 2, 3 with none left out`,
      );
    }
  }
  return found;
};

// The fingerprints already on the main branch stay as they are: a later change adds a version, it
// never rewrites one, so a definition cannot be changed in place by rewriting its fingerprint too.
export const historyProblems = (name, recorded = {}, onMain = {}) =>
  Object.entries(onMain ?? {})
    .filter(([version, hash]) => recorded[version] !== hash)
    .map(
      ([version]) =>
        `${name} version ${version} had another fingerprint on the main branch: a recorded version is never rewritten`,
    );

const countsProblems = (measure) => {
  if (!Array.isArray(measure.counts) || measure.counts.length === 0) {
    return [`${measure.id} counts nothing: give the closed list of what it counts`];
  }
  const found = [];
  const seen = new Set();
  for (const line of measure.counts) {
    if (!line || typeof line !== "object") {
      found.push(`${measure.id} has a count that is not a line`);
      continue;
    }
    if (seen.has(line.id)) found.push(`${measure.id} counts ${line.id} twice`);
    seen.add(line.id);
    if (!filled(line.what)) found.push(`${measure.id} counts ${line.id} without saying what it is`);
    if (!COUNTERS.includes(line.counted_by)) {
      found.push(`${measure.id} ${line.id}: counted_by is one of ${COUNTERS.join(", ")}`);
    }
  }
  return found;
};

// The cells of a run a measure reports: its own name, or those it names, each the measure's name or
// the measure's name and a part (M3-wrong).
export const cellsOf = (measure) => measure?.cells ?? [measure?.id];
const cellsProblems = (measure) => {
  if (measure.cells === undefined) return [];
  if (!Array.isArray(measure.cells) || !measure.cells.includes(measure.id)) {
    return [`${measure.id} names its cells without its own: the cells include ${measure.id}`];
  }
  return measure.cells
    .filter((cell) => cell !== measure.id && !String(cell).startsWith(`${measure.id}-`))
    .map(
      (cell) =>
        `${measure.id} reports the cell ${cell}, which is not ${measure.id} or a part of it`,
    );
};

export const definitionProblems = (definition) => {
  const found = [];
  const measures = definition?.measures ?? [];
  const seen = new Set();
  for (const measure of measures) {
    if (seen.has(measure.id)) found.push(`the measure ${measure.id} is named twice`);
    seen.add(measure.id);
    if (!MEASURE_KINDS.includes(measure.kind)) found.push(`${measure.id} has no known kind`);
    if (!filled(measure.definition)) found.push(`${measure.id} has no definition`);
    found.push(...countsProblems(measure), ...cellsProblems(measure));
  }
  for (const [kind, ids] of Object.entries(requiredMeasures(definition?.version))) {
    for (const id of ids) {
      if (!measures.some((m) => m.id === id && m.kind === kind)) {
        found.push(`the ${kind} measure ${id} is missing`);
      }
    }
  }
  return found;
};

// What each kind of rule needs to judge, and how it judges. Each rule gives sống or chết, never a
// third answer: what does not make it live makes it die, as the spec's lines on dying say. A rule
// reads the cell it names (M3-wrong), or the cell of its measure.
const sum = (values) => values.reduce((a, b) => a + b, 0);
const cellOf = (rule) => rule.cell ?? rule.measure;
// A share of the screens, read as a whole number of screens: two thirds of three is two, whatever
// the last digit of 2/3 in floating point.
const screensFor = (count, share) => Math.ceil(count * share - 1e-9);
// A case's diagnostic of first-time takes: how many screens of each branch were taken at once.
const takenIn = (screens, branch) =>
  `${screens.filter((screen) => screen[branch]?.M2 === 0).length}/${screens.length}`;
const RULES = {
  // A measure counted per case (definition 4): its highest case of the branch, against the value.
  "each-case-at-most": (rule, _cells, run) => {
    const values = run.cases.map((one) => ({ id: one.id, value: one[rule.branch][cellOf(rule)] }));
    const worst = Math.max(...values.map((one) => one.value));
    return {
      holds: worst <= rule.value,
      shown: `${rule.branch} ${values.map((one) => `ca ${one.id} ${one.value}`).join(", ")}; ngưỡng ${rule.value} ở mọi ca`,
    };
  },
  // Choice 5a of the consistency sheet: the first-time takes of the screens judged, added up over
  // the cases; each case is written beside as a diagnostic and judges nothing.
  "cases-accepted-first-time-not-fewer": (rule, cells, run) => {
    const whole = RULES["accepted-first-time-not-fewer"](rule, cells, run);
    const named = [...new Set(run.screens.map((screen) => screen.case).filter(Boolean))].sort();
    const each = named.map((id) => {
      const mine = run.screens.filter((screen) => screen.case === id);
      return `ca ${id}: ${rule.branch} ${takenIn(mine, rule.branch)}, ${rule.against} ${takenIn(mine, rule.against)}`;
    });
    return {
      holds: whole.holds,
      shown: [
        whole.shown,
        ...(each.length > 0 ? [`chẩn đoán từng ca, không phán: ${each.join("; ")}`] : []),
      ].join("; "),
    };
  },
  "each-screen-at-most": (rule, cells) => {
    const worst = Math.max(...cells(rule.branch));
    return {
      holds: worst <= rule.value,
      shown: `${rule.branch} ${worst} ở màn cao nhất, ngưỡng ${rule.value}`,
    };
  },
  "sum-ratio-at-most": (rule, cells) => {
    const mine = sum(cells(rule.branch));
    const theirs = sum(cells(rule.against));
    // Nothing to measure against dies: with both at zero the branch did no better than the other.
    return {
      holds: theirs > 0 && mine <= theirs * rule.value,
      shown: `${rule.branch} ${mine}, ${rule.against} ${theirs}, ngưỡng ${rule.value} lần`,
    };
  },
  "sum-at-most-against": (rule, cells) => {
    const mine = sum(cells(rule.branch));
    const theirs = sum(cells(rule.against));
    return {
      holds: mine <= theirs,
      shown: `tổng ${rule.branch} ${mine}, ${rule.against} ${theirs}, ngưỡng không hơn ${rule.against}`,
    };
  },
  "accepted-first-time": (rule, cells) => {
    const all = cells(rule.branch);
    const mine = all.filter((n) => n === 0).length;
    const theirs = cells(rule.against).filter((n) => n === 0).length;
    return {
      holds: mine >= all.length * rule.at_least_share && mine > theirs,
      shown: `${rule.branch} nhận ngay ${mine} trên ${all.length} màn, ${rule.against} ${theirs} màn, ngưỡng ${rule.at_least_share} số màn`,
    };
  },
  "accepted-first-time-not-fewer": (rule, cells) => {
    const all = cells(rule.branch);
    const mine = all.filter((n) => n === 0).length;
    const theirs = cells(rule.against).filter((n) => n === 0).length;
    const needed = screensFor(all.length, rule.at_least_share);
    return {
      holds: mine >= needed && mine >= theirs,
      shown: `${rule.branch} nhận ngay ${mine} trên ${all.length} màn (cần ${needed}), ${rule.against} ${theirs} màn, ngưỡng không ít hơn ${rule.against}`,
    };
  },
  "last-to-first-at-most": (rule, cells) => {
    const values = cells(rule.branch);
    const first = values[0];
    const last = values[values.length - 1];
    return {
      holds: last < first && last <= first * rule.value,
      shown: `${rule.branch} màn đầu ${first}, màn cuối ${last}, ngưỡng ${rule.value} lần`,
    };
  },
  // Every part lives, or the threshold dies; each part says its own numbers.
  "all-of": (rule, _cells, run) => {
    const parts = rule.rules.map((part) => evaluate(part, run));
    return {
      holds: parts.every((part) => part.holds),
      shown: parts.map((part) => part.shown).join("; "),
    };
  },
};
// The rules that read a measure counted per case (definition 4), not per screen.
const CASE_RULES = new Set(["each-case-at-most"]);
const evaluate = (rule, run) =>
  RULES[rule.type](
    rule,
    (branch) => run.screens.map((screen) => screen[branch][cellOf(rule)]),
    run,
  );
const RULE_FIELDS = {
  "each-case-at-most": ["branch", "value"],
  "cases-accepted-first-time-not-fewer": ["branch", "against", "at_least_share"],
  "each-screen-at-most": ["branch", "value"],
  "sum-ratio-at-most": ["branch", "against", "value"],
  "sum-at-most-against": ["branch", "against"],
  "accepted-first-time": ["branch", "against", "at_least_share"],
  "accepted-first-time-not-fewer": ["branch", "against", "at_least_share"],
  "last-to-first-at-most": ["branch", "value"],
  "all-of": ["rules"],
};
const NUMBER_FIELDS = ["value", "at_least_share"];
const BRANCH_FIELDS = ["branch", "against"];

const fieldProblem = (label, field, value) => {
  if (value === undefined) return `${label}: the rule needs ${field}`;
  if (field === "rules" && !(Array.isArray(value) && value.length > 0)) {
    return `${label}: rules lists the parts of the rule, at least one`;
  }
  if (NUMBER_FIELDS.includes(field) && !(Number.isFinite(value) && value >= 0)) {
    return `${label}: ${field} is a number`;
  }
  if (BRANCH_FIELDS.includes(field) && !BRANCHES.includes(value)) {
    return `${label}: ${field} is one of ${BRANCHES.join(", ")}`;
  }
  return null;
};

// A rule, and each part of a rule of several parts, measures the threshold's measure, and reads a
// cell the definition gives that measure.
const ruleProblems = (label, rule = {}, measure, definition) => {
  if (!RULES[rule.type]) return [`${label}: the rule type ${rule.type} is not known`];
  const found = RULE_FIELDS[rule.type]
    .map((field) => fieldProblem(label, field, rule[field]))
    .filter(Boolean);
  if (rule.measure !== measure) {
    found.push(`${label}: the rule measures ${rule.measure}, the threshold ${measure}`);
  }
  const given = (definition?.measures ?? []).find((m) => m.id === measure);
  if (given && rule.type !== "all-of" && !cellsOf(given).includes(cellOf(rule))) {
    found.push(`${label}: ${measure} reports no cell ${cellOf(rule)}`);
  }
  // A rule per case reads a measure counted per case, and a rule per screen one counted per screen.
  const perCase = given?.unit === "case";
  if (given && rule.type !== "all-of" && CASE_RULES.has(rule.type) !== perCase) {
    found.push(
      CASE_RULES.has(rule.type)
        ? `${label}: ${rule.type} judges a measure counted per case, and ${measure} is counted per screen`
        : `${label}: ${rule.type} judges a measure counted per screen, and ${measure} is counted per case`,
    );
  }
  if (rule.type === "all-of" && Array.isArray(rule.rules)) {
    for (const part of rule.rules) found.push(...ruleProblems(label, part, measure, definition));
  }
  return found;
};

const settledProblems = (threshold) => {
  const words = threshold.settled;
  if (threshold.status === "proposed") {
    return words
      ? [`${threshold.id} is proposed but carries settled words: only the owner settles it`]
      : [];
  }
  if (!words || !filled(words.words))
    return [`${threshold.id} is settled with no words of the owner`];
  const found = [];
  if (!DAY.test(words.on ?? "")) found.push(`${threshold.id} is settled with no day (YYYY-MM-DD)`);
  if (!filled(words.question)) {
    found.push(`${threshold.id} is settled without the question the words answered`);
  }
  return found;
};

const supersededProblems = (old) => {
  const label = `superseded ${old.id}`;
  const found = [];
  if (old.status !== "superseded") found.push(`${label} does not say it is superseded`);
  if (!DAY.test(old.on ?? "")) found.push(`${label} has no day (YYYY-MM-DD)`);
  if (!filled(old.why)) found.push(`${label} has no reason`);
  if (old.old?.id !== old.id || !RULES[old.old?.rule?.type]) {
    found.push(`${label} does not keep the old threshold whole`);
  }
  return found;
};

// Choice 7a of the consistency sheet: the thresholds read per screen judge only the screens of the
// cases with a decider; a case with none has no owner's verdict.
const SCOPES = ["cases-with-decider"];
const scopeProblems = (scope) => {
  if (scope === undefined) return [];
  const found = [];
  if (!SCOPES.includes(scope?.screens)) found.push(`scope: screens is ${SCOPES.join(" or ")}`);
  found.push(...settledProblems({ id: "scope", status: "settled", settled: scope?.settled }));
  return found;
};

export const thresholdProblems = (book, definition) => {
  const found = [...scopeProblems(book?.scope)];
  const measures = new Set((definition?.measures ?? []).map((m) => m.id));
  if (book?.definition_version !== definition?.version) {
    found.push(
      `the thresholds are written for definition version ${book?.definition_version}, the definition is ${definition?.version}`,
    );
  }
  const thresholds = book?.thresholds ?? [];
  const seen = new Set();
  for (const threshold of thresholds) {
    if (seen.has(threshold.id)) found.push(`the threshold ${threshold.id} is named twice`);
    seen.add(threshold.id);
    if (!measures.has(threshold.measure)) {
      found.push(`${threshold.id} judges ${threshold.measure}, which the definition does not have`);
    }
    if (!filled(threshold.says)) found.push(`${threshold.id} does not say what it holds`);
    found.push(...ruleProblems(threshold.id, threshold.rule, threshold.measure, definition));
    if (!STATUSES.includes(threshold.status)) {
      found.push(`${threshold.id}: status is one of ${STATUSES.join(", ")}`);
    } else found.push(...settledProblems(threshold));
  }
  for (const measure of judgedMeasures(definition?.version)) {
    if (!thresholds.some((t) => t.measure === measure))
      found.push(`no threshold judges ${measure}`);
  }
  for (const old of book?.superseded ?? []) found.push(...supersededProblems(old));
  return found;
};

// Each run records the fingerprint of each threshold it judged with, whole: rule, words, status.
// A threshold changed after that keeps its old self as a superseded line, so no run is re-read
// against a threshold it was not judged by.
export const judgedProblems = (book, runs) => {
  const kept = (id, hash) =>
    (book?.thresholds ?? []).some((t) => t.id === id && fingerprint(t) === hash) ||
    (book?.superseded ?? []).some((t) => t.id === id && fingerprint(t.old) === hash);
  return runs.flatMap((run) =>
    (run.judged ?? [])
      .filter((judged) => !kept(judged.id, judged.threshold))
      .map(
        (judged) =>
          `${judged.id} was changed after ${run.id} was judged with it, and no superseded line keeps the old threshold`,
      ),
  );
};

// Each run says which versions of the definition and of the thresholds it was measured by, and
// both are recorded versions.
export const runProblems = (runs, versions = {}) => {
  const found = [];
  for (const run of runs) {
    for (const name of ["definition", "thresholds"]) {
      const version = run[`${name}_version`];
      if (!Number.isInteger(version)) {
        found.push(`${run.id ?? "a run"} does not say which ${name} version it was measured by`);
      } else if (!versions[name]?.[String(version)]) {
        found.push(
          `${run.id} was measured by ${name} version ${version}, which versions.json does not have`,
        );
      }
    }
  }
  return found;
};

// A cell is a number that is not below zero, or a reason it was not measured.
const notMeasured = (value) => !(Number.isFinite(value) && value >= 0);

const gapsOf = (run, rule) => {
  if (rule.type === "all-of") {
    return [...new Set(rule.rules.flatMap((part) => gapsOf(run, part)))];
  }
  const { screens } = run;
  const gaps = [];
  if (CASE_RULES.has(rule.type)) {
    for (const one of run.cases) {
      const value = one[rule.branch]?.[cellOf(rule)];
      if (notMeasured(value)) {
        gaps.push(
          `ca ${one.id} ${rule.branch}: ${value?.not_measured ?? "ô trống hay không phải một số"}`,
        );
      }
    }
    if (run.cases.length === 0) gaps.push("lượt đo không có ca nào");
    return gaps;
  }
  for (const screen of screens) {
    for (const branch of [rule.branch, rule.against].filter(Boolean)) {
      const value = screen[branch]?.[cellOf(rule)];
      if (notMeasured(value)) {
        gaps.push(
          `${screen.id} ${branch}: ${value?.not_measured ?? "ô trống hay không phải một số"}`,
        );
      }
    }
  }
  if (screens.length === 0) gaps.push("lượt đo không có màn nào");
  return gaps;
};

// The verdict of each threshold on the cells of one run. A threshold that is not settled, with the
// owner's words, never gives sống or chết; a threshold whose cells are not all measured gives the
// reasons instead.
export const judge = (book, cells) => {
  const cases = cells?.cases ?? [];
  const undecided = new Set(
    book?.scope?.screens === "cases-with-decider"
      ? cases.filter((one) => one.decider === "none").map((one) => one.id)
      : [],
  );
  const screens = [...(cells?.screens ?? [])]
    .filter((screen) => !undecided.has(screen.case))
    .sort((a, b) => a.order - b.order);
  const run = { screens, cases };
  return (book?.thresholds ?? []).map((threshold) => {
    const { id, rule } = threshold;
    if (threshold.status !== "settled" || settledProblems(threshold).length > 0) {
      return {
        id,
        verdict: "not-settled",
        why: `${id} chưa chốt: ngưỡng còn là đề xuất của máy, chủ repo chưa chốt`,
      };
    }
    const gaps = gapsOf(run, rule);
    if (gaps.length > 0) return { id, verdict: "not-measured", why: `chưa đo: ${gaps.join("; ")}` };
    const { holds, shown } = evaluate(rule, run);
    return { id, verdict: holds ? LIVES : DIES, why: shown };
  });
};

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

const git = (...args) => spawnSync("git", ["-C", ROOT, ...args], { encoding: "utf8" });
const hasMain = () => git("rev-parse", "--verify", "--quiet", "origin/main").status === 0;
const onMain = (file) => {
  if (!hasMain()) return null;
  const shown = git("show", `origin/main:${file}`);
  return shown.status === 0 ? shown.stdout : null;
};
// The runs the main branch has: a run is never taken away, so its thresholds stay held.
const runsOnMain = () => {
  if (!hasMain()) return [];
  const listed = git("ls-tree", "--name-only", "origin/main", "docs/scoreboard/runs/");
  if (listed.status !== 0) return [];
  return listed.stdout.split("\n").filter((line) => line.endsWith(".json"));
};

const readRuns = () => {
  const folder = path.join(BOARD, "runs");
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => readJson(path.join(folder, name)));
};

export const boardProblems = () => {
  const definition = readJson(path.join(BOARD, "definition.json"));
  const book = readJson(path.join(BOARD, "thresholds.json"));
  const versions = readJson(path.join(BOARD, "versions.json"));
  const mainVersions = JSON.parse(onMain("docs/scoreboard/versions.json") ?? "{}");
  const runs = readRuns();
  const gone = runsOnMain().filter((file) => !existsSync(path.join(ROOT, file)));
  return [
    ...versionProblems("definition", definition, versions.definition),
    ...versionProblems("thresholds", book, versions.thresholds),
    ...historyProblems("definition", versions.definition, mainVersions.definition),
    ...historyProblems("thresholds", versions.thresholds, mainVersions.thresholds),
    ...definitionProblems(definition),
    ...thresholdProblems(book, definition),
    ...runProblems(runs, versions),
    ...judgedProblems(book, runs),
    ...gone.map(
      (file) => `${file} is on the main branch and was taken away: a run is never removed`,
    ),
  ];
};

const main = (args) => {
  if (args[0] !== "--check") {
    console.error("usage: node tools/scoreboard.mjs --check");
    return 2;
  }
  const found = boardProblems();
  for (const line of found) console.error(`scoreboard: ${line}`);
  if (found.length === 0) console.log("scoreboard: definition and thresholds in order");
  return found.length === 0 ? 0 : 1;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
