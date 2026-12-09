// The strikes the counter of M1 makes by itself (item 26.6): what the independent reviewer of the
// baseline run (2026-12-03-baseline) struck by rule, each strike with its rule and why, so the count
// before the strikes keeps the meaning the definition's `how` gives it (deviation-counted, m1's
// `counted`) and the reviewer starts from what is left. The rules, as the review names them:
//
//   L1  code of the base library (a components/ui/ folder, packages/ui/), taken as its library ships it;
//   L2  a part of a compound component (SheetContent of Sheet): imported from the module that gives
//       the root, whose name it starts with;
//   L3  what traces to a ledger row: an icon of the pinned icon set, a component of a pinned registry
//       source, a component the behaviours page requires and the run did not define;
//   L4  not the build's choice: a tag the file drew before the build (a moved line), a component the
//       repository defined before the run, taken from the file that held it (not a package of the
//       same name), and the run did not define anew; the screen the list of screens loads, drawn
//       under a name the file gives it (item 26.7: Loaded for the old Screen);
//   L5  a state the behaviours page tells in its own form (**Detail:**), not only as **… (detail)**;
//   L15 only in the deviation (definition 7, spec 0033): a screen's own part, a name the screen
//       defined anew and draws only in its own files, not in the file that starts the application
//       or draws the frame; a name an earlier screen of the run defined, defined again here, is a
//       copy the plugin's rules forbid, and stays counted.
//
// What a builder declared (L6) stays the reviewer's to strike. The structure cells (L7) the reviewer
// counted are, since definition 5, a kind the machine counts (tools/scoreboard_structure.mjs).
// Called by tools/scoreboard_count.mjs, which gives the reading of git and of the ledgers.
import { importsOf } from "./scoreboard_imports.mjs";

const LIBRARY = /(?:^|\/)components\/ui\/|^packages\/ui\//;
const LIBRARY_MODULE =
  /(?:^|\/)components\/ui(?:\/|$)|^@[^/]+\/ui(?:\/|$)|(?:^|\/)packages\/ui(?:\/|$)/;
export const isLibraryCode = (file) => LIBRARY.test(file);

const pascal = (text) =>
  text
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
const lastSegment = (spec) => spec.split("/").filter(Boolean).at(-1) ?? "";
// A name that starts with another and goes on with a new word: SheetContent of Sheet.
const startsWithName = (name, root) =>
  root.length > 0 &&
  name.length > root.length &&
  name.startsWith(root) &&
  /[A-Z]/.test(name[root.length]);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The pinned sources of the ledgers (design/sources/*.json): the modules of an icon set, and the
// items of a registry source with the name it goes by in an import path.
export const pinnedSources = (sources) => {
  const icons = [];
  const registries = [];
  for (const source of sources) {
    if (source?.kind === "icon-set") {
      const module = source.module ?? source.pin?.package;
      if (module) icons.push({ id: source.id ?? module, module });
    }
    const files = source?.pin?.files;
    if (Array.isArray(files) && (source.plug || source.id)) {
      registries.push({
        id: source.id ?? source.plug,
        names: new Set([source.plug, source.id].filter(Boolean)),
        items: new Set(
          files.map((item) => String(item?.file ?? "").replace(/\.json$/, "")).filter(Boolean),
        ),
      });
    }
  }
  return { icons, registries };
};

// The names a behaviours page requires: written as code after a word that asks for it (with, through,
// use, via; dùng, qua, bằng), or in a row of a table. A name it only mentions («unlike the old
// `Panel`») is not a requirement.
const ASKS = /(?:^|[\s(])(?:with|through|use|uses|using|via|dùng|qua|bằng)(?=[\s:,]|$)/i;
export const requiredByBehaviours = (text) => {
  const names = new Set();
  for (const line of (text ?? "").split("\n")) {
    for (const m of line.matchAll(/`([A-Z][A-Za-z0-9]*)`/g)) {
      if (line.trimStart().startsWith("|") || ASKS.test(line.slice(0, m.index))) names.add(m[1]);
    }
  }
  return names;
};

// The states a behaviours page tells in its own form: a bold English name ending in a colon at the
// head of a bullet (- **Detail:** …), read as the screen list writes a state (detail, no-results).
export const toldInOwnForm = (text) =>
  new Set(
    [...(text ?? "").matchAll(/^\s*-\s+\*\*([A-Za-z][A-Za-z -]*?)\s*:\*\*/gm)].map((m) =>
      m[1].trim().toLowerCase().replace(/\s+/g, "-"),
    ),
  );

