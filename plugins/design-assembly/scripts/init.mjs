// The one command to start with (spec 0019), in one sitting (spec 0028): it detects the repository,
// the session and the machine without asking anyone, and shows one draft that says first where each
// of the seven parts of the design system stands today and where this route takes it, how many
// cards the owner will see on one sheet, and that the setup is one branch and one commit. What is
// easy to change again it chooses by the plugin's recommendation and declares, one line each on
// the setup's list (`chosen:setup`), with what it rests on and how to change it: what the
// repository declares for everyone who opens it, the plugs, the product type and the conformance
// level. It then runs the route that lays the ledgers from birth and the plugs step; on a new
// repository it lays the foundation too, whoever is there, from a design file the owner put in the
// repository or the first recommended direction, marked «máy chọn, chưa ai duyệt». On a repository
// whose copy of the tool is older it runs the upgrade's preview, then the upgrade (spec 0030). The
// owner's cards (principles, direction, icon set, the words of a mark) wait on the one sheet of
// decide. --finish makes the one commit of the setup; --abandon is the way out of one.
// The setup has a fixed result (spec 0030): the draft prints its inputs (`inputs:`), and the
// result is a function of them. It never writes over what a team keeps, never approves a server,
// grants a permission or writes a secret, never installs anything, never signs in and never
// pushes. On the machine it runs the read-only probes the plug files list and, in a git
// repository, the repository's check, the command the draft prints under `check` and nothing else:
// once before it writes anything (BASE), and again in --finish before it commits.
// Usage: node init.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...
//                      [--session] [--starter] [--design-file FILE] [--registry NAME=URL]...
//                      [--registry-key NAME=VARIABLE]... [--check COMMAND] [--default-branch NAME]
//                      [--finish] [--abandon] [--on DATE] [--dry-run] [--limits] [--json]
// --design-file names a saved design file (.fig) the owner gave from outside the repository: with
// --starter on a new repository the foundation is laid from it, its values recorded as read from
// the file, never as the owner's answer (decision 0176).
// --starter is the call with no one there, right after a floor is laid (spec 0013). --dry-run makes
// the run on a copy of the repository in the temporary folder and says what it did there, so the
// draft promises what the run does; the copy is taken away after. --finish alone commits what the
// setup wrote; with --starter it runs the setup first.
// --check gives the repository's check where it declares none (no `check` target for make,
// no `check` script); --registry and --registry-key name a registry the owner uses and the variable
// that keeps its key; --default-branch names the default branch where the remote does not say.
// --abandon puts back every file of a setup still open, or undoes the setup's commit; with
// --dry-run it says what it would do.
// Exit: 0 nothing waits; 1 something waits on a person; 2 a wrong call, or a file it would merge
// into or read that cannot be read, or a check red or not run. On 2 nothing is written.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import path from "node:path";
import { env, execPath, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { LEDGERS } from "../templates/tools/design-assembly/contract.mjs";
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { mergeLedger, readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  DECLARED_NOTE,
  iconSetItem,
  isDay,
  questionFile,
} from "../templates/tools/design-assembly/waiting.mjs";
import { ownedFileOf, writeFiles, writtenFiles } from "./apply.mjs";
import { today } from "./asking.mjs";
import { readCapabilities, wayProblems, wordHolds } from "./capabilities.mjs";
import { fileChange, finish as finishText, readCall, Refusal, refuse, start } from "./command.mjs";
import { sheet } from "./decide.mjs";
import { declaredWayOf, mergeServers, mergeSettings, pluginKey } from "./declare.mjs";
import { idOf } from "./font-source.mjs";
import { recommendedIconSet } from "./icon-use.mjs";
import { finishReport, report } from "./init-report.mjs";
import { LIMITS_FLAG, speaking } from "./limit-words.mjs";
import { installedPlugins, runProbes } from "./machine-probes.mjs";
import { nextOf } from "./plugs.mjs";
import { askAll } from "./queue.mjs";
import { partWhere, releaseParts, STATES } from "./release-parts.mjs";
import { DEFAULTS_FILE, KEPT_ROW, LIST_ROW } from "./lengths.mjs";
import { abandonReport, abandonSetup } from "./setup-abandon.mjs";
import { checkAtBase, findCheck } from "./setup-check.mjs";
import { setupLine, setupListFile } from "./setup-declared.mjs";
import { draftCopy, dropCopy } from "./setup-draft.mjs";
import {
  changedNow,
  commitPlan,
  finishFiles,
  finishSetup,
  gitDirOf,
  LOG,
  recordSetup,
  setupEmpty,
  setupStart,
  tracked,
} from "./setup-finish.mjs";
import { floorSamplePlan } from "./floor-sample.mjs";
import { defaultBranchProblem, guessedDefault, setupInputs } from "./setup-inputs.mjs";
import { noteBefore, openSetup } from "./setup-journal.mjs";
import { existingRowHeight, lengthsPlan, lengthsSet } from "./setup-lengths.mjs";
import { setupBlueprint } from "./setup-foundation.mjs";
import { registriesOf, registriesProblem, setupWrites } from "./setup-writes.mjs";
import { status } from "./status.mjs";
import { toolPredates } from "./tool-knows.mjs";

// What this command says to a person keeps the codes of the plugin's limits with the machine.
const finish = speaking(finishText);

const HERE = path.dirname(fileURLToPath(import.meta.url));
// The two files at the repository's root this route writes, as the capability table declares.
export const SETTINGS = ".claude/settings.json";
export const SERVERS = ".mcp.json";
// The question of what the repository declares, and the row its answer becomes.
export const DECLARES = "repo-declares";
const DECISIONS = LEDGERS.decisions.file;
const OWN_PLUGIN = path.join(HERE, "../references/own-plugin.json");
const VERBS = { keep: "confirmed", value: "answered", refuse: "refused" };
// The routes a call with no one there runs itself, by the script that lays the ledgers from birth.
const STARTER_ROUTES = ["new", "adopt"];

const list = (value) => (Array.isArray(value) ? value : []);
const readText = (root, file) =>
  existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;

// This plugin's own way to be got, read by the rule of a plug file's ways (decision 0138).
function ownWay() {
  const way = JSON.parse(readFileSync(OWN_PLUGIN, "utf8"));
  const problems = wayProblems(way, 0, "references/own-plugin.json");
  if (problems.length > 0)
    throw new Refusal(`the plugin's own way cannot be read: ${problems.join("; ")}`);
  return way;
}

// The plugs from outside the owner may be recommended to declare: a plug declared by a plugin or a
// server whose measure beat the plugin's plug at a socket, or that the owner named for one (spec
// 0014). An unmeasured plug is never one.
export function recommendedPlugs(caps) {
  return caps.plugs
    .filter((plug) => declaredWayOf(plug) && plug.measured)
    .filter(
      (plug) =>
        Object.values(plug.measured).some((measure) => measure?.beats_plugin === true) ||
        Object.keys(plug.recommended_by_owner ?? {}).some((socket) => wordHolds(plug, socket)),
    )
    .map((plug) => plug.id);
}

// The route the repository takes, and why, from what status reads: upgrade where its copy of the
// tool is not the installed plugin's; nothing more where it is; else the route the audit names.
function routeOf(root) {
  const read = status(root);
  const { tool } = read;
  if (tool.copy !== null && tool.differs) {
    return {
      name: "upgrade",
      why: `${tool.says}: upgrade shows what bringing the installed tool in would change, then brings it in`,
      missing: null,
    };
  }
  if (tool.copy !== null || tool.recorded) {
    return {
      name: "nothing",
      why: `the repository is set up: ${tool.says}; status says what else waits on its owner`,
      missing: read.missing,
    };
  }
  if (read.missing) {
    return {
      name: "nothing",
      why: `${read.missing}. The plugin builds on a design floor and does not lay one; once one is laid, run this again`,
      missing: read.missing,
    };
  }
  const step = read.next.find((each) =>
    ["/design-assembly:new", "/design-assembly:adopt"].includes(each.command),
  );
  if (step) return { name: step.command.split(":")[1], why: step.why, missing: null };
  return {
    name: "nothing",
    why: "no route has anything to do here; status says what waits on its owner",
    missing: null,
  };
}

// Who writes what the setup chose alone, as its lines and questions say.
const BY = "init.mjs";
const BLUEPRINT = "design/blueprint.json";
// How the choice of what the repository declares is changed again.
const DECLARES_CHANGE = `write the names in the source of the row ${DECLARES} of ${DECISIONS} (declares:<name>,<name>, or declares:none), then run init.mjs again`;

// The basis of the set the repository declares, in words.
function declaresBasis(own, recommended, declarable) {
  const joined =
    recommended.length > 0
      ? `${recommended.join(", ")} did, and ${recommended.length === 1 ? "joins" : "join"} it`
      : "none does here";
  const others = declarable.filter((plug) => !recommended.includes(plug.id)).map((plug) => plug.id);
  return `spec 0019, open question 2, answered by the owner on 2026-11-29: ${own.plugin} is declared by default. A plug from outside joins only when its measure beat the plugin's plug or the owner named it (spec 0014): ${joined}${others.length > 0 ? `; the others that can be declared: ${others.join(", ")}` : ""}`;
}

// The names an answer declares: the recommendation kept, the names given, or none on a refusal.
function setOfAnswer(question, recommended, allowed) {
  if (question.answer === "keep") return recommended;
  if (question.answer === "refuse") return [];
  const names = String(question.said ?? "")
    .split(/[\s,]+/)
    .filter(Boolean);
  const strangers = names.filter((name) => !allowed.includes(name));
  if (strangers.length > 0) {
    throw new Refusal(
      `${DECLARES} was answered "${question.said}", and ${strangers.join(", ")} ${strangers.length === 1 ? "is" : "are"} no plugin or server this repository can declare: ${allowed.join(", ")}. Nothing was written; answer it again on the decision sheet`,
    );
  }
  return [...new Set(names)];
}

// The names a row of the decision ledger says the repository declares.
const setOfRow = (row) => {
  const said = /^declares:(.*)$/.exec(String(row.source))?.[1] ?? "none";
  return said === "none" ? [] : said.split(",").filter(Boolean);
};
const declaresRow = (set, note) => ({
  id: DECLARES,
  layer: "governance",
  kind: "judgment",
  source: `declares:${set.length > 0 ? set.join(",") : "none"}`,
  note,
});

// A question about what the repository declares that a plugin before spec 0028 left on the
// waiting list, read; null where there is none.
function legacyQuestion(root) {
  const text = readText(root, questionFile(DECLARES));
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Refusal(
      `${questionFile(DECLARES)} cannot be read (${error.message}). Nothing was written`,
    );
  }
}

