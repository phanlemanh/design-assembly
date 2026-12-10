// The review of a drawn screen (specification 0009): the default plug of the design review socket.
// It draws one screen of the ledger of screens at every declared width, in light and in dark,
// measures on it what a machine can measure with no model called, the contrast of text on its
// ground and text broken inside a word or cut off, and says what it found, each finding with a
// number, its picture and place, how heavy it is, a way to fix it and what it rests on.
// Read-only: it writes nothing in the repository. With --out it writes the pictures, a pack for an
// eye to read later and the design review record, into that folder and nowhere else. No eye looks
// at the pictures here: an eye the socket board names reads them in the user's own session, writes
// what it saw into a findings file, and --findings hands that file back to be harvested. Every
// finding, measured or seen, is then put in one of three groups by what it rests on (see
// review-harvest.mjs). Only with --queue does anything reach the repository: the questions of the
// harvest, each as one new file of the waiting list, the way the decision sheet asks them.
// Usage: node review.mjs <screen id> [--target DIR] [--states] [--keep-shots] [--findings FILE]...
//                        [--queue] [--json] [--skill NAME]... [--out DIR [--format html|pdf]]
// --keep-shots keeps the light pictures at the widest width, of every state the screen list
// reaches, for the newest list of the screen that waits for the owner's verdict, in the folder git
// shares between every worktree of the copy, never in the repository (spec 0034, kept-shots.mjs).
// The pictures go to every eye the owner chose at a socket a builder meets (spec 0032): one
// findings file for each, by --findings once per file. --skill lists the skills of the session: an
// eye chosen that the session has not is still listed, with why it did not look; the answer gives
// each eye chosen the call of the decision sheet that declares it on the screen's list, and names
// the commit the pictures were drawn from.
// Exit: 0 nothing was found; 1 there are findings, a picture asked for was not drawn, or the
// record was written in fewer formats than asked; 2 a wrong call, a screen the ledger does not
// have, a findings file that cannot be harvested, or a repository with no build the plugin can draw;
// for a machine the answer is then {"refused": {"code", "why"}}, the code one fixed word.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import process, { stdout } from "node:process";

import { writeFiles, writtenFiles } from "./apply.mjs";
import { EXIT, fileChange, finish, nameIn, readCall, Refusal, refuse, start } from "./command.mjs";
import { DOCUMENT_FLAGS, handOver, plural, renderDocument, requested } from "./document.mjs";
import { today } from "./decide.mjs";
import { originOf } from "./family.mjs";
import { findingsOf } from "./measure.mjs";
import {
  eyeChoice,
  finderOf,
  harvestOf,
  listedOf,
  mergeFindings,
  pictureProblems,
  queueOf,
  readFindings,
  saidOf,
  seenFindings,
} from "./review-harvest.mjs";
import { eyeDeclarations, eyesAfter, lookedAt, namesEye, NO_FINDINGS } from "./review-eyes.mjs";
import { factsOf, PACK_FILE, packOf } from "./review-pack.mjs";
import { eyeLimit, recordOf } from "./review-record.mjs";
import { drawScreen, SHOTS_FOLDER } from "./review-shots.mjs";
import { keepShots, keptLines, keptListOf } from "./kept-shots.mjs";
import { fromVerdicts } from "./brief-readers.mjs";
import { rowPictures } from "./verdict-pictures.mjs";

const USAGE =
  "usage: node review.mjs <screen id> [--target DIR] [--states] [--keep-shots] [--findings FILE]... [--queue] [--skill NAME]... [--json] [--out DIR [--format html|pdf]]\n";
const FLAGS = {
  ...DOCUMENT_FLAGS,
  "--states": "switch",
  "--keep-shots": "switch",
  "--findings": "list",
  "--queue": "switch",
  "--skill": "names",
};
// What every answer says of the eye: this command has none.
export const NO_EYE = {
  looked: false,
  why: "no reviewer has looked at the pictures: only what a machine can measure was measured",
};

// What was asked for and could not be seen, beside what the measures left unjudged: a state that
// was not drawn, and a dark theme the application does not have.
function unseenOf(drawn, measured) {
  const dark = drawn.themes.find((theme) => theme.name === "dark");
  const at = (item) =>
    item.width ? ` at ${item.width} pixels wide in ${item.theme}` : " at any width";
  return [
    ...measured.unjudged,
    ...drawn.left.map((item) => ({
      kind: "state-not-drawn",
      note: `The state ${item.state} was not drawn${at(item)}: ${item.why}.`,
    })),
    ...(dark.drawn
      ? []
      : [{ kind: "no-dark-theme", note: `Only light was drawn and measured: ${dark.how}.` }]),
  ];
}

