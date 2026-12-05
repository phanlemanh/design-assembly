// The lane of proposals (spec 0029, mechanism 1): a builder that finds a decided rule outdated
// builds the screen by the rule as it stands, then proposes the change on the waiting list, with
// the rule as decided word for word, what it serves, the change and why, the screens it reaches,
// and two shots side by side or why there are none. Nobody is stopped: the screen goes by the rule.
// The owner answers on the decision sheet, at the next verdict: taken, the rule changes once for
// every screen through its one writer (the structure ledger's seam, the blueprint as `change --to`
// writes it, a judgment of the decisions ledger); refused, the words become a judgment, which the
// brief of each screen the rule reaches carries, and the same change of the same rule is not
// proposed again. Both write an entry of the release notes. Nothing here calls a model.
//
// Three kinds of rule have a writer and can be named: a row of the decisions ledger
// (`decision:ID`), a row of the structure ledger (`structure:ENTITY/TASK`, `*` for every entity),
// a choice of the blueprint (`choice:KEY`). A page of a kind of screen and a template have no lane
// yet (limit proposal-lane-three-kinds-of-rule).
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { localDay } from "../templates/tools/design-assembly/governance.mjs";
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import {
  LAYERS as ROW_LAYERS,
  LEDGER,
  mergeLedger,
  parseLedger,
} from "../templates/tools/design-assembly/ledger.mjs";
import { ledgerText } from "../templates/tools/design-assembly/screen-fragments.mjs";
import {
  EVERY_ENTITY,
  readScreenLedger,
  readStructure,
  renderStructureRow,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import {
  Refusal as StructureRefusal,
  structureFactsOf,
} from "../templates/tools/design-assembly/structure-facts.mjs";
import {
  answerText,
  recordLayoutFollows,
} from "../templates/tools/design-assembly/structure-record.mjs";
import {
  isDay,
  PROPOSAL_PREFIX,
  proposalId,
  questionFile,
  rowProblems,
  RULE,
} from "../templates/tools/design-assembly/waiting.mjs";
import { blueprintWithChoice, settledChoice } from "./change-decision.mjs";
import { Refusal } from "./command.mjs";
import { filed } from "./filed.mjs";
import { VERSION } from "./stamp.mjs";
import { toolPredates } from "./tool-knows.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(readFileSync(path.join(PLUGIN, file), "utf8"));
const STANDARD = new Map(
  json("references/standard-decisions.json").decisions.map((row) => [row.id, row]),
);
const LAYER_CHOICES = json("references/layers.json").layers.flatMap((layer) =>
  (layer.choices ?? []).map((choice) => ({ ...choice, layer: layer.id })),
);
const BLUEPRINT = "design/blueprint.json";
// The cells of a row of the structure ledger a proposal may change, `--to cell=value,...`.
const CELLS = ["surface", "mode", "pattern", "then", "save", "entry", "screen"];
// What a note of the decisions ledger cannot keep: its readers undo no escape.
const UNKEPT = /["\\]/;
// The words of the owner's answer to a proposal, in the two languages the sheet is answered in.
// Only «nhận» (nhan, taken) takes one, alone or before «:» or «,»: «giữ nguyên» and «nhận xét» are
// not it, and an answer that does not take a proposal refuses it.
const AFTER = "(?:$|\\s*[:,]\\s*|\\s+)";
const REFUSED = new RegExp(
  `^(?:bác|bac|chưa\\s+nhận|chua\\s+nhan|refuse|refused|not\\s+taken|not-taken)${AFTER}`,
  "iu",
);
const TAKEN = /^(?:nhận|nhan|taken)(?:$|\s*[:,]\s*)/iu;

const readText = (root, file) => {
  const full = path.join(root, file);
  return existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
};

// The screens of the ledger of screens, by id; none where there is no ledger.
export function screenIds(root) {
  const text = ledgerText(root);
  if (text === null) return [];
  try {
    return (readScreenLedger(text).screens ?? []).map((screen) => String(screen?.id));
  } catch {
    return [];
  }
}

// The block of lines of one row of the decisions ledger, as the file writes it.
function ledgerBlock(text, id) {
  const lines = text.split("\n");
  const isRow = (line) => /^\s*-\s+id:/.test(line);
  const idOf = (line) =>
    /^\s*-\s+id:\s*(.*)$/
      .exec(line)[1]
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");
  const start = lines.findIndex((line) => isRow(line) && idOf(line) === id);
  if (start === -1) return null;
  let end = lines.findIndex((line, index) => index > start && isRow(line));
  if (end === -1) end = lines.length;
  return lines
    .slice(start, end)
    .filter((line) => line.trim() !== "")
    .join("\n");
}

// The cells of `--to` for a row of the structure ledger: `cell=value` pairs, a comma between them.
function cellsOf(to) {
  const cells = {};
  for (const pair of String(to)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)) {
    const [cell, value, ...rest] = pair.split("=").map((part) => part.trim());
    if (!CELLS.includes(cell) || !value || rest.length > 0) {
      throw new Refusal(
        `--to for a row of the structure ledger is cell=value pairs, a comma between them, each cell one of ${CELLS.join(", ")}: ${pair} is not one. Nothing was written`,
      );
    }
    cells[cell] = value;
  }
  if (Object.keys(cells).length === 0) {
    throw new Refusal("--to says which cells change, as cell=value. Nothing was written");
  }
  return cells;
}

// The call of the structure ledger's seam for a row as a proposal would change it.
function structureCall(old, cells, said) {
  const merged = { ...old, ...cells };
  const entry = merged.entry;
  return {
    entity: String(old.entity),
    task: String(old.task),
    ...Object.fromEntries(
      ["surface", "mode", "pattern", "then", "save", "screen"]
        .filter((key) => merged[key] !== undefined && merged[key] !== null)
        .map((key) => [key, String(merged[key])]),
    ),
    ...(entry === undefined || entry === null
      ? {}
      : { entry: (Array.isArray(entry) ? entry : [entry]).map(String).join(",") }),
    said,
    keys: {},
  };
}

// The rule a proposal names, read: what it says as decided, what it serves and who says so, the
// screens it reaches, its layer, and how a change of it is written. Throws a refusal where the
// address names no rule there is.
export function ruleOf(root, rule) {
  if (!RULE.test(String(rule))) {
    throw new Refusal(
      `--rule names a rule as decision:ID (a row of ${LEDGER}), structure:ENTITY/TASK (a row of the structure ledger, * for every entity) or choice:KEY (a choice of the blueprint); ${rule} is none of them. Nothing was written`,
    );
  }
  const every = screenIds(root);
  const [kind, ...rest] = String(rule).split(":");
  const name = rest.join(":");
  if (kind === "decision") {
    const text = readText(root, LEDGER);
    const row = parseLedger(text ?? "").find((one) => String(one.id) === name);
    if (!row) throw new Refusal(`${name} is not a row of ${LEDGER}. Nothing was written`);
    const standard = STANDARD.get(name)?.serves;
    return {
      kind,
      id: name,
      layer: row.layer,
      as_decided: ledgerBlock(text, name),
      ...(row.serves
        ? { serves: row.serves, serves_by: "ledger" }
        : standard
          ? { serves: standard, serves_by: "plugin" }
          : {
              serves: `the machine reads it as keeping what its source says: ${row.source}${row.note ? `; ${row.note}` : ""}`,
              serves_by: "machine",
            }),
      // A row of the ledger is every screen's: it cannot be traced to fewer.
      scope: every,
    };
  }
  if (kind === "structure") {
    const [entity, task] = name.split("/");
    const structure = readStructure(root);
    const row = (structure?.rows ?? []).find(
      (one) => String(one?.entity) === entity && String(one?.task) === task,
    );
    if (!row) {
      throw new Refusal(
        `${entity}/${task} has no row in the structure ledger: there is no rule to change. Nothing was written`,
      );
    }
    const pairs = structureFactsOf(root, {}, {}).pairs.filter(
      (pair) => (entity === EVERY_ENTITY || pair.entity === entity) && pair.task === task,
    );
    const reached = [...new Set(pairs.flatMap((pair) => pair.screens ?? []))];
    return {
      kind,
      entity,
      task,
      row,
      layer: "patterns",
      as_decided: renderStructureRow(row)
        .map((line) => line.replace(/^ {2}/, ""))
        .join("\n"),
      serves: `the machine reads it as keeping where ${task} on ${entity === EVERY_ENTITY ? "every entity" : entity} happens the same on every screen${row.decided ? `, as decided: ${row.decided}` : ""}`,
      serves_by: "machine",
      scope: reached,
    };
  }
  const settled = settledChoice(root, name.replaceAll("_", "-"));
  if (!settled) {
    throw new Refusal(`${name} is not a choice the blueprint settled. Nothing was written`);
  }
  const choice = LAYER_CHOICES.find((one) => one.key === settled.key);
  const said = choice?.options?.[settled.now];
  return {
    kind,
    id: name.replaceAll("_", "-"),
    settled,
    layer: settled.layer,
    as_decided: `${settled.key}: ${settled.now}`,
    serves: `the machine reads it as holding the ${choice?.name ?? settled.key} the product chose, ${settled.now}${said ? `: ${said}` : ""}`,
    serves_by: "machine",
    // A choice of a layer is every screen's, as change --to traces it.
    scope: every,
  };
}

// Why the change a proposal asks cannot be written once taken, or null.
function changeProblem(root, rule, to) {
  if (rule.kind === "structure") {
    const call = structureCall(rule.row, cellsOf(to), "a check of the proposal");
    try {
      answerText(root, call);
    } catch (error) {
      if (error instanceof StructureRefusal) return error.message;
      throw error;
    }
    return null;
  }
  if (rule.kind === "choice") {
    const options = Object.keys(rule.settled.choice.options ?? {});
    if (options.length > 0 && !options.includes(to)) {
      return `${rule.settled.key} is one of ${options.join(", ")}, not ${to}`;
    }
    if (String(rule.settled.now) === to) return `${rule.settled.key} is ${to} already`;
  }
  return null;
}

// The proposal a call makes, as one new file of the waiting list, made in memory. Refused, and
// nothing written, where the rule is none, the reason is missing, the screen is not one of the
// ledger of screens, the rule has a proposal that waits, or the owner refused the same change.
export function proposeOf(root, state, call) {
  const refused = (why) => new Refusal(`${why}. Nothing was written`);
  const flags = call.flags;
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "PROPOSAL_KEYS",
    part: "a proposal to change a rule (kind proposal)",
    what: "proposal",
  });
  if (predates) throw refused(`${predates}, then propose again`);
  if (state.list?.shape === "file") {
    throw refused(
      "the waiting list is one shared file, and a proposal is a file of its own: split it first, with --split",
    );
  }
  for (const [flag, what] of [
    ["--rule", "the rule, by its address"],
    ["--to", "what it becomes"],
    ["--why", "why the rule no longer serves what it serves"],
    ["--screen", "the screen built by the rule as it stands"],
  ]) {
    if (typeof flags[flag] !== "string" || flags[flag].trim() === "") {
      throw refused(`a proposal is made with ${flag}: ${what}`);
    }
  }
  const to = flags["--to"].trim();
  const why = flags["--why"].trim();
  const screen = flags["--screen"].trim();
  if (UNKEPT.test(to)) {
    throw refused("--to cannot hold a double quote or a backslash: a note of the ledger keeps it");
  }
  const rule = ruleOf(root, flags["--rule"].trim());
  const every = screenIds(root);
  if (!every.includes(screen)) {
    throw refused(
      `--screen ${screen} is not a screen of the ledger of screens${every.length > 0 ? `; it has ${every.join(", ")}` : ""}`,
    );
  }
  const problem = changeProblem(root, rule, to);
  if (problem) throw refused(`--to: ${problem}`);
  const address = flags["--rule"].trim();
  const proposals = state.list?.proposals ?? [];
  const waits = proposals.find((one) => one.rule === address && one.answer === undefined);
  if (waits) {
    throw refused(
      `${address} has a proposal that waits on the owner, ${waits.id}: one proposal of a rule at a time; the owner answers it at the next verdict`,
    );
  }
  const before = proposals.find(
    (one) => one.rule === address && one.answer === "refused" && one.to === to,
  );
  if (before) {
    throw refused(
      `the owner refused this change of ${address} in ${before.id}, by ${before.by} on ${before.on}${before.said ? `: «${before.said}»` : ""}, written as the row ${before.row} of ${LEDGER}: it is not proposed again; build by the rule`,
    );
  }
  const shots = flags["--shot"];
  if (shots !== undefined) {
    if (shots.length !== 2) {
      throw refused(
        "--shot is given twice: the screen as the rule stands, then the trial, side by side",
      );
    }
    for (const shot of shots) {
      const full = path.resolve(root, shot);
      if (!full.startsWith(`${path.resolve(root)}${path.sep}`) || !existsSync(full)) {
        throw refused(`--shot ${shot} is not a file of this repository`);
      }
    }
  }
  const on = flags["--on"] ?? today();
  if (!isDay(on)) throw refused(`--on takes a day written YYYY-MM-DD, and ${on} is not one`);
  const scope = [...new Set([screen, ...rule.scope])];
  const taken = new Set([
    ...proposals.map((one) => one.id),
    ...(state.list?.rows ?? []).map((one) => one.id),
  ]);
  let n = 1;
  while (
    taken.has(proposalId(address, n)) ||
    existsSync(path.join(root, questionFile(proposalId(address, n))))
  ) {
    n += 1;
  }
  const id = proposalId(address, n);
  const row = filed(root, {
    id,
    kind: "proposal",
    rule: address,
    as_decided: rule.as_decided,
    serves: rule.serves,
    serves_by: rule.serves_by,
    to,
    why,
    screen,
    scope,
    ...(shots !== undefined
      ? { shots: shots.map(String) }
      : {
          no_trial:
            scope.length > 1
              ? `the rule reaches ${scope.length} screens: the card shows them in place of a trial`
              : "no trial was built: the card shows the reason and the screen",
        }),
    proposed_on: on,
  });
  const problems = rowProblems(row, id);
  if (problems.length > 0) throw refused(problems.join("; "));
  return {
    file: questionFile(id),
    content: renderJson(row, lineWidth(root)),
    row,
  };
}