// Where the choice of what the repository declares stands: the row already written, an answer of
// the owner to write as a row, or (spec 0028) the recommendation chosen and declared, never asked.
// A question an earlier plugin left waiting is declared the same way and taken away.
// On the upgrade route the tool is brought up before the list is written, so a copy that predates
// the list does not stop it.
function declarationOf(root, { own, caps, declarable, upgrading = false }) {
  const recommended = [own.plugin, ...recommendedPlugs(caps)];
  const allowed = [own.plugin, ...declarable.map((plug) => plug.id)];
  const row = (readLedger(root) ?? []).find((each) => String(each.id) === DECLARES);
  if (row) return { state: "answered", set: setOfRow(row), note: row.note ?? null, recommended };
  const question = legacyQuestion(root);
  if (question && question.answer !== undefined) {
    const set = setOfAnswer(question, recommended, allowed);
    const said = question.answer === "refuse" && question.said ? `: ${question.said}` : "";
    const note = `${VERBS[question.answer]} by ${question.by} on ${question.on}${said}`;
    return { state: "answered", set, note, recommended, row: declaresRow(set, note), remove: true };
  }
  const predates = upgrading
    ? null
    : toolPredates(root, {
        file: "waiting.mjs",
        word: "setupChoices",
        part: "the list of what the setup chose alone",
        what: "list",
      });
  if (predates) return { state: "not-asked", set: null, recommended, predates };
  const line = setupLine({
    what: `the repository declares ${recommended.join(", ")} for everyone who opens it`,
    where: `decision:${DECLARES}`,
    basis: declaresBasis(own, recommended.slice(1), declarable),
    change: DECLARES_CHANGE,
  });
  return {
    state: "declared",
    set: recommended,
    note: DECLARED_NOTE,
    recommended,
    row: declaresRow(recommended, DECLARED_NOTE),
    line,
    remove: question !== null,
  };
}