// What every answer says of the eyes that looked: which, and that their words are their own.
function eyeOf(reads) {
  const by = reads.map((read) => read.eye).join(" and ");
  return {
    looked: true,
    by,
    findings: reads.reduce((sum, read) => sum + read.findings.length, 0),
    why: `${by} looked at the pictures and the pack; what ${reads.length === 1 ? "it" : "each"} saw is in its own words, and no check holds them`,
  };
}

// The findings files given, each read for the eyes handed the pictures: one file for each eye, and
// a second file of the same eye, by whichever of its names, is refused.
function readAll(findings, facts, eyes) {
  const reads = findings.map(({ text, file }) => readFindings(text, facts, { file, eyes }));
  const idOf = (read) => eyes.find((eye) => namesEye(eye, read.eye))?.id ?? read.eye;
  const twice = reads.find(
    (read, index) => reads.findIndex((other) => idOf(other) === idOf(read)) !== index,
  );
  if (twice) {
    throw new Refusal(
      `${twice.eye} has two findings files: give each eye one. Nothing was harvested`,
      "findings-refused",
    );
  }
  return reads;
}

// The part of the answer that says what each eye did: looked or not and why, what the pictures
// were drawn from, and for each eye chosen the call that declares it.
export function eyePart(target, screen, { eyes, reads, findings, harvest }) {
  const after = eyesAfter(eyes, reads, findings, harvest);
  const at = lookedAt(target);
  // Before any findings come back the eyes are about to look: no call declares that they did not.
  const declared = reads.length === 0 ? after.filter((eye) => eye.reason !== NO_FINDINGS) : after;
  return {
    eyes: after,
    looked_at: at,
    declare: eyeDeclarations({ screen, eyes: declared, looked_at: at }),
  };
}

// The review of one screen, as data: what the repository says of the screen, the pictures drawn,
// the findings, what becomes of each, and what could not be judged. `keep` says whether the
// pictures are taken as well as read; they come back as bytes, each under the name its file would
// have. `findings` is the text of an eye's findings file, or a list of {text, file}, one for each
// eye: each is read before anything is drawn, and a file that cannot be harvested is refused then,
// by `file`, the name the caller gave it. `on` is
// the day each line for the ledger of escapes is dated with in the answers; the record leaves it
// out. Nothing is written.
export async function review(
  target,
  id,
  {
    all = false,
    keep = false,
    findings = null,
    file = undefined,
    on = today(),
    skills = null,
  } = {},
) {
  const facts = factsOf(target, id);
  // The owner's choice of a plug for the socket says which eyes may look; a session listed without
  // the chosen eye falls back to the command's run alone.
  const choice = eyeChoice(target, skills);
  const given =
    findings === null ? [] : Array.isArray(findings) ? findings : [{ text: findings, file }];
  const reads = readAll(given, facts, choice.eyes);
  const drawn = await drawScreen(target, facts.screen, { widths: facts.widths, all, keep });
  // Which pictures there are is known only once they are drawn: a state the screen list does not
  // say how to reach, or a dark theme the application lacks, draws none; and a picture's page size
  // is known only then. So a finding on a picture that is not there, or placed outside its page,
  // is refused here, still before anything is written.
  for (const read of reads) {
    const lost = pictureProblems(read, drawn.shots).map((line) => `${read.eye}, ${line}`);
    if (lost.length > 0) {
      throw new Refusal(`${lost.join("; ")}. Nothing was harvested`, "findings-refused");
    }
  }
  const measured = findingsOf(drawn.shots, {
    themes: drawn.themes,
    rows: facts.decisions,
    level: facts.level,
  });
  const own = mergeFindings(measured.findings);
  const seenAll = reads.flatMap((read) => seenFindings(read, drawn.shots));
  const combined = reads.length > 0 ? mergeFindings(measured.findings, seenAll) : own;
  const harvest = listedOf(target, harvestOf(combined, facts, { target, on }));
  const seen = {
    // A picture as it is told of: what the probe read on it has become the findings.
    shots: drawn.shots.map(({ id, file, state, width, theme, page }) => ({
      id,
      file,
      state,
      width,
      theme,
      page,
    })),
    themes: drawn.themes,
    findings: own,
    unjudged: unseenOf(drawn, measured),
  };
  return {
    result: {
      screen: facts.screen,
      widths: facts.widths,
      widths_declared: facts.declared,
      level: facts.level,
      ...seen,
      findings: combined,
      eye: reads.length > 0 ? eyeOf(reads) : NO_EYE,
      falling_back: choice.falling_back,
      harvest,
      ...eyePart(target, facts.screen.id, {
        eyes: choice.eyes,
        reads,
        findings: combined,
        harvest,
      }),
    },
    reads,
    chosen: choice.eyes,
    // The pack is what an eye reads before it looks: the machine's findings alone, and the
    // pictures of the rows from the owner's verdicts the screen meets (spec 0034).
    pack: packOf(facts, seen, rowPictures(target, fromVerdicts(target), facts.screen.id)),
    left: drawn.left,
    pictures: drawn.shots
      .filter((shot) => shot.bytes !== null)
      .map(({ file, bytes }) => ({ file, bytes })),
  };
}

