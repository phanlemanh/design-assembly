// The one command to start with (spec 0019): it detects the repository, the session and the machine
// without asking anyone, shows one whole draft, puts the choice of what the repository declares to
// the owner on the waiting list, and once they answered merges that set into the settings Claude
// Code reads for the repository and into its list of servers; then it hands over to the route that
// already exists and to the setup step of the plugs. It never rebuilds what those do, never writes
// over what a team keeps, never approves a server, grants a permission or writes a secret, and never
// installs anything: on the machine it runs only the read-only probes the plug files list.
// Usage: node init.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...
//                      [--session] [--starter] [--on DATE] [--dry-run] [--json]
// --starter is the call with no one there, right after a floor is laid (spec 0013): the route that
// lays the ledgers from birth runs too, and every choice is a question of the waiting list.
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
import { isDay, questionFile } from "../templates/tools/design-assembly/waiting.mjs";
import { writeFiles, writtenFiles } from "./apply.mjs";
import { today } from "./asking.mjs";
import { readCapabilities, wayProblems, wordHolds } from "./capabilities.mjs";
import { fileChange, finish, readCall, Refusal, refuse, start } from "./command.mjs";
import { declaredWayOf, mergeServers, mergeSettings, pluginKey } from "./declare.mjs";
import { report } from "./init-report.mjs";
import { installedPlugins, runProbes } from "./machine-probes.mjs";
import { nextOf } from "./plugs.mjs";
import { status } from "./status.mjs";
import { toolPredates } from "./tool-knows.mjs";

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

// The question of what the repository declares, as one file of the waiting list.
function questionOf(own, recommended, declarable, on) {
  const others = declarable.filter((plug) => !recommended.includes(plug.id));
  const listed = others.map(
    (plug) =>
      `${plug.id} (${plug.declares}, ${plug.measured.length > 0 ? `measured in ${plug.measured.join(", ")}` : "unmeasured"})`,
  );
  const joined =
    recommended.length > 0
      ? `${recommended.join(", ")} did, and ${recommended.length === 1 ? "joins" : "join"} it`
      : "none does here";
  return {
    id: DECLARES,
    kind: "question",
    group: "setup",
    question: "Which plugins and servers does this repository declare for everyone who opens it?",
    recommendation: `${[own.plugin, ...recommended].join(", ")}: this plugin${recommended.length > 0 ? " and the plugs whose measure won" : " alone"}, so whoever opens the repository has the commands its gate runs`,
    basis: `spec 0019, open question 2, answered by the owner on 2026-11-29: this plugin is declared by default and may be struck. A plug from outside joins only when its measure beat the plugin's plug or the owner named it (spec 0014): ${joined}. To declare others, answer with their names, a comma between each${listed.length > 0 ? `: ${listed.join(", ")}` : ""}`,
    hard_to_undo: false,
    where: `${SETTINGS} and ${SERVERS} at the repository's root; references/own-plugin.json and references/plugs/ of the plugin`,
    if_refused: `nothing is declared: ${SETTINGS} and ${SERVERS} stay as they are`,
    item: `decision:${DECLARES}`,
    asked_on: on,
  };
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

// Where the choice of what the repository declares stands: the row of an answer, an answer to
// write as a row, a question that waits or is asked now, or one the repository's tool cannot read.
function declarationOf(root, { own, caps, declarable, on }) {
  const recommended = [own.plugin, ...recommendedPlugs(caps)];
  const allowed = [own.plugin, ...declarable.map((plug) => plug.id)];
  const row = (readLedger(root) ?? []).find((each) => String(each.id) === DECLARES);
  if (row) return { state: "answered", set: setOfRow(row), note: row.note ?? null, recommended };
  const text = readText(root, questionFile(DECLARES));
  if (text !== null) {
    let question;
    try {
      question = JSON.parse(text);
    } catch (error) {
      throw new Refusal(
        `${questionFile(DECLARES)} cannot be read (${error.message}). Nothing was written`,
      );
    }
    if (question.answer === undefined) return { state: "waiting", set: null, recommended };
    const set = setOfAnswer(question, recommended, allowed);
    const said = question.answer === "refuse" && question.said ? `: ${question.said}` : "";
    const note = `${VERBS[question.answer]} by ${question.by} on ${question.on}${said}`;
    const written = {
      id: DECLARES,
      layer: "governance",
      kind: "judgment",
      source: `declares:${set.length > 0 ? set.join(",") : "none"}`,
      note,
    };
    return { state: "answered", set, note, recommended, row: written, remove: true };
  }
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "rowProblems",
    part: "the questions of the waiting list",
    what: "question",
  });
  if (predates) return { state: "not-asked", set: null, recommended, predates };
  const asked = questionOf(own, recommendedPlugs(caps), declarable, on);
  return { state: "waiting", set: null, recommended, asked };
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
    .map((match) => match[1]);