// The ways a set of names declares: this plugin's own, and each plug's way to be got.
function waysOf(set, own, caps) {
  const ways = set
    .map((id) =>
      id === own.plugin
        ? { id, way: own }
        : { id, way: declaredWayOf(caps.plugs.find((plug) => plug.id === id) ?? {}) },
    )
    .filter((entry) => entry.way);
  return {
    plugins: ways.filter((entry) => entry.way.kind === "plugin"),
    servers: ways.filter((entry) => entry.way.kind === "mcp"),
  };
}

// Runs a script of this plugin for its data. A refusal there is a refusal here.
function handOver(script, args) {
  const ran = spawnSync(execPath, [path.join(HERE, script), ...args, "--json"], {
    encoding: "utf8",
    env,
  });
  if (ran.status !== 0 && ran.status !== 1) {
    const why = (ran.stderr || ran.error?.message || "").trim().replace(/^design-assembly: /, "");
    throw new Refusal(`${script} refused: ${why}. Nothing more was written`);
  }
  return { script, exit: ran.status, data: JSON.parse(ran.stdout) };
}

// The arguments the setup step of the plugs is given: what the call listed of the session.
function sessionArgs(flags) {
  return [
    ...(flags["--session"] ? ["--session"] : []),
    ...["--skill", "--server", "--needs-sign-in"].flatMap((flag) =>
      (flags[flag] ?? []).flatMap((name) => [flag, name]),
    ),
  ];
}

// Each plug from outside once, from the board of the plugs: where it stands, its measures, its next
// step, how it would be declared, whether it is recommended, and whether this machine has it.
function plugsOf(board, caps, recommended, machine) {
  const seen = new Map();
  for (const candidate of board.flatMap((socket) => socket.candidates)) {
    if (seen.has(candidate.id)) continue;
    const plug = caps.plugs.find((each) => each.id === candidate.id);
    const way = declaredWayOf(plug);
    seen.set(candidate.id, {
      id: candidate.id,
      state: candidate.state,
      measured: [...new Set(Object.values(plug.measured ?? {}).map((measure) => measure.record))],
      next: candidate.next ?? null,
      declares: way ? (way.kind === "plugin" ? "plugin" : "server") : null,
      recommended: recommended.includes(candidate.id),
      on_machine:
        way?.kind === "plugin" && machine.listed
          ? machine.installed.includes(pluginKey(way))
          : null,
    });
  }
  return [...seen.values()];
}