const placeOf = ({ x, y }) => `${x}, ${y}`;
// What a finding rests on, in a few words.
export function restWords(on) {
  if (on.kind === "ledger-row") return `${on.ledger}, row ${on.id}`;
  if (on.kind === "rule-line") return `${on.file}, line ${on.line} («${on.text}»)`;
  if (on.kind === "principle") return `the principle ${on.id} («${on.statement}»)`;
  return `nothing (${on.note})`;
}
// Whether an eye's finding is noted on its whole picture: the eye named no place.
const wholeOf = (finding, shots) => {
  const page = shots.find((shot) => shot.id === finding.picture)?.page;
  const { x, y, width, height } = finding.position;
  return x === 0 && y === 0 && width === page?.width && height === page?.height;
};
function seenLines(finding, shots) {
  return [
    `  ${finding.number} [${finding.severity}] seen by ${finding.by}: ${finding.where.text}`,
    wholeOf(finding, shots)
      ? `      picture ${finding.picture}, over the whole picture: the eye named no place`
      : `      picture ${finding.picture} at ${placeOf(finding.position)}`,
    `      rests on: ${restWords(finding.rests_on)}`,
    `      fix: ${finding.fix}`,
  ];
}
function findingLines(finding, shots) {
  if (finding.kind === "seen") return seenLines(finding, shots);
  return [
    `  ${finding.number} [${finding.severity}] ${finding.kind}: «${finding.where.text}» (${finding.where.path})`,
    finding.kind === "contrast"
      ? `      ${finding.measured.ratio}:1 where ${finding.measured.needed}:1 is asked, ${finding.measured.text} on ${finding.measured.ground}, at ${plural(finding.places, "place", "places")}`
      : finding.kind === "broken-word"
        ? `      laid on ${finding.measured.lines} lines with no break of its own`
        : `      ${finding.measured.hidden}px hidden ${finding.measured.axis === "x" ? "across" : "down"} by its box`,
    `      picture ${finding.picture} at ${placeOf(finding.position)}; seen on ${plural(finding.seen_in.length, "picture", "pictures")}`,
    ...(finding.low_because ? [`      low: ${finding.low_because}`] : []),
    `      rests on: ${restWords(finding.rests_on)}`,
    `      fix: ${finding.fix}`,
  ];
}

// What becomes of each finding, for a person at a terminal.
function harvestLines(result) {
  const { harvest, findings } = result;
  if (harvest.length === 0) return [];
  const numbered = (entry) => findings.find((finding) => finding.number === entry.finding);
  const lines = ["", "harvest: what becomes of each finding"];
  for (const entry of harvest) {
    const finding = numbered(entry);
    if (entry.group === "escape") {
      lines.push(
        `  ${entry.finding} escaped: ${entry.why}; add to ${entry.file}:`,
        `      ${entry.line}`,
      );
    } else if (entry.group === "question") {
      const where = entry.queued?.file
        ? `queued as ${entry.queued.file}`
        : entry.queued?.waits
          ? `waits on the owner already, as ${entry.queued.waits}`
          : entry.queued?.answered
            ? `answered already, in ${entry.queued.answered}`
            : null;
      lines.push(
        `  ${entry.finding} a question for the owner: ${saidOf(finding)} (${finderOf(finding)})`,
        ...(where
          ? [`      ${where}`]
          : [`      ${entry.call ?? "not asked yet: --queue puts it on the waiting list"}`]),
      );
    } else {
      lines.push(`  ${entry.finding} for a person's eye: ${entry.why}`);
    }
  }
  const unasked = harvest.filter((entry) => entry.group === "question" && entry.queued === null);
  if (unasked.length > 0) {
    lines.push(
      `nothing was written: run again with --queue to put ${plural(unasked.length, "question", "questions")} on the waiting list${unasked.some((entry) => entry.call) ? ", or run each call" : ""}`,
    );
  }
  return lines;
}

