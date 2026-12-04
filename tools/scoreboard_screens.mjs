// D2 of the consistency measures (definition 4, item 26.4): the screens a run built that are off the
// template of their kind. Called through tools/scoreboard_consistency.mjs.
//
// The page of a kind (design/patterns/<kind>.md) is read as the acceptance kit reads it
// (delivery-loop, acceptance-gate/scripts/ban-do-khuon.cjs: docBanDo, phanTichNhap, lechTrongTep): the
// frame and its presentation layers, what may not be used outside the frame (cam_ngoai_khuon) and its
// families (cam_ho), what stands for a forbidden component (thay_cho), and the exceptions (ngoai_le).
// The kit is a plugin of another repository, written in CommonJS, that CI does not install: it cannot
// be imported here, so its rules are ported and pinned by the tests of
// tools/scoreboard_imports_test.mjs (decision 0165). The reading is split by concern: the JSX of a
// source (tools/scoreboard_jsx.mjs), its imports and the files they reach, with the kit's port
// (tools/scoreboard_imports.mjs), its main render (tools/scoreboard_render.mjs), and the template of
// each kind (tools/scoreboard_templates.mjs); this file reads a screen's layout and judges it.
//
// D2 is stricter than the kit on one point, a choice of the machine (decision 0165, N1): the kit asks
// that a screen's file draw the frame somewhere; D2 asks that every tree of the screen's main render
// (its last return, both branches of a ternary) hold the frame or a presentation layer, and that the
// frame itself come from the file the page names.
//
// Two screens of a kind are compared by role, not by tag name (item 26.6, parked entry 25): a row of
// fields and a filter component are one part, a filter; two details boxes are one part, details
// (tools/scoreboard_render.mjs, roleOf). The tag names stay in the layout shown. Reading a part by its
// role is a choice of the machine, as N1 is: the owner can strike it.
//
// A sample screen that draws no frame (it draws the table the page forbids outside the frame) is read,
// for a screen that draws the frame, where the frame would stand: at the first forbidden component its
// main render draws, so the two are compared at the same level (item 26.7; the reviewer of the 26.6
// re-run struck the comparison of a frame with a sample's outermost element by hand, rule L8), first
// at the components the page gives the frame for (thay_cho). A choice of the machine the owner can
// strike, declared in definition 6 (decision 0173); the sample stays off its page in the repository's
// count.
import {
  globPattern,
  KINDS_FOLDER,
} from "../plugins/design-assembly/templates/tools/design-assembly/screens.mjs";
import { escapeRe, FOLLOW, forbiddenIn, readAt, resolveSpec } from "./scoreboard_imports.mjs";
import {
  heldRoots,
  mainOf,
  mainRootsOf,
  nodeAt,
  outermostOf,
  partsOf,
  rolesOf,
  sourceFrom,
} from "./scoreboard_render.mjs";
import { REGISTRY_KEY } from "./scoreboard_templates.mjs";

// ---- the layout of a screen ----

// The layout of a source: the element its main render draws outermost and the order of that
// element's own parts, a part repeated in a row once, an overlay left out; when a frame is named and
// the tree holds it, the frame and its own parts.
export function layoutIn(text, frame, isOverlay) {
  const frames = Array.isArray(frame) ? frame : frame ? [frame] : [];
  const source = sourceFrom(null, text);
  const node = outermostOf(source, mainOf(source, frames).at(-1) ?? null, isOverlay);
  if (!node) return { frame: null, parts: [] };
  return {
    frame: frames.includes(node.name) ? frames[0] : node.name || "Fragment",
    parts: partsOf(node, isOverlay),
  };
}

// The tags in a source by which it draws one of the frame's names: as it imports it (an alias, a
// member of a namespace), or by the name itself when it does not import it.
const frameTagsOf = (source, frames) =>
  frames.flatMap((name) => {
    const named = [...source.imports.spec]
      .filter(([, entry]) => entry.original === name && !entry.namespace)
      .map(([local, entry]) => ({ tag: local, original: name, from: entry.from }));
    const spaced = source.imports.namespaces.map((namespace) => ({
      tag: `${namespace}.${name}`,
      original: name,
      from: source.imports.spec.get(namespace)?.from ?? null,
    }));
    return [
      ...named,
      ...spaced,
      ...(named.length === 0 ? [{ tag: name, original: name, from: null }] : []),
    ];
  });