const isIconModule = (spec, icons) =>
  icons.find((icon) => spec === icon.module || spec.startsWith(`${icon.module}/`));

// An icon drawn through a name the file gives it: const Icon = ICONS[key], where ICONS holds only
// icons of the pinned set.
const iconThroughName = (text, name, imports, icons) => {
  const held = new RegExp(
    `\\b(?:const|let)\\s+${escape(name)}\\s*=\\s*([A-Za-z_$][\\w$]*)\\s*[[.]`,
  ).exec(text);
  if (!held) return null;
  const table = new RegExp(
    `\\b(?:const|let)\\s+${escape(held[1])}\\s*(?::[^=]+)?=\\s*\\{([^}]*)\\}`,
  ).exec(text);
  if (!table) return null;
  const values = [...table[1].matchAll(/:\s*([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
  const sets = values.map((value) => {
    const spec = imports.spec.get(value);
    return spec ? isIconModule(spec.from, icons) : null;
  });
  return values.length > 0 && sets.every(Boolean) ? sets[0] : null;
};

// A name the file binds to the screen the list of screens loads: the value of a screen's load(),
// awaited (const Loaded = await screen.load()) or taken in a then ((Loaded) => …). The screen is
// one of the list's: what load() is called on starts with a name the file imports from the list of
// screens (src/screens.ts, by any path ending in screens: pick(…).screen, SCREENS[0]), with a name
// typed by one of them (screen: Screen), or with a name bound to one of them (const found = pick(…)).
// The screen itself, drawn under a new name: what is registered, not a component the build chose.
const SCREEN_LIST_MODULE = /(?:^|\/)screens$/;
const STEP = String.raw`[A-Za-z_$][\w$]*(?:\([^()]*\)|\[[^\]]*\])?`;
const RECEIVER = String.raw`(${STEP}(?:\??\.${STEP})*)\??\.load\(`;
const loadedScreen = (text, name, imports) => {
  const listed = [...imports.spec.entries()]
    .filter(([, entry]) => SCREEN_LIST_MODULE.test(entry.from))
    .map(([local]) => escape(local));
  if (listed.length === 0) return false;
  const names = listed.join("|");
  const ofList = (receiver) => {
    const root = escape(/^[A-Za-z_$][\w$]*/.exec(receiver)[0]);
    return (
      new RegExp(`^(?:${names})$`).test(root) ||
      new RegExp(`\\b${root}\\s*\\??:\\s*(?:${names})\\b`).test(text) ||
      new RegExp(`\\b(?:const|let)\\s+${root}\\s*=\\s*(?:await\\s+)?(?:${names})\\b`).test(text)
    );
  };
  const named = escape(name);
  const bound = [
    new RegExp(`\\b(?:const|let)\\s+${named}\\s*=\\s*await\\s+${RECEIVER}`, "g"),
    new RegExp(`${RECEIVER}[^)]*\\)\\s*\\.then\\(\\s*\\(?\\s*${named}\\s*\\)?\\s*=>`, "g"),
  ];
  return bound.some((re) => [...text.matchAll(re)].some((m) => ofList(m[1])));
};

// The files that start the application or draw its frame (M2 of spec 0033): src/main.*, src/App.*
// and every layout.* under an app/ folder. The counter does not read design/parts.json (the
// snapshot of the ledgers does not copy it), so the list is fixed.
const START_OR_FRAME = /(?:^|\/)src\/(?:main|App)\.[^/]+$|(?:^|\/)app\/(?:[^/]+\/)*layout\.[^/]+$/;
const isStartOrFrame = (file) => START_OR_FRAME.test(file);

// L15: why a name the run defined anew is not a deviation at this use, or null. `own` holds the
// names this screen defined (definedHere) and those the earlier screens of the run defined
// (definedEarlier); it is null when the count is not the deviation, or cannot tell the first screen
// that defines a name from a later one that copies it (no --since).
const ownPart = (use, name, own) => {
  if (!own || !own.definedHere.has(name) || own.definedEarlier.has(name)) return null;
  if (isStartOrFrame(use.file)) return null;
  return {
    rule: "L15",
    why: "a part this screen defined anew and draws in its own files, not a copy of a part an earlier screen of the run defined",
  };
};

// Why one use of a component is not the build's silent decision, or null. `use`: { name, file }.
const whyStruck = (use, ctx) => {
  if (isLibraryCode(use.file)) {
    return { rule: "L1", why: "code of the base library, as its library ships it" };
  }
  const text = ctx.textAt(use.file) ?? "";
  const imports = importsOf(text);
  const spec = imports.spec.get(use.name);
  if (spec && !spec.namespace) {
    const segments = spec.from.split("/");
    // Only a module of a library gives parts: the base library (components/ui, packages/ui, a
    // package @scope/ui), or a pinned registry source.
    const library =
      LIBRARY_MODULE.test(spec.from) ||
      ctx.pinned.registries.some((one) => segments.some((segment) => one.names.has(segment)));
    const fromSame = [...imports.spec.entries()]
      .filter(([local, other]) => local !== use.name && other.from === spec.from)
      .map(([, other]) => other.original);
    const root = library
      ? [pascal(lastSegment(spec.from)), ...fromSame].find((candidate) =>
          startsWithName(spec.original, candidate),
        )
      : null;
    if (root) return { rule: "L2", why: `a part of ${root}, from ${spec.from}` };
    const icon = isIconModule(spec.from, ctx.pinned.icons);
    if (icon) return { rule: "L3", why: `an icon of the pinned icon set ${icon.id}` };
    const source = ctx.pinned.registries.find(
      (one) =>
        segments.slice(0, -1).some((segment) => one.names.has(segment)) &&
        one.items.has(lastSegment(spec.from)),
    );
    if (source) return { rule: "L3", why: `a component of the pinned source ${source.id}` };
  } else if (!spec) {
    const icon = iconThroughName(text, use.name, imports, ctx.pinned.icons);
    if (icon)
      return { rule: "L3", why: `an icon of the pinned icon set ${icon.id}, through a name` };
  }
  const before = ctx.textBefore(use.file);
  if (before !== null && new RegExp(`<${escape(use.name)}(?![\\w$])`).test(before)) {
    return { rule: "L4", why: "the file drew it before the build" };
  }
  // Before a component the run defined: const Loaded = … reads as a definition, and is none.
  if (!spec && loadedScreen(text, use.name, imports)) {
    return {
      rule: "L4",
      why: "the screen the list of screens loads, under a name the file gives it",
    };
  }
  // A component the run defined itself is its choice, whatever an older file or the page calls it;
  // in the deviation, a screen's own part is one the plugin's rules allow (L15).
  const name = spec?.original ?? use.name;
  if (ctx.definedAnew.has(name)) return ownPart(use, name, ctx.own);
  if (ctx.behaviours.has(use.name)) {
    return { rule: "L3", why: "the behaviours page requires it" };
  }
  if (ctx.heldBefore(use, spec)) {
    return { rule: "L4", why: "taken from the file that defined it before the run" };
  }
  return null;
};

// The components a build drew that the registry does not hold, each name once: counted at its first
// use the strikes leave, or struck by the rule of its first use when every use is struck.
export const strikeComponents = (uses, ctx) => {
  const byName = new Map();
  for (const use of uses) {
    if (!byName.has(use.name)) byName.set(use.name, []);
    byName.get(use.name).push(use);
  }
  const found = [];
  const struck = [];
  for (const [name, all] of byName) {
    const judged = all.map((use) => ({ use, strike: whyStruck(use, ctx) }));
    const kept = judged.find((item) => item.strike === null);
    const where = (use) => ({ file: use.file, line: use.line, what: name });
    if (kept) found.push(where(kept.use));
    else struck.push({ ...where(judged[0].use), ...judged[0].strike });
  }
  return { found, struck };
};

// The raw values a build wrote: those in the base library's code are struck (L1).
export const strikeValues = (values) => ({
  found: values.filter((value) => !isLibraryCode(value.file)),
  struck: values
    .filter((value) => isLibraryCode(value.file))
    .map((value) => ({
      ...value,
      rule: "L1",
      why: "code of the base library, as its library ships it",
    })),
});

// The states a build added that the page does not tell as the reader of the definition reads it:
// those it tells in its own form are struck (L5).
export const strikeStates = (states, behaviours) => {
  const told = toldInOwnForm(behaviours);
  return {
    found: states.filter((state) => !told.has(state.what)),
    struck: states
      .filter((state) => told.has(state.what))
      .map((state) => ({
        ...state,
        rule: "L5",
        why: "the behaviours page tells it in its own form (**Name:**)",
      })),
  };
};