// The ids of the questions a route left on the waiting list, by the files it writes there.
const questionsIn = (files) =>
  files
    .map((file) => /^design\/waiting\/([^/]+)\.json$/.exec(file.path))
    .filter(Boolean)
    .map((match) => match[1])
    .filter((id) => !id.startsWith("chosen-"));

// The files of the setup's own merges, read from the folder it writes on at the time it writes:
// the row of what the repository declares, and the two files of the root that declare it.
function ownFiles(target, planned) {
  const files = {};
  if (planned.declaration.row) {
    const full = path.join(target, DECISIONS);
    files[DECISIONS] = mergeLedger(existsSync(full) ? readFileSync(full, "utf8") : null, [
      planned.declaration.row,
    ]);
  }
  const settings = mergeSettings(
    SETTINGS,
    readText(target, SETTINGS),
    planned.ways.plugins.map((entry) => entry.way),
  );
  const servers = mergeServers(
    SERVERS,
    readText(target, SERVERS),
    planned.ways.servers.map((entry) => entry.way),
  );
  if (settings.text !== null) files[SETTINGS] = settings.text;
  if (servers.text !== null) files[SERVERS] = servers.text;
  return files;
}

// The upgrade's preview, on the upgrade route: a preview that is blocked (a gate red after it, or
// entries a ledger would lose) stops the setup before anything is written (spec 0030, mechanism 6).
function upgradePreview(root) {
  const preview = handOver("upgrade.mjs", ["--target", root, "--dry-run"]);
  const blocked = list(preview.data.blocked);
  if (blocked.length > 0) {
    throw new Refusal(
      `the upgrade this repository needs first is blocked: ${blocked.map((each) => each.why).join("; ")}. init brings the tool up only where the upgrade's preview is green; upgrade.mjs --dry-run says the same. Nothing was written`,
    );
  }
  return preview.data;
}

// The repository's check, where the setup runs in git: the one the session gave, the one an open
// setup recorded, else the one the repository declares (setup-check.mjs). None found stops the
// setup at the draft.
function checkOf(root, { inGit, setsUp, known, flags }) {
  if (!inGit || !setsUp) return null;
  const given =
    flags["--check"] ?? (known?.check?.from === "given" ? known.check.command : null) ?? null;
  const check = findCheck(root, given);
  if (check) return check;
  throw new Refusal(
    'the repository declares no check (no check target for make, no check script in its package file), and the setup ends only on a green check: give the command that checks it with --check "<command>". Nothing was written',
  );
}