// A visit of a component or a name, kept with the depth it had left (seen: key to depth). A second
// visit with no more depth adds nothing, so a cycle stops; a component reached first at the bottom
// is read again when reached higher; two components of one file are two visits.
const firstVisit = (seen, key, budget) => {
  if ((seen.get(key) ?? -1) >= budget) return false;
  seen.set(key, budget);
  return true;
};

// Where a tree of a source draws the frame or one of its layers: its tag in the tree's text (a prop
// included), what the component keeps under a name the tree draws ({page}, {renderList()}), a
// component of the same file it draws, or a component of the repository's own it draws, followed into
// that file's main render, `budget` files down, never through another kind's frame (look.passed
// keeps those). `via`: the files walked to the hit. Null when none.
const frameIn = (look, source, from, to, budget, seen) => {
  const span = source.code.slice(from, to);
  for (const item of frameTagsOf(source, look.frames)) {
    const found = new RegExp(`<${escapeRe(item.tag)}(?![\\w$.])`).exec(span);
    if (found) return { ...item, source, at: from + found.index };
  }
  const scope = source.components.find((item) => item.at <= from && from < item.end) ?? null;
  for (const [, name] of span.matchAll(/\{\s*([A-Za-z_$][\w$]*)\s*(?:\(\s*\))?\s*\}/g)) {
    if (!firstVisit(seen, `${source.file}#${scope?.name ?? ""}{${name}}`, budget)) continue;
    for (const held of heldRoots(source, name, scope)) {
      const hit = frameIn(look, source, held.at, held.end, budget, seen);
      if (hit) return hit;
    }
  }
  for (const [, name] of span.matchAll(/<([A-Z][\w$]*)(?![\w$.])/g)) {
    const own = source.components.find((item) => item.name === name);
    if (own) {
      if (!firstVisit(seen, `${source.file}#${name}`, budget)) continue;
      for (const root of mainRootsOf(source, own)) {
        const hit = frameIn(look, source, root.at, root.end, budget, seen);
        if (hit) return hit;
      }
      continue;
    }
    if (budget === 0) continue;
    const entry = source.imports.spec.get(name);
    if (!entry || entry.namespace) continue;
    // By the name the component has in its own file: an import renamed through a barrel included.
    const file = resolveSpec(look.repo, source.file, entry.from, entry.original);
    if (!file || look.ctx.library.test(file) || file === look.frameFile) continue;
    if (look.otherFrames.includes(file)) {
      look.passed.add(file);
      continue;
    }
    if (!firstVisit(seen, `${file}#${entry.original}`, budget - 1)) continue;
    const other = look.load(file);
    if (!other) continue;
    for (const root of mainOf(other, look.frames, entry.original)) {
      const hit = frameIn(look, other, root.at, root.end, budget - 1, seen);
      if (hit) return { ...hit, via: [other.file, ...(hit.via ?? [])] };
    }
  }
  return null;
};

// Why the frame a screen draws is not the page's, or null: the frame itself must come from the file
// the page names (khuon.nhap); a presentation layer is the frame by its name, as the kit reads it,
// when it is imported, not defined in the file that draws it. A file that cannot be told (an alias
// read nowhere) is not compared, never off.
const frameOrigin = (repo, screen, hit, template) => {
  const page = template.page;
  if (hit.original !== template.frame) {
    return hit.from === null
      ? {
          why: `${screen} draws a ${hit.original} of its own (${hit.source.file}), not the layer of ${page} imported`,
        }
      : {};
  }
  if (!template.frameImport) return {};
  const named = template.frameFile ?? template.frameImport;
  if (hit.from === null) {
    return hit.source.file === template.frameFile
      ? {}
      : {
          why: `${screen} draws a ${hit.original} of its own (${hit.source.file}), not the frame of ${page} from ${named}`,
        };
  }
  const file = resolveSpec(repo, hit.source.file, hit.from, hit.original);
  if (file && template.frameFile) {
    return file === template.frameFile
      ? {}
      : {
          why: `${screen} draws ${hit.original} from ${file}, not the frame of ${page} from ${named}`,
        };
  }
  if (hit.from === template.frameImport) return {};
  return {
    unread: file
      ? `${screen}: ${page} names the frame's file ${template.frameImport}, which is not in the copy`
      : `${screen}: the counter cannot tell which file ${hit.from} (the import of ${hit.original} in ${hit.source.file}) is, so not whether it is the frame of ${page}`,
  };
};