// What the answer says of the eye: which one looked, or that none did and which the board names,
// and the line of a socket that falls back to the command's run alone.
export function eyeLines(result) {
  const missed = (result.eyes ?? [])
    .filter((eye) => eye.socket !== undefined && eye.looked === false)
    .map((eye) => `  ${eye.says}`);
  return [...eyeLinesOf(result), ...missed];
}

function eyeLinesOf(result) {
  const back = result.falling_back ? [result.falling_back] : [];
  if (result.eye.looked) {
    return [
      `seen by ${result.eye.by}: ${plural(result.eye.findings, "finding", "findings")} of its own, beside what the machine measured`,
      `  ${eyeLimit()?.note ?? result.eye.why}`,
    ];
  }
  if (back.length > 0) return [...back, `no eye has looked at the pictures: ${NO_EYE.why}`];
  const names = result.eyes.flatMap((eye) => eye.names);
  return [
    `no eye has looked at the pictures: ${NO_EYE.why}`,
    ...(names.length > 0
      ? [
          `  the socket board names ${names.join(", ")} as an eye: hand it the pictures and the pack, and give its findings back with --findings`,
        ]
      : []),
  ];
}

// The answer for a person at a terminal.
export function report(result) {
  const { screen, shots, findings, themes, unjudged } = result;
  const dark = themes.find((theme) => theme.name === "dark");
  const states = [...new Set(shots.map((shot) => shot.state))];
  return [
    `design review: ${screen.id} (${screen.route})`,
    `  ${plural(shots.length, "picture", "pictures")}: ${result.widths.join(", ")} pixels wide, light${dark.drawn ? " and dark" : ""}, ${plural(states.length, "state", "states")} (${states.join(", ")})`,
    `  dark: ${dark.how}`,
    `  measured: the contrast of text on its ground${result.level ? ` at level ${result.level}` : " at level AA (the repository names no level)"}; text broken inside a word or cut off`,
    "",
    findings.length === 0 ? "findings: none" : `findings: ${findings.length}, the heaviest first`,
    ...findings.flatMap((finding) => findingLines(finding, shots)),
    ...harvestLines(result),
    ...(unjudged.length > 0
      ? [
          "",
          "needs a person's eye:",
          ...unjudged.map(
            (item) => `  ${item.kind}: ${item.note ?? `«${item.where.text}» (${item.where.path})`}`,
          ),
        ]
      : []),
    "",
    ...eyeLines(result),
    "",
  ].join("\n");
}

// What a folder holds before the review writes there: it says which of its files are new.
const namesIn = (folder) => (existsSync(folder) ? new Set(readdirSync(folder)) : new Set());
const keptIn = (out) => ({ own: namesIn(out), shots: namesIn(path.join(out, SHOTS_FOLDER)) });

// The pictures and the pack as files a machine is told of, each new or written over.
function filesOf(target, out, shots, kept) {
  const change = (file, was) =>
    fileChange(nameIn(target, path.join(out, file)), was ? "update" : "create");
  return [
    ...shots
      .filter((shot) => shot.file !== null)
      .map((shot) => change(shot.file, kept.shots.has(path.basename(shot.file)))),
    change(PACK_FILE, kept.own.has(PACK_FILE)),
  ];
}

// The text of each findings file the call names, or null; a name that is no file is a wrong call.
function findingsText(named) {
  if (named === undefined) return null;
  return named.map((name) => {
    const file = path.resolve(name);
    if (!existsSync(file) || !statSync(file).isFile()) {
      throw new Refusal(
        `${name} is not a file: --findings names the file an eye wrote`,
        "wrong-call",
      );
    }
    return { text: readFileSync(file, "utf8"), file: name };
  });
}

// A refusal, for a machine as well: the reason in one fixed word, and the words.
function refusedFor(json, error, usage = "") {
  refuse(error.message, usage);
  if (json) {
    stdout.write(
      `${JSON.stringify({ refused: { code: error.code ?? "cannot-review", why: error.message } }, null, 2)}\n`,
    );
  }
  process.exitCode = EXIT.wrong;
}

