// The design system of a repository as a book a person can be handed: what the screens are built
// from, shown; what holds each decision, counted; what is still open, said.
//
// Every value on a page is read from the repository, never typed: the design tokens file, the
// stylesheet, the ledger, the screen registry. The pictures are the repository's own screens. The
// book is drawn in the system it describes: its colours, its type sizes, its corner radius.
// Usage: node book.mjs [--target DIR] [--audience client|builder] [--format html|pdf|png]
//          [--words FILE] [--out DIR] [--dry-run] [--json] [--facts]
//        node book.mjs [--target DIR] --check BOOK.html
// Exit: 0 done; 1 the book was written without every picture or in fewer formats than asked, or
// a checked book is stale; 2 a wrong call, or a repository that cannot be read.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { stdout } from "node:process";
import { pathToFileURL } from "node:url";

import { contrast, parseColor } from "../templates/tools/design-assembly/color.mjs";
import { REGISTRY as COMPONENTS } from "../templates/tools/design-assembly/components.mjs";
import { readSources } from "../templates/tools/design-assembly/governance.mjs";
import { REGISTRY } from "../templates/tools/design-assembly/patterns.mjs";
import { ledgerText } from "../templates/tools/design-assembly/screen-fragments.mjs";
import { toPx, toRatio } from "../templates/tools/design-assembly/scale.mjs";
import {
  readKinds,
  readPages,
  screenFiles,
  SIZES_FILE,
} from "../templates/tools/design-assembly/screens.mjs";
import {
  DEFAULT_STYLESHEET,
  expand,
  findStylesheet,
  loadStyles,
  resolve,
} from "../templates/tools/design-assembly/styles.mjs";
import {
  declaredFonts,
  firstFamily,
  readLoads,
} from "../templates/tools/design-assembly/fonts.mjs";
import { readFontSources } from "../templates/tools/design-assembly/sources-ledger.mjs";
import { buildTheme, THRESHOLDS } from "../templates/tools/design-assembly/theme.mjs";
import { tokenCss, TOKENS } from "../templates/tools/design-assembly/tokens.mjs";
import {
  changeOf,
  fileChange,
  finish,
  nameIn,
  readCall,
  Refusal,
  refuse,
  start,
} from "./command.mjs";
import { breakingCss, EXAMPLE_RULES, examplePairs, exampleRules } from "./examples.mjs";
import { escape, familyStyles, originOf } from "./family.mjs";
import { audit } from "./audit.mjs";
import { brandAssets } from "./brand-assets.mjs";
import { MAIN_MS, openStage, printPdf, reachState, stageAdapters } from "./stage.mjs";

export const OUT = "coverage/design-book";
// A repository's own words for the book, in the language its documents are written in.
export const WORDS_FILE = "design/book-words.json";
const FACTS_ID = "design-book-facts";
const TONES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 98, 99, 100];
// The roles a person meets on a screen, in the order they are shown. The rest are listed small.
const SURFACES = ["background", "card", "popover", "muted", "secondary", "accent", "primary"];
const LINES = ["border", "input", "ring"];
const SPACING_STEPS = [1, 2, 3, 4, 6, 8, 12];

// Every label the book prints. A repository replaces any of them in its own words file.
export const WORDS = {
  title: "Design system",
  lede: "What this product's screens are built from, what holds each decision in place, and what is still open.",
  revision: "state of the repository",
  contents: "In this book",
  decisions: "Decisions",
  decisionsLede: "of the decisions every design system has to answer are answered here.",
  held: "held by a check that runs",
  claimed: "named by a check that was not run again",
  recorded: "a person's call, written down",
  unconfirmed: "of those are a proposal nobody has confirmed yet",
  open: "open",
  tiers: "How far it reaches",
  tierStates: {
    reached: "reached",
    claimed: "complete, resting on checks not run again",
    missing: "not reached",
    blocked: "complete, but an earlier one is not",
  },
  stillOpen: "Still open",
  nothingOpen: "No core decision is open.",
  // A core decision's question, by its id, in the repository's own language.
  questions: {},
  colorTitle: "Colour",
  colorQuestion: "Which colours there are, and what may sit on what",
  colorLede:
    "A colour is used by its role, never by its value. Each role is shown on the ground it sits on, in light and in dark, with the contrast ratio its text reaches.",
  source: "source color",
  sourceKept: "the primary is the source color itself",
  sourceMoved: "the primary moved from the source to reach the contrast ratio",
  light: "light",
  dark: "dark",
  textOnGround: "Text on its ground",
  lines: "Lines",
  palette: "Tonal palette of the primary",
  otherRoles: "Other roles the stylesheet declares",
  needs: "needs",
  heldTag: "held",
  notRead: "not measured",
  brandTitle: "Brand assets",
  brandQuestion: "Which mark the product carries, and which icons it draws with",
  brandLede:
    "Each file of the mark is drawn here from the file the repository pins, by its role and its variant; the icon set is named with what its row records. Nothing on this page is drawn by the book.",
  brandMark: "The mark",
  brandIcons: "The icon set",
  brandFloorText:
    "The mark is the floor's text: the product's name set in the heading typeface, and no file.",
  brandNoIcons: "No icon set is recorded yet.",
  brandRow: "row",
  brandPin: "pins",
  brandSizes: "sizes",
  brandNoSizes: "no sizes recorded",
  brandStroke: "stroke",
  brandUnread: "the file cannot be read",
  typeTitle: "Type and shape",
  typeQuestion: "Which sizes, which corners, which distances",
  typeLede:
    "The sizes of text and the corners a screen uses, and the unit its distances are measured in.",
  spacingNote:
    "A few multiples of the unit, drawn to show how large it is. These are examples: the repository may allow other steps.",
  typeScale: "Type scale",
  sample: "The quick brown fox 0123456789",
  fontStack: "font",
  fontNote:
    "The font file is not inside this book: a device without it shows the next one in the list.",
  fontRoles: { "text and headings": "Text and headings", text: "Text", headings: "Headings" },
  fontFrom: "from",
  fontLicence: "licence",
  fontNoLicence: "licence not written yet",
  brandLicenceFrom: "from",
  fontDiffers: "the pin no longer holds",
  fontLoadedBy: "loaded by",
  // What loads a font: `{file}` and `{package}` are filled in, and shown as code.
  fontByLoader: "the font loader in {file}",
  fontByFace: "an @font-face rule of {file}",
  fontByPackage: "the package {package}, which {file} imports",
  fontNotLoaded: "nothing read here loads it",
  fontNoRow: "no row in the sources ledger",
  radius: "Corner radius",
  spacing: "Spacing scale",
  unit: "unit",
  target: "Smallest control",
  componentsTitle: "Components",
  componentsQuestion: "Which pieces the screens are built from, and the forms each takes",
  componentsLede:
    "The repository's own components, drawn from its source: one row for each thing a component can vary by, every other one left as it is by default.",
  atLeast: "at least",
  notAlone: "not drawn, needs another component around it",
  listedTitle: "Listed in the component manifest",
  listedLede: "None could be drawn here, so this is only the list the repository keeps.",
  runningSample: "the file the page names as its running sample",
  noWidths: "The repository does not list the widths it checks in a file this book reads.",
  partsTitle: "Parts",
  partsLede:
    "These work only inside another component. They are seen where they are used, on the screens.",
  kindsTitle: "Kinds of screen",
  kindsQuestion: "What each kind of screen is for, and what it is built like",
  kindsLede:
    "A new screen is one of these kinds. It is built like the kind's reference screen, shown here beside what the repository says about the kind.",
  referenceScreen: "reference screen",
  noKinds: "No kind of screen is described yet.",
  pathsTitle: "Paths",
  pathsQuestion: "How a person gets from one state to the next",
  pathsLede:
    "Every state of a screen, joined by the action that leads to it. Read from the repository's own list of states, and drawn from its own screens.",
  whenData: "when the data answers",
  afterAction: "After an action",
  noPaths:
    "The paths are drawn from the screens themselves, and none could be drawn here: the note on the components sheet says why.",
  statesTitle: "States",
  statesQuestion: "What every screen shows, in every state",
  statesLede:
    "The repository's own screens, drawn as a person meets them. Each state is checked in a browser at these widths.",
  kind: "kind of screen",
  task: "main task",
  reached: "reached by",
  opens: "opening the screen",
  scenario: "the data answers",
  press: "press",
  fill: "type into",
  cell: "open the cell",
  closeTitle: "What this book does not show",
  closeLede: "A book that claims more than it shows is worse than none.",
  notShown: [
    "A component in use: pressed, focused, or with real content in it. The sheet draws each one at rest.",
    "The components in dark: they are drawn in light.",
    "What a state looks like while it changes: the pictures are of states at rest.",
    "Whether the result looks right. No check measures that: a person looks.",
  ],
  staysTrue: "How it stays true",
  staysTrueText:
    "This book is drawn from the repository each time. It keeps a list of every value it shows; when the repository changes, checking the book against it says so.",
  commands: "For the person who builds",
  // Why no picture could be drawn, one sentence for each reason the drawing can stop: a book
  // that blamed the browser for every one of them told a repository with a browser it had none.
  noPictures: "No picture could be drawn here: the repository has no browser to draw with.",
  noPicturesScreens:
    "No picture could be drawn in this book: it draws screens and components inside the repository's own app, starting from its list of screens in `src/screens.ts`, and this repository keeps that list elsewhere.",
  noPicturesStopped: "No picture could be drawn here: the drawing stopped before it finished.",
  examplesTitle: "Do and don't",
  examplesQuestion: "What keeping each rule looks like, and what breaking it looks like",
  examplesLede:
    "Each rule the ledger holds, once kept and once broken. The small examples are drawn with this product's own values; where the product's screen could be drawn, it is shown as it is beside the same screen with only that rule broken.",
  doLabel: "Do",
  dontLabel: "Don't",
  onScreen: "On this product's own screen",
  keptScreen: "as it is",
  brokenScreen: "with this rule broken",
  noExamples: "No rule the ledger holds has an example in this book yet.",
  examples: {
    "color-contrast": {
      title: "Text stands out from what it sits on",
      why: "Below the ratio the conformance level asks, people with low vision, or on a bright screen, cannot read it.",
      label: "Save",
    },
    "type-scale-values": {
      title: "Every size is a step of the type scale",
      why: "Sizes between the steps blur the order of importance, and each screen ends up with its own.",
      heading: "Monthly report",
      body: "Three items wait for a reply.",
      note: "Updated today",
    },
    "spacing-values": {
      title: "Every distance is a multiple of the spacing unit",
      why: "Distances off the unit make edges that almost line up, which reads as a mistake.",
    },
    "radius-value": {
      title: "One corner radius, the decided one",
      why: "Corners that differ from shape to shape make one product look like several.",
    },
    "target-size": {
      title: "A control is as large as a finger and a pointer need",
      why: "A control below the target size the conformance level asks is missed, and the wrong one is pressed.",
      label: "Remove",
    },
    "error-copy": {
      title: "An error says what happened, then what to do",
      why: "A message that only says something went wrong leaves the person nothing to do but try the same again.",
      doText: "The item could not be saved. Check the connection, then save again.",
      dontText: "Error.",
    },
    "notification-channel": {
      title: "A result is told in the product's own place for it",
      why: "The browser's own dialog stops everything, cannot be styled, and reads like a warning from the browser itself.",
      doText: "The item was saved.",
      dontText: "localhost says: Saved",
      ok: "OK",
    },
  },
};

