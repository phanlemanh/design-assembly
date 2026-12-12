// The plugin's plug at the reference socket (spec 0035): references for one kind of screen,
// gathered by an agent from several kinds of source and synthesised. It reads the record the agent
// wrote, checks it, says which points two independent sources show (shared patterns) and which only
// one (ideas), sets each shared pattern beside the repository's page of that kind, and with
// --write writes the reference sheet and puts each point the page says otherwise or nothing of on
// the waiting list, as a question, never as an answer. It never writes the page of the kind or the
// sources ledger, calls no model and fetches nothing.
//
// Usage: node references.mjs --kind KIND [--target DIR] [--write] [--dry-run] [--on DATE] [--json]
import path from "node:path";
import { stdout } from "node:process";

import { isDay } from "../templates/tools/design-assembly/waiting.mjs";
import { writeFiles, writtenFiles } from "./apply.mjs";
import { today } from "./asking.mjs";
import { finish, readCall, refuse, start } from "./command.mjs";
import { readState } from "./decide.mjs";
import { askAll, standing } from "./queue.mjs";
import {
  breadthOf,
  isKind,
  readRecord,
  recordFile,
  REFERENCES_FOLDER,
  SHARED_AT,
  sheetFile,
  WIDE_AT,
  WIDE_KINDS,
} from "./reference-record.mjs";

const USAGE =
  "usage: node references.mjs --kind KIND [--target DIR] [--write] [--dry-run] [--on DATE] [--json]\n";
const FLAGS = { "--kind": "value", "--write": "switch", "--dry-run": "switch", "--on": "value" };
const ASKED = ["contradicts", "missing"];

const questionId = (kind, point) => `reference-${kind}-${point.id}`;

// Where an item came from, in words: its origin, its kind of source and where it is.
const sourceLine = (entry) => `${entry.origin} (${entry.source}, ${entry.where})`;

// The question a shared pattern asks of the owner, where the page says otherwise or nothing of it.
function askOf(kind, page, point, items) {
  const shown = point.items.map((id) => sourceLine(items.find((entry) => entry.id === id)));
  const against =
    point.page === "contradicts"
      ? `${page} line ${point.line} says otherwise: «${point.quote}».`
      : `${page} says nothing of it.`;
  return {
    id: questionId(kind, point),
    question: `The references for the ${kind} screens show: ${point.says}. ${against} Should the page ${point.page === "contradicts" ? "change" : "say it"}?`,
    recommendation: point.recommend,
    basis: `${point.because} Shown by ${point.origins.length} independent sources: ${shown.join("; ")}. ${point.page === "contradicts" ? `The page, line ${point.line}: «${point.quote}».` : "The page does not say it."} Every reference is on ${sheetFile(kind)}.`,
    hard_to_undo: false,
  };
}

// The waiting list as it is, or null where the repository keeps none that can be read: asking is
// where such a list is refused.
function stateOf(target) {
  try {
    return readState(target);
  } catch {
    return null;
  }
}

// Each point with its question and where that question stands: new, waits or answered.
function sortedPoints(target, kind, read) {
  const state = stateOf(target);
  return read.points.map((point) => {
    const asks = read.page && point.state === "shared" && ASKED.includes(point.page);
    if (!asks) return { ...point, question: null, ask: null };
    const ask = askOf(kind, read.page, point, read.items);
    const known = state ? standing(state, ask) : null;
    const question = !known
      ? { id: ask.id, state: "new" }
      : known.answer
        ? { id: ask.id, state: "answered", answer: known.answer }
        : { id: ask.id, state: "waits" };
    return { ...point, question, ask };
  });
}

// The reference sheet: what the owner and the next builder read, beside the page of the kind.
function sheetOf(kind, read, breadth, points) {
  const byId = new Map(read.items.map((entry) => [entry.id, entry]));
  const origins = (point) => point.items.map((id) => byId.get(id).origin).join(", ");
  const lines = [
    `# References for ${kind}`,
    "",
    `Written by the plugin's references command from ${recordFile(kind)}; change the record, not this page.`,
    "",
    `Question: ${read.record.question}`,
    "",
    ...Object.entries(read.record.asked ?? {})
      .filter(([, asked]) => asked)
      .map(([source, asked]) => `- ${source}: ${asked}`),
    "",
    `Sources: ${Object.entries(breadth.sources)
      .map(([source, count]) => `${source} ${count}`)
      .join(
        ", ",
      )}. ${breadth.wide ? "Wide" : `Narrow: lacks ${breadth.missing_kinds.join(", ")}`}.`,
    "",
    `## Shared patterns`,
    "",
    `Shown by ${SHARED_AT} independent sources or more, set beside ${read.page ?? "no page of this kind yet"}.`,
    "",
  ];
  const shared = points.filter((point) => point.state === "shared");
  if (shared.length === 0) lines.push("None.", "");
  for (const point of shared) {
    const where = point.line ? `, line ${point.line}: «${point.quote}»` : "";
    const asked = point.question ? ` Question ${point.question.id}: ${point.question.state}.` : "";
    lines.push(
      `- **${point.id}** (${point.page ?? "not sorted"}${where}): ${point.says}. From ${origins(point)}.${asked}`,
    );
  }
  lines.push(
    "",
    "## Ideas",
    "",
    "From one source only, kept apart: no question is asked of them.",
    "",
  );
  const ideas = points.filter((point) => point.state === "idea");
  if (ideas.length === 0) lines.push("None.", "");
  for (const point of ideas)
    lines.push(`- **${point.id}**: ${point.says}. From ${origins(point)}.`);
  lines.push("", "## Sources", "");
  for (const entry of read.items) {
    const access = entry.access ? `, ${entry.access}` : "";
    lines.push(
      `- **${entry.id}**, ${entry.source}: ${entry.origin}, ${entry.where} (${entry.on}${access}). ${entry.shows}`,
    );
    if (entry.picture) {
      lines.push(
        "",
        `  ![${entry.id}](${path.posix.relative(REFERENCES_FOLDER, entry.picture)})`,
        "",
      );
    }
  }
  return `${lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()}\n`;
}

