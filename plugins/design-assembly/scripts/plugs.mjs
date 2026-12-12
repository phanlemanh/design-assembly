// The setup step that chooses a plug for each socket, the part a script can do: the board of every
// socket with the plugin's plug and the plugs from outside that can fill it, where each stands in
// the repository, its measure and what it needs; a question on the waiting list for a socket where
// a measured plug is here, four at most a round; and, once the owner answered on the decision sheet,
// the row of the decision ledger that records the choice with their name and day. It reads the
// repository and the plugin's files; it calls no model and no network, and it answers nothing for
// anyone. What a session holds, the skill that runs it lists and passes in: the names of its skills
// and servers, matched here to the names the plug files declare, and no other.
// With --declare (a setup in one sitting, spec 0028) nothing is asked: each socket that would be
// asked takes its recommendation, written as a row that says it was declared, with a line on the
// setup's list (`chosen:setup`) that says how to choose again.
// With --out it writes the overview page of every socket, on the frame every document shares.
// Usage: node plugs.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]...
//                       [--session] [--reask SOCKET]... [--declare]
//                       [--on DATE] [--dry-run] [--short] [--json] [--out DIR [--format html|pdf]]
// Exit: 0 no question waits; 1 a question waits on the owner; 2 a wrong call, a waiting list or a
// plug file that cannot be read, or a question that recommends what may not be recommended. On 2
// nothing is written. The call is read and ended by the common contract of every command.
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import path from "node:path";
import { stdout } from "node:process";

import { LEDGERS } from "../templates/tools/design-assembly/contract.mjs";
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { mergeLedger, readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  readPinnedSources,
  sourceOfPlug,
} from "../templates/tools/design-assembly/sources-ledger.mjs";
import {
  DECLARED_NOTE,
  isDay,
  questionFile,
  readWaiting,
  WAITING_LIST,
} from "../templates/tools/design-assembly/waiting.mjs";
import { RULES_PAGE, writeFiles, writtenFiles } from "./apply.mjs";
import { builderPlugs, withPlugSection } from "./builder-plugs.mjs";
import { today } from "./asking.mjs";
import { setupLine, setupListFile } from "./setup-declared.mjs";
import {
  fallbackOf,
  NO_SESSION,
  NONE,
  PRESENT,
  plugRowId,
  plugSource,
  readCapabilities,
  socketsOf,
  wordHolds,
} from "./capabilities.mjs";
import { fileChange, finish, readCall, Refusal, refuse, start } from "./command.mjs";
import { DOCUMENT_FLAGS, handOver, requested } from "./document.mjs";
import { sourcesByPlace, STORES } from "./find.mjs";
import { documentOf } from "./plugs-page.mjs";
import { rolesOf } from "./plug-file.mjs";
import { filed } from "./filed.mjs";

// At most this many questions about plugs wait at once; the rest are asked in a later round.
export const ROUND = 4;
// The file a plug's measure and the owner's word come from, as a question names it.
const PLUG_FILE = (id) => `references/plugs/${id}.json of the plugin`;
// What an answer says of the row it becomes, as the decision sheet stamps a row.
const VERBS = { keep: "confirmed", value: "answered", refuse: "refused" };
const DECISIONS = LEDGERS.decisions.file;

const list = (value) => (Array.isArray(value) ? value : []);
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const socketOfId = (id) => (id.startsWith("plug-") ? id.slice("plug-".length) : null);
// Whether a question about a plug is about a ladder socket of the board, where nothing is asked.
const onLadderOf = (board) => (question) =>
  board.find((socket) => socket.id === socketOfId(question.id))?.ladder;

// The ladder of stores the plug of a ladder socket walks for a need, in intake's three rungs and
// the order find looks through its stores: the repository's own store; then the starter kit of
// this plugin, the family's store and the sources the repository pinned, in their order; then made
// by hand (spec 0015).
function ladderOf(plug, pinned) {
  const { before, after } = sourcesByPlace(pinned);
  const sourceRungs = (sources) =>
    sources.map((source) => ({
      rung: 2,
      store: `sources/${source.id}`,
      ...(source.unreadable ? { unreadable: source.unreadable } : {}),
    }));
  return {
    plug,
    rungs: [
      { rung: 1, store: "repo" },
      ...sourceRungs(before),
      { rung: 2, store: "starter" },
      { rung: 2, store: "family" },
      ...sourceRungs(after),
      { rung: 3, store: "by-hand" },
    ],
  };
}