function ratio(text, ground) {
  const a = parseColor(String(text ?? ""));
  const b = parseColor(String(ground ?? ""));
  // A colour with transparency sits on whatever is under it: no single ratio can be given.
  if (!a || !b || /\//.test(String(text)) || /\//.test(String(ground))) return null;
  return Number(contrast(a, b).toFixed(2));
}

// Everything the book says, as data. Read from the repository and from nothing else, so the same
// state of the repository gives the same facts.
export function collectFacts(target) {
  const read = (file) =>
    existsSync(path.join(target, file)) ? readFileSync(path.join(target, file), "utf8") : null;
  const json = (file) => {
    try {
      return JSON.parse(read(file) ?? "null");
    } catch {
      return null;
    }
  };
  const theme = json("design/theme.json") ?? {};
  const stylesheet = theme.stylesheet ?? findStylesheet(target) ?? DEFAULT_STYLESHEET;
  const styles = loadStyles(target, stylesheet);
  const tokens = json(TOKENS) ?? {};
  const level = theme.inputs?.conformanceLevel ?? null;
  const min = THRESHOLDS[level]?.text ?? null;
  const value = (name) => resolve(styles, ":root", name)?.value ?? null;

  const colors = Object.entries(tokens.color ?? {}).map(([name, token]) => ({
    name,
    light: tokenCss(token),
    dark: token.$extensions?.["design-assembly"]?.dark ?? tokenCss(token),
  }));
  const color = (name) => colors.find((item) => item.name === name);
  // The pairs the gate itself checks, so the book can say which ratios are held and which are
  // only measured here. A pair the gate names while it waits on the owner is not held, in either
  // mode, until the owner answers.
  const named = (check) =>
    `${check.foreground.replace(/^--/, "")} on ${check.background.replace(/^--/, "")}`;
  const contrastChecks = theme.checks?.["color-contrast"] ?? [];
  const waiting = contrastChecks.filter((check) => check.waits).map(named);
  const heldPairs = contrastChecks.map(named).filter((pair) => !waiting.includes(pair));
  const pair = (text, ground) => {
    const a = color(text);
    const b = color(ground);
    if (!a || !b) return null;
    return {
      text,
      ground,
      light: ratio(a.light, b.light),
      dark: ratio(a.dark, b.dark),
      held: heldPairs.includes(`${text} on ${ground}`),
    };
  };
  const pairs = [
    pair("foreground", "background"),
    ...colors
      .filter((item) => color(`${item.name}-foreground`))
      .map((item) => pair(`${item.name}-foreground`, item.name)),
    pair("muted-foreground", "background"),
    pair("primary", "background"),
    pair("destructive", "background"),
  ].filter(Boolean);

  let source = null;
  if (theme.inputs?.sourceColor && level) {
    try {
      const built = buildTheme(theme.inputs, styles.css, {
        sources: readFontSources(target),
        stylesheet,
      });
      source = {
        color: theme.inputs.sourceColor,
        moved: Object.fromEntries(
          built.modes.map((mode) => [mode.selector === ":root" ? "light" : "dark", mode.adjusted]),
        ),
      };
    } catch {
      source = { color: theme.inputs.sourceColor, moved: null };
    }
  }

  const type = Object.entries(tokens.text ?? {}).map(([step, token]) => {
    const size = toPx(token.$value);
    const leading = toRatio(value(`--text-${step}--line-height`));
    return {
      step,
      size: token.$value,
      px: size,
      line: size && leading ? Math.round(size * leading) : null,
    };
  });
  const unit = toPx(value("--spacing"));

  const audited = audit(target);
  const core = audited.decisions.filter((decision) => decision.core);
  const pages = readPages(target);
  // What the page of a kind says after its front matter: its words, kept as written.
  const bodyOf = (file) =>
    (pages[file] ?? "").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
  const kinds = readKinds(pages).map((kind) => ({
    name: kind.name,
    task: kind.task,
    reference: kind.reference,
    body: bodyOf(kind.file),
  }));
  // A plus after the revision says the repository had changes not yet committed when it was read.
  const origin = originOf(target);
  return {
    name: origin.name,
    revision: origin.revision,
    level,
    threshold: min,
    stylesheet,
    colors,
    pairs,
    palette: TONES.map((tone) => ({ tone, color: value(`--palette-primary-${tone}`) })).filter(
      (entry) => entry.color,
    ),
    source,
    font: /var\(/.test(value("--font-sans") ?? "var(") ? null : value("--font-sans"),
    fonts: fontFacts(target, styles, stylesheet),
    type,
    radius: Object.entries(tokens.radius ?? {}).map(([step, token]) => ({
      step,
      size: token.$value,
      px: toPx(token.$value),
    })),
    spacing: unit,
    target: theme.checks?.["target-size"]?.[0]?.min ?? null,
    coverage: audited.coverage,
    unconfirmed: core
      .filter((d) => d.state === "recorded" && /has not (confirmed|reviewed)/.test(d.note ?? ""))
      .map((d) => d.id),
    tiers: audited.tiers.map((tier) => ({ id: tier.id, state: tier.state })),
    open: core
      .filter((d) => !["held", "claimed", "recorded"].includes(d.state))
      .map((d) => ({ id: d.id, question: d.question })),
    slips: audited.slips,
    components: (json(COMPONENTS)?.components ?? []).map((entry) => ({
      name: entry.name,
      file: entry.file,
      variants: entry.variants ?? [],
      control: entry.control === true,
      min_height: entry.min_height ?? null,
    })),
    kinds,
    // The screen list of the application, or, where it keeps none, its ledger of screens.
    screens: screenFiles(
      read(REGISTRY) ?? "",
      readSources(target),
      read(REGISTRY) === null ? ledgerText(target) : null,
    ).map((screen) => ({
      path: screen.path,
      file: screen.file,
      states: screen.states,
    })),
    widths: json(SIZES_FILE)?.widths ?? [],
    // The rules with a do and a don't that the ledger holds.
    rules: audited.decisions
      .filter((decision) => decision.in_ledger && EXAMPLE_RULES.includes(decision.id))
      .map((decision) => decision.id),
    // The mark and the icon set, as their rows of the sources ledger say them: only a repository
    // with a row of either kind has this key, and its book a page of brand assets (spec 0017).
    ...brandOf(target),
  };
}

const brandOf = (target) => {
  const brand = brandAssets(target);
  return brand === null ? {} : { brand };
};

// The media type a page shows a file of the mark as, by its ending.
const IMAGE_TYPES = {
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  ico: "image/x-icon",
};

// The pictures of the mark, by file: each file the facts name, read from the repository as it is
// and put in the page whole. The facts never hold them; a file that cannot be read has none.
export function markPictures(target, facts) {
  const pictures = {};
  for (const mark of facts.brand?.marks ?? []) {
    for (const entry of mark.files) {
      const type = IMAGE_TYPES[path.extname(entry.file).slice(1).toLowerCase()];
      if (!type) continue;
      try {
        const bytes = readFileSync(path.join(target, entry.file));
        pictures[entry.file] = `data:${type};base64,${bytes.toString("base64")}`;
      } catch {
        // No picture: the page says the file cannot be read.
      }
    }
  }
  return pictures;
}

// Pairs of text and ground that do not reach the contrast ratio of the conformance level. The
// book shows them as they are; a person decides what to do about each.
export function belowThreshold(facts) {
  if (facts.threshold === null) return [];
  // Only the pairs the colour sheet draws: a pair made up from two names that the product never
  // sets on each other would be a note about nothing.
  const shown = (pair) =>
    (SURFACES.includes(pair.ground) &&
      pair.text === (pair.ground === "background" ? "foreground" : `${pair.ground}-foreground`)) ||
    (pair.ground === "background" &&
      ["muted-foreground", "primary", "destructive"].includes(pair.text));
  return facts.pairs
    .filter(shown)
    .flatMap((pair) =>
      ["light", "dark"]
        .filter((mode) => pair[mode] !== null && pair[mode] < facts.threshold)
        .map(
          (mode) =>
            `${pair.text} on ${pair.ground} reaches ${pair[mode].toFixed(2)}:1 in ${mode}, below the ${facts.threshold}:1 the conformance level asks${pair.held ? "" : ". No check holds this pair"}`,
        ),
    );
}

// ---- pages -------------------------------------------------------------------------------------

const sheet = (number, eyebrow, question, lede, body) => `
<section class="sheet">
  <header class="sheet-head">
    <p class="eyebrow"><span>${String(number).padStart(2, "0")}</span>${escape(eyebrow)}</p>
    <h2>${escape(question)}</h2>
    <p class="lede">${escape(lede)}</p>
  </header>
  ${body}
</section>`;

function cover(facts, w) {
  const c = facts.coverage;
  const confirmed = c.recorded - facts.unconfirmed.length;
  const parts = [
    ["held", c.held],
    ["claimed", c.claimed],
    ["recorded", confirmed],
    ["unconfirmed", facts.unconfirmed.length],
    ["open", c.core - c.answered],
  ].filter(([, count]) => count > 0);
  const bar = parts
    .map(([name, count]) => `<i class="seg ${name}" style="flex:${count}" title="${count}"></i>`)
    .join("");
  const stat = (count, label, name) =>
    `<div class="stat"><b>${count}</b><span><i class="key ${name}"></i>${escape(label)}</span></div>`;
  const tiers = facts.tiers
    .map(
      (tier) =>
        `<li class="${tier.state}"><span>${escape(tier.id.replaceAll("-", " "))}</span><em>${escape(w.tierStates[tier.state] ?? tier.state)}</em></li>`,
    )
    .join("");
  const open =
    facts.open.length > 0
      ? `<ul class="plain">${facts.open.map((item) => `<li>${escape(w.questions?.[item.id] ?? item.question)}</li>`).join("")}</ul>`
      : `<p>${escape(w.nothingOpen)}</p>`;
  return `
<section class="sheet cover">
  <p class="eyebrow">${escape(w.title)}${facts.revision ? ` · ${escape(w.revision)} ${escape(facts.revision)}` : ""}</p>
  <h1>${escape(facts.name)}</h1>
  <p class="lede">${escape(w.lede)}</p>
  <div class="cover-grid">
    <div>
      <h3>${escape(w.decisions)}</h3>
      <p class="big"><b>${c.answered}</b><span>/ ${c.core}</span></p>
      <p class="muted">${escape(w.decisionsLede)}</p>
      <div class="bar">${bar}</div>
      <div class="stats">
        ${stat(c.held, w.held, "held")}
        ${stat(c.claimed, w.claimed, "claimed")}
        ${stat(c.recorded, w.recorded, "recorded")}
      </div>
      ${facts.unconfirmed.length > 0 ? `<p class="note"><i class="key unconfirmed"></i><b>${facts.unconfirmed.length}</b> ${escape(w.unconfirmed)}</p>` : ""}
    </div>
    <div>
      <h3>${escape(w.tiers)}</h3>
      <ol class="tiers">${tiers}</ol>
      <h3>${escape(w.stillOpen)}</h3>
      ${open}
    </div>
  </div>
</section>`;
}

function colorSheet(facts, w, audience) {
  const color = (name) => facts.colors.find((item) => item.name === name);
  const pairOf = (text, ground) =>
    facts.pairs.find((item) => item.text === text && item.ground === ground);
  const badge = (value, held) => {
    if (value === null) return `<span class="ratio">${escape(w.notRead)}</span>`;
    const below = facts.threshold !== null && value < facts.threshold;
    return `<span class="ratio${below ? " below" : ""}">${value.toFixed(2)}:1${below ? ` · ${escape(w.needs)} ${facts.threshold}:1` : ""}${held && audience === "builder" ? ` · ${escape(w.heldTag)}` : ""}</span>`;
  };
  const ground = (mode) => {
    const of = (name) => color(name)?.[mode];
    const tiles = SURFACES.filter((name) => color(name))
      .map((name) => {
        const text = name === "background" ? "foreground" : `${name}-foreground`;
        const found = pairOf(text, name);
        return `<div class="tile" style="background:${escape(of(name))};color:${escape(of(text) ?? of("foreground"))};border-color:${escape(of("border"))}">
          <b>Aa</b><span>${escape(name)}</span>${found ? badge(found[mode], found.held) : ""}
          ${audience === "builder" ? `<code>${escape(of(name))}</code>` : ""}
        </div>`;
      })
      .join("");
    const texts = [
      ["muted-foreground", "background"],
      ["primary", "background"],
      ["destructive", "background"],
    ]
      .map(([text, base]) => [text, pairOf(text, base)])
      .filter(([, found]) => found)
      .map(
        ([text, found]) =>
          `<li><b style="color:${escape(of(text))}">Aa ${escape(text)}</b>${badge(found[mode], found.held)}</li>`,
      )
      .join("");
    const lines = LINES.filter((name) => color(name))
      .map(
        (name) =>
          `<span class="line" style="border-color:${escape(of(name))}">${escape(name)}</span>`,
      )
      .join("");
    return `<div class="ground" style="background:${escape(of("background"))};color:${escape(of("foreground"))};border-color:${escape(of("border"))}">
      <p class="eyebrow" style="color:${escape(of("muted-foreground"))}">${escape(w[mode])}</p>
      <div class="tiles">${tiles}</div>
      <h4 style="color:${escape(of("muted-foreground"))}">${escape(w.textOnGround)}</h4>
      <ul class="texts">${texts}</ul>
      <h4 style="color:${escape(of("muted-foreground"))}">${escape(w.lines)}</h4>
      <div class="lines">${lines}</div>
    </div>`;
  };
  const source = facts.source
    ? `<div class="source">
        <span class="chip" style="background:${escape(facts.source.color)}"></span>
        <div><b>${escape(w.source)}</b> <code>${escape(facts.source.color)}</code>
        ${(facts.source.moved ? ["light", "dark"] : [])
          .map(
            (mode) =>
              `<p><span class="chip small" style="background:${escape(color("primary")?.[mode])}"></span>${escape(w[mode])}: ${escape(facts.source.moved[mode] ? w.sourceMoved : w.sourceKept)}</p>`,
          )
          .join("")}</div>
      </div>`
    : "";
  const palette =
    facts.palette.length > 0
      ? `<h3>${escape(w.palette)}</h3><div class="palette">${facts.palette
          .map(
            (entry) =>
              `<span${entry.tone >= 60 ? ' class="pale"' : ""} style="background:${escape(entry.color)}"><em>${entry.tone}</em></span>`,
          )
          .join("")}</div>`
      : "";
  const featured = new Set([...SURFACES, ...LINES, "foreground", "destructive"]);
  const rest = facts.colors.filter(
    (item) => !featured.has(item.name) && !featured.has(item.name.replace(/-foreground$/, "")),
  );
  const others =
    audience === "builder" && rest.length > 0
      ? `<h3>${escape(w.otherRoles)}</h3><div class="others">${rest
          .map(
            (item) =>
              `<span><i style="background:${escape(item.light)}"></i><i style="background:${escape(item.dark)}"></i>${escape(item.name)}</span>`,
          )
          .join("")}</div>`
      : "";
  return sheet(
    1,
    w.colorTitle,
    w.colorQuestion,
    w.colorLede,
    `${source}<div class="grounds">${ground("light")}${ground("dark")}</div>${palette}${others}`,
  );
}

function typeSheet(facts, w) {
  const steps = [...facts.type]
    .reverse()
    .map(
      (step) =>
        `<li><span class="meta">text-${escape(step.step)}<em>${step.px ?? "?"} / ${step.line ?? "?"} px</em></span><span class="specimen" style="font-size:${escape(step.size)};line-height:${step.line && step.px ? (step.line / step.px).toFixed(3) : 1.3}">${escape(w.sample)}</span></li>`,
    )
    .join("");
  const radius = facts.radius
    .map(
      (step) =>
        `<div><i style="border-radius:${escape(step.size)}"></i><b>${escape(step.step)}</b><em>${step.px ?? "?"} px</em></div>`,
    )
    .join("");
  const spacing = facts.spacing
    ? `<h3>${escape(w.spacing)}</h3><div class="spacing">${SPACING_STEPS.map(
        (step) =>
          `<div><i style="width:${step * facts.spacing}px"></i><b>${step}</b><em>${step * facts.spacing} px</em></div>`,
      ).join(
        "",
      )}</div><p class="muted">1 ${escape(w.unit)} = ${facts.spacing} px. ${escape(w.spacingNote)}</p>`
    : "";
  const target = facts.target
    ? `<h3>${escape(w.target)}</h3><div class="target"><i style="width:${facts.target}px;height:${facts.target}px"></i><em>${facts.target} px</em></div>`
    : "";
  return sheet(
    2,
    w.typeTitle,
    w.typeQuestion,
    w.typeLede,
    `<div class="two">
      <div>
        <h3>${escape(w.typeScale)}</h3>
        <ol class="type">${steps}</ol>
        ${fontLines(facts, w)}
        ${facts.font ? `<p class="muted">${escape(w.fontStack)}: <code>${escape(facts.font)}</code> · ${escape(w.fontNote)}</p>` : ""}
      </div>
      <div>
        <h3>${escape(w.radius)}</h3>
        <div class="radii">${radius}</div>
        ${spacing}
        ${target}
      </div>
    </div>`,
  );
}

// A line of a table, and its cells: the outer pipes dropped, an escaped pipe kept in its cell.
const isRow = (line) => /^\s*\|.*\|\s*$/.test(line);
const cells = (line) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));