// The report for a person.
function report(result) {
  const lines = [
    `References for ${result.kind} (${result.record}), against ${result.page ?? "no page of this kind"}`,
    `Sources: ${Object.entries(result.sources)
      .map(([source, count]) => `${source} ${count}`)
      .join(", ")}; library only adds to the others.`,
    result.wide
      ? `Wide: ${WIDE_AT} kinds or more of ${WIDE_KINDS.join(", ")}.`
      : `The gathering is narrow: fewer than ${WIDE_AT} kinds of ${WIDE_KINDS.join(", ")}; gather from ${result.missing_kinds.join(" or ")}.`,
  ];
  const shared = result.points.filter((point) => point.state === "shared");
  lines.push(`Shared patterns (${SHARED_AT} independent sources or more): ${shared.length}`);
  for (const point of shared) {
    const line = point.line ? `, line ${point.line}` : "";
    const question = !point.question
      ? ""
      : point.question.state === "answered"
        ? `; question ${point.question.id} answered «${point.question.answer}»: carry it to the page`
        : point.question.state === "waits"
          ? `; question ${point.question.id} waits on the owner`
          : `; question ${point.question.id} not asked yet`;
    lines.push(
      `  ${(point.page ?? "unsorted").padEnd(11)} ${point.id}: ${point.says} (${point.origins.join(", ")})${line}${question}`,
    );
  }
  const ideas = result.points.filter((point) => point.state === "idea");
  if (ideas.length > 0) {
    lines.push(
      `Ideas, from one source, kept apart: ${ideas.map((point) => `${point.id} (${point.origins[0]})`).join(", ")}`,
    );
  }
  if (result.page === null && shared.length > 0) {
    lines.push(
      `No page of the kind ${result.kind}: nothing is asked point by point. A new page is the owner's call: decide --ask --item pattern:${result.kind}, with these shared patterns as its material.`,
    );
  }
  const fresh = shared.filter((point) => point.question?.state === "new").length;
  for (const file of result.files)
    lines.push(`${result.dry_run ? "would write" : "wrote"} ${file.path}`);
  if (fresh > 0 && !result.written) {
    lines.push(
      `next: run again with --write to write ${sheetFile(result.kind)} and ask ${fresh} question${fresh === 1 ? "" : "s"} on the decision sheet.`,
    );
  }
  return `${lines.join("\n")}\n`;
}

async function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const kind = call.flags["--kind"];
  if (!isKind(kind)) {
    return refuse(
      `--kind names a kind of screen as its page is named, lower case words joined by -`,
      USAGE,
    );
  }
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) return refuse(`--on ${on} is not a day written YYYY-MM-DD`, USAGE);
  const write = call.flags["--write"] === true;
  const dryRun = call.flags["--dry-run"] === true;
  const read = readRecord(call.target, kind);
  const breadth = breadthOf(read.items);
  let points = sortedPoints(call.target, kind, read);
  let files = [];
  if (write) {
    // The questions are made first: one that cannot be asked leaves nothing behind.
    const asked = askAll(
      call.target,
      points.map((point) => (point.question?.state === "new" ? point.ask : null)),
      { on, who: "references" },
    );
    // Once asked, a question waits; the sheet says so.
    const after = points.map((point) =>
      point.question?.state === "new"
        ? { ...point, question: { ...point.question, state: "waits" } }
        : point,
    );
    const sheet = { [sheetFile(kind)]: sheetOf(kind, read, breadth, after) };
    files = writtenFiles(writeFiles(call.target, { ...sheet, ...asked.files }, dryRun));
    if (!dryRun) points = after;
  }
  const result = {
    kind,
    record: recordFile(kind),
    page: read.page,
    ...breadth,
    // The question's words stay with the waiting list; the answer names only where it stands.
    points: points.map((point) =>
      Object.fromEntries(Object.entries(point).filter(([key]) => key !== "ask")),
    ),
    files,
    dry_run: dryRun,
  };
  const waiting = result.points.some((point) => ["new", "waits"].includes(point.question?.state));
  const unpaged = read.page === null && result.points.some((point) => point.state === "shared");
  return finish({
    json: call.json,
    result,
    text: report({ ...result, written: write && !dryRun }),
    work: !breadth.wide || waiting || unpaged,
  });
}

await start(import.meta.url, main);