// The step that gets a plug by one way of its plug file, in words a person runs or follows; a way
// its maker's page did not confirm says so.
function stepOf(way) {
  const steps = {
    plugin: () =>
      way.added_for_you === true
        ? `/plugin install ${way.plugin}@${way.marketplace}`
        : `/plugin marketplace add ${way.source}, then /plugin install ${way.plugin}@${way.marketplace}`,
    mcp: () =>
      `claude mcp add --transport ${way.transport} ${way.server} ${way.url}, then sign in with /mcp`,
    package: () => `npm install ${way.package}`,
    machine: () => `on this machine, ${way.thing} (check: ${way.probe}; get it: ${way.install})`,
    service: () => `an account at ${way.url}`,
  };
  const unconfirmed = way.unconfirmed ? " (not confirmed on its maker's page)" : "";
  return `${steps[way.kind]()}${unconfirmed}`;
}

// The one way a plug is got by (its first plugin, server or package), and what it needs beside:
// each thing on the machine and each account.
const GETS = ["plugin", "mcp", "package"];
const NEEDED = ["machine", "service"];
// The way a plug is got by: the first of its plug file's ways that is a plugin, a server or a
// package; the ways after it are other ways, kept in the plug file. Null when it has none.
export const wayOf = (plug) => list(plug.get).find((way) => GETS.includes(way.kind)) ?? null;

// The next step for a plug from outside that is not here, taken from its plug file's ways, or null
// for one that is here. A plug whose server waits for a sign-in is given the sign-in step instead.
export function nextOf(plug, state) {
  if (PRESENT.includes(state)) return null;
  const ways = list(plug.get);
  if (state === "needs-sign-in") {
    const server = ways.find((way) => way.kind === "mcp")?.server ?? list(plug.mcp_servers)[0];
    return `sign in: /mcp, choose ${server}, then Authenticate`;
  }
  const first = wayOf(plug);
  const steps = [first, ...ways.filter((way) => NEEDED.includes(way.kind))].filter(Boolean);
  const own = plug.kind === "skill" && !ways.some((way) => way.kind === "plugin");
  return [
    ...steps.map(stepOf),
    ...(own ? ["the skill itself: no place to get it is given here"] : []),
  ].join("; ");
}

// Every socket with what the setup step shows of it: the plugin's plug, the plug chosen, and each
// plug from outside with where it stands here, its measure, the owner's word, and what it needs.
// At a ladder socket, the ladder of the repository too, and for each plug from outside the rung it
// stands on: 2 when the repository pinned it as a source of its own id, null when it pinned none.
export function boardOf(
  root,
  caps = readCapabilities(),
  rows = readLedger(root) ?? [],
  session = NO_SESSION,
) {
  const files = new Map(caps.plugs.map((plug) => [plug.id, plug]));
  const ladders = caps.table.capabilities.some((capability) => capability.socket?.ladder === true);
  const pinned = ladders ? readPinnedSources(root) : [];
  return socketsOf(root, caps, rows, session).map((socket) => {
    const item = caps.table.capabilities.find((capability) => capability.id === socket.id);
    const ladder = item.socket?.ladder === true ? ladderOf(socket.plug, pinned) : null;
    return {
      id: socket.id,
      name: socket.name,
      stage: item.stage,
      closed: item.socket?.closed === true,
      plugin: socket.plug,
      chosen: socket.chosen,
      candidates: socket.outside.map((outside) => {
        const plug = files.get(outside.id);
        return {
          id: outside.id,
          about: plug.about,
          state: outside.state,
          measured: outside.measured,
          beats_plugin: plug.measured?.[socket.id]?.beats_plugin ?? null,
          roles: rolesOf(plug, socket.id),
          // The owner's word leads only for the place it was said of.
          owner: wordHolds(plug, socket.id) ? plug.recommended_by_owner[socket.id] : null,
          needs: outside.needs,
          sends: plug.sends ?? null,
          machine: plug.machine ?? null,
          skills: list(plug.skills),
          mcp_servers: list(plug.mcp_servers),
          ...(ladder ? rungOfPlug(pinned, outside.id) : {}),
          // Where to get a plug that is not here; a plug that is here carries nothing new.
          ...(nextOf(plug, outside.state) ? { next: nextOf(plug, outside.state) } : {}),
        };
      }),
      ladder,
    };
  });
}

// Where a plug from outside stands on a ladder: rung 2 as the source it is pinned as, by its id or
// by the source naming it, else on no rung.
function rungOfPlug(pinned, plug) {
  const source = sourceOfPlug(pinned, plug);
  return source ? { rung: 2, source: source.id } : { rung: null };
}

