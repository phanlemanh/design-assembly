// How far a repository reaches the seven parts of «Bản design system» (spec 0025): for each part,
// reached (tới), on its fallback (lùi) or not reached (chưa tới), with the reason. Read-only: it
// reads the repository's files and runs the plugin's own checks in memory, as the audit does; it
// never runs make, a build or the repository's copy of the tool, and it writes nothing. The same
// command gives the baseline of item 26.4 and the re-measure of item 26.6 (open question 3a).
//
// A part is reached when its things are there, their checks pass and what they say reaches the
// builder: the rules page or the screen brief reads it (principle N2). Where the code cannot tell,
// the reason says so rather than guess. A fallback is not a fault; today no repository can declare
// one, so a fallback says it is not declared (criterion 4 is built in item 26.6).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { LEDGERS, presentLedgers } from "../templates/tools/design-assembly/contract.mjs";
import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { regenerated } from "../templates/tools/design-assembly/components.mjs";
import { keptOutOfGit } from "../templates/tools/design-assembly/derived.mjs";
import {
  gateHost,
  gateStepProblem,
  readGateStep,
  readMakefile,
  readPackage,
  scriptGateProblem,
  CHECK_SCRIPTS,
} from "../templates/tools/design-assembly/host-make.mjs";
import { isByHand, readIntakeLedger } from "../templates/tools/design-assembly/intake-ledger.mjs";
import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { readKinds, readPages } from "../templates/tools/design-assembly/screens.mjs";
import { ledgerText } from "../templates/tools/design-assembly/screen-fragments.mjs";
import {
  EVERY_ENTITY,
  readScreenLedger,
  readStructure,
  SCREEN_LEDGER,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import {
  isCoreSource,
  isFont,
  isIconSet,
  isLogo,
  isVariablesSource,
  SOURCES_FOLDER,
} from "../templates/tools/design-assembly/sources-ledger.mjs";
import { readWaiting, WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { ownedFileOf, RULES_PAGE } from "./apply.mjs";
import { FEWEST, FIXED_SECTION, principlesOf } from "./principles.mjs";
import { readStamp, STAMP, TOOL_COPY, treeHash, VERSION } from "./stamp.mjs";

// The three states, by the words the spec gives them.
export const STATES = { reached: "tới", fallback: "lùi", missing: "chưa tới" };
// The seven parts, as the spec names them.
export const PARTS = [
  { id: "P1", name: "decisions and principles" },
  { id: "P2", name: "foundations" },
  { id: "P3", name: "frame" },
  { id: "P4", name: "components" },
  { id: "P5", name: "contract with the builder" },
  { id: "P6", name: "gate" },
  { id: "P7", name: "version" },
];
const CODES = {
  [STATES.reached]: "reached",
  [STATES.fallback]: "fallback",
  [STATES.missing]: "not-reached",
};
// What a fallback says until a repository can declare one.
const UNDECLARED =
  "not declared: the declared list has no line for a fallback yet (criterion 4, item 26.6)";
// The words of the rules page that send a builder to the screen brief, which reads the ledgers of
// P1, P3 and P4 for each screen.
const BRIEF_CALL = "/design-assembly:brief";
const BLUEPRINT = "design/blueprint.json";
const THEME = "design/theme.json";
const TOKENS = LEDGERS.tokens.file;
const REGISTRY = LEDGERS.components.file;
const DECISIONS = LEDGERS.decisions.file;
const CONFORM = LEDGERS.conform.folder;
const KINDS = LEDGERS["screen-kinds"].folder;
const FRAME_TEMPLATE = "app-frame.tsx.template";
// The ledgers of the frame, beside its pages.
const FRAME_LEDGERS = [
  "screens",
  "structure",
  "states",
  "screen-sizes",
  "screen-kinds",
  "parts",
  "columns",
  "column-types",
];
const PLUG_ROW = "plug-";
const STARTER = "starter";

// ---- reading, once ------------------------------------------------------------------------------

const textAt = (root, file) =>
  existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;

// A value read by `read`, or the reason it could not be read: never thrown, so one unreadable file
// is a reason on its part and not a repository that cannot be read.
function attempt(read) {
  try {
    return { value: read(), problem: null };
  } catch (error) {
    return { value: null, problem: String(error.message).split("\n")[0] };
  }
}

const jsonAt = (root, file) =>
  attempt(() => {
    const text = textAt(root, file);
    if (text === null) return null;
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`${file} is not JSON`);
    }
  });

// Every ledger present, with its file and what is wrong with its shape; or why they cannot be read.
const shapes = (root) => attempt(() => presentLedgers(root));

