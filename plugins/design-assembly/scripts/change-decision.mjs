// The change command's changes of a decision, per specification 0004 (item 18.5). `--to VALUE`
// changes a choice the blueprint has settled, only on the owner's answer: it says the impact first,
// the checks of the tool data that hold the decision and the screens it reaches, then puts one
// question on the waiting list; once the owner keeps it, the next call writes the value into the
// blueprint, with the owner's name and day, and says to run the guide, which writes what follows.
// `--migrate` brings the values a screen writes around a decided scale back to the scale: for the
// spacing scale, each arbitrary value in px or rem moves to the nearest whole step of the unit the
// blueprint settled; a value it cannot read as a length is listed and kept. It writes code only
// there, and asks nothing: the scale is the owner's answer already.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { screensOf } from "../templates/tools/design-assembly/affected.mjs";
import { readSources, SOURCE_FOLDER } from "../templates/tools/design-assembly/governance.mjs";
import { renderJson } from "../templates/tools/design-assembly/json.mjs";
import { BYPASS, VENDOR } from "../templates/tools/design-assembly/owner-calls.mjs";
import { notesWith, RELEASE_NOTES } from "../templates/tools/design-assembly/release-notes.mjs";
import { questionFile } from "../templates/tools/design-assembly/waiting.mjs";
import { ROW_CHOICES } from "./apply.mjs";
import { answerOf, questionFiles, rowOf, rowsOf, today } from "./asking.mjs";
import { Refusal } from "./command.mjs";
import { VERSION } from "./stamp.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LAYERS = JSON.parse(readFileSync(path.join(PLUGIN, "references/layers.json"), "utf8")).layers;
const BLUEPRINT = "design/blueprint.json";
// The layers every other layer is built on: a change there is hard to undo.
const UNDERNEATH = ["context", "foundations"];

const readJson = (root, file) => {
  try {
    return JSON.parse(readFileSync(path.join(root, file), "utf8"));
  } catch {
    return null;
  }
};

// The settled choice a decision names: its blueprint key, layer and current value; null when the
// blueprint settled none by that name.
export function settledChoice(root, id) {
  const keys = ROW_CHOICES[id] ?? [id.replaceAll("-", "_")];
  const layer = LAYERS.find((item) =>
    (item.choices ?? []).some((choice) => choice.key === keys[0]),
  );
  if (!layer) return null;
  const blueprint = readJson(root, BLUEPRINT);
  const entry = blueprint?.layers?.[layer.id];
  if (entry?.status !== "decided" || !(keys[0] in (entry.choice ?? {}))) return null;
  const choice = layer.choices.find((item) => item.key === keys[0]);
  return { id, key: keys[0], layer: layer.id, now: entry.choice[keys[0]], choice, blueprint };
}

// The blueprint with a settled choice given a new value on the owner's answer, by and on.
export function blueprintWithChoice(settled, value, { by, on }) {
  const entry = settled.blueprint.layers[settled.layer];
  // A layer the guide proposed keeps a choice only once it is listed as confirmed.
  const confirmed =
    entry.source === "user"
      ? entry.confirmed
      : [...new Set([...(entry.confirmed ?? []), settled.key])];
  return {
    ...settled.blueprint,
    layers: {
      ...settled.blueprint.layers,
      [settled.layer]: {
        ...entry,
        choice: { ...entry.choice, [settled.key]: value },
        answered: { ...entry.answered, [settled.key]: { by, on } },
        ...(confirmed === undefined ? {} : { confirmed }),
      },
    },
  };
}

// What a decision reaches: the checks of the tool data held under its name, and every screen of
// the ledger, since a choice of a layer is every screen's.
function impactOf(root, id) {
  const checks = (readJson(root, "design/theme.json")?.checks ?? {})[id] ?? [];
  const { screens } = screensOf(root);
  return {
    checks: checks.map((check) => check.kind),
    screens: Array.isArray(screens) ? screens.map((screen) => screen.id) : [],
  };
}

const impactWords = (impact) =>
  `the checks ${impact.checks.join(", ") || "of no row"}; ${impact.screens.length} screen(s): ${impact.screens.join(", ") || "none listed"}`;

function questionOf(state, settled, to, why, impact) {
  const before = rowsOf(state, `decision:${settled.id}`).length;
  return {
    id: before === 0 ? `change-${settled.id}` : `change-${settled.id}-${before + 1}`,
    group: "decisions to change",
    question: `Change the decision ${settled.id} from ${settled.now} to ${to}?`,
    recommendation: `change it to ${to}`,
    basis: `${why}. Impact: ${impactWords(impact)}`,
    hard_to_undo: UNDERNEATH.includes(settled.layer),
    where: BLUEPRINT,
    if_refused: `${settled.id} stays ${settled.now}`,
    item: `decision:${settled.id}`,
    asked_on: today(),
    candidates: [{ name: "to", action: "to", from: String(settled.now), value: to, why }],
  };
}