// What a run would do, read and decided before anything is written.
export function plan(root, { on = today(), flags = {} } = {}) {
  const caps = readCapabilities();
  if (caps.problems.length > 0)
    throw new Refusal(`the plugin's plug files cannot be read: ${caps.problems.join("; ")}`);
  const own = ownWay();
  const route = routeOf(root);
  const settingsText = readText(root, SETTINGS);
  const serversText = readText(root, SERVERS);
  // Read before anything is written: a file that cannot be merged into is refused at once.
  mergeSettings(SETTINGS, settingsText, []);
  mergeServers(SERVERS, serversText, []);
  const registries = registriesOf(flags);
  // Asked before anything is written, on every route: the setup lays its files before the
  // registry goes in, so a refusal there would come after them.
  const noSettings = registriesProblem(root, registries);
  if (noSettings) throw new Refusal(noSettings);
  const inGit = gitDirOf(root) !== null;
  const known = inGit ? openSetup(root) : null;
  const setsUp = route.name !== "nothing";
  const check = checkOf(root, { inGit, setsUp, known, flags });
  const unknownMain =
    inGit && setsUp && !known ? defaultBranchProblem(root, flags["--default-branch"]) : null;
  if (unknownMain) throw new Refusal(unknownMain);
  // Where nothing names the default branch, the one the gate will take, said in the draft.
  const guessed =
    inGit && setsUp && !known ? guessedDefault(root, flags["--default-branch"]) : null;
  const upgrading = route.name === "upgrade";
  if (upgrading) upgradePreview(root);
  const machine = { probes: runProbes(caps.plugs), plugins: installedPlugins() };
  const declarable = caps.plugs
    .filter((plug) => declaredWayOf(plug))
    .map((plug) => ({
      id: plug.id,
      declares: declaredWayOf(plug).kind === "plugin" ? "plugin" : "server",
      measured: Object.values(plug.measured ?? {}).map((m) => m.record),
    }));
  const declaration = declarationOf(root, { own, caps, declarable, upgrading });
  const removed = declaration.remove ? [questionFile(DECLARES)] : [];
  const ways = waysOf(declaration.set ?? [], own, caps);
  // What the draft shows as declared where the repository's tool cannot hold the list yet.
  const proposed = waysOf(declaration.set ?? declaration.recommended, own, caps);
  const settings = mergeSettings(
    SETTINGS,
    settingsText,
    ways.plugins.map((entry) => entry.way),
  );
  const servers = mergeServers(
    SERVERS,
    serversText,
    ways.servers.map((entry) => entry.way),
  );
  const starter = flags["--starter"] === true;
  // The route that lays the ledgers from birth runs here for a new repository, and for any route a
  // call with no one there takes; what is easy to change again is declared, not asked. The upgrade
  // runs on its own route (spec 0030, mechanism 6).
  const runsRoute = STARTER_ROUTES.includes(route.name) && (starter || route.name === "new");
  const changedBefore = known?.changed_before ?? (inGit ? changedNow(root) : []);
  const inputs =
    known?.inputs ??
    setupInputs({
      root,
      git: inGit,
      changedBefore,
      route: route.name,
      starter,
      flags,
      caps,
      check,
      registries,
      on,
    });
  return {
    root,
    on,
    own,
    caps,
    route,
    starter,
    machine,
    declaration,
    ways,
    proposed,
    removed,
    kept: [...settings.kept, ...servers.kept],
    routeArgs: upgrading
      ? ["upgrade.mjs", "--on", on]
      : runsRoute
        ? ["adopt.mjs", "--starter", "--declare", "--on", on]
        : null,
    // The foundation of a new repository is laid by the command, whoever is there (spec 0030,
    // mechanism 2): the owner's word reaches the blueprint only through decide.
    lays: route.name === "new",
    designFile: flags["--design-file"] ?? null,
    // The height the rows of the repository's screens already have, read before anything is
    // written (spec 0030, M8); null where no screen draws the library's table.
    keptRow: existingRowHeight(root),
    registries,
    git: inGit,
    known,
    check,
    changedBefore,
    inputs,
    guessed,
    logKept: inGit && tracked(root, LOG),
    // The owner chooses the icon set before anything is built: its card is on the one sheet.
    asksIconSet: route.name === "new",
    plugsArgs: ["plugs.mjs", "--declare", "--on", on, ...sessionArgs(flags)],
  };
}

// Lays the foundation nobody reviewed: the blueprint of the setup, applied. Nothing where the
// repository has a blueprint already.
function layFoundation(target, { on, designFile = null, keptRow }) {
  if (existsSync(path.join(target, BLUEPRINT))) return null;
  let laid;
  try {
    laid = setupBlueprint(target, { on, designFile, keptRow });
  } catch (error) {
    if (!designFile) throw error;
    throw new Refusal(`--design-file ${designFile} cannot be read: ${error.message}`);
  }
  const { blueprint, from, passed } = laid;
  const written = writtenFiles(
    writeFiles(target, { [BLUEPRINT]: renderJson(blueprint, lineWidth(target)) }, false),
  );
  // A floor the guide cannot write on (one whose gate the checks cannot join, for one) keeps
  // the blueprint, and the run goes on: the refusal is said, and the guide applies it later.
  try {
    const applied = handOver("apply.mjs", ["--target", target]);
    return { from, passed, refused: null, files: [...written, ...list(applied.data.files)] };
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    return { from, passed, refused: error.message, files: written };
  }
}

// The card of the icon set, on the one sheet before anything is built: the set the plugin
// recommends here, which the build then writes. None where nothing is recommended or a row is there.
function iconSetCard(target, on) {
  const rec = recommendedIconSet(target);
  if (!rec.package) return null;
  const why =
    rec.because === "imported"
      ? `the code already imports it (${rec.files} file(s)), and the repository keeps one set, not two`
      : `the pieces of the starter kit import it (${rec.pieces.join(", ")}), and the repository keeps one set, not two`;
  const ask = {
    question: `Does the product take the icon set ${rec.package}${rec.version ? ` at ${rec.version}` : ""}?`,
    recommendation: `Keep ${rec.package}: ${why}.`,
    basis: `which icon set the product takes is the owner's call (decision 0134); it is asked on the one sheet before anything is built, and the build writes its row with icon-source --recommended once it is kept`,
    hard_to_undo: true,
    item: iconSetItem(idOf(rec.package)),
  };
  const { files, queued } = askAll(target, [ask], { on, who: BY });
  const [where] = queued;
  return {
    id: where.id ?? where.waits ?? where.answered,
    files: writtenFiles(writeFiles(target, files, false)),
  };
}

