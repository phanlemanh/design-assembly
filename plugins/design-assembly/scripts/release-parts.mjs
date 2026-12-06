// How far a repository reaches the seven parts of «Bản design system» (spec 0025): for each part,
// reached (tới), on its fallback (lùi) or not reached (chưa tới), with the reason. Read-only: it
// reads the repository's files and runs the plugin's own checks in memory, as the audit does; it
// never runs make, a build or the repository's copy of the tool, and writes nothing itself. Two
// things run outside the process. Git: rev-parse, merge-base, ls-tree, show, diff, ls-files,
// check-ignore and log, with no lock taken, the index read through a copy so a refresh never
// reaches it, and nothing fetched, not in a shallow clone nor for an object a partial clone left
// out. And the checks of a lint decision run the repository's own lint configuration in a child
// process: that configuration is the repository's code, so what it does is the repository's, not
// this command's to promise. The same command gives the baseline of item 26.4 and the re-measure
// of item 26.6 (open question 3a).
//
// A part is reached when its things are there, their checks pass and what they say reaches the
// builder: the rules page or the screen brief reads it (principle N2). Where the code cannot tell,
// the reason says so rather than guess. A fallback is not a fault. The frame's fallback, the
// plugin's owned frame and templates, is declared on the pages the foundation writes (spec 0026);
// every other fallback says it is not declared yet.
import { spawnSync } from "node:child_process";
import { env } from "node:process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { adapterOf } from "../templates/tools/design-assembly/adapters/index.mjs";