// What a plug may be recommended for at a socket: it beat the plugin's plug, or the owner named it.
const mayLead = (candidate) => candidate.beats_plugin === true || candidate.owner !== null;
// The candidate a question asks about: measured, or named by the owner.
const askable = (candidate) => candidate.measured !== "unmeasured" || candidate.owner !== null;

// The basis of a recommendation, in words.
function basisOf(lead, present, socket) {
  if (lead?.beats_plugin === true) {
    return `measured in decision ${lead.measured}, where it beat the plugin's plug at holding the decision or at what the user must guess`;
  }
  if (lead) {
    return `decision ${lead.owner.record}, and the owner's word "${lead.owner.said}" on ${lead.owner.on}`;
  }
  const measures = present
    .map((candidate) => `${candidate.id} (decision ${candidate.measured})`)
    .join(", ");
  const keeps = socket.plugin ? "the plugin's plug" : "an empty socket";
  return `${measures} did not beat the plugin's plug at holding the decision or at what the user must guess; an outside plug is recommended only when its measure wins, so ${keeps} comes first`;
}

// The recommendation for a socket, or null when nothing is asked there: the candidates a question
// gives, the recommendation first, and what that rests on. Only a socket with a measured plug in
// the repository is asked; an unmeasured plug is never the recommendation, and an outside plug is
// one only when its measure won or the owner named it at this socket. A ladder socket is never
// asked: a plug from outside there is a rung of the plugin's plug, not a rival to it (spec 0015).
export function recommendationOf(socket) {
  if (socket.closed || socket.ladder) return null;
  const present = socket.candidates.filter(
    (candidate) => PRESENT.includes(candidate.state) && askable(candidate),
  );
  if (present.length === 0) return null;
  const lead =
    present.find((candidate) => candidate.beats_plugin === true) ??
    present.find((candidate) => candidate.owner !== null) ??
    null;
  const keep = socket.plugin
    ? { name: socket.plugin, about: "The plugin's own plug, as today." }
    : { name: NONE, about: "The socket stays empty, as today." };
  const outside = present.map((candidate) => ({ name: candidate.id, about: candidate.about }));
  const candidates = lead
    ? [
        outside.find((item) => item.name === lead.id),
        keep,
        ...outside.filter((item) => item.name !== lead.id),
      ]
    : [keep, ...outside];
  return { candidates, keep, basis: basisOf(lead, present, socket) };
}

// Why a question about a socket's plug recommends what it may not, or null. Its first candidate is
// its recommendation: the plugin's plug, an empty socket where the plugin has none, or a plug from
// outside whose measure beat the plugin's plug there, or that the owner named there.
export function recommendationProblem(question, board) {
  const file = questionFile(question.id);
  const socket = board.find((item) => item.id === socketOfId(question.id));
  if (!socket) return `${file} asks about no socket of the capability table`;
  if (socket.ladder) {
    return `${file} asks about the ${socket.id} socket, where a plug from outside is a rung of ${socket.plugin}, not a rival: no question is asked there`;
  }
  const name = list(question.candidates)[0]?.name;
  if (name === (socket.plugin ?? NONE)) return null;
  const candidate = socket.candidates.find((item) => item.id === name);
  if (!candidate) return `${file} recommends ${name}, which is no plug of the ${socket.id} socket`;
  if (mayLead(candidate)) return null;
  if (candidate.measured === "unmeasured") {
    return `${file} recommends ${name}, which was never measured at the ${socket.id} socket: an unmeasured plug is never the recommendation`;
  }
  return `${file} recommends ${name}, which was measured in ${candidate.measured} and did not beat the plugin's plug at the ${socket.id} socket, and no word of the owner names it there`;
}

// The question a socket is asked, as one file of the waiting list.
function questionOf(socket, asked, on) {
  const [first] = asked.candidates;
  const plugFiles = asked.candidates
    .filter((candidate) => candidate.name !== asked.keep.name)
    .map((candidate) => PLUG_FILE(candidate.name));
  return {
    id: plugRowId(socket.id),
    kind: "question",
    group: "plugs",
    question: `Which plug works the ${socket.name} socket in this repository?`,
    recommendation: `${first.name}: ${first.about}`,
    basis: asked.basis,
    hard_to_undo: false,
    where: `the ${socket.id} socket; ${plugFiles.join("; ")}`,
    if_refused:
      asked.keep.name === NONE
        ? `the ${socket.id} socket stays empty`
        : `the ${socket.id} socket keeps the plugin's plug ${asked.keep.name}`,
    item: `decision:${plugRowId(socket.id)}`,
    asked_on: on,
    candidates: asked.candidates,
  };
}