async function main(args) {
  const json = args.includes("--json");
  try {
    await reviewCall(args);
  } catch (error) {
    // Anything else thrown is a repository that cannot be read, as start() says it; a refusal of
    // the owner's signature keeps its words, and an error names its kind.
    const refusal =
      error instanceof Refusal
        ? error
        : error?.name === "SignRefusal"
          ? new Refusal(error.message)
          : new Refusal(
              `this repository cannot be read: ${error?.name ?? "Error"}: ${String(error?.message).split("\n")[0]}`,
            );
    refusedFor(json, refusal);
  }
}

async function reviewCall(args) {
  const wrong = (why) => new Refusal(why, "wrong-call");
  const call = readCall(args, FLAGS, { words: true });
  if (call.problem) return refusedFor(args.includes("--json"), wrong(call.problem), USAGE);
  if (call.help) return void stdout.write(USAGE);
  if (call.words.length === 0) {
    return refusedFor(
      call.json,
      wrong("say which screen to review, by its id in the ledger of screens"),
      USAGE,
    );
  }
  if (call.words.length > 1) {
    return refusedFor(call.json, wrong("a review is of one screen at a time"), USAGE);
  }
  // A wrong call for a document is refused before anything is read or drawn.
  let asked;
  try {
    asked = requested(call);
  } catch (error) {
    throw error instanceof Refusal ? wrong(error.message) : error;
  }
  const out = asked?.out ?? null;
  const findings = findingsText(call.flags["--findings"]);
  const queue = call.flags["--queue"] === true;
  // The list the pictures are kept for, before anything is drawn: none is a wrong call.
  const keeping =
    call.flags["--keep-shots"] === true ? keptListOf(call.target, call.words[0]) : null;
  const reviewed = await review(call.target, call.words[0], {
    all: call.flags["--states"] === true || keeping !== null,
    keep: out !== null || keeping !== null,
    findings,
    skills: call.flags["--skill"] ?? null,
  });
  const { pack, left, pictures } = reviewed;
  // The questions are made before anything is written: a question that cannot be asked leaves
  // nothing behind, in the repository or in the folder.
  const queued = queue ? queueOf(call.target, reviewed.result.harvest) : null;
  // Once questions are queued the eyes say where theirs went.
  const result = queued
    ? {
        ...reviewed.result,
        harvest: queued.harvest,
        ...eyePart(call.target, reviewed.result.screen.id, {
          eyes: reviewed.chosen,
          reads: reviewed.reads,
          findings: reviewed.result.findings,
          harvest: queued.harvest,
        }),
      }
    : reviewed.result;
  let files = [];
  if (out) {
    // The record is drawn once before anything is written: a review that cannot be handed over
    // leaves nothing behind.
    renderDocument(recordOf(result, originOf(call.target, { apart: out })));
    files = filesOf(call.target, out, result.shots, keptIn(out));
    mkdirSync(path.join(out, SHOTS_FOLDER), { recursive: true });
    for (const picture of pictures) writeFileSync(path.join(out, picture.file), picture.bytes);
    writeFileSync(path.join(out, PACK_FILE), `${JSON.stringify(pack, null, 2)}\n`);
  }
  const handed = await handOver(asked, call.target, (origin) => recordOf(result, origin));
  // Only new files of the waiting list, only when asked, and last: once they are written nothing
  // else of the review can fail.
  const asking = queued ? writtenFiles(writeFiles(call.target, queued.files, false)) : [];
  // The pictures kept for the owner's verdict, outside the repository: the last thing written.
  const kept = keeping
    ? keepShots(call.target, {
        list: keeping,
        screen: result.screen,
        widths: result.widths,
        shots: result.shots,
        pictures,
      })
    : null;
  const written = [
    ...(out
      ? [
          `pictures: ${pictures.length} in ${path.join(out, SHOTS_FOLDER)}`,
          `pack: ${path.join(out, PACK_FILE)}`,
        ]
      : []),
    ...(kept ? keptLines(kept) : []),
  ];
  // Pictures taken only to be kept were never written where the review's own answer names them.
  const shown = out
    ? result
    : { ...result, shots: result.shots.map((shot) => ({ ...shot, file: null })) };
  return finish({
    json: call.json,
    result: {
      ...shown,
      ...handed.data,
      ...(out || queue ? { files: [...files, ...(handed.data.files ?? []), ...asking] } : {}),
      ...(kept ? { kept } : {}),
    },
    text: `${report(shown)}${written.map((line) => `${line}\n`).join("")}${handed.text}`,
    work: result.findings.length > 0 || left.length > 0 || handed.work || Boolean(kept?.problem),
  });
}

await start(import.meta.url, main);