// A screen as one file stands for it: its main render, the frame each of its trees holds (or the
// element drawn outermost, with no frame to look for), the files read, and the forbidden components
// each of those files uses by the kit's rule.
const screenLayout = (repo, file, template, ctx) => {
  const frames = template?.frames ?? [];
  const frameFile = template?.frameFile ?? null;
  const cache = new Map();
  const load = (where) => {
    if (!cache.has(where)) {
      const text = readAt(repo, where);
      cache.set(where, text === null ? null : sourceFrom(where, text));
    }
    return cache.get(where);
  };
  const source = load(file);
  if (!source) return null;
  const trees = mainOf(source, frames);
  const look = {
    repo,
    ctx,
    frames,
    frameFile,
    load,
    otherFrames: template?.otherFrames ?? [],
    passed: new Set(),
  };
  const hits = frames.length
    ? trees.map((tree) => ({
        tree,
        hit: frameIn(look, source, tree.at, tree.end, FOLLOW, new Map()),
      }))
    : [];
  const first = hits.find((item) => item.hit)?.hit ?? null;
  let layout;
  if (first) {
    const node = nodeAt(first.source.roots, first.at);
    layout = {
      frame: frames[0],
      parts: node ? partsOf(node, ctx.isOverlay) : [],
      roles: node ? rolesOf(node, ctx.isOverlay, ctx.needOf) : [],
    };
  } else {
    let node = outermostOf(source, trees.at(-1) ?? null, ctx.isOverlay);
    let where = source;
    // A thin page that only draws a component of its own, given nothing between its tags.
    const entry =
      node && node.empty && /^[A-Z]/.test(node.name) ? source.imports.spec.get(node.name) : null;
    const next = entry ? resolveSpec(repo, file, entry.from, entry.original) : null;
    if (next && !ctx.library.test(next) && load(next)) {
      where = load(next);
      node = outermostOf(
        where,
        mainOf(where, frames, entry.original).at(-1) ?? null,
        ctx.isOverlay,
      );
    }
    layout = node
      ? {
          frame: node.name || "Fragment",
          parts: partsOf(node, ctx.isOverlay),
          roles: rolesOf(node, ctx.isOverlay, ctx.needOf),
          where: where.file,
        }
      : { frame: null, parts: [], roles: [], where: file };
  }
  // Where the frame would stand in a source that draws none (item 26.7): a component the page forbids
  // outside the frame that its main render draws, found as the frame is (a variable, a component of
  // its own, files down), with its parts; first those the page gives the frame for (thay_cho), then
  // the rest of the forbidden list. A screen read at the frame is compared with a sample read there,
  // at the same level, not with the sample's outermost element.
  let atFrame = null;
  const outside = template?.forbidden ?? [];
  if (frames.length > 0 && !first && outside.length > 0) {
    const givenFor = outside.filter((name) => frames.includes(template.replacements[name]));
    const standIn = (names) =>
      names.length === 0
        ? null
        : trees
            .map((tree) =>
              frameIn(
                { ...look, frames: names, passed: new Set() },
                source,
                tree.at,
                tree.end,
                FOLLOW,
                new Map(),
              ),
            )
            .find(Boolean);
    const stand = standIn(givenFor) ?? standIn(outside.filter((name) => !givenFor.includes(name)));
    const node = stand ? nodeAt(stand.source.roots, stand.at) : null;
    if (node) {
      atFrame = {
        frame: frames[0],
        standsIn: stand.original,
        parts: partsOf(node, ctx.isOverlay),
        roles: rolesOf(node, ctx.isOverlay, ctx.needOf),
      };
    }
  }
  // Every file walked to the frame, in every branch of the main render.
  const walked = hits.flatMap(({ hit }) => (hit ? [...(hit.via ?? []), hit.source.file] : []));
  const read = [...new Set([file, ...walked, ...(layout.where ? [layout.where] : [])])];
  // The kit checks the files of the kind: the screen's file, and the files the reading went to for
  // the frame (a thin page's view, a list of the repository's own); not every component they draw.
  const checked = read.filter((where) => where !== frameFile);
  const forbidden = [];
  const dynamic = [];
  for (const where of checked) {
    const result = template ? forbiddenIn(template, readAt(repo, where)) : { found: [] };
    if (result.dynamic) dynamic.push(where);
    for (const item of result.found) {
      if (!template.excused(where, item.name)) forbidden.push({ ...item, file: where });
    }
  }
  // One tree that holds the frame is enough: the branches of a ternary are as an early return.
  const missing = hits.some((item) => item.hit) ? [] : hits.map((item) => item.tree);
  return {
    frame: layout.frame,
    parts: layout.parts,
    roles: layout.roles,
    read,
    trees: trees.length,
    missing: missing.map((tree) => `${tree.name || "a fragment"} (${file})`),
    passed: [...look.passed],
    hits: hits.map((item) => item.hit).filter(Boolean),
    atFrame,
    forbidden,
    dynamic,
  };
};

