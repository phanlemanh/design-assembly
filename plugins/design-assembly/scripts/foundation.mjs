// The foundation of a repository, decided once (spec 0026): before the first screen is built, the
// repository has its application frame, one page for each template its screens use (at least the
// list and the record sheet), and a row of the intake ledger for each need of theirs. This is the
// plug of the screen kinds socket; `adopt` lays it from the sources the repository already has, and
// `adopt --starter` adds the plugin's owned templates where none is present, asking nobody.
//
// Each need takes its template from the first source present, in a fixed order (the layer of
// «nguồn khuôn»): the source the owner named, through the blocks intake and conform already took
// in from it, or its nearest block installed; the repository's running code, its own frame and the
// pages of templates it already has, kept byte for byte; a registry the repository declares and the
// owner did not name, whose nearest installed block the machine picks and declares; and the
// plugin's owned templates, the fallback. Each page names its
// source in `khuon.source`; every fallback is a line said, which the owner can strike, never a
// question. Nothing here calls a model or the network.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ADAPTERS,
  adapterOf,
  buildOf,
} from "../templates/tools/design-assembly/adapters/index.mjs";
import { CONFORM_FOLDER } from "../templates/tools/design-assembly/contract.mjs";
import { readIntakeLedger } from "../templates/tools/design-assembly/intake-ledger.mjs";
import { LEDGER, parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { joinFound, readFragments } from "../templates/tools/design-assembly/screen-fragments.mjs";
import { readStructure } from "../templates/tools/design-assembly/screen-ledger.mjs";
import { layoutOfRows } from "../templates/tools/design-assembly/patterns.mjs";
import {
  KINDS_FOLDER,
  PART_UNIT,
  readKinds,
  readPages,
  screenFiles,
} from "../templates/tools/design-assembly/screens.mjs";
import {
  FOUNDATION_KEY,
  FOUNDATION_NEEDS,
  NEED_WORDS,
} from "../templates/tools/design-assembly/template-sources.mjs";
import { readFolder } from "../templates/tools/design-assembly/components.mjs";
import { sourceFolder } from "../templates/tools/design-assembly/source-folders.mjs";
import { readPinnedSources } from "../templates/tools/design-assembly/sources-ledger.mjs";
import { today } from "./asking.mjs";
import { componentsFolder, foundationPieceFiles, ownedFileOf, toastInstalled } from "./apply.mjs";
import { starterPin } from "./starter-intake.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const INTAKE = "design/intake.yaml";
const THEME = "design/theme.json";
const SCREENS = "src/screens.ts";
// The template of the starter kit each need's page is about.
const MAIN_TEMPLATE = {
  [FOUNDATION_NEEDS.frame]: "app-frame.tsx.template",
  [FOUNDATION_NEEDS.record]: "record-panel.tsx.template",
  [FOUNDATION_NEEDS.table]: "typed-table.tsx.template",
};
// The pages of the repository's own that answer a need whatever source they name: by their name.
// A page found so is the need's source; with no source of its own, it is the running one.
const NEED_PAGES = {
  [FOUNDATION_NEEDS.frame]: ["app-frame"],
  [FOUNDATION_NEEDS.record]: ["record-sheet", "ngan-ban-ghi"],
};
// The words of a block of a registry's catalog that bring it near a need: the machine picks the
// block with the most of them, among those the repository has installed.
const NEED_PICK = {
  [FOUNDATION_NEEDS.frame]: ["shell", "frame", "sidebar", "navigation", "nav", "layout", "header"],
  [FOUNDATION_NEEDS.record]: ["sheet", "drawer", "detail", "record", "panel"],
  [FOUNDATION_NEEDS.table]: ["table", "grid"],
};
// What the record sheet looks like, by the layout the code lays (references/layers.json).
const RECORD_LOOKS =
  JSON.parse(readFileSync(path.join(PLUGIN, "references/layers.json"), "utf8"))
    .layers?.find((layer) => layer.id === "patterns")
    ?.choices?.find((choice) => choice.key === "record_panel")?.options ?? {};
const DEFAULT_LAYOUT = "beside";
// How a record opens, as the owner decided it in the structure ledger's row of viewing a record
// for every entity (spec 0027); null where no such row says.
export function decidedRecordLayout(root) {
  try {
    return layoutOfRows(readStructure(root)?.rows);
  } catch {
    return null;
  }
}
// The owned frame's file name, which a frame of the repository's own does not draw.
const OWNED_FRAME = "app-frame";
// A frame draws the region a person moves between screens from.
const FRAME_REGION = /<(nav|header|aside)[\s>/]|role=["']navigation["']/;

const read = (root, file) =>
  existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;
const readJson = (root, file) => {
  try {
    return JSON.parse(read(root, file) ?? "null");
  } catch {
    return null;
  }
};

// The members of a workspace the root declares, or null where it declares none.
function workspaceOf(root) {
  const declared = readJson(root, THEME)?.workspace;
  return declared && typeof declared.library === "string" ? declared : null;
}

// The files that draw every screen of a package, as each build reads them: the build the package
// shows, and every other build's way too, so that an app router's layout is read whatever the
// package's settings say.
function frameCandidates(dir) {
  const of = (adapter) => {
    try {
      return adapter?.frameFiles?.(dir) ?? [];
    } catch {
      return [];
    }
  };
  let build = null;
  try {
    build = buildOf(dir);
  } catch {
    build = null;
  }
  const others = ADAPTERS.filter((adapter) => adapter.kind === "build" && adapter !== build);
  return [...new Set([...of(build), ...others.flatMap(of)])];
}

// The frame of the repository's own: the files that draw every screen and a navigation region,
// where none of them draws the plugin's owned frame. Empty where the repository has none. At the
// root of a workspace, the frames of its applications, each file by its path from the root.
export function ownFrameOf(root) {
  const apps = workspaceOf(root)?.apps;
  const folders = Array.isArray(apps) && apps.length > 0 ? apps : ["."];
  const files = folders.flatMap((folder) =>
    frameCandidates(path.join(root, folder)).map((file) =>
      folder === "." ? file : path.posix.join(folder, file),
    ),
  );
  const drawing = files.filter((file) => /\.[jt]sx$/.test(file));
  if (drawing.some((file) => (read(root, file) ?? "").includes(OWNED_FRAME))) return [];
  return drawing.filter((file) => FRAME_REGION.test(read(root, file) ?? ""));
}

// The registries the library's settings declare, by name: at the root of a workspace, those of
// the root and of each member it declares.
export function declaredRegistries(root) {
  const library = adapterOf("components");
  if (!library?.settingsFile) return [];
  const space = workspaceOf(root);
  const folders = [".", ...(space ? [space.library, ...(space.apps ?? [])] : [])];
  const names = folders.flatMap((folder) =>
    Object.keys(readJson(root, path.posix.join(folder, library.settingsFile))?.registries ?? {}),
  );
  return [...new Set(names)];
}

// The pinned source a registry's blocks are read from: its catalog, kept in design/sources, whose
// plug or id is the registry's name without its sign. Null where none is pinned.
function pinnedFor(root, registry) {
  const bare = registry.replace(/^@/, "");
  return (
    readPinnedSources(root).find(
      (source) => [source.plug, source.id].includes(bare) && Array.isArray(source.items),
    ) ?? null
  );
}

// The files of the package by their name, for finding a block of a registry the repository has
// installed: the first file named for it under the package's source folder.
function installedIn(root) {
  const { folder } = sourceFolder(root);
  const files = Object.keys(readFolder(root, folder));
  return (name) =>
    files.find((file) => path.posix.basename(file).replace(/\.[jt]sx$/, "") === name) ?? null;
}

// The block of a registry's catalog nearest a need, by the words of its name, title and
// description; installed ones first. Null where no block has any of the need's words.
function nearestBlock(source, need, installed) {
  const words = NEED_PICK[need] ?? [];
  const score = (item) => {
    const said = `${item.name} ${item.title ?? ""} ${item.description ?? ""}`.toLowerCase();
    const own = new Set(said.split(/[^a-z0-9]+/));
    return words.filter((word) => own.has(word)).length;
  };
  const ranked = source.items
    .map((item) => ({ item, score: score(item), file: installed(item.name) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        Number(b.file !== null) - Number(a.file !== null) ||
        b.score - a.score ||
        (a.item.name < b.item.name ? -1 : 1),
    );
  return ranked[0] ?? null;
}

// The name a file exports its component under, or null.
const exportedName = (text) =>
  /export\s+(?:default\s+)?function\s+([A-Z]\w*)/.exec(text ?? "")?.[1] ?? null;

// The intake ledger as one text, in whichever shape the repository keeps it.
function intakeText(root, pending) {
  if (INTAKE in pending) return pending[INTAKE];
  const found = readFragments(root, INTAKE, "intake");
  return found ? joinFound(found) : read(root, INTAKE);
}

// The block the catalogue holds for a need from a registry, or null.
function blockFrom(ledger, need, registry) {
  const rows = Array.isArray(ledger?.blocks) ? ledger.blocks : [];
  const from = (row) =>
    [row?.from, row?.source].some((value) => String(value ?? "").startsWith(registry));
  return rows.find((row) => String(row?.need ?? "") === need && from(row)) ?? null;
}

// The import a screen writes for a file under the package's source folder.
function importOf(root, file) {
  const { folder } = sourceFolder(root);
  const base = file.replace(/\.[jt]sx?$/, "");
  return base.startsWith(`${folder}/`) ? `@/${base.slice(folder.length + 1)}` : base;
}

const quoted = (value) => JSON.stringify(String(value));

// A page of a template, with the kit's eight keys, the unit, and the source inside `khuon`. Every
// word of a value is English (the kit's keys stay in its own language).
export function templatePage(page) {
  const list = (items) => (items.length === 0 ? "[]" : `[${items.join(", ")}]`);
  const source = Object.entries(page.source)
    .filter(([, value]) => value)
    .map(([key, value]) => `    ${key}: ${quoted(value)}`);
  return [
    "---",
    `nhom: ${page.name}`,
    ...(page.unit === PART_UNIT ? [`don_vi: ${PART_UNIT}`] : []),
    `doi_tuong: ${quoted(page.object)}`,
    "khuon:",
    `  ten: ${page.component}`,
    `  nhap: ${quoted(page.import)}`,
    "  source:",
    ...source,
    "nhan_dien:",
    ...page.files.map((file) => `  - ${quoted(file)}`),
    "mau_dang_chay:",
    `  tep: ${page.reference}`,
    `khe_bat_buoc: ${list(page.required)}`,
    `cam_ngoai_khuon: ${list(page.forbidden)}`,
    "ngoai_le: []",
    `nhan_viec: ${page.task}`,
    "---",
    "",
    ...page.body,
    "",
  ].join("\n");
}

// What a record sheet looks like, in the words of the layout the code lays.
const recordLook = (layout) =>
  RECORD_LOOKS[layout ?? DEFAULT_LAYOUT] ?? RECORD_LOOKS[DEFAULT_LAYOUT] ?? "";

// What each page of the plugin's owned templates says, for the files laid where they are.
const OWNED_PAGES = {
  [FOUNDATION_NEEDS.frame]: ({ file }) => ({
    name: "app-frame",
    unit: PART_UNIT,
    object:
      "The frame drawn once around every screen: the one region a person moves between screens from.",
    component: "AppFrame",
    required: ["screens"],
    forbidden: [],
    task: "Move between the screens of the application",
    files: [file],
    reference: file,
    body: [
      "## How a screen uses it",
      "",
      "The app draws `AppFrame` once, with the list of screens. Moving between screens is the frame's:",
      "a screen never links to another screen, and never draws a navigation of its own.",
    ],
  }),
  [FOUNDATION_NEEDS.record]: ({ file, layout }) => ({
    name: "record-sheet",
    unit: PART_UNIT,
    object: "One record opened from a list, without losing the list.",
    component: "WithRecord",
    required: ["record", "title"],
    forbidden: ["Sheet", "Dialog"],
    task: "Read and work with one record without losing its list",
    files: [file],
    reference: file,
    body: [
      "## How it looks",
      "",
      recordLook(layout),
      "Closing the record returns to the list, at the same row.",
      "",
      "## How a screen uses it",
      "",
      "A screen opens a record only through `WithRecord`, and keeps which one is open with",
      "`useOpenRecord`. It never builds a sheet, a dialog or a page of its own for a record.",
    ],
  }),
  [FOUNDATION_NEEDS.table]: ({ screens, running = null }) => ({
    name: "list",
    unit: "man",
    object: "A screen that shows many items of one type in a table, to find one and work with it.",
    component: "TypedTable",
    required: ["columns"],
    forbidden: ["Table"],
    task: "Find one item in the list, then work with it",
    files: screens.length > 0 ? screens : ["src/screens/**/*.tsx"],
    reference: screens[0] ?? "",
    body: [
      "## How a screen uses it",
      "",
      "A list screen draws its items with `TypedTable`, whose column types give the alignment, the",
      "width and the height of each row, and loads them with `useList` (`list-load-retry-filter`):",
      "loading, trying again, filtering by name and changing one row in place are the same on every",
      "list. Opening an item is the record sheet's (`record-sheet`).",
    ],
    // The library's table the screens already draw is the list's frame: one need, one component.
    ...(running
      ? {
          component: "Table",
          required: [],
          forbidden: [],
          reference: running.screen,
          body: [
            "## How a screen uses it",
            "",
            `A list screen draws its items with the library's \`Table\`, as ${running.screen} does, and loads`,
            "them with `useList` (`list-load-retry-filter`): loading, trying again, filtering by name and",
            "changing one row in place are the same on every list. Opening an item is the record sheet's",
            "(`record-sheet`). A second table component for the same need is not built.",
            "",
            "## How a row looks",
            "",
            "Each row of the list is 44px tall: the stylesheet gives the library's rows that height",
            "(`list_row` of the blueprint), so a screen sets no height on a row. The name in the first",
            "cell opens the item and reads in the text's own colour (`text-foreground`), as plain as the",
            "cells beside it, never the brand colour of a link; the gate holds it (the owner's words,",
            "2026-12-04).",
          ],
        }
      : {}),
  }),
};

// The source a need takes, by the first rung present: { kind, ... } with the block and file it
// names, and the row of the intake ledger to write where the machine picked the block itself; or
// null for the plugin's fallback. What a rung offers and cannot give is said.
function sourceFor(need, { root, named, registries, ledger, ownFrame, installed, said, on }) {
  const fromRegistry = (registry, kind) => {
    const block = blockFrom(ledger, need, registry);
    if (block) {
      return { kind, registry, block: block.name, file: block.file, pin: block.pin };
    }
    const source = pinnedFor(root, registry);
    const near = source ? nearestBlock(source, need, installed) : null;
    if (!near) return null;
    if (near.file === null) {
      said.push(
        `${NEED_WORDS[need]}: ${near.item.name} from ${registry} answers ${need} and is not installed: install it${source.install ? ` (${source.install})` : ""}, then adopt again`,
      );
      return null;
    }
    const version = typeof source.pin?.version === "string" ? source.pin.version : null;
    const pin = version ? `${registry}@${version}` : registry;
    const text = read(root, near.file) ?? "";
    const hash = createHash("sha256").update(text).digest("hex");
    // The block is taken as it is installed: its conform record holds the file as taken and as
    // conformed alike, with no patch and nothing let off (spec 0027, what spec 0026 left).
    const conform = `${CONFORM_FOLDER}/${need}.json`;
    return {
      kind,
      registry,
      block: near.item.name,
      file: near.file,
      pin,
      component: exportedName(text),
      row: {
        name: near.item.name,
        file: near.file,
        source: `${registry}/${near.item.name}`,
        from: source.id,
        pin,
        need,
        approved: on,
        taken: hash,
        conform,
      },
      record: {
        file: conform,
        data: {
          version: 1,
          need,
          source: source.id,
          item: near.item.name,
          taken: [{ file: near.file, sha256: hash }],
          conformed: [{ file: near.file, sha256: hash }],
          patches: [],
          exemptions: [],
        },
      },
    };
  };
  if (named) {
    const found = fromRegistry(named, "named");
    if (found) return found;
  }
  if (need === FOUNDATION_NEEDS.frame && ownFrame.length > 0) {
    return { kind: "running", file: ownFrame[0] };
  }
  // The library's table the screens already draw answers the list: a second table component for
  // the same need would be laid beside it (the 26.6 re-run, measure D1).
  const table = need === FOUNDATION_NEEDS.table ? runningTableOf(root) : null;
  if (table) {
    return { kind: "running", file: table.file, block: "Table", component: "Table", ...table };
  }
  for (const registry of registries) {
    const found = fromRegistry(registry, "registry");
    if (found) return found;
  }
  return null;
}

// The library's table where a screen of the registry draws it: its file, and the first screen that
// draws it. Null where no screen does, or the library has no table.
const LIBRARY_TABLE =
  /import\s*(?:type\s*)?\{[^}]*\bTable\b[^}]*\}\s*from\s*["'][^"']*\/ui\/table["']/;
export function runningTableOf(root) {
  const registry = read(root, SCREENS);
  if (registry === null) return null;
  const screen = screenFiles(registry, readFolder(root, "src"))
    .map((each) => each.file)
    .filter(Boolean)
    .find((file) => LIBRARY_TABLE.test(read(root, file) ?? ""));
  if (!screen) return null;
  const file = `${componentsFolder(root)}/table.tsx`;
  return read(root, file) === null ? null : { file, screen };
}

// The screens of the registry with no kind of the pages the repository has: the screens the
// owned list stands for, where it is laid.
function unkindedScreens(root, kinds) {
  const registry = read(root, SCREENS);
  if (registry === null) return [];
  const sources = readFolder(root, "src");
  const screenKinds = kinds.filter((kind) => kind.unit !== PART_UNIT);
  return screenFiles(registry, sources)
    .map((screen) => screen.file)
    .filter(Boolean)
    .filter((file) => !screenKinds.some((kind) => kind.globs.includes(file)));
}

// What laying the foundation writes in the repository at `root`, and what it says: `{ files,
// running, said, sources, rows, before, named }`; `rows` are the blocks the machine picked, `before`
// the running sources, each a row of the intake ledger to write. `pending` holds files this run is about to write;
// `layout` is how a record opens, for the record sheet the plugin lays; `fallback` lays the
// plugin's own templates where no other source is present (`adopt --starter`), and without it only
// the pages of the sources the repository has are written; `named` is the source the owner names
// in this run. Pages already there are never written over: a page of the repository's own answers
// its need whatever its name.
export function foundationPlan(
  root,
  { pending = {}, layout = null, fallback = true, named: naming = null, on = today() } = {},
) {
  const pieceFiles = (need, how) => foundationPieceFiles(root, need, how);
  const theme = readJson(root, THEME) ?? {};
  const named = naming ?? theme?.[FOUNDATION_KEY]?.named ?? null;
  const registries = declaredRegistries(root).filter((registry) => registry !== named);
  const ledger = readIntakeLedger(intakeText(root, pending));
  const pages = readPages(root);
  const kinds = readKinds(pages);
  // A page already there with no source is the repository's own: kept byte for byte, and read as
  // its running source.
  const running = kinds.filter((kind) => kind.source === null).map((kind) => kind.file);
  const hasScreenKind = kinds.some((kind) => kind.unit !== PART_UNIT);
  const files = {};
  const said = [];
  const sources = {};
  const rows = [];
  const before = [];
  const context = {
    root,
    named,
    registries,
    ledger,
    ownFrame: ownFrameOf(root),
    installed: installedIn(root),
    said,
    on,
  };
  // A file is laid where it is missing. A test that proves a decision the ledger has no row for is
  // left to the guide, which lays it with its row: alone, the gate would read it as a proof of
  // nothing.
  const decided = new Set(parseLedger(read(root, LEDGER) ?? "").map((row) => String(row.id)));
  const layPieces = (pieces) => {
    for (const [file, text] of Object.entries(pieces)) {
      if (read(root, file) !== null || file in pending) continue;
      const proves = [...text.matchAll(/\bdecision:([\w-]+)/g)].map((found) => found[1]);
      if (proves.some((id) => !decided.has(id))) {
        said.push(`${file}: left to the guide, which lays it with the row it proves`);
        continue;
      }
      files[file] = text;
    }
  };
  // The page of the repository's own that answers a need: one whose source names the need, or one
  // of the need's names.
  const pageFor = (need) =>
    kinds.find((kind) => kind.source?.need === need) ??
    kinds.find((kind) => (NEED_PAGES[need] ?? []).includes(kind.name)) ??
    null;
  // A running source has a row of the intake ledger among what was made before it: the component
  // and its file, so the need reads as answered. None where the ledger answers the need already.
  const answered = (need) =>
    [...(ledger?.blocks ?? []), ...(ledger?.before ?? [])].some((row) => row?.need === need);
  const runningRow = (need, file, name) => {
    if (!file || /[*?[{]/.test(file) || answered(need)) return;
    before.push({
      name: name || path.posix.basename(file, path.posix.extname(file)),
      file,
      need,
      why: `The repository's own ${NEED_WORDS[need]}, running before the foundation: read as its source.`,
    });
  };
  const lay = (need, source, extra = {}) => {
    const own = pageFor(need);
    if (own) {
      sources[need] = own.source ?? { kind: "running", need, file: own.file };
      if (own.source === null) {
        runningRow(need, own.reference || own.globs[0], own.template.name);
      } else if (own.source.kind === "running") {
        runningRow(need, own.source.file, exportedName(read(root, own.source.file ?? "")));
      }
      return;
    }
    const plugin = source === null;
    if (plugin && !fallback) return;
    const pieces = plugin ? pieceFiles(need, layout) : {};
    layPieces(pieces);
    const main = plugin ? ownedFileOf(root, MAIN_TEMPLATE[need]) : source.file;
    const owned = OWNED_PAGES[need]({ file: main, layout, ...extra });
    const block = plugin ? owned.component : source.block;
    const page = {
      ...owned,
      component: plugin
        ? owned.component
        : (source.component ??
          source.block ??
          path.posix.basename(main ?? "", path.posix.extname(main ?? ""))),
      import: main ? importOf(root, main) : "",
      ...(plugin
        ? {}
        : {
            files: owned.unit === PART_UNIT ? [main] : owned.files,
            reference: owned.unit === PART_UNIT ? main : owned.reference,
          }),
      source: {
        kind: plugin ? "plugin" : source.kind,
        need,
        block,
        registry: plugin ? null : source.registry,
        file: main,
        pin: plugin ? starterPin() : source.pin,
      },
    };
    const intro = plugin
      ? [
          `Laid by the plugin as the foundation's fallback: no other source of a ${NEED_WORDS[need]} was present. The owner can replace it by naming a source.`,
        ]
      : [
          source.kind === "running"
            ? `The repository's own ${NEED_WORDS[need]}, already running in ${main}: read as the foundation's source, as it is.`
            : `Taken from ${source.registry} (${source.kind === "named" ? "named by the owner" : "declared by the repository, chosen by the machine"}): the block ${source.block}.`,
        ];
    files[`${KINDS_FOLDER}/${owned.name}.md`] = templatePage({
      ...page,
      body: [...intro, "", ...page.body],
    });
    sources[need] = page.source;
    if (source?.row && !(ledger?.blocks ?? []).some((row) => row?.need === need)) {
      rows.push(source.row);
      // A record the repository has already is its own, and kept.
      if (source.record && read(root, source.record.file) === null) {
        files[source.record.file] = `${JSON.stringify(source.record.data, null, 2)}\n`;
      }
    }
    if (source?.kind === "running") runningRow(need, main, exportedName(read(root, main)));
    said.push(
      plugin
        ? `${NEED_WORDS[need]}: the plugin's own template ${owned.component}, the fallback, declared on ${KINDS_FOLDER}/${owned.name}.md`
        : `${NEED_WORDS[need]}: ${source.kind === "running" ? `the repository's running ${main}` : `${source.block} from ${source.registry}${source.row ? ", picked by the machine from its catalog" : ""}`}, on ${KINDS_FOLDER}/${owned.name}.md`,
    );
  };
  lay(FOUNDATION_NEEDS.frame, sourceFor(FOUNDATION_NEEDS.frame, context));
  if (sources[FOUNDATION_NEEDS.frame]?.kind === "plugin" && !toastInstalled(root)) {
    said.push(
      `${NEED_WORDS[FOUNDATION_NEEDS.frame]}: laid without the toast, since the repository has no toast package: add it and run the guide again, which installs the toast and the module screens tell results through`,
    );
  }
  lay(FOUNDATION_NEEDS.record, sourceFor(FOUNDATION_NEEDS.record, context));
  // The list: the repository's own kinds of screen stand where it has them.
  if (!hasScreenKind) {
    const screens = unkindedScreens(root, kinds);
    const source = sourceFor(FOUNDATION_NEEDS.table, context);
    const running = source?.kind === "running" ? { screen: source.screen } : null;
    lay(FOUNDATION_NEEDS.table, source, { screens, running });
    // What every list shares comes with the plugin's list, and with the library's running table.
    if ((source === null || running) && fallback) {
      layPieces(pieceFiles(FOUNDATION_NEEDS.list, layout));
    }
  } else {
    said.push(
      `screen kinds: the repository's own pages stand (${kinds
        .filter((kind) => kind.unit !== PART_UNIT)
        .map((kind) => kind.file)
        .join(", ")})`,
    );
  }
  if (named) {
    for (const need of [FOUNDATION_NEEDS.frame, FOUNDATION_NEEDS.record]) {
      if (sources[need]?.kind !== "named" && !pageFor(need)) {
        said.push(
          `${NEED_WORDS[need]}: the owner named ${named}, and it gives no installed block for ${need} yet: take one in with intake --need ${need}, then adopt again`,
        );
      }
    }
  }
  for (const file of running)
    said.push(`${file}: kept byte for byte, read as the repository's running page`);
  return { files, running, said, sources, rows, before, named };
}