// The call of --to, or the call that carries out the change the owner kept.
export function decisionCall(root, state, { named, to, why }) {
  const settled = settledChoice(root, named);
  if (!settled) {
    throw new Refusal(
      `${named} is neither a block of the store nor a choice the blueprint settled. Nothing was written`,
    );
  }
  const options = Object.keys(settled.choice.options ?? {});
  if (to !== null && options.length > 0 && !options.includes(to)) {
    throw new Refusal(`${named} is one of ${options.join(", ")}, not ${to}. Nothing was written`);
  }
  const impact = impactOf(root, named);
  const base = {
    decision: { id: named, key: settled.key, layer: settled.layer, now: settled.now, to },
    impact,
    edits: [],
    waiting: null,
    question: null,
  };
  const item = `decision:${named}`;
  const question = rowOf(state, item);
  const kept = question?.candidates?.[0];
  const asked = to !== null && to !== String(settled.now);
  // Asked again for the same value while it waits, or after it was carried out: nothing more.
  if (question && !question.answer) {
    return {
      ...base,
      waiting: question.id,
      question: "waits",
      next: `${question.id} waits on the owner: answer it on the decision sheet, then call this again${to !== null && to !== String(kept?.value) ? `; ${to} is not asked while it waits for ${kept?.value}` : ""}`,
      writes: {},
      work: true,
    };
  }
  if (question?.answer === "keep" && kept?.action === "to") {
    if (String(settled.now) === String(kept.value) && !asked) {
      return {
        ...base,
        waiting: question.id,
        question: "answered",
        next: `${named} is ${settled.now}, ${answerOf(question)}: nothing is left to change`,
        writes: {},
        work: false,
      };
    }
    // The answer is to a change from one value: carried out only while the blueprint still holds
    // it, so an old answer is never taken for a value it was not asked about.
    const from = kept.from === undefined ? null : String(kept.from);
    // Carried out once already: the blueprint says this answer gave the choice its value.
    const recorded = settled.blueprint.layers[settled.layer].answered?.[settled.key];
    const done = recorded?.by === question.by && recorded?.on === question.on;
    if (
      String(settled.now) !== String(kept.value) &&
      ((from !== null && from !== String(settled.now)) || done) &&
      !asked
    ) {
      return {
        ...base,
        waiting: question.id,
        question: "answered",
        next: `${question.id} was asked from ${from ?? "another value"} and carried out once; ${named} is ${settled.now} now: ask again with --to VALUE --why SENTENCE`,
        writes: {},
        work: true,
      };
    }
    if (String(settled.now) !== String(kept.value) && (!asked || to === String(kept.value))) {
      const blueprint = blueprintWithChoice(settled, kept.value, question);
      return {
        ...base,
        decision: { ...base.decision, to: kept.value },
        waiting: question.id,
        question: "answered",
        next: `${named} is now ${kept.value}, ${answerOf(question)}: run the guide (apply.mjs) to write what follows from it`,
        writes: {
          [BLUEPRINT]: renderJson(blueprint, 100),
          // A change the owner kept adds an entry on top of the release notes (spec 0029).
          [RELEASE_NOTES]: notesWith(root, {
            on: question.on,
            title: `rule changed: \`choice:${named}\``,
            what: `\`choice:${named}\` from ${settled.now} to ${kept.value}`,
            why: kept.why ?? question.basis ?? "the owner kept the change",
            by: question.by,
            screens: impact.screens,
            plugin: VERSION,
            marker: { kind: "change" },
          }),
        },
        work: false,
      };
    }
  }
  if (question?.answer === "refuse" && !asked) {
    return {
      ...base,
      waiting: question.id,
      question: "answered",
      next: `${question.id} was ${answerOf(question)}: ${named} stays ${settled.now}; to ask again, give another --to`,
      writes: {},
      work: true,
    };
  }
  if (to === null) {
    throw new Refusal(
      `say the change: --to VALUE --why SENTENCE, or --migrate. Nothing was written`,
    );
  }
  if (!asked) {
    return {
      ...base,
      next: `${named} is ${settled.now} already: nothing to change`,
      writes: {},
      work: false,
    };
  }
  const row = questionOf(state, settled, to, why, impact);
  return {
    ...base,
    waiting: row.id,
    question: "asked",
    next: `asked the owner in ${questionFile(row.id)}: the blueprint is changed once the owner answers on the decision sheet, and this is called again`,
    writes: questionFiles(state, row),
    work: true,
  };
}

// ---- --migrate ------------------------------------------------------------------------------------