// Today where the command runs: the one day every writer of the repository says.
const today = () => localDay();

// The owner's answer to a proposal, from a line of the answers file (`text`, the whole answer
// after the id): taken only by «nhận» alone or before «:» or «,», with the words after it; any
// other answer refuses it, with the words after «bác» or «chưa nhận», or the whole answer.
export function proposalAnswerOf({ answer, said, text }) {
  const words = (value) => (value && value.trim() !== "" ? value.trim() : null);
  const whole = (text ?? (answer === "value" ? said : null) ?? "").normalize("NFC").trim();
  const taken = TAKEN.exec(whole);
  if (taken) return { answer: "taken", said: words(whole.slice(taken[0].length)) };
  const refused = REFUSED.exec(whole);
  return { answer: "refused", said: words(refused ? whole.slice(refused[0].length) : whole) };
}

// The id of the judgment an answer writes: the proposal's id without its prefix, and the answer.
const judgmentId = (proposal, answer) => `${proposal.id.slice(PROPOSAL_PREFIX.length)}-${answer}`;

// The owner's answers to proposals put where each rule lives, on the files the other answers of
// the same call leave (`texts`, by file). Gives the files to write, what changes in each, the
// proposals once answered, and the entries of the release notes. Throws, and nothing is written,
// where one cannot be taken.
export function proposalAnswers(root, state, answers, { by, on, texts }) {
  const proposals = state.list?.proposals ?? [];
  const files = {};
  const changes = {};
  const say = (file, what) => (changes[file] = [...(changes[file] ?? []), what]);
  const entries = [];
  const answered = [];
  let ledger = texts[LEDGER] ?? readText(root, LEDGER);
  let blueprintText = texts[BLUEPRINT] ?? readText(root, BLUEPRINT);
  let structureWritten = Object.keys(texts).some((file) => file.startsWith("design/structure"));
  for (const item of answers) {
    const proposal = proposals.find((one) => one.id === item.id);
    if (proposal.answer !== undefined) {
      throw new Error(
        `${proposal.id} was ${proposal.answer} by ${proposal.by} on ${proposal.on}; this command does not change a recorded answer`,
      );
    }
    const given = proposalAnswerOf(item);
    if (!given) {
      throw new Error(
        `${proposal.id} is a proposal to change a rule: answer it with «nhận» (taken) or «bác» and your words (refused)`,
      );
    }
    if (given.said && UNKEPT.test(given.said)) {
      throw new Error(
        `${proposal.id}: a note of the ledger cannot keep a double quote or a backslash; say the words without`,
      );
    }
    let rule;
    try {
      rule = ruleOf(root, proposal.rule);
    } catch (error) {
      throw new Error(`${proposal.id}: ${error.message.replace(/\. Nothing was written$/, "")}`, {
        cause: error,
      });
    }
    const words = given.said ?? (given.answer === "taken" ? "nhận" : null);
    const layer = ROW_LAYERS.includes(rule.layer) ? rule.layer : "governance";
    const tail = `proposal ${proposal.id}: ${proposal.rule} to «${proposal.to}»`;
    let row = null;
    if (given.answer === "refused") {
      row = {
        id: judgmentId(proposal, "refused"),
        layer,
        kind: "judgment",
        source: questionFile(proposal.id),
        note: `refused by ${by} on ${on}: ${words ? `«${words}» (${tail})` : tail}`,
      };
    } else if (rule.kind === "decision") {
      row = {
        id: judgmentId(proposal, "taken"),
        layer,
        kind: "judgment",
        source: questionFile(proposal.id),
        note: `answered by ${by} on ${on}: «${words}» (${tail}; it changes decision:${rule.id})`,
      };
    } else if (rule.kind === "structure") {
      if (structureWritten) {
        throw new Error(
          `${proposal.id}: one row of the structure ledger per call; give the other answer in a second call`,
        );
      }
      structureWritten = true;
      const call = structureCall(rule.row, cellsOf(proposal.to), `${words}; ${proposal.id}`);
      let made;
      try {
        made = answerText(root, call, on);
      } catch (error) {
        if (error instanceof StructureRefusal) {
          throw new Error(`${proposal.id}: ${error.message}`, { cause: error });
        }
        throw error;
      }
      files[made.file] = made.text;
      // How a record opens follows the owner's words (row * × view).
      Object.assign(files, recordLayoutFollows(root, made.row));
      say(
        made.file,
        `${rule.entity} × ${rule.task}: replaced from ${proposal.id}, decided ${made.row.decided}`,
      );
    } else {
      const options = Object.keys(rule.settled.choice.options ?? {});
      if (options.length > 0 && !options.includes(proposal.to)) {
        throw new Error(`${proposal.id}: ${rule.settled.key} is one of ${options.join(", ")}`);
      }
      const settled = { ...rule.settled, blueprint: JSON.parse(blueprintText) };
      blueprintText = renderJson(blueprintWithChoice(settled, proposal.to, { by, on }), 100);
      files[BLUEPRINT] = blueprintText;
      say(
        BLUEPRINT,
        `${rule.settled.key}: ${rule.settled.now} -> ${proposal.to}, from ${proposal.id}`,
      );
    }
    if (row) {
      ledger = mergeLedger(ledger, [row]);
      files[LEDGER] = ledger;
      say(LEDGER, `${row.id}: a judgment from ${proposal.id}, note "${row.note}"`);
    }
    const after = {
      ...proposal,
      answer: given.answer,
      ...(given.said ? { said: given.said } : {}),
      by,
      on,
      ...(row ? { row: row.id } : {}),
    };
    const problems = rowProblems(after, after.id);
    if (problems.length > 0) throw new Error(problems.join("; "));
    const file = questionFile(proposal.id);
    files[file] = renderJson(after, lineWidth(root));
    say(
      file,
      `${proposal.id}: ${given.answer} by ${by} on ${on}${given.said ? `: «${given.said}»` : ""}`,
    );
    answered.push(after);
    entries.push({
      on,
      title:
        given.answer === "taken"
          ? `rule changed: \`${proposal.rule}\``
          : `proposal refused: \`${proposal.rule}\``,
      what:
        given.answer === "taken"
          ? `\`${proposal.rule}\` from «${proposal.as_decided.replace(/\s*\n\s*/g, "; ")}» to «${proposal.to}» (${proposal.id})`
          : `\`${proposal.rule}\` stays as decided; the change to «${proposal.to}» is not proposed again (${proposal.id}${row ? `, row ${row.id}` : ""})`,
      why: given.said ? `«${given.said}»; the proposal: ${proposal.why}` : proposal.why,
      by,
      // A rule taken changes for every screen it reaches: each is brought over to it.
      screens: given.answer === "taken" ? proposal.scope : [],
      plugin: VERSION,
      marker: { kind: given.answer === "taken" ? "rule" : "refusal" },
    });
  }
  return { files, changes, answered, entries };
}