// What is wrong with the shape of the ledgers of some kinds, each line with its file.
const offShape = (found, kinds) =>
  found.problem
    ? [`the ledgers cannot be read: ${found.problem}`]
    : found.value
        .filter((entry) => kinds.includes(entry.kind))
        .flatMap((entry) => entry.problems.map((line) => `${entry.file}: ${line}`));

// The plugin's checks of the repository's tool data, run in memory as the audit runs them.
function checkResults(root, theme) {
  if (!theme) return { ran: false, results: [], problem: null };
  const read = attempt(() => runChecks(readState(root)));
  return { ran: read.problem === null, results: read.value ?? [], problem: read.problem };
}

// What the rules page says, where the builder reads it before building.
function rulesOf(text, blueprint) {
  if (text === null) return { present: false };
  return {
    present: true,
    text,
    scoped: /^---\r?\n[\s\S]*?\bpaths:/.test(text),
    brief: text.includes(BRIEF_CALL),
    principles: principlesOf(blueprint).length === 0 || text.includes(FIXED_SECTION),
  };
}

export function readFacts(root) {
  const blueprint = jsonAt(root, BLUEPRINT);
  const theme = jsonAt(root, THEME);
  const rows = attempt(() => readLedger(root));
  return {
    root,
    rows,
    blueprint,
    theme,
    shapes: shapes(root),
    checks: checkResults(root, theme.value),
    rules: rulesOf(textAt(root, RULES_PAGE), blueprint.value),
  };
}

// ---- a part's verdict ---------------------------------------------------------------------------

const verdict = (id, state, reasons, extra = {}) => ({
  id,
  name: PARTS.find((each) => each.id === id).name,
  state,
  code: CODES[state],
  reason: reasons.filter(Boolean).join("; "),
  ...extra,
});
const missing = (id, reasons) => verdict(id, STATES.missing, reasons);
const fallback = (id, reasons) =>
  verdict(id, STATES.fallback, [...reasons, UNDECLARED], { declared: false });
// How what each of P1 to P4 decides reaches the builder: words of the rules page that name it,
// and whether the screen brief, which the rules page can send the builder to, reads it too.
const REACH = {
  P1: { marks: [DECISIONS], brief: true },
  P2: { marks: ["## Colour", "## Type", "make design-tokens"], brief: false },
  P3: { marks: [KINDS], brief: true },
  P4: { marks: [REGISTRY], brief: true },
};

// Why what a part decides does not reach the builder, or null when it does. The principles of P1
// reach only through their section of the rules page.
function reachProblem(rules, id) {
  if (!rules.present) return `${RULES_PAGE} is missing, so nothing of it reaches the builder`;
  if (id === "P1" && !rules.principles) {
    return `the principles of ${BLUEPRINT} do not reach ${RULES_PAGE}`;
  }
  const { marks, brief } = REACH[id];
  if ((brief && rules.brief) || marks.some((mark) => rules.text.includes(mark))) return null;
  return `${RULES_PAGE} does not read it${brief ? ", and does not send the builder to the screen brief" : ""}`;
}

const failing = (checks, ids) =>
  checks.results.filter((result) => ids.includes(result.id) && result.problem !== null);

// ---- P1 decisions and principles ----------------------------------------------------------------

// A row that holds nothing and says nothing of why: no check, not a person's call, no note.
const silentRow = (row) => !row.check && row.kind !== "judgment" && !row.note;

export function decisionsPart(facts) {
  const { rows, shapes: found, blueprint, rules } = facts;
  if (rows.problem) return missing("P1", [`${DECISIONS} cannot be read: ${rows.problem}`]);
  if (rows.value === null) return missing("P1", [`${DECISIONS} is missing`]);
  if (blueprint.problem) return missing("P1", [blueprint.problem]);
  const problems = offShape(found, ["decisions", "blueprint"]);
  if (problems.length > 0) return missing("P1", [`off the contract's shape: ${problems[0]}`]);
  const silent = rows.value.filter(silentRow).map((row) => row.id);
  if (silent.length > 0) {
    return missing("P1", [
      `${silent.length} row(s) of ${DECISIONS} name no check and say nothing of why: ${silent.slice(0, 3).join(", ")}`,
    ]);
  }
  const reach = reachProblem(rules, "P1");
  if (reach) return missing("P1", [reach]);
  const principles = principlesOf(blueprint.value);
  const theirs = principles.filter((principle) => principle.confirmed);
  const held = `${rows.value.length} row(s) of ${DECISIONS}, each with a check or a reason`;
  if (theirs.length >= FEWEST) {
    return verdict("P1", STATES.reached, [held, `${theirs.length} principles the owner fixed`]);
  }
  return fallback("P1", [
    held,
    principles.length === 0
      ? `no principle in ${BLUEPRINT}: the decisions rest on the plugin's standard decisions, and the fallback's three principles chosen by product type are not written yet`
      : `${theirs.length} of the ${FEWEST} principles the owner fixed; the others are the machine's proposals`,
  ]);
}