// The line of the setup's list for the height of a row where the repository's screens keep theirs
// (spec 0030, M8): one token and one command away from the owner's height.
function listRowDefault(target) {
  try {
    return JSON.parse(readText(target, DEFAULTS_FILE) ?? "null")?.defaults?.find(
      (item) => item?.id === "list-row",
    );
  } catch {
    return null;
  }
}
function keptRowLine(target) {
  const row = listRowDefault(target);
  if (row?.source !== KEPT_ROW) return [];
  return [
    setupLine({
      what: `a row of a list is ${row.value} tall, the height the rows of the library's table already have on the screens that exist`,
      where: `${DEFAULTS_FILE}:list-row`,
      basis:
        "no row of a screen that exists changes, and a new screen takes the same token, so old and new match (spec 0030, M8); the owner's height of 2026-12-04 is where no screen draws the table yet",
      change: `set foundations.choice.list_row to ${LIST_ROW} and take list_row out of foundations.kept in ${BLUEPRINT}, then run apply.mjs again: every body row of the library's table is then ${LIST_ROW} tall, the screens that exist included`,
    }),
  ];
}

// The lines of the setup's own list: what the repository declares, what the setup wrote for the
// session (a registry, the linters' ignores), the height of a row the screens keep, and each part
// that stands on a fallback, declared as spec 0025 asks (criterion 4).
function ownList(target, planned, written) {
  const fallbacks = releaseParts(target)
    .parts.filter((part) => part.state === STATES.fallback && part.declared === false)
    .map((part) =>
      setupLine({
        what: `${part.id} ${part.name} stands on a fallback`,
        where: partWhere(part.id),
        basis: part.reason.replace(/;?\s*not declared: .*$/, ""),
        change:
          "answer the owner's cards with /design-assembly:decide, then run the guide again (/design-assembly:new, or adopt for values of the repository's own)",
      }),
    );
  const lines = [
    ...(planned.declaration.line ? [planned.declaration.line] : []),
    ...written,
    ...keptRowLine(target),
    ...fallbacks,
  ];
  const listed = setupListFile(target, lines, { on: planned.on });
  return listed ? writtenFiles(writeFiles(target, { [listed.file]: listed.content }, false)) : [];
}

// The setup itself, on the repository or on the draft's copy of it. On the upgrade route the tool
// is brought up first, so every file after it is written in the shape the new tool reads.
function setUp(planned, target) {
  const ran = (args) => handOver(args[0], [...args.slice(1), "--target", target]);
  const upgraded = planned.route.name === "upgrade" ? ran(planned.routeArgs) : null;
  const own = writtenFiles(writeFiles(target, ownFiles(target, planned), false));
  const gone = planned.removed.filter((file) => existsSync(path.join(target, file)));
  noteBefore(target, gone);
  for (const file of gone) unlinkSync(path.join(target, file));
  const route = upgraded ?? (planned.routeArgs ? ran(planned.routeArgs) : null);
  const laid = planned.lays
    ? layFoundation(target, {
        on: planned.on,
        designFile: planned.designFile,
        keptRow: planned.keptRow,
      })
    : null;
  const plugs = ran(planned.plugsArgs);
  // What the session wrote by hand before spec 0030: the registry it named and the linters' ignores.
  const wrote = setupWrites(target, planned.registries, {
    defaultBranch: givenBranch(planned.inputs),
  });
  const writes = writtenFiles(writeFiles(target, wrote.files, false));
  // The plugin's lengths and the owner's defaults whoever is there (decision 0176 and its review):
  // wherever a stylesheet is, the setup writes them, as the guide does; adopt.mjs itself changes no
  // value of the stylesheet. And the floor's reference implementation, laid again so the browser
  // checks the setup laid pass on it. Not on the upgrade route: the upgrade writes the lengths
  // itself.
  const sample =
    planned.route.name === "upgrade"
      ? []
      : writtenFiles(
          writeFiles(
            target,
            {
              ...lengthsPlan(target, { kept: planned.keptRow }),
              ...floorSamplePlan(target, { partsAt: (template) => ownedFileOf(target, template) }),
            },
            false,
          ),
        );
  const icon = planned.asksIconSet ? iconSetCard(target, planned.on) : null;
  const listed = ownList(target, planned, wrote.lines);
  const files = [
    ...list(upgraded?.data.files),
    ...own,
    ...gone.map((file) => fileChange(file, "delete")),
    ...(upgraded ? [] : list(route?.data.files)),
    ...(laid?.files ?? []),
    ...list(plugs.data.files),
    ...writes,
    ...sample,
    ...(icon?.files ?? []),
    ...listed,
  ];
  return {
    route,
    laid,
    plugs,
    icon,
    declared: wrote.lines,
    files: files.filter(
      (file, index) => files.findIndex((each) => each.path === file.path) === index,
    ),
  };
}

// The cards the owner sees on the one sheet, counted; null where the sheet cannot be read.
function cardsOn(target) {
  try {
    const read = sheet(target);
    return read.questions.length + read.elsewhere.length;
  } catch {
    return null;
  }
}

const partStates = (root) =>
  releaseParts(root).parts.map((part) => ({ id: part.id, name: part.name, state: part.state }));

// What only --finish writes, written on the draft's copy so the draft lists the files the commit
// will hold (spec 0030, criterion 1).
function finishOnCopy(planned, target) {
  return writtenFiles(
    writeFiles(target, finishFiles(target, { on: planned.on, logKept: planned.logKept }), false),
  );
}