// The proposals as the decision sheet shows them, each with its answer where one was given.
export const proposalsPart = (proposals = []) =>
  proposals.length === 0
    ? {}
    : {
        proposals: proposals.map((one) => ({
          id: one.id,
          rule: one.rule,
          as_decided: one.as_decided,
          serves: one.serves,
          serves_by: one.serves_by,
          to: one.to,
          why: one.why,
          screen: one.screen,
          scope: one.scope,
          ...(one.shots ? { shots: one.shots } : { no_trial: one.no_trial }),
          proposed_on: one.proposed_on,
          answer: one.answer ?? null,
          ...(one.answer
            ? { by: one.by, on: one.on, said: one.said ?? null, row: one.row ?? null }
            : {}),
        })),
      };

// The lines of the sheet for the proposals: one card for each that waits, apart from the
// questions; the answers given; how to answer. No proposal is a question: none is counted.
export function proposalLines(result) {
  const all = result.proposals ?? [];
  if (all.length === 0) return [];
  const open = all.filter((one) => one.answer === null);
  const lines = [
    `proposals to change a rule, no question: ${all.length}, ${open.length} wait(s) for your answer; the screens went by the rule as it stands`,
  ];
  for (const one of open) {
    lines.push(
      `  ${one.id}: ${one.rule}, from the screen ${one.screen}`,
      `      as decided: ${one.as_decided.replace(/\s*\n\s*/g, "; ")}`,
      `      serves: ${one.serves}${one.serves_by === "machine" ? " (the machine's reading: the row does not say)" : ""}`,
      `      proposed: ${one.to}`,
      `      because: ${one.why}`,
      `      reaches: ${one.scope.join(", ") || "no screen listed"} (${one.scope.length} screen(s))`,
      one.shots
        ? `      side by side: ${one.shots[0]} (by the rule) | ${one.shots[1]} (the trial)`
        : `      no trial: ${one.no_trial}`,
    );
  }
  for (const one of all.filter((each) => each.answer !== null)) {
    lines.push(
      `  ${one.id}: ${one.answer} by ${one.by} on ${one.on}${one.said ? `: «${one.said}»` : ""}${one.row ? `, row ${one.row}` : ""}`,
    );
  }
  if (open.length > 0) {
    lines.push(
      "  to answer, one line per proposal in the --answers file:",
      "    ID nhận[: WORDS]    taken: the rule changes for every screen it reaches (or: taken); any other answer refuses it",
      "    ID bác: WORDS       refused: your words become a row, and this change is not proposed again (or: refused)",
    );
  }
  return lines;
}