// ---- P2 foundations -----------------------------------------------------------------------------

export function foundationsPart(facts) {
  const { root, theme, shapes: found, checks, rules } = facts;
  if (!existsSync(path.join(root, TOKENS))) return missing("P2", [`${TOKENS} is missing`]);
  if (theme.problem) return missing("P2", [theme.problem]);
  if (theme.value === null)
    return missing("P2", [`${THEME} is missing, so no check holds the foundations`]);
  const problems = offShape(found, ["tokens", "sources"]);
  if (problems.length > 0) return missing("P2", [`off the contract's shape: ${problems[0]}`]);
  if (checks.problem) return missing("P2", [`the checks could not run: ${checks.problem}`]);
  const contrast = failing(checks, ["color-contrast", "design-tokens", "font-loaded"]);
  if (contrast.length > 0) {
    return missing("P2", [`${contrast[0].id} fails: ${contrast[0].problem}`]);
  }
  const reach = reachProblem(rules, "P2");
  if (reach) return missing("P2", [reach]);
  const pairs = checks.results.some((result) => result.id === "color-contrast");
  const said = [
    `${TOKENS} on the contract's shape`,
    pairs ? "every text pair on its ground passes contrast" : "no contrast pair is held yet",
  ];
  const floor = theme.value.adopted_from_floor ?? [];
  if (floor.length > 0) {
    return fallback("P2", [
      ...said,
      `the floor's tokens: ${floor.length} value(s) adopted from the floor`,
    ]);
  }
  if (!pairs)
    return missing("P2", [
      ...said.slice(0, 1),
      "no check holds the contrast of the repository's own colours",
    ]);
  return verdict("P2", STATES.reached, said);
}

// ---- P3 frame -----------------------------------------------------------------------------------

// The frame of the application the plugin can read: today only its own, the owned frame. A
// repository's own frame has no place in the ledgers yet: the layer of templates from a source is
// gap S1 of the spec.
function frameOf(root) {
  const owned = attempt(() => ownedFileOf(root, FRAME_TEMPLATE)).value;
  return owned && existsSync(path.join(root, owned)) ? owned : null;
}

function noFrame(root) {
  return missing("P3", [
    `no frame the plugin can read: no ${ownedFileOf(root, FRAME_TEMPLATE)}, and a repository's own frame has no place in the ledgers yet (gap S1)`,
  ]);
}

// The screens of the ledger whose kind has no page.
function screensWithoutPage(root, kinds) {
  const ledger = readScreenLedger(ledgerText(root, SCREEN_LEDGER, "screens"));
  if (ledger === null) return { listed: false, lacking: [] };
  const names = new Set(kinds.map((kind) => kind.name));
  const lacking = ledger.screens
    .filter((screen) => !names.has(String(screen?.family ?? "")))
    .map((screen) => `${screen?.id ?? "?"} (${screen?.family ?? "no kind"})`);
  return { listed: true, count: ledger.screens.length, lacking };
}

const layoutOnce = (root) =>
  (attempt(() => readStructure(root)).value?.rows ?? []).some(
    (row) => String(row?.entity ?? "") === EVERY_ENTITY,
  );

export function framePart(facts) {
  const { root, shapes: found, rules } = facts;
  const frame = frameOf(root);
  if (!frame) return noFrame(root);
  const kinds = readKinds(readPages(root));
  if (kinds.length === 0) return missing("P3", [`no page of a kind of screen under ${KINDS}`]);
  const screens = attempt(() => screensWithoutPage(root, kinds));
  if (screens.problem) {
    return missing("P3", [`the ledger of screens cannot be read: ${screens.problem}`]);
  }
  if (!screens.value.listed) return missing("P3", [`${SCREEN_LEDGER} is missing`]);
  if (screens.value.lacking.length > 0) {
    const named = screens.value.lacking.slice(0, 3).join(", ");
    return missing("P3", [`a screen whose kind has no page: ${named}`]);
  }
  const problems = offShape(found, FRAME_LEDGERS);
  if (problems.length > 0) return missing("P3", [`off the contract's shape: ${problems[0]}`]);
  const reach = reachProblem(rules, "P3");
  if (reach) return missing("P3", [reach]);
  return fallback("P3", [
    `the plugin's owned frame ${frame}`,
    `${screens.value.count} screen(s), each of a kind with its page (${kinds.length} kind(s))`,
    layoutOnce(root)
      ? "the layout decided once for the repository"
      : "no layout decided once for the repository yet",
  ]);
}