// The repository's check at BASE, run once before the first real run writes anything: a check that
// cannot run, or is red in every part, stops the setup here.
function checkBase(planned, dryRun) {
  const first = !dryRun && planned.git && planned.check && !planned.known;
  if (!first || planned.route.name === "nothing") return planned.known?.check ?? null;
  const ran = checkAtBase(planned.root, planned.check);
  if (ran.stop) throw new Refusal(ran.stop);
  return ran;
}

// Writes what a run decided, or, for the draft, makes the run on a copy of the repository and says
// what it did there. Gives the result as a machine reads it.
export function carryOut(planned, dryRun) {
  const { root, declaration } = planned;
  const before = partStates(root);
  const base = checkBase(planned, dryRun);
  const target = dryRun ? draftCopy(root) : root;
  try {
    // A run that sets nothing up opens no record (spec 0028 review): the route nothing, or a run
    // that wrote no file, leaves nothing for --finish.
    const setsUp = planned.route.name !== "nothing";
    const opened =
      !dryRun &&
      setsUp &&
      setupStart(root, {
        changedBefore: planned.changedBefore,
        inputs: planned.inputs,
        check: base,
      });
    const done = setUp(planned, target);
    // What --finish adds before it commits is drafted only where there is a commit to make.
    const finishing = dryRun && setsUp && planned.git ? finishOnCopy(planned, target) : [];
    const files = [
      ...done.files,
      ...finishing.filter((file) => !done.files.some((each) => each.path === file.path)),
    ];
    if (!dryRun)
      recordSetup(
        root,
        files.map((file) => file.path),
      );
    if (opened && files.length === 0) setupEmpty(root);
    const planOfCommit = commitPlan(root, givenBranch(planned.inputs));
    const commit = dryRun
      ? { ...planOfCommit, open: planOfCommit.open || (setsUp && files.length > 0) }
      : planOfCommit;
    const after = partStates(target);
    const questions = [
      ...questionsIn(list(done.route?.data.files)),
      ...list(done.plugs.data.questions).map((question) => question.id),
      ...(done.icon?.id ? [done.icon.id] : []),
    ];
    // What the route left waiting on a person, answered with another command on the same sheet.
    const answers = list(done.route?.data.person)
      .map((item) => item.id)
      .filter((id) => !questions.includes(id));
    const cards = cardsOn(target);
    const work =
      declaration.state === "not-asked" ||
      (planned.route.name !== "nothing" && done.route === null) ||
      Boolean(planned.route.missing) ||
      (cards ?? 0) > 0;
    return {
      destination: before.map((part, index) => ({ ...part, promised: after[index].state })),
      cards,
      commit,
      inputs: setsUp ? planned.inputs : null,
      compares_with: planned.guessed ? { branches: planned.guessed, why: GUESSED } : null,
      check: planned.check
        ? {
            command: planned.check.command,
            parts: planned.check.parts.map((part) => part.name),
            ...(base
              ? { red_at_base: base.red_at_base, flaky: base.flaky, wrote: base.wrote }
              : {}),
          }
        : null,
      route: { name: planned.route.name, why: planned.route.why },
      missing: planned.route.missing,
      files,
      lengths: lengthsSet(
        target,
        files.map((file) => file.path),
      ),
      foundation: done.laid
        ? { from: done.laid.from, passed: done.laid.passed, refused: done.laid.refused }
        : null,
      plugs: plugsOf(
        done.plugs.data.sockets,
        planned.caps,
        declaration.recommended.slice(1),
        planned.machine.plugins,
      ),
      machine: planned.machine,
      declares: {
        state: declaration.state,
        plugins: [...new Set(planned.proposed.plugins.map((entry) => pluginKey(entry.way)))],
        servers: planned.proposed.servers.map((entry) => entry.way.server),
        note: declaration.note ?? null,
        ...(declaration.predates ? { predates: declaration.predates } : {}),
      },
      declared: [
        ...(declaration.line ? [declaration.line] : []),
        ...list(done.route?.data.declared),
        ...list(done.plugs.data.declared),
        ...done.declared,
      ],
      questions: [...new Set(questions)],
      kept: planned.kept,
      for_next_person: declaration.set ? forNextPerson(planned) : [],
      handed_off: {
        plugs: { script: done.plugs.script, exit: done.plugs.exit },
        route: done.route ? { script: done.route.script, exit: done.route.exit } : null,
      },
      work,
      answers: [...new Set(answers)],
      dry_run: dryRun,
    };
  } finally {
    if (dryRun) dropCopy(target);
  }
}

// What whoever opens the repository next does once it declares a set: one install line, and the
// sign-in step of each server.
function forNextPerson(planned) {
  const { plugins, servers } = planned.ways;
  const keys = [...new Set(plugins.map((entry) => pluginKey(entry.way)))];
  return [
    ...(keys.length > 0
      ? [
          `install: trust the folder when Claude Code asks, then ${keys.map((key) => `/plugin install ${key}`).join("; ")}`,
        ]
      : []),
    ...servers.map((entry) => nextOf({ get: [entry.way] }, "needs-sign-in")),
  ];
}

