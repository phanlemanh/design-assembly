// The one command to start with (spec 0019), in one sitting (spec 0028): it detects the repository,
// the session and the machine without asking anyone, and shows one draft that says first where each
// of the seven parts of the design system stands today and where this route takes it, how many
// cards the owner will see on one sheet, and that the setup is one branch and one commit. What is
// easy to change again it chooses by the plugin's recommendation and declares, one line each on
// the setup's list (`chosen:setup`), with what it rests on and how to change it: what the
// repository declares for everyone who opens it, the plugs, the product type and the conformance
// level. It then runs the route that lays the ledgers from birth and the plugs step; with no one
// there it lays the foundation too, from a design file the owner put in the repository or the
// first recommended direction, marked «máy chọn, chưa ai duyệt». The owner's cards (principles,
// direction, icon set, the words of a mark) wait on the one sheet of decide. --finish makes the
// one commit of the setup. It never writes over what a team keeps, never approves a server, grants
// a permission or writes a secret, never installs anything and never pushes: on the machine it
// runs only the read-only probes the plug files list.
// Usage: node init.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...
//                      [--session] [--starter] [--design-file FILE] [--finish] [--on DATE]
//                      [--dry-run] [--limits] [--json]
// --design-file names a saved design file (.fig) the owner gave from outside the repository: with
// --starter on a new repository the foundation is laid from it, its values recorded as read from
// the file, never as the owner's answer (decision 0176).
// --starter is the call with no one there, right after a floor is laid (spec 0013). --dry-run makes
// the run on a copy of the repository in the temporary folder and says what it did there, so the
// draft promises what the run does; the copy is taken away after. --finish alone commits what the
// setup wrote; with --starter it runs the setup first.
// Exit: 0 nothing waits; 1 something waits on a person; 2 a wrong call, or a file it would merge
// into or read that cannot be read. On 2 nothing is written.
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
import { RULES_PAGE, stylesheetOf, writeFiles, writtenFiles } from "./apply.mjs";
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
import { setupLine, setupListFile } from "./setup-declared.mjs";
import { draftCopy, dropCopy } from "./setup-draft.mjs";
import { commitPlan, finishSetup, recordSetup, setupEmpty, setupStart } from "./setup-finish.mjs";
import { floorSamplePlan } from "./floor-sample.mjs";
import { lengthsFiles } from "./lengths.mjs";
import { setupBlueprint } from "./setup-foundation.mjs";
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
function declarationOf(root, { own, caps, declarable }) {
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
  const predates = toolPredates(root, {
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
  const machine = { probes: runProbes(caps.plugs), plugins: installedPlugins() };
  const declarable = caps.plugs
    .filter((plug) => declaredWayOf(plug))
    .map((plug) => ({
      id: plug.id,
      declares: declaredWayOf(plug).kind === "plugin" ? "plugin" : "server",
      measured: Object.values(plug.measured ?? {}).map((m) => m.record),
    }));
  const declaration = declarationOf(root, { own, caps, declarable });
  const files = {};
  const removed = declaration.remove ? [questionFile(DECLARES)] : [];
  if (declaration.row) {
    const full = path.join(root, DECISIONS);
    files[DECISIONS] = mergeLedger(existsSync(full) ? readFileSync(full, "utf8") : null, [
      declaration.row,
    ]);
  }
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
  if (settings.text !== null) files[SETTINGS] = settings.text;
  if (servers.text !== null) files[SERVERS] = servers.text;
  const starter = flags["--starter"] === true;
  // The route that lays the ledgers from birth runs here for a new repository, and for any route a
  // call with no one there takes; what is easy to change again is declared, not asked.
  const runsRoute = STARTER_ROUTES.includes(route.name) && (starter || route.name === "new");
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
    files,
    removed,
    kept: [...settings.kept, ...servers.kept],
    routeArgs: runsRoute ? ["adopt.mjs", "--starter", "--declare", "--on", on] : null,
    // With no one there, a new repository's foundation is laid too (spec 0028, mechanism 5).
    lays: starter && route.name === "new",
    designFile: flags["--design-file"] ?? null,
    // The owner chooses the icon set before anything is built: its card is on the one sheet.
    asksIconSet: route.name === "new",
    plugsArgs: ["plugs.mjs", "--declare", "--on", on, ...sessionArgs(flags)],
  };
}

// The files of the plugin's lengths that differ from what the repository has: none where the
// stylesheet is not there, or they stand already.
function lengthsPlan(target) {
  const read = (file) =>
    existsSync(path.join(target, file)) ? readFileSync(path.join(target, file), "utf8") : null;
  const blueprint = JSON.parse(read(BLUEPRINT) ?? "{}");
  const listRow = blueprint.layers?.foundations?.choice?.list_row;
  const files = lengthsFiles(read, {
    stylesheet: stylesheetOf(target),
    rules: RULES_PAGE,
    ...(listRow ? { listRow } : {}),
  });
  if (read(stylesheetOf(target)) === null) return {};
  return Object.fromEntries(Object.entries(files).filter(([file, text]) => read(file) !== text));
}

// Lays the foundation nobody reviewed: the blueprint of the setup, applied. Nothing where the
// repository has a blueprint already.
function layFoundation(target, on, designFile = null) {
  if (existsSync(path.join(target, BLUEPRINT))) return null;
  let laid;
  try {
    laid = setupBlueprint(target, { on, designFile });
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

// The lines of the setup's own list: what the repository declares, and each part that stands on
// a fallback, declared as spec 0025 asks (criterion 4).
function ownList(target, planned) {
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
  const lines = [...(planned.declaration.line ? [planned.declaration.line] : []), ...fallbacks];
  const listed = setupListFile(target, lines, { on: planned.on });
  return listed ? writtenFiles(writeFiles(target, { [listed.file]: listed.content }, false)) : [];
}

// The setup itself, on the repository or on the draft's copy of it.
function setUp(planned, target) {
  const own = writtenFiles(writeFiles(target, planned.files, false));
  const gone = planned.removed.filter((file) => existsSync(path.join(target, file)));
  for (const file of gone) unlinkSync(path.join(target, file));
  const ran = (args) => handOver(args[0], [...args.slice(1), "--target", target]);
  const route = planned.routeArgs ? ran(planned.routeArgs) : null;
  const laid = planned.lays ? layFoundation(target, planned.on, planned.designFile) : null;
  const plugs = ran(planned.plugsArgs);
  // The plugin's lengths and the owner's defaults on every route the setup runs (decision 0176):
  // the guide writes them where it lays the foundation; on the adopt route, which changes no value
  // of the stylesheet, the setup writes them here. And the floor's reference implementation, laid again so
  // the browser checks the setup laid pass on it.
  const sample = planned.routeArgs
    ? writtenFiles(
        writeFiles(target, { ...lengthsPlan(target), ...floorSamplePlan(target) }, false),
      )
    : [];
  const icon = planned.asksIconSet ? iconSetCard(target, planned.on) : null;
  const listed = ownList(target, planned);
  const files = [
    ...own,
    ...gone.map((file) => fileChange(file, "delete")),
    ...list(route?.data.files),
    ...(laid?.files ?? []),
    ...list(plugs.data.files),
    ...sample,
    ...(icon?.files ?? []),
    ...listed,
  ];
  return {
    route,
    laid,
    plugs,
    icon,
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

// Writes what a run decided, or, for the draft, makes the run on a copy of the repository and says
// what it did there. Gives the result as a machine reads it.
export function carryOut(planned, dryRun) {
  const { root, declaration } = planned;
  const before = partStates(root);
  const target = dryRun ? draftCopy(root) : root;
  try {
    // A run that sets nothing up opens no record (spec 0028 review): the route nothing, or a run
    // that wrote no file, leaves nothing for --finish.
    const setsUp = planned.route.name !== "nothing";
    const opened = !dryRun && setsUp && setupStart(root);
    const done = setUp(planned, target);
    if (!dryRun)
      recordSetup(
        root,
        done.files.map((file) => file.path),
      );
    if (opened && done.files.length === 0) setupEmpty(root);
    const planOfCommit = commitPlan(root);
    const commit = dryRun
      ? { ...planOfCommit, open: planOfCommit.open || (setsUp && done.files.length > 0) }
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
      route: { name: planned.route.name, why: planned.route.why },
      missing: planned.route.missing,
      files: done.files,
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

const USAGE =
  "usage: node init.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...\n" +
  "                     [--session] [--starter] [--design-file FILE] [--finish] [--on DATE]\n" +
  "                     [--dry-run] [--limits] [--json]\n";
const FLAGS = {
  "--skill": "names",
  "--server": "names",
  "--needs-sign-in": "names",
  "--session": "switch",
  "--starter": "switch",
  "--design-file": "value",
  "--finish": "switch",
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
  // A design file lays a foundation, which only the call with no one there on a new repository
  // does: given elsewhere, it would be passed over in silence.
  if (planned.designFile && !planned.lays) {
    return refuse(
      `--design-file lays the foundation of a new repository with no one there: give it with --starter, where the route is new (here it is ${planned.route.name})`,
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
