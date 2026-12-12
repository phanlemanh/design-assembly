// The row of the decision ledger an answered question of plugs becomes, said once for the two
// commands that need it: plugs writes it, and decide writes the owner's answer for it in the same
// file of answers as the question's (the review of the first real choice of plugs, 2026-12-12), so
// the owner answers once. And the entry of the release notes a run of plugs writes when it changes
// those rows: they are rules.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { LEDGER, mergeLedger, parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { NO_SESSION, NONE, plugSource, readCapabilities, socketsOf } from "./capabilities.mjs";
import { VERSION } from "./stamp.mjs";

export const PLUG_VERBS = { keep: "confirmed", value: "answered", refuse: "refused" };

const socketOfId = (id) => (id.startsWith("plug-") ? id.slice("plug-".length) : null);

// The plug an answered question chose: the first candidate kept, the one named, or on a refusal
// what the socket keeps, the plugin's own plug or none.
export function plugChosen(question, plugin) {
  if (question.answer === "keep") return question.candidates[0].name;
  if (question.answer === "value") return String(question.said).trim();
  return plugin ?? NONE;
}

// The row an answered question becomes, with the owner's name and day, and the plug it chose.
export function plugRowOf(question, plugin) {
  const plug = plugChosen(question, plugin);
  const said = question.answer === "refuse" && question.said ? `: ${question.said}` : "";
  return {
    row: {
      id: question.id,
      layer: "governance",
      kind: "judgment",
      source: plugSource(plug),
      note: `${PLUG_VERBS[question.answer]} by ${question.by} on ${question.on}${said}`,
    },
    chose: { id: question.id, plug, by: question.by, on: question.on },
  };
}

// Whether a row of the waiting list is a question of plugs the owner answered.
export const answeredPlug = (row) =>
  typeof row?.id === "string" &&
  row.id.startsWith("plug-") &&
  row.kind !== "permission" &&
  Object.hasOwn(PLUG_VERBS, row.answer) &&
  Array.isArray(row.candidates);

// The ledger's text as plugs will leave it once it writes the rows of `answered`, the questions of
// plugs answered in this sitting: the row of each socket the ledger does not hold yet. decide reads
// it only to write the owner's answer for those rows, and never writes it.
function ledgerWithPlugRows(root, text, rows, answered) {
  const open = answered.filter((question) => !rows.some((row) => String(row.id) === question.id));
  if (open.length === 0) return text;
  const caps = readCapabilities();
  const sockets = caps.problems.length > 0 ? [] : socketsOf(root, caps, rows, NO_SESSION);
  const plugin = (question) =>
    sockets.find((socket) => socket.id === socketOfId(question.id))?.plug;
  const added = open.map((question) => plugRowOf(question, plugin(question)).row);
  return mergeLedger(text, added, []);
}

// The entry of the release notes for a run of plugs that changes the rows of its sockets: the
// plugs the owner chose, by whom, and the rows taken out to be asked again.
export function plugsEntry({ written, reasked, on, files }) {
  const chosen = written.map(({ chose }) => `${chose.id}: ${chose.plug}`);
  const out = reasked.map((item) => `${item.id}: ${item.plug} taken out, to be asked again`);
  const by = [...new Set(written.map(({ chose }) => chose.by))].join(", ");
  return {
    on,
    title: written.length > 0 ? "plugs the owner chose" : "plugs to be asked again",
    what: [...chosen, ...out].join("; "),
    why:
      written.length > 0
        ? "the owner's answers to the questions of plugs on the decision sheet"
        : "plugs --reask, to choose these sockets again",
    ...(by ? { by } : {}),
    lines: [`files: ${files.join(", ")}`],
    plugin: VERSION,
    marker: { kind: "answers" },
  };
}

// The files a call of decide writes, with the rows plugs writes next for the questions of plugs the
// call answers: the file of answers then holds the owner's answer for those rows too, so plugs
// carries out one answer and the owner is not asked again for the same choice. The ledger here is
// only read, never written.
export function withPlugRows(root, files) {
  const answered = Object.entries(files)
    .filter(([file]) => file.startsWith(`${WAITING_FOLDER}/`) && file.endsWith(".json"))
    .map(([, text]) => {
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    })
    .filter(answeredPlug);
  if (answered.length === 0) return files;
  const full = path.join(root, LEDGER);
  const text = files[LEDGER] ?? (existsSync(full) ? readFileSync(full, "utf8") : null);
  const rows = text === null ? [] : parseLedger(text);
  return { ...files, [LEDGER]: ledgerWithPlugRows(root, text, rows, answered) };
}