// The plug an answered question chose: the first candidate kept, the one named, or on a refusal
// what the socket keeps.
function chosenBy(question, socket) {
  if (question.answer === "keep") return question.candidates[0].name;
  if (question.answer === "value") return String(question.said).trim();
  return socket.plugin ?? NONE;
}

// The row of the decision ledger an answered question becomes, with the owner's name and day, and
// the plug it chose.
function rowOf(question, socket) {
  const plug = chosenBy(question, socket);
  const said = question.answer === "refuse" && question.said ? `: ${question.said}` : "";
  return {
    row: {
      id: question.id,
      layer: "governance",
      kind: "judgment",
      source: plugSource(plug),
      note: `${VERBS[question.answer]} by ${question.by} on ${question.on}${said}`,
    },
    chose: { id: question.id, plug, by: question.by, on: question.on },
  };
}

// The waiting list as this command reads it: its questions about plugs, each about a socket and
// recommending only what may be recommended, and whether it is one shared file, which a question
// would change.
function plugQuestions(root, rows, board) {
  // A plug row and its answered question may stand together for a moment, between the row being
  // written and the question taken away: the question is then only taken away.
  const ids = rows.map((row) => String(row.id)).filter((id) => !id.startsWith("plug-"));
  const waiting = readWaiting(root, ids);
  const questions = (waiting?.rows ?? []).filter(
    (row) => row.id.startsWith("plug-") && row.kind !== "permission",
  );
  // A question about a ladder socket was asked before that socket was one: it is taken away while
  // it waits, and the owner's answer, when there is one, still becomes its row.
  const onLadder = onLadderOf(board);
  for (const question of questions.filter((each) => !onLadder(each))) {
    const problem = recommendationProblem(question, board);
    if (problem) {
      throw new Refusal(
        `${problem}. Nothing was written; take ${questionFile(question.id)} away and run this again to be asked anew`,
      );
    }
  }
  return { questions, shared: waiting?.shape === "file" };
}

// The rows a call asks to choose again, by their sockets: each named socket must be one of the board.
function reaskedRows(sockets, board) {
  for (const id of sockets) {
    const socket = board.find((each) => each.id === id);
    if (!socket) throw new Refusal(`--reask ${id} names no socket of the capability table`);
    // Nothing is asked at a ladder socket, so a row taken out there would never be asked again.
    if (socket.ladder) {
      throw new Refusal(
        `--reask ${id} names the ${socket.name} socket, where no question is asked: an outside plug there is a rung of ${socket.plugin}, not a rival to it, so the recorded choice stays. Nothing was written`,
      );
    }
  }
  return sockets.map(plugRowId);
}

// For a waiting question, the plugs from outside it asks about that are known to be gone: not in
// the repository or the session, where the session was listed or the plug is one the repository
// would show. A plug only a session holds, on a run that listed none, is not known to be gone.
function goneOf(board, caps, listed) {
  const detectable = (id) => Boolean(caps.plugs.find((plug) => plug.id === id)?.detect);
  return (question) => {
    const socket = board.find((item) => item.id === socketOfId(question.id));
    return list(question.candidates)
      .map((candidate) => socket?.candidates.find((item) => item.id === candidate?.name))
      .filter(Boolean)
      .filter((candidate) => !PRESENT.includes(candidate.state))
      .filter((candidate) => listed || detectable(candidate.id))
      .map((candidate) => candidate.id);
  };
}

// Writes rows into the decision ledger among `files`, and the rules page's plug section with them;
// gives the rows the ledger then holds.
function writeRows(root, files, rows, added, dropped, caps) {
  // Read as text, so that every byte of the rows already there is kept.
  const full = path.join(root, DECISIONS);
  const ledger = existsSync(full) ? readFileSync(full, "utf8") : null;
  files[DECISIONS] = mergeLedger(ledger, added, dropped);
  const now = [...rows, ...added].filter((row) => !dropped.includes(String(row.id)));
  // The rules page says the plugs a builder meets as soon as their rows are written (spec 0027):
  // its plug section only, where the repository has the page.
  const rules = path.join(root, RULES_PAGE);
  if (existsSync(rules)) {
    const page = readFileSync(rules, "utf8");
    const said = withPlugSection(page, builderPlugs(now, caps));
    if (said === page) delete files[RULES_PAGE];
    else files[RULES_PAGE] = said;
  }
  return now;
}