// What a run would do, read and decided before anything is written.
export function plan(root, { on = today(), flags = {} } = {}) {
  const caps = readCapabilities();
  if (caps.problems.length > 0)
    throw new Refusal(`the plugin's plug files cannot be read: ${caps.problems.join("; ")}`);
  const own = ownWay();
  const route = routeOf(root);
  const settingsText = readText(root, SETTINGS);
  const serversText = readText(root, SERVERS);
  // Read before anything is asked: a file that cannot be merged into is refused at once.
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
  const declaration = declarationOf(root, { own, caps, declarable, on });
  const files = {};
  const removed = [];
  if (declaration.asked)
    files[questionFile(DECLARES)] = renderJson(declaration.asked, lineWidth(root));
  if (declaration.row) {
    const full = path.join(root, DECISIONS);
    files[DECISIONS] = mergeLedger(existsSync(full) ? readFileSync(full, "utf8") : null, [
      declaration.row,
    ]);
    removed.push(questionFile(DECLARES));
  }
  const ways = waysOf(declaration.set ?? [], own, caps);
  // What the draft shows as declared while the owner has not answered: the recommendation.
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
  const preview = (args) => handOver(args[0], [...args.slice(1), "--target", root, "--dry-run"]);
  const plugsArgs = ["plugs.mjs", "--on", on, ...sessionArgs(flags)];
  const routeArgs =
    flags["--starter"] && STARTER_ROUTES.includes(route.name) ? ["adopt.mjs", "--starter"] : null;
  const plugsPreview = preview(plugsArgs);
  const routePreview = routeArgs ? preview(routeArgs) : null;
  return {
    root,
    own,
    caps,
    route,
    machine,
    declaration,
    ways,
    proposed,
    files,
    removed,
    kept: [...settings.kept, ...servers.kept],
    plugs: plugsOf(
      plugsPreview.data.sockets,
      caps,
      declaration.recommended.slice(1),
      machine.plugins,
    ),
    handed: {
      plugs: { args: plugsArgs, preview: plugsPreview },
      route: routeArgs ? { args: routeArgs, preview: routePreview } : null,
    },
  };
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

// Writes what a run decided, or only says what it would, then hands over to the route and the
// plugs. Gives the result as a machine reads it.
export function carryOut(planned, dryRun) {
  const { root, handed } = planned;
  const own = writtenFiles(writeFiles(root, planned.files, dryRun));
  const gone = planned.removed.filter((file) => existsSync(path.join(root, file)));
  if (!dryRun) for (const file of gone) unlinkSync(path.join(root, file));
  const real = (step) =>
    dryRun ? step.preview : handOver(step.args[0], [...step.args.slice(1), "--target", root]);
  const route = handed.route ? real(handed.route) : null;
  const plugs = real(handed.plugs);
  const files = [
    ...own,
    ...gone.map((file) => fileChange(file, "delete")),
    ...list(route?.data.files),
    ...list(plugs.data.files),
  ];
  const unique = files.filter(
    (file, index) => files.findIndex((each) => each.path === file.path) === index,
  );
  const { declaration } = planned;
  const waits = ["waiting", "not-asked"].includes(declaration.state);
  const questions = [
    ...(declaration.state === "waiting" ? [DECLARES] : []),
    ...questionsIn(list(route?.data.files)),
    ...list(plugs.data.questions).map((question) => question.id),
  ];
  // What the route run with no one there left waiting on a person: answered with another command,
  // and listed on the decision sheet beside the questions of the waiting list.
  const answers = list(route?.data.person)
    .map((item) => item.id)
    .filter((id) => !questions.includes(id));
  const work =
    waits ||
    planned.route.name !== "nothing" ||
    Boolean(planned.route.missing) ||
    route?.exit === 1 ||
    plugs.exit === 1;
  return {
    route: { name: planned.route.name, why: planned.route.why },
    missing: planned.route.missing,
    files: unique,
    plugs: planned.plugs,
    machine: planned.machine,
    declares: {
      state: declaration.state,
      plugins: [...new Set(planned.proposed.plugins.map((entry) => pluginKey(entry.way)))],
      servers: planned.proposed.servers.map((entry) => entry.way.server),
      note: declaration.note ?? null,
      ...(declaration.predates ? { predates: declaration.predates } : {}),
    },
    questions: [...new Set(questions)],
    kept: planned.kept,
    for_next_person: declaration.set ? forNextPerson(planned) : [],
    handed_off: {
      plugs: { script: plugs.script, exit: plugs.exit },
      route: route ? { script: route.script, exit: route.exit } : null,
    },
    work,
    answers: [...new Set(answers)],
    dry_run: dryRun,
  };
}

const USAGE =
  "usage: node init.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...\n" +
  "                     [--session] [--starter] [--on DATE] [--dry-run] [--json]\n";
const FLAGS = {
  "--skill": "names",
  "--server": "names",
  "--needs-sign-in": "names",
  "--session": "switch",
  "--starter": "switch",
  "--on": "value",
  "--dry-run": "switch",
};

function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) return refuse(`--on ${on} is not a day written YYYY-MM-DD`, USAGE);
  const planned = plan(call.target, { on, flags: call.flags });
  const { work, answers, ...result } = carryOut(planned, call.flags["--dry-run"] === true);
  const next = nextSteps(result, answers);
  return finish({
    json: call.json,
    result: { ...result, next },
    text: report({ ...result, next }),
    work,
  });
}

// The commands to run next, in order: the answers that wait (the questions of the waiting list and
// what the route run with no one there left to a person, all on the decision sheet), then the route
// a person runs.
function nextSteps(result, answers = []) {
  const steps = [];
  const waiting = [...result.questions, ...answers];
  if (waiting.length > 0) {
    steps.push({
      command: "/design-assembly:decide",
      why: `${waiting.length === 1 ? "an answer waits" : `${waiting.length} answers wait`} on the owner (${waiting.join(", ")}); then run this again`,
    });
  }
  if (result.declares.predates)
    steps.push({ command: "/design-assembly:upgrade", why: result.declares.predates });
  const ran = result.handed_off.route !== null;
  if (
    !ran &&
    result.route.name !== "nothing" &&
    !steps.some((step) => step.command.endsWith(`:${result.route.name}`))
  ) {
    steps.push({ command: `/design-assembly:${result.route.name}`, why: result.route.why });
  }
  return steps;
}

await start(import.meta.url, main);