// ---- P4 components ------------------------------------------------------------------------------

// The blocks of the intake ledger that came from outside: not a piece of the starter kit, not made
// by hand. Read in the contract's keys, however the repository spells them.
function outsideBlocks(root) {
  const ledger = readIntakeLedger(ledgerText(root, LEDGERS.intake.file, "intake"));
  const blocks = Array.isArray(ledger?.blocks) ? ledger.blocks : [];
  return {
    count: blocks.length,
    outside: blocks.filter((block) => block?.from !== STARTER && !isByHand(ledger, block)),
  };
}

// The outside blocks with no pin or no conform record, by their need.
function unpinned(root, blocks) {
  return blocks
    .filter((block) => {
      const pinned =
        typeof block.pin === "string" ||
        existsSync(path.join(root, SOURCES_FOLDER, `${block.source}.json`));
      const conformed =
        typeof block.conform === "string" ||
        existsSync(path.join(root, CONFORM, `${block.need}.json`));
      return !pinned || !conformed;
    })
    .map((block) => block.need ?? block.name);
}

const isLibrarySource = (data) =>
  ![isFont, isIconSet, isLogo, isCoreSource, isVariablesSource].some((kind) => kind(data));

// The sources that are a library of components rather than a font, an icon set, a mark, a family
// core or an export of variables.
const libraries = (root, found) =>
  (found.value ?? [])
    .filter((entry) => entry.kind === "sources")
    .map((entry) => jsonAt(root, entry.file).value)
    .filter((data) => data !== null && isLibrarySource(data));

export function componentsPart(facts) {
  const { root, shapes: found, rules } = facts;
  const kept = existsSync(path.join(root, REGISTRY));
  const derived = kept ? null : attempt(() => regenerated(root)).value;
  if (!kept && !derived)
    return missing("P4", [`${REGISTRY} is missing, and no check of the tool writes it`]);
  const problems = offShape(found, ["components", "intake", "conform"]);
  if (problems.length > 0) return missing("P4", [`off the contract's shape: ${problems[0]}`]);
  const blocks = attempt(() => outsideBlocks(root));
  if (blocks.problem) return missing("P4", [`the intake ledger cannot be read: ${blocks.problem}`]);
  const loose = unpinned(root, blocks.value.outside);
  if (loose.length > 0) {
    return missing("P4", [
      `an outside block with no pin or no conform record: ${loose.slice(0, 3).join(", ")}`,
    ]);
  }
  const reach = reachProblem(rules, "P4");
  if (reach) return missing("P4", [reach]);
  const components = (kept ? jsonAt(root, REGISTRY).value : derived.data)?.components ?? [];
  const own = components.filter((component) => component.source === "own").length;
  const outside = blocks.value.outside.length;
  const pinned = libraries(root, found).length;
  const said = [
    `${components.length} component(s) in ${REGISTRY}${kept ? "" : " (kept out of git; read as the tool writes it)"}`,
    `${blocks.value.count} block(s) in the intake ledger, ${outside} from outside, neither of the starter kit nor made by hand`,
  ];
  if (own + outside + pinned === 0) {
    return fallback("P4", [...said, "only the floor's library and the plugin's starter kit"]);
  }
  return verdict("P4", STATES.reached, [...said, `${own} component(s) of the repository's own`]);
}

// ---- P5 contract with the builder ----------------------------------------------------------------

export function contractPart(facts) {
  const { rules, rows } = facts;
  if (!rules.present)
    return missing("P5", [`${RULES_PAGE} is missing: the plugin writes it on every route`]);
  if (!rules.scoped)
    return missing("P5", [
      `${RULES_PAGE} names no paths, so the builder is not given it before building`,
    ]);
  const plugs = (rows.value ?? [])
    .map((row) => String(row.id))
    .filter((id) => id.startsWith(PLUG_ROW) && !rules.text.includes(id));
  if (plugs.length > 0) {
    return missing("P5", [
      `a plug chosen in ${DECISIONS} that ${RULES_PAGE} does not read: ${plugs.slice(0, 3).join(", ")} (gap S2)`,
    ]);
  }
  // Whatever else each part lacks, what it decides has to reach the builder.
  const away = Object.keys(REACH).filter((id) => reachProblem(rules, id) !== null);
  if (away.length > 0) {
    const [first] = away;
    return missing("P5", [
      `what ${away.join(", ")} decide does not reach the builder: ${first}, ${reachProblem(rules, first)}`,
    ]);
  }
  return verdict("P5", STATES.reached, [
    `${RULES_PAGE} is given to the builder before it builds`,
    rules.brief
      ? "it sends the builder to the screen brief"
      : "it does not send the builder to the screen brief",
  ]);
}