// The row a socket takes at a setup nobody reviews: its recommendation, declared, not asked; and
// its line on the setup's list.
function declaredOf(socket, asked) {
  const plug = asked.candidates[0].name;
  const id = plugRowId(socket.id);
  return {
    row: {
      id,
      layer: "governance",
      kind: "judgment",
      source: plugSource(plug),
      note: DECLARED_NOTE,
    },
    line: setupLine({
      what: `${plug} works the ${socket.name} socket`,
      where: `decision:${id}`,
      basis: asked.basis,
      change: `node plugs.mjs --reask ${socket.id}`,
    }),
  };
}

// What a run does: the answered questions become rows and leave the waiting list; the sockets that
// can be asked and are not are asked, up to the round. `files` holds the text of every file to
// write, `removed` the questions to take away.
// `session` is what the session holds as the call listed it, or null when the call listed none: a
// chosen plug is then not said to be missing from a session nobody looked at.
export function plan(
  root,
  { caps = readCapabilities(), on = today(), session = null, reask = [], declare = false } = {},
) {
  const listed = session !== null;
  // How many names of each kind the call gave: said back, so a list read wrongly shows at once.
  const read = listed
    ? {
        skills: session.skills.length,
        servers: session.servers.length,
        needs_sign_in: session.signIn.length,
      }
    : null;
  session = session ?? NO_SESSION;
  if (caps.problems.length > 0) {
    throw new Refusal(`the plugin's plug files cannot be read: ${caps.problems.join("; ")}`);
  }
  let rows = readLedger(root) ?? [];
  const before = boardOf(root, caps, rows, session);
  const { questions, shared } = plugQuestions(root, rows, before);
  // In the order the route passes the sockets: the order of the capability table.
  const place = (question) => before.findIndex((socket) => socket.id === socketOfId(question.id));
  const answered = questions
    .filter((question) => question.answer !== undefined)
    .sort((a, b) => place(a) - place(b));
  const written = answered
    .filter((question) => !rows.some((row) => String(row.id) === question.id))
    .map((question) =>
      rowOf(
        question,
        before.find((socket) => socket.id === socketOfId(question.id)),
      ),
    );
  const files = {};
  const dropped = reaskedRows(reask, before);
  // Each row taken out, with the plug, the name and the day it carried, so the run can say so.
  const reasked = dropped
    .map((id) => ({ id, chose: before.find((socket) => plugRowId(socket.id) === id)?.chosen }))
    .filter((item) => item.chose)
    .map(({ id, chose }) => ({ id, plug: chose.plug, by: chose.by, on: chose.on }));
  const ledgerRows = rows;
  if (written.length > 0 || dropped.length > 0) {
    rows = writeRows(
      root,
      files,
      ledgerRows,
      written.map((entry) => entry.row),
      dropped,
      caps,
    );
  }
  let board = boardOf(root, caps, rows, session);
  const gone = goneOf(board, caps, listed);
  const waiting = questions.filter((question) => question.answer === undefined);
  const onLadder = onLadderOf(board);
  const withdrawn = waiting
    .sort((a, b) => place(a) - place(b))
    .map((question) =>
      onLadder(question)
        ? { id: question.id, plugs: [], ladder: true }
        : { id: question.id, plugs: gone(question) },
    )
    .filter((item) => item.ladder || item.plugs.length > 0);
  const open = waiting
    .filter((question) => !withdrawn.some((item) => item.id === question.id))
    .sort((a, b) => place(a) - place(b));
  const settled = new Set([
    ...questions
      .filter((question) => !withdrawn.some((item) => item.id === question.id))
      .map((question) => question.id),
    ...rows.map((row) => String(row.id)),
  ]);
  const toAsk = board
    .filter((socket) => !settled.has(plugRowId(socket.id)))
    .map((socket) => ({ socket, asked: recommendationOf(socket) }))
    .filter((entry) => entry.asked !== null);
  // A setup in one sitting asks none of these: each socket takes its recommendation, which is
  // declared on the setup's list with how to choose again (spec 0028, mechanism 2).
  const declared = declare ? toAsk.map(({ socket, asked: one }) => declaredOf(socket, one)) : [];
  if (declared.length > 0) {
    const added = [...written.map((entry) => entry.row), ...declared.map((entry) => entry.row)];
    rows = writeRows(root, files, ledgerRows, added, dropped, caps);
    const listed = setupListFile(
      root,
      declared.map((entry) => entry.line),
      { on, files },
    );
    if (listed) files[listed.file] = listed.content;
    board = boardOf(root, caps, rows, session);
  }
  const room = declare ? 0 : Math.max(0, ROUND - open.length);
  // A run that asks again asks the sockets it names and no other: the owner asked to choose again
  // for those, and any other socket waits for a plain run.
  const named = ({ socket }) => reask.length === 0 || reask.includes(socket.id);
  const askable = toAsk.filter(named);
  const asked = askable.slice(0, room).map(({ socket, asked: one }) => questionOf(socket, one, on));
  if (shared && (asked.length > 0 || answered.length > 0)) {
    throw new Refusal(
      `the waiting list is one shared file, ${WAITING_LIST}, and this would change it: split it first, with decide --split. Nothing was written`,
    );
  }
  for (const question of asked) {
    files[questionFile(question.id)] = renderJson(filed(root, question), lineWidth(root));
  }
  return {
    sockets: board,
    session_listed: listed,
    session_read: read,
    questions: [...open, ...asked],
    later: declare
      ? []
      : [...askable.slice(room), ...toAsk.filter((entry) => !named(entry))].map(({ socket }) =>
          plugRowId(socket.id),
        ),
    declared: declared.map((entry) => entry.line),
    withdrawn,
    reasked,
    rows: written.map((entry) => entry.chose),
    files,
    removed: [...answered, ...withdrawn]
      .map((question) => questionFile(question.id))
      .filter((file) => !(file in files)),
  };
}