const MARKUP = /\.[jt]sx$/;
// A length in px or rem, as an arbitrary value writes it; 1rem is 16px.
const LENGTH = /^(\d+(?:\.\d+)?)(px|rem)$/;
const ROOT_FONT_PX = 16;
// The step a class of the framework's spacing counts, its own --spacing of 0.25rem.
const TAILWIND_STEP_PX = 4;

// The class of the step nearest a length, in whole steps of the unit: `p-3`, `mt-8`.
function nearestStep(prefix, value, unit) {
  const found = LENGTH.exec(value);
  if (!found) return null;
  const px = Number(found[1]) * (found[2] === "rem" ? ROOT_FONT_PX : 1);
  const steps = Math.round(px / unit);
  // A length that is not nothing and rounds to no step would vanish: it is kept, and said.
  if (steps === 0 && px > 0) return "below";
  return `${prefix}-${String(steps)}`;
}

// The call of --migrate: each place a screen writes spacing around the scale, moved to it.
export function migrateCall(root, { named }) {
  if (named !== "spacing") {
    throw new Refusal(
      `--migrate moves the spacing scale only, by the unit the blueprint settled: ${named} has no step a machine can choose for a value. Nothing was written`,
    );
  }
  const settled = settledChoice(root, "spacing-unit");
  const unit = LENGTH.exec(String(settled?.now ?? ""));
  // A class of the scale is a number of steps of the framework's own unit, which the guide keeps
  // (it holds that the stylesheet sets no --spacing): only that unit can be written as classes.
  if (!unit || unit[2] !== "px" || Number(unit[1]) !== TAILWIND_STEP_PX) {
    throw new Refusal(
      `the blueprint settles a spacing unit of ${settled?.now ?? "none"}, and a class of the scale counts steps of ${TAILWIND_STEP_PX}px: no step can be written for it. Nothing was written`,
    );
  }
  const sources = readSources(root, SOURCE_FOLDER);
  const edits = [];
  const kept = [];
  const writes = {};
  for (const [file, text] of Object.entries(sources)) {
    if (!MARKUP.test(file) || VENDOR.test(file)) continue;
    // The text is rebuilt from the places matched, so only the class found is moved, never another
    // that ends the same way (top-[8px] holds p-[8px]).
    let changed = "";
    let at = 0;
    for (const found of text.matchAll(new RegExp(BYPASS.spacing.source, "g"))) {
      const [prefix, inner] = [
        found[0].slice(0, found[0].indexOf("-[")),
        found[0].slice(found[0].indexOf("-[") + 2, -1),
      ];
      const line = text.slice(0, found.index).split("\n").length;
      const step = nearestStep(prefix, inner, Number(unit[1]));
      if (step === null || step === "below") {
        kept.push({
          file,
          line,
          from: found[0],
          why: step === null ? "not a length in px or rem" : `below one step of ${unit[0]}`,
        });
        continue;
      }
      edits.push({ file, line, from: found[0], to: step });
      changed += text.slice(at, found.index) + step;
      at = found.index + found[0].length;
    }
    changed += text.slice(at);
    if (changed !== text) writes[file] = changed;
  }
  const { screens } = screensOf(root);
  const touched = new Set(Object.keys(writes));
  return {
    decision: { id: named, key: settled.key, layer: settled.layer, now: settled.now, to: null },
    impact: {
      checks: ((readJson(root, "design/theme.json")?.checks ?? {})[named] ?? []).map((c) => c.kind),
      screens: Array.isArray(screens)
        ? screens
            .filter((screen) => [...touched].some((file) => screen.files.has(file)))
            .map((screen) => screen.id)
        : [],
    },
    edits,
    kept,
    waiting: null,
    question: null,
    next:
      edits.length === 0
        ? `nothing goes around the spacing scale that a machine can move${kept.length > 0 ? `; ${kept.length} place(s) kept, as listed` : ""}`
        : `moved ${edits.length} place(s) to the spacing scale of ${settled.now}${kept.length > 0 ? `; ${kept.length} kept, as listed` : ""}`,
    writes,
    work: false,
  };
}

// ---- for a person ---------------------------------------------------------------------------------

export function decisionReport(result, written) {
  const lines = [
    `decision: ${result.decision.id} (${result.decision.layer}, ${result.decision.key}) is ${result.decision.now}${result.decision.to ? `; asked: ${result.decision.to}` : ""}`,
    `impact: ${impactWords(result.impact)}`,
    ...result.edits.map((edit) => `  ${edit.file}:${edit.line}: ${edit.from} -> ${edit.to}`),
    ...(result.kept ?? []).map(
      (item) => `  kept ${item.file}:${item.line}: ${item.from} (${item.why})`,
    ),
    ...written.map((line) => `  ${line}`),
    `next: ${result.next}`,
    "",
  ];
  return lines.join("\n");
}