// ---- P6 gate ------------------------------------------------------------------------------------

function wiringProblem(root) {
  const host = gateHost(root);
  if (host.problem) return host.problem;
  if (host.kind === "make") return gateStepProblem(readGateStep(root), readMakefile(root));
  const name = CHECK_SCRIPTS.find((each) => JSON.parse(readPackage(root) ?? "{}")?.scripts?.[each]);
  return scriptGateProblem(readPackage(root), name ?? CHECK_SCRIPTS[0]);
}

export function gatePart(facts) {
  const { root, checks } = facts;
  if (!existsSync(path.join(root, TOOL_COPY, "check.mjs"))) {
    return missing("P6", [`${TOOL_COPY} is missing, so no check of the design runs`]);
  }
  const wiring = attempt(() => wiringProblem(root));
  if (wiring.problem || wiring.value) return missing("P6", [wiring.problem ?? wiring.value]);
  if (!checks.ran) {
    return missing("P6", [
      checks.problem
        ? `the checks could not run: ${checks.problem}`
        : `${THEME} is missing, so the gate holds nothing`,
    ]);
  }
  // A file the repository keeps out of git is written by make before the gate runs; where it is
  // not on disk, the check that reads it waits for make, which this command does not run.
  const unwritten = keptOutOfGit(facts.theme.value).filter(
    (file) => !existsSync(path.join(root, file)),
  );
  const waits = (result) => unwritten.some((file) => String(result.problem).includes(file));
  const counted = checks.results.filter((result) => !waits(result));
  const failed = counted.filter((result) => result.problem !== null);
  if (failed.length > 0) {
    return missing("P6", [
      `${failed.length} check(s) fail, first ${failed[0].id}: ${failed[0].problem}`,
    ]);
  }
  const unseen = counted.filter((result) => !result.seenFailing).map((result) => result.id);
  if (unseen.length > 0) {
    return missing("P6", [`a check never seen failing: ${unseen.slice(0, 3).join(", ")}`]);
  }
  const waiting = checks.results.length - counted.length;
  return verdict("P6", STATES.reached, [
    "make check runs the design-* targets",
    `${counted.length} check(s) pass and each was seen failing on a changed copy (run in memory by this plugin's checks; make not run)`,
    waiting > 0 &&
      `${waiting} not run: they read ${unwritten.join(", ")}, kept out of git and written by make before the gate`,
  ]);
}

// ---- P7 version ---------------------------------------------------------------------------------

export function versionPart(facts) {
  const { root } = facts;
  const stamp = attempt(() => readStamp(root));
  if (stamp.problem) return missing("P7", [stamp.problem]);
  if (stamp.value === null) return missing("P7", [`${STAMP} is missing`]);
  if (stamp.value.version !== VERSION) {
    return missing("P7", [
      `${STAMP} says ${stamp.value.version} and the plugin installed is ${VERSION}: run the upgrade`,
    ]);
  }
  if (treeHash(path.join(root, TOOL_COPY)) !== stamp.value.tree) {
    return missing("P7", [`${TOOL_COPY} is not the copy ${STAMP} names: it was changed by hand`]);
  }
  const waiting = attempt(() => readWaiting(root));
  if (waiting.problem)
    return missing("P7", [`the waiting list cannot be read: ${waiting.problem}`]);
  return verdict("P7", STATES.reached, [
    `${STAMP} matches the plugin installed, ${VERSION}`,
    waiting.value === null ? "no waiting list yet" : `the waiting list in ${WAITING_FOLDER} reads`,
    "the code cannot tell whether an upgrade left its release note: no note stays in the repository today (gap S4)",
  ]);
}

// ---- all seven ----------------------------------------------------------------------------------

// Every part of a repository, in order. Reads, never writes.
export function releaseParts(root) {
  const facts = readFacts(root);
  const readers = [
    decisionsPart,
    foundationsPart,
    framePart,
    componentsPart,
    contractPart,
    gatePart,
    versionPart,
  ];
  return { repository: root, plugin: VERSION, parts: readers.map((read) => read(facts)) };
}

// The seven lines a person reads.
export const partsText = (result) =>
  result.parts.map((part) => `${part.id} ${part.state} — ${part.reason}\n`).join("");