// Writes what a run decided, or only says what it would write. Gives the result as a machine reads
// it: every file written or taken away, in the order of the writes.
export function carryOut(root, planned, dryRun) {
  const lines = writeFiles(root, planned.files, dryRun);
  const removed = planned.removed.filter((file) => existsSync(path.join(root, file)));
  if (!dryRun) for (const file of removed) unlinkSync(path.join(root, file));
  return {
    sockets: planned.sockets,
    session_listed: planned.session_listed,
    session_read: planned.session_read,
    questions: planned.questions,
    later: planned.later,
    withdrawn: planned.withdrawn,
    reasked: planned.reasked,
    rows: planned.rows,
    declared: planned.declared,
    files: [...writtenFiles(lines), ...removed.map((file) => fileChange(file, "delete"))],
    dry_run: dryRun,
  };
}

// Where a plug from outside stands on the ladder of a ladder socket, in words; empty elsewhere.
function rungOf(candidate, socket) {
  if (!socket.ladder) return "";
  return candidate.rung === 2
    ? `, rung 2 of ${socket.plugin} as the source ${candidate.source}`
    : ", no pinned source: find and intake do not reach it";
}

// The ladder of a ladder socket, in a line.
function ladderLine(socket) {
  // The stores of rung 2 in their order, the outside sources next to each other named together.
  const parts = [];
  for (const { store } of socket.ladder.rungs.filter((rung) => rung.rung === 2)) {
    const id = store.startsWith("sources/") ? store.slice("sources/".length) : null;
    const last = parts.at(-1);
    if (id && Array.isArray(last)) last.push(id);
    else parts.push(id ? [id] : store === "starter" ? STORES[2] : STORES[3]);
  }
  const second = parts
    .map((part) =>
      Array.isArray(part)
        ? `the outside ${part.length === 1 ? "source" : "sources"} ${part.join(", ")}`
        : part,
    )
    .join(", then ");
  return `    ladder of ${socket.ladder.plug}: 1 ${STORES[1]}; 2 ${second}; 3 made by hand`;
}

// One candidate on the board, in a line.
function candidateLine(candidate, socket) {
  const measure =
    (candidate.measured === "unmeasured" ? "unmeasured" : `measured in ${candidate.measured}`) +
    rungOf(candidate, socket);
  const owner = candidate.owner
    ? `, recommended by the owner ("${candidate.owner.said}", ${candidate.owner.on})`
    : "";
  const needs = candidate.needs.length > 0 ? `, needs ${candidate.needs.join(", ")}` : "";
  return [
    `    ${candidate.id.padEnd(22)} ${candidate.state}, ${measure}${owner}${needs}`,
    ...(candidate.sends ? [`      sends: ${candidate.sends}`] : []),
    ...(candidate.machine ? [`      on the machine: ${candidate.machine}`] : []),
    ...(candidate.next ? [`      next: ${candidate.next}`] : []),
  ];
}