// Why the draft names the branch the gate will compare with: nothing else names it.
const GUESSED =
  "the remote names no default branch (origin/HEAD) and none was given with --default-branch, so the gate takes main or master, whichever git knows; if the default branch is another, run again with --default-branch NAME";

// The default branch the session named, as an input says it; null where it named none.
const givenBranch = (inputs) =>
  inputs?.["default-branch"] && inputs["default-branch"] !== "none"
    ? inputs["default-branch"]
    : null;

const USAGE =
  "usage: node init.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...\n" +
  "                     [--session] [--starter] [--design-file FILE] [--registry NAME=URL]...\n" +
  "                     [--registry-key NAME=VARIABLE]... [--check COMMAND] [--default-branch NAME]\n" +
  "                     [--finish] [--abandon] [--on DATE] [--dry-run] [--limits] [--json]\n";
const FLAGS = {
  "--skill": "names",
  "--server": "names",
  "--needs-sign-in": "names",
  "--session": "switch",
  "--starter": "switch",
  "--design-file": "value",
  "--registry": "list",
  "--registry-key": "list",
  "--check": "value",
  "--default-branch": "value",
  "--finish": "switch",
  "--abandon": "switch",
  "--on": "value",
  "--dry-run": "switch",
  [LIMITS_FLAG]: "switch",
};

function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) return refuse(`--on ${on} is not a day written YYYY-MM-DD`, USAGE);
  const finishing = call.flags["--finish"] === true;
  const dryRun = call.flags["--dry-run"] === true;
  // The way out of a setup (spec 0030, mechanism 8), alone or with its preview.
  if (call.flags["--abandon"] === true) {
    if (finishing || call.flags["--starter"] === true) {
      return refuse("--abandon takes a setup back: give it alone, or with --dry-run", USAGE);
    }
    const out = abandonSetup(call.target, { dryRun });
    return finish({ json: call.json, result: out, text: abandonReport(out), work: false });
  }
  if (finishing && dryRun) {
    return refuse("--finish commits and --dry-run writes nothing: give one of the two", USAGE);
  }
  // --finish alone commits what earlier runs wrote; with --starter, the run comes first.
  if (finishing && call.flags["--starter"] !== true) {
    const committed = finishSetup(call.target, { on });
    return finish({
      json: call.json,
      result: committed,
      text: finishReport(committed),
      work: false,
    });
  }
  const planned = plan(call.target, { on, flags: call.flags });
  // A design file lays a foundation, which only the route of a new repository does: given
  // elsewhere, it would be passed over in silence.
  if (planned.designFile && !planned.lays) {
    return refuse(
      `--design-file lays the foundation of a new repository: give it where the route is new (here it is ${planned.route.name}). On a repository set up already, the file the owner picks is recorded with decide.mjs --read-from FILE`,
      USAGE,
    );
  }
  const { work, answers, ...result } = carryOut(planned, dryRun);
  const next = nextSteps(result, answers, planned);
  // With the run, --finish commits only where the run left a record: a run that set nothing up
  // has nothing to commit, and says so on its commit line.
  const committed = finishing && result.commit.open ? finishSetup(call.target, { on }) : null;
  const full = { ...result, next, ...(committed ? { committed } : {}) };
  return finish({
    json: call.json,
    result: full,
    text: `${report(full)}${committed ? finishReport(committed) : ""}`,
    work,
  });
}

// The commands to run next, in order: the one sheet of the owner's cards, the guide a person runs,
// then the one commit of the setup.
function nextSteps(result, answers = [], planned = {}) {
  const steps = [];
  const waiting = [...result.questions, ...answers];
  const cards = result.cards ?? waiting.length;
  if (cards > 0) {
    steps.push({
      command: "/design-assembly:decide",
      why: `${cards} card(s) wait on the owner, on one sheet`,
    });
  }
  if (result.declares.predates)
    steps.push({ command: "/design-assembly:upgrade", why: result.declares.predates });
  const ran = result.handed_off.route !== null;
  // A person goes on with the guide after the route laid the ledgers (spec 0028): it shows the
  // directions on the repository's own screen and builds once the cards are answered.
  const guide = !planned.starter && result.route.name === "new";
  if (
    (guide || (!ran && result.route.name !== "nothing")) &&
    !steps.some((step) => step.command.endsWith(`:${result.route.name}`))
  ) {
    steps.push({ command: `/design-assembly:${result.route.name}`, why: result.route.why });
  }
  if (result.commit.git && result.commit.open) {
    steps.push({
      command: "node init.mjs --finish",
      why: `the one commit of the setup, on ${result.commit.branch}; never pushed`,
    });
  }
  return steps;
}

await start(import.meta.url, main);
