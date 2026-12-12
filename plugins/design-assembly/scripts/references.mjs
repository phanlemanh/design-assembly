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
import { toolPredates } from "./tool-knows.mjs";
import {
  breadthOf,
  isKind,
  isPictured,
  questionId,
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

// The words of the questions and of the sheet, in the language the record names (M12). The report
// of the command stays in English, like every command of the plugin.
const WORDS = {
  en: {
    source: {
      product: "product",
      research: "research",
      kit: "kit",
      library: "library",
      users: "users",
    },
    access: { public: "public", "own-account": "own-account" },
    place: { matches: "matches", contradicts: "contradicts", missing: "missing" },
    show: (kind, says) => `The references for the ${kind} screens show: ${sentence(says)}`,
    otherwise: (page, line, quote) => `${page} line ${line} says otherwise: ${quoted(quote)}`,
    silent: (page) => `${page} says nothing of it.`,
    change: "Should the page change?",
    add: "Should the page say it?",
    shownBy: (count, shown) => `Shown by ${count} independent sources: ${shown}.`,
    pageLine: (line, quote) => `The page, line ${line}: ${quoted(quote)}`,
    pageSilent: "The page does not say it.",
    everyReference: (sheet) => `Every reference is on ${sheet}.`,
    title: (kind) => `# References for ${kind}`,
    written: (record) =>
      `Written by the plugin's references command from ${record}; change the record, not this page.`,
    question: "Question",
    sources: "Sources",
    wide: "Wide",
    narrow: (lacks) => `Narrow: lacks ${lacks}`,
    shared: "Shared patterns",
    sharedLede: (at, page) =>
      `Shown by ${at} independent sources or more, set beside ${page ?? "no page of this kind yet"}.`,
    none: "None.",
    unsorted: "not sorted",
    line: "line",
    from: (origins) => `From ${origins}.`,
    asked: (id, state) => `Question ${id}: ${state}.`,
    states: { new: "not asked yet", waits: "waits on the owner" },
    answers: {
      keep: "the owner took the recommendation",
      refuse: "the owner refused the recommendation",
      value: (said) => `the owner answered ${quoted(said)}`,
    },
    ideas: "Ideas",
    ideasLede: "From one source only, kept apart: no question is asked of them.",
  },
  vi: {
    source: {
      product: "sản phẩm",
      research: "nghiên cứu",
      kit: "kit",
      library: "thư viện màn",
      users: "người dùng",
    },
    access: { public: "công khai", "own-account": "tài khoản riêng" },
    place: { matches: "trùng", contradicts: "khác", missing: "thiếu" },
    show: (kind, says) => `Tham khảo cho các màn ${kind} cho thấy: ${sentence(says)}`,
    otherwise: (page, line, quote) => `${page} dòng ${line} nói khác: ${quoted(quote)}`,
    silent: (page) => `${page} chưa nói điều này.`,
    change: "Có đổi trang không?",
    add: "Có thêm vào trang không?",
    shownBy: (count, shown) => `${count} nguồn độc lập cho thấy: ${shown}.`,
    pageLine: (line, quote) => `Trang, dòng ${line}: ${quoted(quote)}`,
    pageSilent: "Trang chưa nói điều này.",
    everyReference: (sheet) => `Mọi tham khảo nằm ở ${sheet}.`,
    title: (kind) => `# Tham khảo cho ${kind}`,
    written: (record) =>
      `Lệnh references của plugin viết trang này từ ${record}; sửa bản ghi, đừng sửa trang này.`,
    question: "Câu hỏi",
    sources: "Nguồn",
    wide: "Rộng",
    narrow: (lacks) => `Hẹp: thiếu ${lacks}`,
    shared: "Mẫu chung",
    sharedLede: (at, page) =>
      `Từ ${at} nguồn độc lập trở lên, đặt cạnh ${page ?? "trang loại màn này (chưa có)"}.`,
    none: "Không có.",
    unsorted: "chưa xếp",
    line: "dòng",
    from: (origins) => `Nguồn: ${origins}.`,
    asked: (id, state) => `Câu hỏi ${id}: ${state}.`,
    states: { new: "chưa hỏi", waits: "chờ chủ repo" },
    answers: {
      keep: "chủ repo theo khuyến nghị",
      refuse: "chủ repo bác khuyến nghị",
      value: (said) => `chủ repo đáp ${quoted(said)}`,
    },
    ideas: "Ý",
    ideasLede: "Chỉ từ một nguồn, để riêng: không hỏi gì về chúng.",
  },
};

// A sentence ends once: words that end with a full stop, a question or an exclamation mark, alone
// or inside closing quotes, take no second one.
const ENDED = /[.!?…]["'»”)]*$/;
function sentence(words) {
  const trimmed = words.trim();
  return ENDED.test(trimmed) ? trimmed : `${trimmed}.`;
}
// A quote of the page, as a sentence of its own.
const quoted = (quote) => sentence(`«${quote.trim()}»`);

// Where an item came from, in words: its origin, its kind of source and where it is.
const sourceLine = (words, entry) =>
  `${entry.origin} (${words.source[entry.source]}, ${entry.where})`;

// What became of a question, in the words of the sheet.
function questionState(words, question) {
  if (question.state !== "answered") return words.states[question.state];
  const said = words.answers[question.answer] ?? words.answers.value;
  return typeof said === "function" ? said(question.said ?? question.answer) : said;
}

// The question a shared pattern asks of the owner, where the page says otherwise or nothing of it.
function askOf(kind, name, page, point, items, language) {
  const words = WORDS[language];
  const shown = point.items.map((id) =>
    sourceLine(
      words,
      items.find((entry) => entry.id === id),
    ),
  );
  const contradicts = point.page === "contradicts";
  const against = contradicts ? words.otherwise(page, point.line, point.quote) : words.silent(page);
  return {
    id: questionId(kind, point),
    question: [words.show(name, point.says), against, contradicts ? words.change : words.add].join(
      " ",
    ),
    recommendation: point.recommend,
    basis: [
      sentence(point.because),
      words.shownBy(point.origins.length, shown.join("; ")),
      contradicts ? words.pageLine(point.line, point.quote) : words.pageSilent,
      words.everyReference(sheetFile(kind)),
    ].join(" "),
    hard_to_undo: false,
    shown: shownOf(point, items),
  };
}

// What the question shows the owner beside its words (spec 0036): the pictures of its sources, the
// pictures of the screen as it stands and of the change, which one is recommended, and a page to
// click or why there is no change.
function shownOf(point, items) {
  const sources = point.items
    .map((id) => items.find((entry) => entry.id === id))
    .filter((entry) => isPictured(entry) && entry.picture)
    .map((entry) => entry.picture);
  return {
    pictures: {
      sources,
      keep: point.shots.keep,
      ...(point.shots.change ? { change: point.shots.change } : {}),
      recommends: point.recommends,
    },
    ...(point.trial ? { trial: { path: point.trial.path, file: point.trial.file } } : {}),
    ...(point.no_trial ? { no_trial: point.no_trial } : {}),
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
    const ask = askOf(kind, read.name, read.page, point, read.items, read.language);
    const known = state ? standing(state, ask) : null;
    const said = known?.said === undefined ? {} : { said: known.said };
    const question = !known
      ? { id: ask.id, state: "new" }
      : known.answer
        ? {
            id: ask.id,
            state: "answered",
            answer: known.answer,
            recommendation: ask.recommendation,
            ...said,
          }
        : { id: ask.id, state: "waits" };
    return { ...point, question, ask };
  });
}

// The reference sheet: what the owner and the next builder read, beside the page of the kind, in
// the language of the record.
function sheetOf(kind, read, breadth, points) {
  const words = WORDS[read.language];
  const lines = [
    words.title(read.name),
    "",
    words.written(recordFile(kind)),
    "",
    `${words.question}: ${read.record.question}`,
    "",
    ...Object.entries(read.record.asked ?? {})
      .filter(([, asked]) => asked)
      .map(([source, asked]) => `- ${words.source[source] ?? source}: ${asked}`),
    "",
    `${words.sources}: ${Object.entries(breadth.sources)
      .map(([source, count]) => `${words.source[source]} ${count}`)
      .join(", ")}. ${
      breadth.wide
        ? words.wide
        : words.narrow(breadth.missing_kinds.map((source) => words.source[source]).join(", "))
    }.`,
    "",
    `## ${words.shared}`,
    "",
    words.sharedLede(SHARED_AT, read.page),
    "",
  ];
  const shared = points.filter((point) => point.state === "shared");
  if (shared.length === 0) lines.push(words.none, "");
  for (const point of shared) {
    const where = point.line ? `, ${words.line} ${point.line}: «${point.quote.trim()}»` : "";
    const place = point.page ? words.place[point.page] : words.unsorted;
    const asked = point.question
      ? ` ${words.asked(point.question.id, questionState(words, point.question))}`
      : "";
    lines.push(
      `- **${point.id}** (${place}${where}): ${sentence(point.says)} ${words.from(point.origins.join(", "))}${asked}`,
    );
  }
  lines.push("", `## ${words.ideas}`, "", words.ideasLede, "");
  const ideas = points.filter((point) => point.state === "idea");
  if (ideas.length === 0) lines.push(words.none, "");
  for (const point of ideas) {
    lines.push(
      `- **${point.id}**: ${sentence(point.says)} ${words.from(point.origins.join(", "))}`,
    );
  }
  lines.push("", `## ${words.sources}`, "");
  for (const entry of read.items) {
    const access = entry.access ? `, ${words.access[entry.access]}` : "";
    lines.push(
      `- **${entry.id}**, ${words.source[entry.source]}: ${entry.origin}, ${entry.where} (${entry.on}${access}). ${sentence(entry.shows)}`,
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

// Where a question stands, in the words of the report.
function asked(question) {
  if (question.state === "waits") return "waits on the owner";
  if (question.state === "new") return "not asked yet";
  if (question.answer === "keep")
    return `answered: took the recommendation: «${question.recommendation}»`;
  if (question.answer === "refuse") {
    return `answered: refused the recommendation: «${question.recommendation}»`;
  }
  return `answered in their own words: «${question.said ?? question.answer}»`;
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
    const question = point.question
      ? `; question ${point.question.id} ${asked(point.question)}`
      : "";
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
  if (shared.some((point) => point.question?.state === "answered") && result.page) {
    lines.push(
      `next: change ${result.page} where an answer asks it to; an answer that keeps the page as it is changes nothing.`,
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
    // A gate whose copy of the tool predates the pictures of a question would read it as broken.
    const predates = points.some((point) => point.question?.state === "new")
      ? toolPredates(call.target, {
          file: "waiting.mjs",
          word: "picturesProblem",
          part: "the pictures of a question of references (spec 0036)",
          what: "question",
        })
      : null;
    if (predates) return refuse(`${predates}, then run this again`);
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