// One socket on the board: its plug, the plug chosen, and its candidates.
function socketLines(socket) {
  const plug = socket.closed
    ? `${socket.plugin}, closed`
    : (socket.plugin ?? "empty: no plug of the plugin");
  const chosen = !socket.chosen
    ? ""
    : socket.chosen.state === "kept-not-applied"
      ? `; an earlier choice of ${socket.chosen.plug} by ${socket.chosen.by} on ${socket.chosen.on} is kept, not applied: ${socket.plugin} works this socket, and ${socket.chosen.plug} counts only as a pinned source`
      : socket.chosen.state === "on-the-ladder"
        ? `; the choice of ${socket.chosen.plug} by ${socket.chosen.by} on ${socket.chosen.on} is applied: ${socket.plugin} works this socket, and ${socket.chosen.plug} stands on rung 2 as the source ${socket.chosen.source}`
        : `; chosen: ${socket.chosen.plug} by ${socket.chosen.by} on ${socket.chosen.on}, ${socket.chosen.state}`;
  return [
    `  ${socket.id.padEnd(22)} ${plug}${chosen}`,
    ...(socket.ladder ? [ladderLine(socket)] : []),
    ...socket.candidates.flatMap((candidate) => candidateLine(candidate, socket)),
  ];
}

// What the board says of each chosen plug that is not here: where the session was listed, the line
// a route says as it falls back; where it was not, that this run cannot tell.
function missingLines({ sockets, session_listed: listed }) {
  if (listed) return sockets.map(fallbackOf).filter(Boolean);
  return sockets
    .filter((socket) => socket.chosen?.state === "chosen-but-missing")
    .map(
      (socket) =>
        `${socket.chosen.plug} was chosen for the ${socket.name} socket and the repository does not show it; the session was not listed, so whether it is here is not known (run with --session and its skills and servers)`,
    );
}

// What the call gave of the session, kind by kind. It decides nothing.
const readLine = ({ skills, servers, needs_sign_in: signIn }) =>
  `Read from the session: ${plural(skills, "skill", "skills")}, ${plural(servers, "server", "servers")}, ${plural(signIn, "server", "servers")} waiting for a sign-in.`;

// The board and what waits, as a person reads it.
export function report(result, { short = false } = {}) {
  const { sockets, questions, later, rows } = result;
  const open = sockets.filter((socket) => !socket.closed);
  const outside = open.filter((socket) => socket.candidates.length > 0);
  const measured = outside.filter((socket) =>
    socket.candidates.some((candidate) => candidate.measured !== "unmeasured"),
  );
  const lines = [
    `Plugs: ${sockets.length} sockets: ${plural(sockets.length - open.length, "is", "are")} closed, ${open.length - outside.length} have only the plugin's plug, ${outside.length} have plugs from outside, ${measured.length} of them a measured one.`,
  ];
  if (result.session_read) lines.push(readLine(result.session_read));
  for (const stage of short ? [] : [...new Set(sockets.map((socket) => socket.stage))]) {
    lines.push(stage, ...sockets.filter((socket) => socket.stage === stage).flatMap(socketLines));
  }
  lines.push(...missingLines(result));
  // Each plug from outside that is here at a ladder socket: the rung it stands on, or that the
  // ladder cannot reach it because no source is it.
  const onLadder = open
    .filter((socket) => socket.ladder)
    .flatMap((socket) =>
      socket.candidates
        .filter((candidate) => PRESENT.includes(candidate.state))
        .map((candidate) => ({ socket, candidate })),
    );
  for (const { socket, candidate } of onLadder) {
    const where = candidate.state === "in-repo" ? "this repository" : "this session";
    lines.push(
      candidate.rung === 2
        ? `${candidate.id} is in ${where} and pinned as the source ${candidate.source}: it stands on rung 2 of ${socket.plugin} at the ${socket.name} socket.`
        : `${candidate.id} is in ${where} and is no pinned source, so find and intake do not reach it at the ${socket.name} socket: pin it by hand in design/sources/, as a source of its id or one that names it in plug, to put it on rung 2 of ${socket.plugin}.`,
    );
  }
  const waiting = sockets.flatMap((socket) =>
    socket.candidates.filter((candidate) => candidate.state === "needs-sign-in"),
  );
  for (const id of [...new Set(waiting.map((candidate) => candidate.id))]) {
    lines.push(
      `${id} waits for a sign-in: give its server access in the session, then run this again.`,
    );
  }
  for (const row of rows) {
    lines.push(`Written: ${row.id} chooses ${row.plug}, by ${row.by} on ${row.on}.`);
  }
  for (const item of result.reasked ?? []) {
    lines.push(
      `Taken out: ${item.id}, which chose ${item.plug} by ${item.by} on ${item.on}; the socket is asked again in its turn.`,
    );
  }
  for (const item of result.withdrawn ?? []) {
    const socket = sockets.find((each) => plugRowId(each.id) === item.id);
    lines.push(
      item.ladder
        ? `Taken away: ${item.id} asked which plug works the ${socket.name} socket, where an outside plug is a rung of ${socket.plugin}, not a rival: no question is asked there.`
        : `Taken away: ${item.id} asked about ${item.plugs.join(", ")}, which ${item.plugs.length === 1 ? "is" : "are"} no longer here.`,
    );
  }
  if (questions.length > 0) {
    lines.push(
      `Waiting on the owner: ${plural(questions.length, "question", "questions")}; answer on the decision sheet (/design-assembly:decide), then run this again.`,
    );
    for (const question of questions) {
      lines.push(
        `  ${question.id}: ${question.question}`,
        `      recommendation: ${question.recommendation}`,
        `      because: ${question.basis}`,
        `      if refused: ${question.if_refused}`,
      );
    }
  }
  if (later.length > 0) {
    lines.push(`Asked in a later round: ${later.join(", ")}.`);
  }
  const chosenOutside = sockets.some(
    (socket) =>
      socket.chosen &&
      !["plugin", "empty", "kept-not-applied", "on-the-ladder"].includes(socket.chosen.state),
  );
  const measuredHere =
    sockets.some((socket) => recommendationOf(socket) !== null) ||
    onLadder.some(({ candidate }) => candidate.measured !== "unmeasured");
  if (questions.length === 0 && later.length === 0 && !chosenOutside && !measuredHere) {
    lines.push(
      "No outside plug that was measured is in this repository or this session; every socket keeps the plugin's plug.",
    );
  }
  return `${lines.join("\n")}\n`;
}