export const shown = (layout) =>
  `${layout.standsIn ? `${layout.standsIn} (where the frame ${layout.frame} stands)` : layout.frame} > ${layout.parts.join(", ") || "(no part)"}`;
// What D2 compares (item 26.6): the frame and the role of each of its parts, not their tag names.
const byRole = (layout) => `${layout.frame} > ${(layout.roles ?? layout.parts).join(", ")}`;

// ---- judging a screen ----

// Why a screen does not draw the page's frame: a tree of its main render must hold the frame or one
// of its presentation layers, and the frame itself must come from the page's file. `unread`: the
// counter cannot tell, and gives no number.
const frameProblem = (repo, screen, layout, template) => {
  const page = template.page;
  if (layout.trees === 0) {
    return {
      why: `${screen}: the main render draws no JSX, so not the frame ${template.frame} of ${page}`,
    };
  }
  if (layout.missing.length > 0) {
    return {
      why: `${screen}: the main render does not draw the frame ${template.frame} of ${page}: ${layout.missing.length === 1 ? `${layout.missing[0]} does not hold it` : `none of ${layout.missing.join(", ")} holds it`}, with the repository's own components followed ${FOLLOW} files down${layout.passed.length > 0 ? `, not through the frame of another kind (${layout.passed.join(", ")})` : ""}`,
    };
  }
  for (const hit of layout.hits) {
    const origin = frameOrigin(repo, screen, hit, template);
    if (origin.why || origin.unread) return origin;
  }
  return {};
};

const forbiddenProblem = (screen, layout, template) => {
  if (layout.forbidden.length === 0) return null;
  const names = layout.forbidden.map((item) => {
    const instead = template.replacements[item.name];
    return `${item.name} (${item.file}${instead ? `; ${template.page} gives ${instead} for it` : ""})`;
  });
  return `${screen} uses ${[...new Set(names)].join(", ")}, which ${template.page} forbids outside the frame`;
};

// Why one screen is off its template, or null. A reference that is the frame's own file makes the
// frame the template: there is no layout of a screen to compare with, and the main render drawing
// the frame is the whole of it.
const offTemplate = (repo, screen, layout, template, reference) => {
  const { why: frame = null, unread = null } = template?.frame
    ? frameProblem(repo, screen, layout, template)
    : {};
  const forbidden = template ? forbiddenProblem(screen, layout, template) : null;
  const frameIsReference = Boolean(
    reference && template?.frameFile && reference.file === template.frameFile,
  );
  // A screen read at the frame against a sample that draws none: the sample where the frame stands.
  const sample =
    reference && layout.hits.length > 0 && reference.layout.hits.length === 0
      ? (reference.layout.atFrame ?? reference.layout)
      : reference?.layout;
  const compared =
    !frame &&
    reference &&
    !frameIsReference &&
    reference.file !== screen &&
    byRole(sample) !== byRole(layout)
      ? `${screen} lays out ${shown(layout)} (by role: ${byRole(layout)}) where ${reference.file} lays out ${shown(sample)} (by role: ${byRole(sample)})`
      : null;
  const why = [frame, forbidden, compared].filter(Boolean);
  return { why: why.length > 0 ? why.join("; ") : null, unread };
};