import { LEDGERS, presentLedgers } from "../templates/tools/design-assembly/contract.mjs";
import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { regenerated } from "../templates/tools/design-assembly/components.mjs";
import { keptOutOfGit } from "../templates/tools/design-assembly/derived.mjs";
import { readLoads } from "../templates/tools/design-assembly/fonts.mjs";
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
import {
  parseNotes,
  RELEASE_NOTES,
  systemRelease,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { PART_UNIT, readKinds, readPages } from "../templates/tools/design-assembly/screens.mjs";
import {
  FOUNDATION_KEY,
  FOUNDATION_NEEDS,
  foundationLaid,
  namedProblems,
  NEED_WORDS,
} from "../templates/tools/design-assembly/template-sources.mjs";
import { ledgerText } from "../templates/tools/design-assembly/screen-fragments.mjs";
import { readYaml } from "../templates/tools/design-assembly/yaml.mjs";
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
import {
  readWaiting,
  setupChoices,
  SETUP_ITEM,
  WAITING_FOLDER,
} from "../templates/tools/design-assembly/waiting.mjs";
import { ownedFileOf, RULES_PAGE } from "./apply.mjs";
import { ownFrameOf } from "./foundation.mjs";
import { FEWEST, FIXED_SECTION, principlesOf } from "./principles.mjs";
import { isForward, readStamp, STAMP, TOOL_COPY, treeHash, VERSION } from "./stamp.mjs";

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
// What a fallback says until the list of the setup declares it (spec 0028), and once it does.
const UNDECLARED = `not declared: no line of ${SETUP_ITEM} declares this fallback`;
const DECLARED_FALLBACK = `declared in ${SETUP_ITEM}`;
// Where a line of the setup's list declares the fallback of a part.
export const partWhere = (id) => `part:${id}`;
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

// The plugin's checks of the repository's tool data, run in memory as the audit runs them, with
// the state they read. Nothing is fetched: in a shallow clone a check that wants the main branch
// reads what the clone has.
function checkResults(root, theme) {
  if (!theme) return { ran: false, results: [], problem: null, state: null };
  const state = attempt(() => readState(root, { fetch: false }));
  if (state.problem) return { ran: false, results: [], problem: state.problem, state: null };
  const read = attempt(() => runChecks(state.value));
  return {
    ran: read.problem === null,
    results: read.value ?? [],
    problem: read.problem,
    state: state.value,
  };
}

// ---- the front matter of the rules page ---------------------------------------------------------

const OPEN = /^---\r?\n/;
const CLOSED = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/;
const PAIRS = { "[": "]", "{": "}" };

// Why a flow value does not close, or null: a bracket or a quote left open.
function unclosed(value) {
  const stack = [];
  let quote = null;
  for (const char of value) {
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") quote = char;
    else if (PAIRS[char]) stack.push(PAIRS[char]);
    else if (Object.values(PAIRS).includes(char) && stack.pop() !== char) return `a stray ${char}`;
  }
  if (quote) return `a quote ${quote} left open`;
  return stack.length > 0 ? `a ${stack.at(-1) === "]" ? "[" : "{"} left open` : null;
}

// Why the front matter of the rules page cannot be read, or null: a page with none is read whole;
// one that opens with --- has to close it, each line a key, an item or a comment, each flow value
// closed, and its paths a path or a list of them.
function frontMatterProblem(text) {
  if (!OPEN.test(text)) return null;
  const found = CLOSED.exec(text);
  if (!found) return "it opens a front matter with --- and never closes it";
  for (const line of found[1].split(/\r?\n/)) {
    const bare = line.trim();
    if (bare === "" || bare.startsWith("#")) continue;
    const item = /^(?:-\s+|[\w-]+:\s*)(.*)$/.exec(bare);
    if (!item) return `the line «${bare}» of its front matter is neither a key nor an item`;
    const open = /^["'[{]/.test(item[1]) ? unclosed(item[1]) : null;
    if (open) return `the line «${bare}» of its front matter has ${open}`;
  }
  const paths = readYaml(found[1])?.paths;
  const each = Array.isArray(paths) ? paths : paths === undefined ? [] : [paths];
  if (each.some((one) => typeof one !== "string")) {
    return "the paths of its front matter are neither a path nor a list of paths";
  }
  return null;
}

// What the rules page says, where the builder reads it before building.
function rulesOf(text, blueprint) {
  if (text === null) return { present: false };
  return {
    present: true,
    text,
    head: frontMatterProblem(text),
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
    stamp: attempt(() => readStamp(root)),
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
// A row says why it is there by its check, its note, being a judgment, or what it serves (spec 0029).
const silentRow = (row) => !row.check && row.kind !== "judgment" && !row.note && !row.serves;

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
  // The fallback of the part is three principles chosen by product type: with none written there
  // is no fallback to stand on.
  if (principles.length === 0) {
    return missing("P1", [
      held,
      `no principle in ${BLUEPRINT}: neither the owner's nor the fallback's three chosen by product type are written`,
    ]);
  }
  if (theirs.length >= FEWEST) {
    return verdict("P1", STATES.reached, [held, `${theirs.length} principles the owner fixed`]);
  }
  return fallback("P1", [
    held,
    `${theirs.length} of the ${FEWEST} principles the owner fixed; the others are the machine's proposals`,
  ]);
}

// ---- P2 foundations -----------------------------------------------------------------------------

const lower = (value) => String(value ?? "").toLowerCase();

// The name a load of a typeface goes by: its family, its face, or the variable it sets.
const loadName = (load) => load.family ?? load.face ?? load.variable ?? load.package ?? "?";

// The row of the sources ledger that pins a typeface the repository loads: by its family, its
// package or the variable it sets.
const pinOf = (load, rows) =>
  rows.find(
    (row) =>
      (row.family && lower(row.family) === lower(load.family ?? load.face)) ||
      (row.pin?.package && row.pin.package === load.package) ||
      (row.variable && row.variable === load.variable),
  ) ?? null;

// Why a font or an outside library the foundations use is not pinned, or null: a typeface loaded
// with no row of the sources ledger, a row that is not whole or no longer holds what the
// repository has, or an icon set the library's settings name with no row.
function pinProblem(root, state) {
  if (!state) return null;
  const rows = state.fontSources ?? [];
  const loads = (state.fonts ?? attempt(() => readLoads(root, state.css, state.stylesheet)).value)
    ?.loads;
  const loose = (loads ?? []).filter((load) => pinOf(load, rows) === null).map(loadName);
  if (loose.length > 0) {
    return `a typeface in use with no pin in ${SOURCES_FOLDER}: ${[...new Set(loose)].slice(0, 3).join(", ")}`;
  }
  const drifted = [...rows, ...(state.iconSets ?? [])].find(
    (row) => (row.problems ?? []).length > 0 || (row.drift ?? []).length > 0,
  );
  if (drifted) {
    return `the pin of ${drifted.file ?? drifted.id} does not hold: ${drifted.problems?.[0] ?? drifted.drift[0]}`;
  }
  const icons = iconPackageOf(root);
  if (icons && !(state.iconSets ?? []).some((set) => set.pin?.package === icons.name)) {
    return `the icon set ${icons.name}, which ${icons.by} names, has no pin in ${SOURCES_FOLDER}`;
  }
  return null;
}

// The settings of the component library, or null where it keeps none or they do not read.
function librarySettings(root) {
  const library = adapterOf("components");
  if (!library?.settingsFile) return null;
  const read = jsonAt(root, library.settingsFile);
  return read.value ? { library, settings: read.value } : null;
}

// The package of the icon set the library's settings name, or null.
function iconPackageOf(root) {
  const found = librarySettings(root);
  const word = found?.library.iconLibraryIn?.(found.settings) ?? null;
  const name = word === null ? null : found.library.iconPackages?.[word];
  return name ? { name, by: found.library.settingsFile } : null;
}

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
  const loose = pinProblem(root, checks.state);
  if (loose) return missing("P2", [loose]);
  const reach = reachProblem(rules, "P2");
  if (reach) return missing("P2", [reach]);
  const pairs = checks.results.some((result) => result.id === "color-contrast");
  const said = [
    `${TOKENS} on the contract's shape`,
    pairs ? "every text pair on its ground passes contrast" : "no contrast pair is held yet",
    "each typeface and icon set in use pinned",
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

// The plugin's owned frame, where it is laid: the fallback of the frame.
function frameOf(root) {
  const owned = attempt(() => ownedFileOf(root, FRAME_TEMPLATE)).value;
  return owned && existsSync(path.join(root, owned)) ? owned : null;
}

// The sources of a frame other than the plugin's (spec 0026, the layer of «nguồn khuôn»): the
// registries the library's settings name, whose blocks could give the frame and the templates,
// and a frame of the repository's own, which is what the files that draw every screen are when
// none of them draws the owned frame and they draw a navigation, header or aside of their own. Each must be named by a page under design/patterns before
// the frame part reads it: `registries` by a page whose source names the registry, `own` by the
// page of the frame with the running source.
function otherFrames(root) {
  const library = librarySettings(root);
  const registries = Object.keys(library?.settings?.registries ?? {});
  // The repository's own frame is read as the foundation reads it, so that the two never differ.
  const own = (attempt(() => ownFrameOf(root)).value ?? []).slice(0, 3);
  return { registries, settings: library?.library.settingsFile ?? null, own };
}

// What the pages say of the sources, and what they leave unnamed.
function sourcesOf(root, kinds, others) {
  const sourced = kinds.filter((kind) => kind.source !== null);
  const frame = sourced.find((kind) => kind.source.need === FOUNDATION_NEEDS.frame) ?? null;
  const named = new Set(sourced.map((kind) => kind.source.registry).filter(Boolean));
  const ownNamed = frame?.source.kind === "running";
  // The registries a running frame stands beside, said in the reason.
  const covered = ownNamed ? others.registries.filter((registry) => !named.has(registry)) : [];
  const unnamed = [
    ...others.registries
      .filter((registry) => !named.has(registry) && !ownNamed)
      .map((registry) => `the registry ${registry} that ${others.settings} names`),
    ...(others.own.length > 0 && !ownNamed
      ? [`the repository's own frame in ${others.own.join(", ")}`]
      : []),
  ];
  return { sourced, frame, unnamed, covered, settings: others.settings };
}

// How a page's source is said in a reason.
function sourceWords(kind) {
  const { source } = kind;
  const what = NEED_WORDS[source.need] ?? source.need ?? kind.name;
  const from = {
    named: `${source.registry ?? "a source"}, named by the owner`,
    running: `the repository's running code${source.file ? ` (${source.file})` : ""}`,
    registry: `${source.registry ?? "a registry"}, declared by the repository and chosen by the machine`,
    plugin: "the plugin's own template",
  }[source.kind];
  const block = source.block ? `, block ${source.block}` : "";
  return `the ${what} from ${from}${block} (${kind.file})`;
}

function noFrame(root) {
  return missing("P3", [
    `no frame the plugin can read: no ${ownedFileOf(root, FRAME_TEMPLATE)}, and no page under ${KINDS} names the frame's source`,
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
  const { root, shapes: found, rules, theme } = facts;
  const owned = frameOf(root);
  const kinds = readKinds(readPages(root));
  const others = otherFrames(root);
  const pages = sourcesOf(root, kinds, others);
  if (pages.unnamed.length > 0) {
    return missing("P3", [
      `a source of the frame or the templates that no page under ${KINDS} names: ${pages.unnamed.join("; ")}${owned ? `, beside the owned frame ${owned}` : ""}; the foundation writes that page`,
    ]);
  }
  // A page that says the owner named its source names the one the tool data keeps.
  const misnamed = namedProblems(kinds, theme.value?.[FOUNDATION_KEY]?.named);
  if (misnamed.length > 0) return missing("P3", [misnamed[0]]);
  // Once the foundation is laid, every page names its source; the frame's page says which.
  const laid = foundationLaid(kinds, theme.value?.[FOUNDATION_KEY]);
  const running = new Set(theme.value?.[FOUNDATION_KEY]?.running ?? []);
  if (laid) {
    const bare = kinds.filter((kind) => kind.source === null && !running.has(kind.file));
    if (bare.length > 0) {
      return missing("P3", [
        `a page that names no source: ${bare.map((kind) => kind.file).join(", ")}`,
      ]);
    }
  }
  if (!pages.frame && !owned) return noFrame(root);
  const screenKinds = kinds.filter((kind) => kind.unit !== PART_UNIT);
  if (screenKinds.length === 0)
    return missing("P3", [`no page of a kind of screen under ${KINDS}`]);
  const screens = attempt(() => screensWithoutPage(root, screenKinds));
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
  const said = [
    `${screens.value.count} screen(s), each of a kind with its page (${screenKinds.length} kind(s))`,
    layoutOnce(root)
      ? "the layout decided once for the repository"
      : "no layout decided once for the repository yet",
  ];
  if (pages.frame && pages.frame.source.kind !== "plugin") {
    const sources = pages.sourced.filter((kind) => kind.source.kind !== "plugin").map(sourceWords);
    const runningPages = [...running].map(
      (file) => `${file}, kept as the repository's running page`,
    );
    const beside = pages.covered.map(
      (registry) =>
        `the registry ${registry} that ${pages.settings} names, beside the repository's running frame`,
    );
    return verdict("P3", STATES.reached, [...sources, ...beside, ...runningPages, ...said]);
  }
  // The plugin's owned frame and templates: the fallback, declared on their pages where the
  // foundation wrote them.
  if (pages.frame) {
    return verdict(
      "P3",
      STATES.fallback,
      [
        `the plugin's owned frame and templates, declared on their pages: ${pages.sourced.map((kind) => kind.file).join(", ")}`,
        ...said,
      ],
      { declared: true },
    );
  }
  return fallback("P3", [`the plugin's owned frame ${owned}`, ...said]);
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
  if (rules.head) {
    return missing("P5", [`${RULES_PAGE} cannot be read before building: ${rules.head}`]);
  }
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

// Which checks judged the gate: the plugin's installed, said with the copy the stamp names when the
// two are not the same plugin.
function judgedWith(facts) {
  const stamped = facts.stamp?.value?.version;
  const with_ = `run in memory by the checks of the plugin installed, ${VERSION}`;
  return stamped && stamped !== VERSION
    ? `${with_}, not by the repository's copy, of ${stamped}; make not run`
    : `${with_}; make not run`;
}

// Whether this clone lacks history git keeps elsewhere: a shallow clone, or a partial one that left
// objects on the remote. Read only, nothing fetched.
function lacksHistory(root) {
  const ask = (...args) =>
    spawnSync("git", ["--no-optional-locks", "-C", root, ...args], {
      encoding: "utf8",
      env: { ...env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" },
    });
  if (ask("rev-parse", "--is-shallow-repository").stdout.trim() === "true") return "shallow";
  const promisor = ask(
    "config",
    "--get-regexp",
    "^(remote\\..*\\.promisor|extensions\\.partialclone)$",
  );
  return promisor.status === 0 && promisor.stdout.trim() !== "" ? "partial" : null;
}

// What the gate's checks could not read where the branch left the main one, as git said it: in a
// clone that lacks the history, a check that fails on one of these was not judged.
const historyProblems = (state) =>
  [state?.branch, state?.choice, state?.releaseNotes, state?.structureBranch]
    .map((facts) => facts?.problem)
    .filter((problem) => typeof problem === "string" && problem !== "");

// The checks a shallow or partial clone cannot judge, in words: how many, and the first of them
// with the reason that check itself gives (item 27.3). False where there is none.
export function untoldLine(unjudged, unknowable, clone) {
  if (unjudged.length === 0) return false;
  const [first] = unjudged;
  const reason = unknowable.find((problem) => first.problem.includes(problem)) ?? first.problem;
  return `${unjudged.length} check(s) cannot be told in this ${clone} clone, first ${first.id}: ${reason}; nothing is fetched to read the history they need`;
}

export function gatePart(facts) {
  const { root, checks, theme } = facts;
  if (!existsSync(path.join(root, TOOL_COPY, "check.mjs"))) {
    return missing("P6", [`${TOOL_COPY} is missing, so no check of the design runs`]);
  }
  const wiring = attempt(() => wiringProblem(root));
  if (wiring.problem || wiring.value) return missing("P6", [wiring.problem ?? wiring.value]);
  if (theme.problem) return missing("P6", [`${theme.problem}, so the gate cannot read its checks`]);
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
  // In a shallow or partial clone a check that reads what the branch adds fails for the history
  // it lacks, not for what the repository holds: it is not judged here (item 27.3).
  const clone = lacksHistory(root);
  const unknowable = clone ? historyProblems(checks.state) : [];
  const blind = (result) =>
    result.problem !== null && unknowable.some((problem) => result.problem.includes(problem));
  const counted = checks.results.filter((result) => !waits(result) && !blind(result));
  const unjudged = checks.results.filter((result) => !waits(result) && blind(result));
  const failed = counted.filter((result) => result.problem !== null);
  const untold = untoldLine(unjudged, unknowable, clone);
  if (failed.length > 0) {
    return missing("P6", [
      `${failed.length} check(s) fail, first ${failed[0].id}: ${failed[0].problem}`,
      untold,
      judgedWith(facts),
    ]);
  }
  if (untold) {
    return missing("P6", [
      `whether the gate passes cannot be told, so the part is not claimed reached: ${untold}`,
      `${counted.length} other check(s) pass`,
      judgedWith(facts),
    ]);
  }
  const unseen = counted.filter((result) => !result.seenFailing).map((result) => result.id);
  if (unseen.length > 0) {
    return missing("P6", [
      `a check never seen failing: ${unseen.slice(0, 3).join(", ")}`,
      judgedWith(facts),
    ]);
  }
  const waiting = checks.results.length - counted.length;
  return verdict("P6", STATES.reached, [
    "make check runs the design-* targets",
    `${counted.length} check(s) pass and each was seen failing on a changed copy (${judgedWith(facts)})`,
    waiting > 0 &&
      `${waiting} not run: they read ${unwritten.join(", ")}, kept out of git and written by make before the gate`,
  ]);
}

// ---- P7 version ---------------------------------------------------------------------------------

// The versions the stamp has said, oldest first, as git keeps them, the stamp on disk last; and
// how many commits wrote a stamp this clone cannot read, a partial clone having left it out. Read
// only: git log and git show, no lock taken, and nothing fetched, not even an object a partial
// clone left out. No version where git keeps no history of the stamp, or is not there.
export function stampVersions(root, now) {
  const ask = (...args) =>
    spawnSync("git", ["--no-optional-locks", "-C", root, ...args], {
      encoding: "utf8",
      env: { ...env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" },
    });
  // The commits that wrote the stamp, the ones that removed it left out.
  const log = ask("log", "--format=%H", "--diff-filter=ACMRT", "--", STAMP);
  if (log.status !== 0) return { versions: [now], unread: 0 };
  const shown = log.stdout
    .split("\n")
    .filter(Boolean)
    .reverse()
    .map((commit) => ask("show", `${commit}:./${STAMP}`));
  const versions = shown
    .filter((one) => one.status === 0)
    .map((one) => attempt(() => JSON.parse(one.stdout)).value?.version)
    .filter((version) => typeof version === "string");
  return {
    versions: [...new Set([...versions, now])],
    unread: shown.filter((one) => one.status !== 0).length,
  };
}

// Whether a step of the stamp goes forward: a step back (a merge that brought an older stamp
// in) is no upgrade, and owes no entry.
export { isForward };

// The steps of the stamp git keeps, oldest first, read against the release notes: `before`, how
// many forward steps came before the notes began (to the version the setup marks, or the end of
// the range `before-notes FROM -> TO` the first entry marks; they owe no entry), `since`, the
// forward steps after it, and `owed`, those of them no entry marks `upgrade FROM -> TO`.
export function notedSteps(versions, notesText) {
  const markers = parseNotes(notesText).entries.flatMap((entry) => entry.markers);
  const upgrades = new Set(
    markers.filter((one) => one.kind === "upgrade").map((one) => `${one.from} -> ${one.to}`),
  );
  const began = markers.findLast((one) => one.kind === "setup" || one.kind === "before-notes");
  const start = began?.to ? Math.max(0, versions.lastIndexOf(began.to)) : 0;
  const forward = (list, offset) =>
    list
      .slice(1)
      .map((to, index) => [versions[offset + index], to])
      .filter(([from, to]) => isForward(from, to));
  const before = forward(versions.slice(0, start + 1), 0);
  const since = forward(versions.slice(start), start);
  return {
    before: before.length,
    since: since.length,
    owed: since.filter(([from, to]) => !upgrades.has(`${from} -> ${to}`)),
  };
}

// The forward steps of the stamp after the notes began that no entry marks yet.
export const uncoveredSteps = (versions, notesText) => notedSteps(versions, notesText).owed;

export function versionPart(facts) {
  const { root } = facts;
  const stamp = facts.stamp ?? attempt(() => readStamp(root));
  if (stamp.problem) return missing("P7", [stamp.problem]);
  if (stamp.value === null) return missing("P7", [`${STAMP} is missing`]);
  if (!existsSync(path.join(root, TOOL_COPY))) {
    return missing("P7", [
      `${TOOL_COPY} is missing: the repository has no copy of the tool ${STAMP} names`,
    ]);
  }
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
  const said = [
    `${STAMP} matches the plugin installed, ${VERSION}`,
    waiting.value === null ? "no waiting list yet" : `the waiting list in ${WAITING_FOLDER} reads`,
  ];
  // Each upgrade leaves an entry in the release notes (spec 0029): once the stamp has said another
  // version, each step it went through has an entry marked `upgrade FROM -> TO`.
  const { versions, unread } = stampVersions(root, stamp.value.version);
  const notesText =
    attempt(() => readFileSync(path.join(root, RELEASE_NOTES), "utf8")).value ?? null;
  const release = systemRelease(notesText);
  if (versions.length === 1 && unread > 0) {
    return missing("P7", [
      ...said,
      `${unread} commit(s) wrote ${STAMP} in a version this clone does not hold, and nothing is fetched to read it: whether it was upgraded cannot be told, so the part is not claimed reached`,
    ]);
  }
  const notes =
    notesText === null
      ? `${RELEASE_NOTES} is not there`
      : `${RELEASE_NOTES} holds the design system's release ${release} (${release} entries)`;
  if (versions.length > 1) {
    const steps = notedSteps(versions, notesText);
    const unnoted = steps.owed;
    if (unnoted.length > 0) {
      return missing("P7", [
        ...said,
        `upgraded ${unnoted.map(([from, to]) => `${from} to ${to}`).join(", ")}, as git keeps ${STAMP}, with no entry of ${RELEASE_NOTES} for ${unnoted.length === 1 ? "that step" : "those steps"}`,
        notes,
      ]);
    }
    return verdict("P7", STATES.reached, [
      ...said,
      steps.before > 0
        ? `${steps.before} step(s) of ${STAMP} came before the release notes; since then each step, ${steps.since} step(s), has its entry`
        : `each upgrade git keeps of ${STAMP}, ${steps.since} step(s), has its entry`,
      notes,
    ]);
  }
  return verdict("P7", STATES.reached, [
    ...said,
    `no upgrade yet: git keeps no other version of ${STAMP}, so no entry of the release notes is owed`,
    notesText === null ? null : notes,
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
  // A fallback the setup declared says so (spec 0028, criterion 4 of spec 0025).
  const lists = attempt(() => readWaiting(root)?.chosen ?? []).value ?? [];
  const declared = new Set(setupChoices(lists).map((line) => line.where));
  const parts = readers
    .map((read) => read(facts))
    .map((part) =>
      part.declared === false && declared.has(partWhere(part.id))
        ? { ...part, reason: part.reason.replace(UNDECLARED, DECLARED_FALLBACK), declared: true }
        : part,
    );
  return { repository: root, plugin: VERSION, parts };
}

// The seven lines a person reads.
export const partsText = (result) =>
  result.parts.map((part) => `${part.id} ${part.state} — ${part.reason}\n`).join("");