const USAGE =
  "usage: node plugs.mjs [--target DIR] [--skill NAME]... [--server NAME]... [--needs-sign-in NAME]... [--session] [--reask SOCKET]... [--declare]\n" +
  "                      [--on DATE] [--dry-run] [--short] [--json] [--out DIR [--format html|pdf]]\n";
const FLAGS = {
  ...DOCUMENT_FLAGS,
  "--skill": "names",
  "--server": "names",
  "--needs-sign-in": "names",
  "--on": "value",
  "--dry-run": "switch",
  "--short": "switch",
  "--session": "switch",
  "--reask": "list",
  "--declare": "switch",
};

// What the session holds, as the call lists it, or null when the call lists no session: --session
// says the names given are all it holds, even none.
function sessionOf(flags) {
  const named = ["--skill", "--server", "--needs-sign-in"].some((flag) => flags[flag]);
  if (!flags["--session"] && !named) return null;
  return {
    skills: flags["--skill"] ?? [],
    servers: flags["--server"] ?? [],
    signIn: flags["--needs-sign-in"] ?? [],
  };
}

async function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) return refuse(`--on ${on} is not a day written YYYY-MM-DD`, USAGE);
  // A wrong call for a document is refused before anything is read or written.
  const asked = requested(call);
  const planned = plan(call.target, {
    on,
    session: sessionOf(call.flags),
    reask: call.flags["--reask"] ?? [],
    declare: call.flags["--declare"] === true,
  });
  const result = carryOut(call.target, planned, call.flags["--dry-run"] === true);
  const handed = await handOver(asked, call.target, (origin) => documentOf(result, origin));
  return finish({
    json: call.json,
    result: {
      sockets: result.sockets,
      session_listed: result.session_listed,
      session_read: result.session_read,
      questions: result.questions,
      later: result.later,
      withdrawn: result.withdrawn,
      reasked: result.reasked,
      rows: result.rows,
      declared: result.declared,
      files: [...result.files, ...(handed.data.files ?? [])],
      dry_run: result.dry_run,
      ...(handed.data.not_written ? { not_written: handed.data.not_written } : {}),
    },
    text: `${report(result, { short: call.flags["--short"] === true })}${handed.text}`,
    work: result.questions.length > 0 || handed.work,
  });
}

await start(import.meta.url, main);