const pageReference = (repo, template, ctx) => {
  if (!template?.reference) return null;
  const layout = screenLayout(repo, template.reference, template, ctx);
  return layout ? { file: template.reference, layout } : null;
};

const unreadable = (layout) =>
  layout.dynamic.length > 0
    ? `${layout.dynamic.join(", ")} imports on the fly (import(), require()), which the kit does not read`
    : null;

// The screens a run built, against the template of their kind. ctx: { isOverlay, library }.
export function countScreens(repo, screens, templates, ctx) {
  const missing = screens.filter((screen) => readAt(repo, screen.file) === null);
  if (missing.length > 0) {
    return {
      not_compared: missing
        .map((screen) => `${screen.id}: ${screen.file} is not in the copy at the head`)
        .join("; "),
    };
  }
  const alone = [];
  const unread = [];
  const judged = screens.map((screen) => {
    const template = templates.get(screen.kind) ?? null;
    const layout = screenLayout(repo, screen.file, template, ctx);
    const ofKind = screens.filter((other) => other.kind === screen.kind);
    const fromPage = pageReference(repo, template, ctx);
    const reference = fromPage ?? {
      file: ofKind[0].file,
      layout: screenLayout(repo, ofKind[0].file, template, ctx),
    };
    if (!template && ofKind.length < 2) alone.push(screen.id);
    const cannot = unreadable(layout);
    if (cannot) unread.push(`${screen.id}: ${cannot}`);
    // A file the page takes out of its kind (ngoai_le with no khoi) is not judged by it, as the kit.
    const left = template?.left.includes(screen.file)
      ? `${template.page} takes ${screen.file} out of the kind ${screen.kind} (ngoai_le with no khoi)`
      : null;
    const judgedAs = left
      ? { why: null, unread: null }
      : offTemplate(repo, screen.file, layout, template, reference);
    if (judgedAs.unread) unread.push(judgedAs.unread);
    const why = judgedAs.why;
    return {
      id: screen.id,
      kind: screen.kind,
      file: screen.file,
      read: layout.read,
      layout: shown(layout),
      template_from: !template ? "first-screen" : fromPage ? "page" : "page+first-screen",
      reference: reference.file,
      off: why !== null,
      ...(why ? { why } : {}),
      ...(left ? { left_out: left } : {}),
    };
  });
  const problems = [
    ...alone.map(
      (id) =>
        `${id}: no page under ${KINDS_FOLDER} for its kind, and no other screen of it to compare with`,
    ),
    ...unread,
  ];
  if (problems.length > 0) return { not_compared: problems.join("; "), screens: judged };
  return { counted: judged.filter((screen) => screen.off).length, screens: judged };
}

// Every file of the repository at the head a page names as a screen of its kind, against the same
// template. files: the files of the head.
export function countRepositoryScreens(repo, files, templates, ctx) {
  if (templates.size === 0) {
    return { not_compared: `no page under ${KINDS_FOLDER} says which files are of which kind` };
  }
  const unlisted = [...templates].filter(([, template]) => template.globs.length === 0);
  if (unlisted.length > 0) {
    return {
      not_compared: unlisted
        .map(([name, template]) =>
          template.registry
            ? `the kind ${name} names its screens through ${template.registry} (nhan_dien.${REGISTRY_KEY} of ${template.page}), which the counter does not read`
            : `the kind ${name} names no file pattern of its screens in ${template.page}`,
        )
        .join("; "),
    };
  }
  const off = [];
  const unread = [];
  for (const [, template] of templates) {
    const reference = pageReference(repo, template, ctx);
    const ofKind = files.filter(
      (file) =>
        !template.left.includes(file) &&
        file !== template.frameFile &&
        template.globs.some((glob) => globPattern(glob).test(file)),
    );
    for (const file of ofKind) {
      const layout = screenLayout(repo, file, template, ctx);
      if (!layout) continue;
      const cannot = unreadable(layout);
      if (cannot) {
        unread.push(`${file}: ${cannot}`);
        continue;
      }
      const { why, unread: cannotTell } = offTemplate(repo, file, layout, template, reference);
      if (cannotTell) unread.push(cannotTell);
      else if (why) off.push(why);
    }
  }
  return { count: off.length, off, unread };
}