// A page's own words as markup: headings, paragraphs, lists, tables, code. Nothing else is
// understood, and everything is written as text.
export function renderWords(markdown, { code = true } = {}) {
  const inline = (text) =>
    escape(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const out = [];
  const lines = markdown.split(/\r?\n/);
  let paragraph = [];
  let list = null;
  const flush = () => {
    if (paragraph.length > 0) out.push(`<p>${inline(paragraph.join(" "))}</p>`);
    paragraph = [];
    if (list) {
      out.push(
        `<${list.tag}>${list.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${list.tag}>`,
      );
    }
    list = null;
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush();
      const block = [];
      for (i += 1; i < lines.length && !/^```/.test(lines[i]); i += 1) block.push(lines[i]);
      if (code) out.push(`<pre>${escape(block.join("\n"))}</pre>`);
      continue;
    }
    // A table: a row of cells between pipes, then a line of dashes under it.
    if (
      isRow(line) &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[i + 1] ?? "")
    ) {
      flush();
      const head = cells(line);
      const body = [];
      for (i += 2; i < lines.length && isRow(lines[i]); i += 1) body.push(cells(lines[i]));
      i -= 1;
      const row = (items, tag) =>
        `<tr>${items.map((cell) => `<${tag}>${inline(cell)}</${tag}>`).join("")}</tr>`;
      out.push(
        `<table><thead>${row(head, "th")}</thead><tbody>${body.map((items) => row(items, "td")).join("")}</tbody></table>`,
      );
      continue;
    }
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    const item = /^\s*(?:(\d+)\.|[-*])\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      out.push(`<h4>${inline(heading[1])}</h4>`);
    } else if (item) {
      const tag = item[1] ? "ol" : "ul";
      if (paragraph.length > 0 || (list && list.tag !== tag)) flush();
      list ??= { tag, items: [] };
      list.items.push(item[2]);
    } else if (line.trim() === "") flush();
    else if (list && /^\s+\S/.test(line)) list.items[list.items.length - 1] += ` ${line.trim()}`;
    else {
      if (list) flush();
      paragraph.push(line.trim());
    }
  }
  flush();
  return out.join("\n");
}

// A section that holds code is for the person who builds: left out for a client.
function forClient(markdown) {
  return markdown
    .split(/\n(?=#{1,6}\s)/)
    .filter((section) => !/^```/m.test(section))
    .join("\n");
}

// The page the components are drawn on: served by the stage while it is open, and nowhere in the
// repository. It loads a component from the repository's own source and draws it once per option,
// each in its own root, so one that cannot stand alone fails by itself.
const HARNESS = "/@design-assembly/harness.js";
// The source adapter draws a component and the build adapter loads one; the rest of the page is
// the same for every repository.
const { build, source } = stageAdapters;
const HARNESS_CODE = `${source.harness(build.importExpression("address"))}
const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
window.__designAssembly = {
  async draw(items) {
    document.querySelectorAll("body > *").forEach((node) => { node.style.display = "none"; });
    const stage = document.createElement("div");
    stage.style.cssText = "padding:24px;display:flex;flex-direction:column;gap:24px;width:760px";
    document.body.append(stage);
    const report = {};
    for (const item of items) {
      let module = null;
      try { module = await load("/" + item.file); } catch { module = null; }
      const Component = module ? module[item.name] : null;
      const block = document.createElement("div");
      block.dataset.daItem = item.id;
      block.style.cssText = "display:flex;flex-direction:column;gap:18px;padding:6px";
      stage.append(block);
      const failed = [];
      let drawn = 0;
      for (const row of item.rows) {
        const line = document.createElement("div");
        line.style.cssText = "display:flex;flex-wrap:wrap;align-items:flex-end;gap:18px 24px";
        block.append(line);
        for (const cell of row.cells) {
          const box = document.createElement("div");
          box.style.cssText = "display:flex;flex-direction:column;align-items:flex-start;gap:6px";
          const slot = document.createElement("div");
          const caption = document.createElement("span");
          caption.textContent = cell.label;
          caption.style.cssText = "font:11px ui-monospace,SFMono-Regular,Menlo,monospace;opacity:0.6";
          box.append(slot, caption);
          line.append(box);
          const attempt = async (text) => {
            if (!Component) return false;
            const unmount = mount(slot, Component, cell.props, text);
            await frames();
            const size = slot.getBoundingClientRect();
            const shown = slot.childElementCount > 0 && size.width > 0 && size.height > 0;
            if (!shown) unmount();
            return shown;
          };
          // With its text first; an element that takes none, such as a field, without.
          if ((await attempt(cell.text)) || (await attempt(undefined))) drawn += 1;
          else {
            failed.push(cell.label);
            box.remove();
          }
        }
      }
      if (drawn === 0) block.remove();
      report[item.id] = { drawn, failed };
    }
    await frames();
    return report;
  },
};
`;

// What of a component is drawn: one row per thing it can vary by, every other one at its default.
// A component with nothing to vary by is drawn once. Only a component that can vary, or that a
// person operates, is drawn alone: the rest are parts, and are seen where they are used.
export function componentItems(components) {
  return components
    .filter((entry) => (entry.variants ?? []).length > 0 || entry.control)
    .map((entry) => {
      const axes = {};
      for (const option of entry.variants ?? []) {
        const at = option.indexOf("=");
        (axes[option.slice(0, at)] ??= []).push(option.slice(at + 1));
      }
      const rows = Object.entries(axes).map(([axis, values]) => ({
        axis,
        cells: values.map((value) => ({
          label: `${axis}=${value}`,
          props: { [axis]: value },
          // A size made for an icon is given a mark, not a word that would not fit it.
          text: /^icon/.test(value) ? "+" : value,
        })),
      }));
      if (rows.length === 0) {
        rows.push({ axis: null, cells: [{ label: entry.name, props: {}, text: entry.name }] });
      }
      return { id: `${entry.file}|${entry.name}`, file: entry.file, name: entry.name, rows };
    });
}

async function drawComponents(stage, facts) {
  const items = componentItems(facts.components);
  const images = {};
  if (items.length === 0) return { images, report: {} };
  const context = await stage.browser.newContext({
    viewport: { width: 860, height: 700 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  // Any page of the application carries its stylesheet: the first screen will do.
  await page.goto(`${stage.origin}${facts.screens[0]?.path ?? "/"}`, { waitUntil: "networkidle" });
  await page.addScriptTag({ type: "module", url: `${stage.origin}${HARNESS}` });
  await page.waitForFunction("Boolean(window.__designAssembly)", null, { timeout: 8000 });
  const report = await page.evaluate(
    `window.__designAssembly.draw(${JSON.stringify(items).replaceAll("<", "\\u003c")})`,
  );
  for (const item of items.filter((entry) => report[entry.id]?.drawn > 0)) {
    const picture = await page.locator(`[data-da-item="${item.id}"]`).screenshot();
    images[item.id] = `data:image/png;base64,${picture.toString("base64")}`;
  }
  await context.close();
  return { images, report };
}

function componentsSheet(facts, w, audience, drawn) {
  const items = componentItems(facts.components);
  const pictures = drawn?.components?.images ?? {};
  const report = drawn?.components?.report ?? {};
  const shown = items
    .filter((item) => pictures[item.id])
    .map((item) => {
      const entry = facts.components.find((c) => `${c.file}|${c.name}` === item.id);
      const failed = report[item.id]?.failed ?? [];
      const axes = item.rows
        .filter((row) => row.axis)
        .map((row) => `${row.axis} × ${row.cells.length}`);
      return `<article class="component">
        <div>
          <h3 class="component-name">${escape(item.name)}</h3>
          <p class="muted">${escape(axes.join(" · "))}${entry?.min_height ? `${axes.length > 0 ? " · " : ""}${escape(w.atLeast)} ${escape(entry.min_height)}` : ""}</p>
          ${audience === "builder" ? `<p class="muted"><code>${escape(item.file)}</code></p>` : ""}
          ${failed.length > 0 ? `<p class="muted">${escape(w.notAlone)}: ${escape(failed.join(", "))}</p>` : ""}
        </div>
        <figure><img src="${pictures[item.id]}" alt="${escape(item.name)}" /></figure>
      </article>`;
    })
    .join("");
  // Everything else, by the file it lives in: parts of something larger, seen on the screens.
  const alone = new Set(items.filter((item) => pictures[item.id]).map((item) => item.id));
  const families = new Map();
  for (const entry of facts.components) {
    const family = families.get(entry.file) ?? { lead: entry.name, parts: [] };
    if (!alone.has(`${entry.file}|${entry.name}`) && entry.name !== family.lead) {
      family.parts.push(entry.name);
    }
    families.set(entry.file, family);
  }
  // A family is listed when something of it is not drawn above: its parts, or the whole of it.
  const parts = [...families.entries()]
    .filter(([file, family]) => family.parts.length > 0 || !alone.has(`${file}|${family.lead}`))
    .map(
      ([, family]) =>
        `<li><b>${escape(family.lead)}</b>${family.parts.length > 0 ? ` <span>${escape(family.parts.join(" · "))}</span>` : ""}</li>`,
    )
    .join("");
  const none = drawn?.components ? "" : `<p class="note">${escape(w.noPictures)}</p>`;
  return sheet(
    3,
    w.componentsTitle,
    w.componentsQuestion,
    w.componentsLede,
    `${none}${shown}${parts ? `<h3>${escape(shown ? w.partsTitle : w.listedTitle)}</h3><p class="muted">${escape(shown ? w.partsLede : w.listedLede)}</p><ul class="parts">${parts}</ul>` : ""}`,
  );
}

function kindsSheet(facts, w, audience, drawn) {
  const wide = facts.widths.length > 0 ? Math.max(...facts.widths) : 1440;
  const kinds = facts.kinds
    .map((kind) => {
      const screen = facts.screens.find((item) => item.file === kind.reference);
      const state = screen?.states[0];
      const image = screen ? drawn?.images?.[`${screen.path}|${state}|${wide}`] : null;
      const where = `${escape(screen ? w.referenceScreen : w.runningSample)}${screen ? ` · <code>${escape(screen.path)}</code>` : ""}${audience === "builder" ? ` · <code>${escape(kind.reference)}</code>` : ""}`;
      const picture = image
        ? `<figure><img src="${image}" alt="${escape(`${kind.name}, ${w.referenceScreen}`)}" /><figcaption>${where}</figcaption></figure>`
        : `<p class="muted">${where}</p>`;
      const body = audience === "builder" ? kind.body : forClient(kind.body);
      return `<article class="kind-sheet">
        <div>
          <p class="eyebrow">${escape(w.kind)}</p>
          <h3 class="kind-name">${escape(kind.name)}</h3>
          <p class="task"><span>${escape(w.task)}</span>${escape(kind.task)}</p>
          ${picture}
        </div>
        <div class="words">${renderWords(body, { code: audience === "builder" })}</div>
      </article>`;
    })
    .join("");
  return sheet(
    4,
    w.kindsTitle,
    w.kindsQuestion,
    w.kindsLede,
    kinds || `<p class="note">${escape(w.noKinds)}</p>`,
  );
}

// One step that reaches a state, in the book's words: press a button, type into a field, or open
// the cell of a data grid under a column, in a row.
export function stepWords(w, step) {
  if (step && "press" in step) return `${escape(w.press)} «${escape(step.press)}»`;
  if (step && "fill" in step) return `${escape(w.fill)} «${escape(step.fill)}»`;
  if (step?.cell) {
    return `${escape(w.cell ?? WORDS.cell)} «${escape(step.cell.column)}» · «${escape(step.cell.row)}»`;
  }
  return escape(JSON.stringify(step));
}

// The states of a screen as a tree: a state hangs under the state its own steps pass through.
// A state reached without any step is where the data alone leads.
export function pathsOf(screen, how) {
  const states = screen.states.map((name) => ({
    name,
    scenario: how?.[`${screen.path}|${name}`]?.scenario ?? null,
    steps: how?.[`${screen.path}|${name}`]?.steps ?? [],
  }));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const nodes = new Map();
  const roots = [];
  for (const state of [...states].sort((a, b) => a.steps.length - b.steps.length)) {
    let parent = null;
    for (let cut = state.steps.length - 1; cut >= 1 && !parent; cut -= 1) {
      const prefix = state.steps.slice(0, cut);
      parent =
        states.find((other) => other.scenario === state.scenario && same(other.steps, prefix)) ??
        states.find((other) => other.scenario === null && same(other.steps, prefix)) ??
        null;
    }
    const node = {
      name: state.name,
      scenario: state.scenario,
      edge: state.steps.slice(parent ? parent.steps.length : 0),
      children: [],
    };
    nodes.set(state.name, node);
    if (parent) nodes.get(parent.name).children.push(node);
    else roots.push(node);
  }
  // Keep the order the repository lists its states in.
  const order = (list) => {
    list.sort((a, b) => screen.states.indexOf(a.name) - screen.states.indexOf(b.name));
    list.forEach((node) => order(node.children));
    return list;
  };
  return order(roots);
}

function pathsSheet(facts, w, audience, drawn) {
  if (!drawn?.how) {
    return sheet(
      5,
      w.pathsTitle,
      w.pathsQuestion,
      w.pathsLede,
      `<p class="note">${escape(w.noPaths)}</p>`,
    );
  }
  const narrow = facts.widths.length > 0 ? Math.min(...facts.widths) : 1440;
  const label = (node) => {
    const steps = node.edge.map((step) => stepWords(w, step));
    return steps.join("<br />");
  };
  const node = (screen, item) => {
    const image = drawn.images?.[`${screen.path}|${item.name}|${narrow}`];
    return `<div class="node">${image ? `<img src="${image}" alt="${escape(item.name)}" />` : ""}<b>${escape(item.name)}</b>${item.scenario && audience === "builder" ? `<code>${escape(item.scenario)}</code>` : ""}</div>`;
  };
  const branch = (screen, item) => {
    const kids = item.children.map((child) => branch(screen, child)).join("");
    return `<div class="kid"><span class="edge">${label(item)}</span><div class="branch">
      ${node(screen, item)}
      ${kids ? `<div class="kids">${kids}</div>` : ""}
    </div></div>`;
  };
  const maps = facts.screens
    .map((screen) => {
      const roots = pathsOf(screen, drawn.how);
      // Where the data alone leads, side by side; then one row per action, read left to right.
      const alone = roots.filter((item) => item.edge.length === 0);
      const acted = roots.filter((item) => item.edge.length > 0);
      return `<div class="map">
        <h3>${escape(w.opens)} <code>${escape(screen.path)}</code> · ${escape(w.whenData)}</h3>
        <div class="strip">${alone.map((item) => node(screen, item)).join("")}</div>
        ${acted.length > 0 ? `<h3>${escape(w.afterAction)}</h3><div class="rows">${acted.map((item) => branch(screen, item)).join("")}</div>` : ""}
      </div>`;
    })
    .join("");
  return sheet(5, w.pathsTitle, w.pathsQuestion, w.pathsLede, maps);
}

function statesSheet(facts, w, audience, drawn) {
  const widths = facts.widths.length > 0 ? facts.widths : [1440];
  const narrow = Math.min(...widths);
  const wide = Math.max(...widths);
  const screens = facts.screens
    .map((screen) => {
      const states = screen.states
        .map((name) => {
          const how = drawn?.how?.[`${screen.path}|${name}`];
          const steps = how
            ? [
                ...(how.scenario && audience === "builder"
                  ? [`${w.scenario} <code>${escape(how.scenario)}</code>`]
                  : []),
                ...how.steps.map((step) => stepWords(w, step)),
              ]
            : [];
          const picture = (width, cls) => {
            const image = drawn?.images?.[`${screen.path}|${name}|${width}`];
            return image
              ? `<figure class="${cls}"><img src="${image}" alt="${escape(`${screen.path} ${name}, ${width}px`)}" /><figcaption>${width} px</figcaption></figure>`
              : "";
          };
          return `<article class="state">
            <div class="state-head">
              <h4>${escape(name)}</h4>
              <p class="muted">${escape(w.reached)}: ${steps.length > 0 ? steps.join(" → ") : escape(w.opens)}</p>
              ${narrow !== wide ? picture(narrow, "narrow") : ""}
            </div>
            ${picture(wide, "wide")}
          </article>`;
        })
        .join("");
      return `<div class="screen"><h3><code>${escape(screen.path)}</code></h3>${states}</div>`;
    })
    .join("");
  const none = drawn?.images ? "" : `<p class="note">${escape(w.noPictures)}</p>`;
  return sheet(
    6,
    w.statesTitle,
    w.statesQuestion,
    // The widths are the repository's own list. Where it keeps none this book can read, say so:
    // a width nobody listed is never printed.
    facts.widths.length > 0
      ? `${w.statesLede} ${facts.widths.map((width) => `${width} px`).join(", ")}.`
      : w.noWidths,
    `${none}${screens}`,
  );
}

// A do and a don't for each rule the ledger holds that has a picture: the small examples, and the
// product's own screen beside it broken where it could be drawn.
function examplesSheet(facts, w, drawn) {
  const pairs = examplePairs(facts, w);
  if (pairs.length === 0) {
    return sheet(
      7,
      w.examplesTitle,
      w.examplesQuestion,
      w.examplesLede,
      `<p class="note">${escape(w.noExamples)}</p>`,
    );
  }
  const kept = drawn?.kept ?? null;
  const rows = pairs
    .map((pair) => {
      const broken = drawn?.broken?.[pair.rule];
      const screen =
        kept && broken
          ? `<div class="ex-screen"><p class="label">${escape(w.onScreen)}</p><div class="two"><figure class="kept"><img src="${kept}" alt="${escape(w.keptScreen)}" /><figcaption>${escape(w.doLabel)} · ${escape(w.keptScreen)}</figcaption></figure><figure class="broken" data-rule="${escape(pair.rule)}"><img src="${broken}" alt="${escape(w.brokenScreen)}" /><figcaption>${escape(w.dontLabel)} · ${escape(w.brokenScreen)}</figcaption></figure></div></div>`
          : "";
      return `<article class="example" data-rule="${escape(pair.rule)}">
        <h3>${escape(pair.title)}</h3>
        <p class="muted">${escape(pair.why)}</p>
        <div class="two">
          <div class="ex-do"><p class="label">${escape(w.doLabel)}</p>${pair.do}</div>
          <div class="ex-dont"><p class="label">${escape(w.dontLabel)}</p>${pair.dont}</div>
        </div>
        ${screen}
      </article>`;
    })
    .join("");
  return sheet(7, w.examplesTitle, w.examplesQuestion, w.examplesLede, rows);
}

// The page of brand assets: the mark by role and variant, each file drawn from its own bytes, and
// the icon set with what its row records. A repository with no row of either kind has no page.
function brandSheet(facts, w, pictures, number) {
  const brand = facts.brand;
  if (!brand) return "";
  // A licence no person wrote says where it came from: a rule, or the package that declared it.
  const licence = (said, from) =>
    said
      ? `${escape(w.fontLicence)}: ${escape(said)}${from ? ` (${escape(w.brandLicenceFrom)} ${escape(from)})` : ""}`
      : escape(w.fontNoLicence);
  const differs = (said) => (said ? ` · ${escape(w.fontDiffers)}: ${escape(said)}` : "");
  const marks =
    brand.marks.length === 0
      ? `<p>${escape(w.brandFloorText)}</p>`
      : brand.marks
          .map((mark) => {
            const files = mark.files
              .map((entry) => {
                const label = `${entry.role} · ${entry.variant}`;
                const picture = pictures?.[entry.file];
                return `<figure class="mark">${
                  picture
                    ? `<img src="${picture}" alt="${escape(label)}" />`
                    : `<p class="muted">${escape(w.brandUnread)}</p>`
                }<figcaption>${escape(label)}<br /><code>${escape(entry.file)}</code></figcaption></figure>`;
              })
              .join("");
            return `<h4>${escape(mark.title)}</h4><div class="marks">${files}</div>
        <p class="muted">${escape(w.brandRow)} <code>${escape(mark.row)}</code> · ${licence(mark.licence, mark.licence_from)}${differs(mark.differs)}</p>`;
          })
          .join("");
  const icons =
    brand.icons.length === 0
      ? `<p>${escape(w.brandNoIcons)}</p>`
      : brand.icons
          .map((set) => {
            const sizes =
              set.sizes.length > 0
                ? `${escape(w.brandSizes)} ${set.sizes.join(", ")} px`
                : escape(w.brandNoSizes);
            const stroke = set.stroke === null ? "" : ` · ${escape(w.brandStroke)} ${set.stroke}`;
            return `<h4>${escape(set.title)}</h4>
        <p>${sizes}${stroke}</p>
        <p class="muted">${escape(w.brandRow)} <code>${escape(set.row)}</code>${set.from ? ` · ${escape(w.brandPin)} ${escape(set.from)}` : ""} · ${licence(set.licence, set.licence_from)}${differs(set.differs)}</p>`;
          })
          .join("");
  return sheet(
    number,
    w.brandTitle,
    w.brandQuestion,
    w.brandLede,
    `<div class="two"><div><h3>${escape(w.brandMark)}</h3>${marks}</div><div><h3>${escape(w.brandIcons)}</h3>${icons}</div></div>`,
  );
}

function closing(w, audience, number = 8) {
  const commands =
    audience === "builder"
      ? `<h3>${escape(w.commands)}</h3><ul class="plain mono"><li>make check</li><li>make design-assembly</li><li>make design-rate</li><li>make design-tokens</li></ul>`
      : "";
  return sheet(
    number,
    w.closeTitle,
    w.closeTitle,
    w.closeLede,
    `<div class="two"><div><ul class="plain">${w.notShown.map((line) => `<li>${escape(line)}</li>`).join("")}</ul></div>
     <div><h3>${escape(w.staysTrue)}</h3><p>${escape(w.staysTrueText)}</p>${commands}</div></div>`,
  );
}

// The fonts the stylesheet names for running text and for headings, each with where it comes
// from: its row of the sources ledger where there is one, with what the row pins, its licence and
// whether the pin still holds; and what loads it, as the adapter of the build reads it. A family
// every device has is no font to name. Text and headings in one font are one entry.
function fontFacts(target, styles, stylesheet) {
  const { loads } = readLoads(target, styles.css, stylesheet);
  const rows = readFontSources(target);
  const found = [];
  declaredFonts(styles).forEach((variable, index) => {
    const first = firstFamily(expand(styles, ":root", `var(${variable})`));
    if (first.generic !== undefined) return;
    const key = first.variable ?? first.name.toLowerCase();
    const same = found.find((font) => font.key === key);
    if (same) {
      same.role = "text and headings";
      return;
    }
    const row = rows.find((item) =>
      first.variable ? item.variable === first.variable : item.family?.toLowerCase() === key,
    );
    const load = first.variable
      ? loads.find((item) => item.variable === first.variable)
      : loads.find((item) => item.family?.toLowerCase() === key);
    found.push({
      key,
      role: index === 0 ? "text" : "headings",
      family: first.name ?? row?.family ?? `var(${first.variable})`,
      row: row?.file ?? null,
      from: row?.from ?? null,
      licence: row?.licence ?? null,
      // How the row's pin differs from what the repository holds now, or null.
      differs: row?.drift[0] ?? null,
      // What loads it, as parts the words of the book are filled with; `by` is the adapter's
      // own sentence, for a load of a kind the words have no label for.
      loaded: load
        ? Object.fromEntries(
            (load.via ? ["via", "file", "specifier"] : ["by"])
              .filter((name) => load[name] !== undefined)
              .map((name) => [name, load[name]]),
          )
        : null,
    });
  });
  return found.map((font) =>
    Object.fromEntries(Object.entries(font).filter(([name]) => name !== "key")),
  );
}

// What loads a font, in the book's words: the label of its kind with the file and the package
// filled in as code, or the adapter's sentence where the kind has no label.
const LOAD_WORDS = { loader: "fontByLoader", "font-face": "fontByFace", package: "fontByPackage" };
function loadWords(loaded, w) {
  const label = w[LOAD_WORDS[loaded.via]];
  if (typeof label !== "string") return escape(loaded.by ?? "");
  const parts = { file: loaded.file, package: loaded.specifier };
  return label
    .split(/(\{(?:file|package)\})/)
    .map((piece) => {
      const name = /^\{(file|package)\}$/.exec(piece)?.[1];
      return name ? `<code>${escape(parts[name] ?? "?")}</code>` : escape(piece);
    })
    .join("");
}

// The lines of the type sheet that name each font and where it comes from.
function fontLines(facts, w) {
  return (facts.fonts ?? [])
    .map((font) => {
      const source = font.row
        ? `${escape(w.fontFrom)} ${escape(font.from ?? "?")} (<code>${escape(font.row)}</code>) · ${
            font.licence
              ? `${escape(w.fontLicence)}: ${escape(font.licence)}`
              : escape(w.fontNoLicence)
          }${font.differs ? ` · ${escape(w.fontDiffers)}: ${escape(font.differs)}` : ""}`
        : `${font.loaded ? `${escape(w.fontLoadedBy)} ${loadWords(font.loaded, w)}` : escape(w.fontNotLoaded)} · ${escape(w.fontNoRow)}`;
      return `<p class="muted">${escape(w.fontRoles[font.role] ?? font.role)}: <b>${escape(font.family)}</b> · ${source}</p>`;
    })
    .join("\n        ");
}

// The book as one page that needs nothing else: its pictures are inside it.
export function renderBook(
  facts,
  { audience = "client", words = {}, drawn = null, unable = null, marks = null } = {},
) {
  const w = {
    ...WORDS,
    ...words,
    tierStates: { ...WORDS.tierStates, ...words.tierStates },
    fontRoles: { ...WORDS.fontRoles, ...words.fontRoles },
    questions: { ...WORDS.questions, ...words.questions },
    // The words of each example, one rule at a time: a rule the repository's file names keeps
    // every word it leaves out.
    examples: Object.fromEntries(
      Object.entries(WORDS.examples).map(([rule, said]) => [
        rule,
        { ...said, ...words.examples?.[rule] },
      ]),
    ),
  };
  // `unable` is why nothing was drawn, when nothing was: the sheets then say that reason.
  w.noPictures =
    { screens: w.noPicturesScreens, stopped: w.noPicturesStopped }[unable] ?? w.noPictures;
  // The look the whole family of pages is set in, from the facts this book already holds.
  const look = {
    colors: Object.fromEntries(facts.colors.map((item) => [item.name, item.light])),
    radius: Object.fromEntries(facts.radius.map((step) => [step.step, step.size])),
    sizes: Object.fromEntries(facts.type.map((step) => [step.step, step.size])),
    font: facts.font,
  };
  // The facts never hold a picture: they are what a later check compares against the repository.
  const manifest = JSON.stringify(facts).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escape(w.title)} · ${escape(facts.name)}</title>
<style>
${familyStyles(look)}
  .bar { display: flex; gap: 3px; height: 14px; margin: 28px 0 20px; }
  .seg, .key { background: var(--accent); border-radius: 2px; }
  .seg.claimed, .key.claimed { background: color-mix(in oklab, var(--accent) 45%, var(--bg)); }
  .seg.recorded, .key.recorded { background: var(--fg); }
  .seg.unconfirmed, .key.unconfirmed { background: repeating-linear-gradient(135deg, var(--fg) 0 2px, transparent 2px 5px); outline: 1px solid var(--fg); outline-offset: -1px; }
  .seg.open { background: transparent; outline: 1px dashed var(--muted); outline-offset: -1px; }
  .key { display: inline-block; width: 10px; height: 10px; margin-right: 8px; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .stat b { display: block; font-size: var(--h2); font-weight: 620; line-height: 1.1; }
  .stat span { display: block; padding-left: 18px; text-indent: -18px; color: var(--muted); font-size: var(--xs); }
  .tiers { margin: 0; padding: 0; list-style: none; counter-reset: tier; }
  .tiers li { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-top: 1px solid var(--line); counter-increment: tier; }
  .tiers li span::before { content: counter(tier); display: inline-block; width: 24px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .tiers em { font-style: normal; color: var(--muted); text-align: right; }
  .tiers li.reached em { color: var(--accent); font-weight: 600; }
  .source { display: flex; gap: 16px; align-items: flex-start; margin-top: 40px; }
  .source p { margin: 6px 0 0; color: var(--muted); }
  .chip { display: inline-block; width: 56px; height: 56px; border-radius: var(--radius); flex: none; }
  .chip.small { width: 12px; height: 12px; border-radius: 3px; margin-right: 8px; vertical-align: -1px; }
  .grounds { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 32px; }
  .ground { padding: 24px; border: 1px solid; border-radius: calc(var(--radius) * 1.4); }
  .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .tile { display: flex; flex-direction: column; gap: 2px; min-height: 112px; padding: 12px; border: 1px solid; border-radius: var(--radius); }
  .tile b { font-size: var(--xl); font-weight: 600; margin-bottom: auto; }
  .tile span, .tile code { font-size: var(--xs); }
  .tile code { opacity: 0.75; }
  .ratio { font-variant-numeric: tabular-nums; opacity: 0.85; }
  .ratio.below { opacity: 1; font-weight: 700; text-decoration: underline wavy; }
  .texts { margin: 0; padding: 0; list-style: none; }
  .texts li { display: flex; justify-content: space-between; gap: 16px; padding: 6px 0; font-size: var(--xs); }
  .texts b { font-size: var(--sm); }
  .lines { display: flex; gap: 10px; flex-wrap: wrap; }
  .line { padding: 8px 14px; border: 2px solid; border-radius: var(--radius); font-size: var(--xs); }
  .palette { display: flex; border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line); }
  .palette span { flex: 1; height: 64px; position: relative; }
  .palette em { position: absolute; left: 6px; bottom: 4px; font: 10px ui-monospace, monospace; font-style: normal; color: #fff; }
  .palette span.pale em { color: #111; }
  .others { display: flex; flex-wrap: wrap; gap: 8px 20px; font-size: var(--xs); color: var(--muted); }
  .others i { display: inline-block; width: 12px; height: 12px; border: 1px solid var(--line); margin-right: 3px; vertical-align: -2px; }
  .type { margin: 0; padding: 0; list-style: none; }
  .type li { display: grid; grid-template-columns: 120px 1fr; gap: 16px; align-items: baseline; padding: 10px 0; border-top: 1px solid var(--line); }
  .type .meta { font-size: var(--xs); color: var(--muted); }
  .type .meta em { display: block; font-style: normal; font-variant-numeric: tabular-nums; }
  .type .specimen { overflow-wrap: anywhere; font-weight: 500; }
  .radii { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .radii i { display: block; height: 72px; border: 1.5px solid var(--fg); background: var(--surface); }
  .radii b, .spacing b { display: block; margin-top: 8px; font-size: var(--xs); }
  .radii em, .spacing em, .target em { font-style: normal; font-size: var(--xs); color: var(--muted); font-variant-numeric: tabular-nums; }
  .spacing { display: flex; align-items: flex-end; gap: 20px; flex-wrap: wrap; }
  .spacing i { display: block; height: 28px; background: var(--accent); border-radius: 2px; }
  .target { display: flex; align-items: center; gap: 12px; }
  .target i { display: block; border: 1.5px solid var(--fg); border-radius: 4px; }
  .component { display: grid; grid-template-columns: 220px 1fr; gap: 40px; align-items: start; padding: 28px 0; border-top: 1px solid var(--line); }
  .sheet-head + .component { margin-top: 40px; }
  .component-name { margin: 0; font-size: var(--xl); font-weight: 620; letter-spacing: -0.01em; text-transform: none; color: var(--fg); }
  .component figure img { width: auto; max-width: 100%; border: 0; border-radius: 0; }
  .parts { margin: 16px 0 0; padding: 0; list-style: none; columns: 2; column-gap: 56px; }
  .parts li { padding: 8px 0; border-top: 1px solid var(--line); break-inside: avoid; }
  .parts span { color: var(--muted); font-size: var(--xs); }
  .kind-sheet { display: grid; grid-template-columns: 1.25fr 1fr; gap: 64px; margin-top: 48px; }
  .kind-name { margin: 0; font-size: var(--h2); font-weight: 620; line-height: 1.1; letter-spacing: -0.01em; text-transform: none; color: var(--fg); }
  .task { margin: 16px 0 28px; font-size: var(--lg); line-height: 1.45; max-width: 44ch; }
  .task span { display: block; margin-bottom: 4px; font-size: var(--xs); letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
  .words { max-width: 60ch; }
  .words h4 { margin: 28px 0 8px; color: var(--muted); }
  .words h4:first-child { margin-top: 0; }
  .words p { margin: 0 0 10px; }
  .words ol, .words ul { margin: 0 0 10px; padding-left: 20px; }
  .words li { margin: 4px 0; }
  .words table { margin: 0 0 10px; border-collapse: collapse; }
  .words th, .words td { padding: 6px 10px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
  .words th { color: var(--muted); font-weight: 600; }
  .words pre { margin: 0 0 10px; padding: 12px 14px; overflow-x: auto; background: var(--surface); border-radius: var(--radius); font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .map { margin-top: 24px; }
  .strip { display: flex; flex-wrap: wrap; gap: 24px; }
  .rows { display: grid; grid-auto-flow: row dense; grid-template-columns: 1fr 1fr; gap: 32px 24px; align-items: center; overflow-x: auto; padding-bottom: 8px; }
  .rows > .kid:has(.kids) { grid-column: 1 / -1; }
  .branch { display: flex; align-items: center; }
  .kids { display: flex; flex-direction: column; gap: 20px; }
  .kid { display: flex; align-items: center; }
  .edge { position: relative; flex: none; width: 190px; padding: 0 44px 0 0; text-align: right; font-size: var(--xs); line-height: 1.35; color: var(--muted); }
  .rows > .kid > .edge { width: 170px; text-align: left; padding-right: 44px; color: var(--fg); }
  .edge::after { content: "→"; position: absolute; right: 14px; top: 50%; transform: translateY(-50%); color: var(--accent); font-size: var(--base); }
  .node { flex: none; width: 132px; text-align: center; }
  .node img { display: block; width: 100%; border: 1px solid var(--line); border-radius: calc(var(--radius) * 0.7); }
  .node b { display: block; margin-top: 6px; font: 600 var(--xs) ui-monospace, SFMono-Regular, Menlo, monospace; }
  .node code { display: block; font-size: 10px; color: var(--muted); }
  .screen > h3 { margin-top: 48px; }
  .state { display: grid; grid-template-columns: 248px 1fr; gap: 32px; padding: 28px 0; border-top: 1px solid var(--line); break-inside: avoid; }
  .state h4 { margin: 0; font: 600 var(--base) ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 0; text-transform: none; }
  figure { margin: 0; }
  figure img { display: block; width: 100%; border: 1px solid var(--line); border-radius: var(--radius); }
  figure.narrow { margin-top: 16px; width: 200px; }
  figcaption { margin-top: 6px; font-size: var(--xs); color: var(--muted); font-variant-numeric: tabular-nums; }
  .example { padding: 28px 0; border-top: 1px solid var(--line); break-inside: avoid; }
  .example h3 { margin-top: 0; }
  .ex-do, .ex-dont { padding: 20px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card, var(--bg)); }
  .ex-do .label { color: var(--accent); }
  .ex-dont .label { color: var(--danger, #b42318); }
  .ex-ratio { margin-left: 12px; font-variant-numeric: tabular-nums; color: var(--muted); }
  .ex-line { height: 10px; background: color-mix(in oklab, var(--fg) 18%, var(--bg)); }
  .ex-stack { background: color-mix(in oklab, var(--accent) 8%, var(--bg)); }
  .ex-shapes { display: flex; gap: 16px; align-items: flex-end; }
  .ex-card { width: 120px; height: 72px; background: color-mix(in oklab, var(--fg) 8%, var(--bg)); }
  .ex-button { width: 72px; height: 32px; background: var(--accent); }
  .ex-field { width: 120px; height: 32px; box-shadow: inset 0 0 0 1px var(--line); }
  .ex-control { display: inline-flex; align-items: center; padding: 0 12px; font-size: var(--xs); box-shadow: inset 0 0 0 1px var(--line); border-radius: calc(var(--radius) * 0.7); }
  .ex-alert { padding: 12px 14px; border-left: 3px solid var(--danger, #b42318); background: color-mix(in oklab, var(--danger, #b42318) 6%, var(--bg)); }
  .ex-toast { display: inline-block; padding: 12px 16px; border-radius: var(--radius); box-shadow: 0 6px 24px rgb(0 0 0 / 0.14); background: var(--bg); }
  .ex-dialog { max-width: 300px; padding: 14px 16px; border: 1px solid #c7c7c7; background: #f2f2f2; font: 13px system-ui, sans-serif; color: #222; }
  .ex-dialog p { margin: 0 0 12px; }
  .ex-dialog span { display: inline-block; padding: 3px 14px; border: 1px solid #9a9a9a; border-radius: 4px; background: #fff; }
  .ex-screen { margin-top: 20px; }
  .marks { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-end; }
  .mark img { display: block; max-width: 160px; max-height: 96px; border: 0; border-radius: 0; }
  @media print { .book { padding: 0 24px; } .sheet { padding: 40px 0; } }
</style>
</head>
<body>
<main class="book">
${cover(facts, w)}
${colorSheet(facts, w, audience)}
${typeSheet(facts, w)}
${componentsSheet(facts, w, audience, drawn)}
${kindsSheet(facts, w, audience, drawn)}
${pathsSheet(facts, w, audience, drawn)}
${statesSheet(facts, w, audience, drawn)}
${examplesSheet(facts, w, drawn)}
${brandSheet(facts, w, marks, 8)}
${closing(w, audience, facts.brand ? 9 : 8)}
</main>
<script type="application/json" id="${FACTS_ID}">${manifest}</script>
</body>
</html>
`;
}

// The facts a book was drawn from, read back out of it.
export function factsOf(html) {
  const found = new RegExp(
    `<script type="application/json" id="${FACTS_ID}">([\\s\\S]*?)</script>`,
  ).exec(html ?? "");
  if (!found) return null;
  try {
    return JSON.parse(found[1]);
  } catch {
    return null;
  }
}

// What a book says that the repository no longer does, by the part of the facts that differs.
export function staleParts(html, facts) {
  const then = factsOf(html);
  if (then === null) return ["the book holds no list of what it shows"];
  return [...new Set([...Object.keys(then), ...Object.keys(facts)])]
    .filter((key) => JSON.stringify(then[key]) !== JSON.stringify(facts[key]))
    .sort();
}

// The screens as the ledger lists them, when the application has no screen list its build can
// load: each opened at its route, which shows the first state the ledger names. How to reach the
// others is written only in a screen list, so they are not drawn.
const openedScreens = (facts) =>
  facts.screens.map((screen) => ({
    path: screen.path,
    states: screen.states.slice(0, 1).map((name) => ({ name, shows: null })),
  }));

// The repository's own screen, once as it is and once per rule with the stylesheet that breaks
// that rule laid over it: the first state that is reached by opening its screen, drawn at the
// widest width. Both pictures are drawn the same way, one after the other, so the only difference
// is the rule. A rule whose picture comes out the same as the screen as it is, because the screen
// reads none of what the stylesheet sets, is left out and said; one that fails to draw is left out
// and said, and the others are kept.
async function drawBroken(stage, facts, how) {
  const width = facts.widths.length > 0 ? Math.max(...facts.widths) : 1440;
  const opened = Object.entries(how).find(
    ([, item]) => item.scenario === null && item.steps.length === 0,
  );
  const result = { kept: null, broken: {}, left: [] };
  if (!opened) return result;
  const route = opened[0].slice(0, opened[0].lastIndexOf("|"));
  const context = await stage.browser.newContext({
    viewport: { width, height: width < 600 ? 560 : 540 },
    deviceScaleFactor: width < 600 ? 2 : 1.5,
    reducedMotion: "reduce",
  });
  const draw = async (css) => {
    const page = await context.newPage();
    try {
      await page.goto(`${stage.origin}${route}`, { waitUntil: "networkidle" });
      await page.locator("main").first().waitFor({ timeout: MAIN_MS });
      if (css) await page.addStyleTag({ content: css });
      await page.waitForTimeout(350);
      return await page.screenshot();
    } finally {
      await page.close();
    }
  };
  try {
    const kept = await draw(null);
    result.kept = `data:image/png;base64,${kept.toString("base64")}`;
    for (const rule of exampleRules(facts)) {
      const css = breakingCss(rule, facts);
      if (!css) continue;
      try {
        const broken = await draw(css);
        if (broken.equals(kept)) {
          result.left.push(
            `${rule} is not shown broken on the screen: the screen looks the same with the stylesheet that breaks it`,
          );
        } else result.broken[rule] = `data:image/png;base64,${broken.toString("base64")}`;
      } catch (error) {
        result.left.push(
          `${rule} is not shown broken on the screen: ${error.message.split("\n")[0]}`,
        );
      }
    }
  } finally {
    await context.close();
  }
  return result;
}

// Draws every state of every screen at the narrowest and the widest of the widths, the way a
// person reaches it. Returns the pictures as data, and how each state was reached.
async function drawStates(target, facts) {
  const listed = existsSync(path.join(target, REGISTRY));
  if (!listed && facts.screens.length === 0) {
    return {
      problem: `there is no ${REGISTRY} or ledger of screens to read the screens from`,
      why: "screens",
    };
  }
  const stage = await openStage(target, { modules: { [HARNESS]: HARNESS_CODE } });
  if (stage.problem) return { problem: stage.problem, why: "browser" };
  const images = {};
  const how = {};
  let components;
  // What was left out, each said once: the book is written all the same.
  const left = [];
  try {
    const loaded = listed && stage.can.load;
    if (listed && !loaded) {
      left.push(
        `${REGISTRY} cannot be loaded on this build, so each screen is drawn as it opens at its route`,
      );
    }
    const { SCREENS } = loaded
      ? await stage.load(`/${REGISTRY}`)
      : { SCREENS: openedScreens(facts) };
    const widths = facts.widths.length > 0 ? facts.widths : [1440];
    const shown = [...new Set([Math.min(...widths), Math.max(...widths)])];
    for (const width of shown) {
      const context = await stage.browser.newContext({
        // Short windows: a state is told by what is at the top of the screen, and a tall picture
        // of empty space pushes the next state off the page.
        viewport: { width, height: width < 600 ? 560 : 540 },
        deviceScaleFactor: width < 600 ? 2 : 1.5,
        reducedMotion: "reduce",
      });
      for (const screen of SCREENS ?? []) {
        for (const state of screen.states) {
          const page = await context.newPage();
          const steps = state.steps ?? [];
          how[`${screen.path}|${state.name}`] = { scenario: state.scenario ?? null, steps };
          // A state that names no text, as a screen opened at its route, is on the page once its
          // main region is. One that shows none is left out, and said, not the whole book.
          if (!(await reachState(page, stage.origin, screen, state))) {
            const why = `${screen.path} was not drawn: it shows no main region`;
            if (!left.includes(why)) left.push(why);
            delete how[`${screen.path}|${state.name}`];
            await page.close();
            continue;
          }
          await page.waitForTimeout(350);
          const picture = await page.screenshot();
          images[`${screen.path}|${state.name}|${width}`] =
            `data:image/png;base64,${picture.toString("base64")}`;
          await page.close();
        }
      }
      await context.close();
    }
  } catch (error) {
    await stage.close();
    return { problem: `drawing stopped: ${error.message.split("\n")[0]}`, why: "stopped" };
  }
  // Each rule a stylesheet can break, on the first screen as it opens: kept, and broken.
  let examples = { kept: null, broken: {} };
  try {
    const drawn = await drawBroken(stage, facts, how);
    left.push(...drawn.left);
    examples = { kept: drawn.kept, broken: drawn.broken };
  } catch (error) {
    left.push(`the screens with a rule broken could not be drawn: ${error.message.split("\n")[0]}`);
  }
  // The components are drawn on a page of the plugin's own, served beside the repository's: a
  // build that serves none draws none, and the book says so.
  if (!stage.can.modules) {
    await stage.close();
    left.push(
      "the components are not drawn: this build serves no module of the plugin's own beside the repository's",
    );
    return { images, how, components: null, partial: left, ...examples };
  }
  // The components are drawn apart: when they fail, the pictures of the states are kept. The
  // development server may load the page again while it prepares a package for the first time, so
  // one more try is made.
  try {
    try {
      components = await drawComponents(stage, facts);
    } catch {
      components = await drawComponents(stage, facts);
    }
  } catch (error) {
    components = null;
    left.push(`the components could not be drawn: ${error.message.split("\n")[0]}`);
  } finally {
    await stage.close();
  }
  return { images, how, components, partial: left, ...examples };
}

// The same book as a file to print, or as one picture per sheet for slides. Gives the files it
// wrote, or the problem that stopped it.
async function exportBook(target, file, format, out) {
  if (format === "pdf") {
    // A wide sheet, one after another: the book is laid out for a screen.
    const printed = path.join(out, PRINTED);
    const done = await printPdf(target, file, printed, { width: "1440px", height: "1018px" });
    return done.problem ? { problem: done.problem } : { files: [printed] };
  }
  const stage = await openStage(target);
  if (stage.problem) return { problem: stage.problem };
  const files = [];
  try {
    const context = await stage.browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(file).href);
    const sheets = page.locator(".sheet");
    for (let i = 0; i < (await sheets.count()); i += 1) {
      files.push(path.join(out, `sheet-${String(i).padStart(2, "0")}.png`));
      await sheets.nth(i).screenshot({ path: files.at(-1) });
    }
  } catch (error) {
    return { problem: `the ${format} could not be written: ${error.message.split("\n")[0]}` };
  } finally {
    await stage.close();
  }
  return { files };
}

const USAGE = `usage: node book.mjs [--target DIR] [--audience client|builder] [--format html|pdf|png] [--words FILE] [--out DIR] [--dry-run] [--json] [--facts] [--words-template]
       node book.mjs [--target DIR] --check BOOK.html
`;
const FLAGS = {
  "--audience": "value",
  "--format": "value",
  "--words": "value",
  "--out": "value",
  "--check": "value",
  "--dry-run": "switch",
  "--facts": "switch",
  "--words-template": "switch",
};
const PAGE = "book.html";
const PRINTED = "book.pdf";

async function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const { target } = call;
  const value = (flag) => call.flags[flag];
  const facts = collectFacts(target);
  // The facts alone, and the labels alone: data either way, with nothing drawn or written.
  if (value("--facts")) return finish({ json: true, result: facts });
  if (value("--words-template")) return finish({ json: true, result: WORDS });
  const checked = value("--check");
  if (checked) {
    const file = path.resolve(checked);
    if (!existsSync(file)) throw new Refusal(`${checked} is not there`);
    const stale = staleParts(readFileSync(file, "utf8"), facts);
    // Only what the book lists is compared: say so, so a match is not read as more than it is.
    const compared = Object.keys(facts).sort();
    return finish({
      json: call.json,
      result: { compared, stale },
      text:
        stale.length === 0
          ? `the book says what the repository says, in what this check compares (${compared.join(", ")}). The words on the screens and the pictures are not compared: a change to them needs the book drawn again\n`
          : `the book no longer says what the repository says (${stale.join(", ")}): draw it again\n`,
      work: stale.length > 0,
    });
  }
  const audience = value("--audience") ?? "client";
  const format = value("--format") ?? "html";
  if (!["client", "builder"].includes(audience) || !["html", "pdf", "png"].includes(format)) {
    throw new Refusal("--audience is client or builder; --format is html, pdf or png");
  }
  // A folder named here is read from where the command runs, as every document's is: the book is
  // written where the person asked, and in the target only when no folder is named.
  const named = value("--out");
  const out = named === undefined ? path.resolve(target, OUT) : path.resolve(named);
  const file = path.join(out, PAGE);
  const lines = [];
  const end = (files, work) =>
    finish({
      json: call.json,
      result: { dry_run: value("--dry-run") === true, audience, format, facts, files },
      text: `${lines.join("\n")}\n`,
      work,
    });
  if (value("--dry-run")) {
    // No browser is opened for a preview, so the pictures of a png book, one per sheet, cannot be
    // counted here: the page and the file to print are named, the sheets are not.
    const files = [file, ...(format === "pdf" ? [path.join(out, PRINTED)] : [])].map((item) =>
      changeOf(target, item),
    );
    for (const item of files) lines.push(`${item.change.padEnd(9)} ${item.path}`);
    if (format === "png")
      lines.push("and one picture per sheet, counted only when the book is drawn");
    lines.push("preview only: nothing was written");
    return end(files, false);
  }
  const wordsFile = value("--words") ?? path.join(target, WORDS_FILE);
  const words = existsSync(wordsFile) ? JSON.parse(readFileSync(wordsFile, "utf8")) : {};
  const drawn = await drawStates(target, facts);
  if (drawn.problem) lines.push(`note: no picture was drawn: ${drawn.problem}`);
  for (const what of drawn.partial ?? []) lines.push(`note: ${what}`);
  const files = [changeOf(target, file)];
  mkdirSync(out, { recursive: true });
  writeFileSync(
    file,
    renderBook(facts, {
      audience,
      words,
      drawn: drawn.problem ? null : drawn,
      unable: drawn.problem ? drawn.why : null,
      marks: markPictures(target, facts),
    }),
  );
  lines.push(
    `book: ${file}`,
    `for: ${audience}. ${facts.coverage.answered} of ${facts.coverage.core} core decisions answered; ${facts.unconfirmed.length} recorded and not confirmed; ${facts.open.length} open`,
  );
  for (const line of belowThreshold(facts)) lines.push(`note: ${line}`);
  let exported = {};
  if (format !== "html") {
    // What was in the folder before, so a file written over is said to be updated, not created.
    const before = new Set(readdirSync(out));
    exported = await exportBook(target, file, format, out);
    for (const item of exported.files ?? []) {
      const change = before.has(path.basename(item)) ? "update" : "create";
      files.push(fileChange(nameIn(target, item), change));
    }
    lines.push(
      exported.problem ? `note: ${exported.problem}` : `also written as ${format} in ${out}`,
    );
  }
  // A book with no picture, or with some missing, or in fewer formats than asked, is a book all
  // the same: it is written, and the call says work is left.
  return end(files, Boolean(drawn.problem || drawn.partial?.length || exported.problem));
}

await start(import.meta.url, main);
