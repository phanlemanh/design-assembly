// What a template decides of its own props, held at every place that draws it (spec 0038, slice 2).
// A page of a kind of screen may say it in the plugin's own part of the frame, `khuon.props`:
//
//   khuon:
//     ten: Table
//     nhap: "@/components/table"
//     props:
//       content: [title, rows]          what each screen fills, and may pass as it needs
//       same:                           what the template decides: passed alike everywhere, or nowhere
//         - density
//         - { name: storageKey, value: own }        passed everywhere, each with a value of its own
//         - name: resizable
//           except:                     the places let off this one prop, each with its reason
//             - { file: src/lists/Returns.tsx, why: the returns list is printed }
//
// The check `template-use`, under the ledger-shapes row, is red on such a page, naming the place and
// the prop: a prop of `same` passed at one place and not at another, or written with two values
// where it does not say `value: own`; a prop a place passes that is in neither group; and a
// declaration that is not whole. A value that is computed or written before an object the place
// spreads, and a prop missing at a place that spreads one, cannot be read: the gate says so, and
// never counts it as checked. A page with no `props` is read as before, and where no page has any, no source is read at all, so an upgrade
// turns nothing red.
//
// The places and what each passes are read from the source as template-uses.mjs reads them; nothing
// is kept in a file. A page lets nothing go but by the owner: `exceptionsOf` says what a branch takes
// out of what the pages of kinds hold, and the wall (owner-calls.mjs) holds each until the owner
// keeps it.
import path from "node:path";

import { closing } from "./components.mjs";
import { readSources } from "./governance.mjs";
import { pastTypeArguments } from "./jsx-text.mjs";
import { KEY, readKinds, readPages } from "./screens.mjs";
import { kindItem, OWN_VALUE, PROPS_KEY } from "./template-props.mjs";
import { aliasesAt, readingFrom, usesOf } from "./template-uses.mjs";

// The check, as the ledger-shapes row holds it wherever the row is written.
export const TEMPLATE_USE_CHECK = { kind: "template-use" };

const PROPS = `${KEY.frame}.${KEY.props}`;
const SAME = `${PROPS}.${PROPS_KEY.same}`;
const CONTENT = `${PROPS}.${PROPS_KEY.content}`;
// What the check knows of the pages that declare: what is red, whether a place is among it, what is
// said without failing, the counts, and the template of each page with its places and its own code.
// This one, where no page declares anything.
const nothing = () => ({ problems: [], departs: false, notes: [], done: [], templates: {} });
// How many faults one line of the gate says, and how many places one fault names.
const SHOWN = 3;

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const few = (list) =>
  list.length > SHOWN
    ? `${list.slice(0, SHOWN).join(", ")} and ${list.length - SHOWN} more`
    : list.join(", ");
const twice = (list) => [...new Set(list.filter((item, index) => list.indexOf(item) !== index))];
const plain = (file) => (file ? path.posix.normalize(file) : "");

// Places as a person reads them: each file once, with which of its drawings where it has several.
function placesOf(uses, all) {
  return [...new Set(uses.map((use) => use.file))].map((file) => {
    const which = uses.filter((use) => use.file === file).map((use) => use.render);
    return all.filter((use) => use.file === file).length > 1
      ? `${file} (drawing${which.length > 1 ? "s" : ""} ${which.join(", ")})`
      : file;
  });
}

// How one place passes a prop, as text: its value, or only that it is passed where the value is each
// place's own; that it does not pass it; or null where the source does not tell.
function asPassed({ name, value }, use) {
  if (!(name in use.props)) return use.spread ? null : "not passed";
  if (value === OWN_VALUE) return "passed";
  return "value" in use.props[name] ? JSON.stringify(use.props[name].value) : null;
}

// How the places held to one prop pass it: `problems`, what is red; `unread`, the places where it
// cannot be read; `agreed`, how all of them pass it, as text, or null where they do not agree or
// some cannot be read.
function heldAlike(prop, held, all) {
  const { name } = prop;
  const passed = held.filter((use) => name in use.props);
  const lacking = held.filter((use) => !(name in use.props));
  const absent = lacking.filter((use) => !use.spread);
  const problems = [];
  if (passed.length > 0 && absent.length > 0) {
    // The odd ones out are named; where neither side is the odd one, both are.
    const [at, off] = [passed, absent].map((uses) => few(placesOf(uses, all)));
    const others = `${absent.length === lacking.length ? "the other " : ""}${absent.length} places`;
    problems.push(
      absent.length < passed.length
        ? `${name} is passed at ${passed.length} of ${held.length} places and not at ${off}`
        : `${name} is passed at ${at} and not at ${absent.length > passed.length ? others : off}`,
    );
  }
  const written = new Map();
  if (prop.value !== OWN_VALUE) {
    for (const use of passed.filter((item) => "value" in item.props[name])) {
      const value = JSON.stringify(use.props[name].value);
      written.set(value, [...(written.get(value) ?? []), use]);
    }
  }
  if (written.size > 1) {
    const said = [...written].map(([value, uses]) => `${value} at ${few(placesOf(uses, all))}`);
    problems.push(
      `${name} is written ${said.join(" and ")}: one value everywhere, or ${PROPS_KEY.value}: ${OWN_VALUE} where each place's value is its own by nature`,
    );
  }
  const unread = held.filter((use) => asPassed(prop, use) === null);
  const alike = problems.length === 0 && unread.length === 0 && held.length > 0;
  return { problems, unread, agreed: alike ? asPassed(prop, held[0]) : null };
}

// Whether a type is made of object types this same file writes out, so that every name it takes is
// written here. A type brought in, made by another one, or open to any name may take more.
function writtenHere(type, code, seen = new Set()) {
  let at = 0;
  for (;;) {
    at += /^[\s|&]*/.exec(type.slice(at))[0].length;
    if (type[at] === "{") {
      const end = closing(type, at);
      if (end === -1 || /[{;,\n]\s*(?:readonly\s+)?\[/.test(type.slice(at, end))) return false;
      at = end + 1;
    } else {
      const name = /^[A-Za-z_$][\w$]*/.exec(type.slice(at))?.[0];
      if (!name || seen.has(name)) return false;
      const face = new RegExp(`\\binterface\\s+${escaped(name)}\\b([^{]*)`).exec(code);
      const alias = new RegExp(`\\btype\\s+${escaped(name)}\\b`).exec(code);
      if (face) {
        const body = code.slice(face.index + face[0].length);
        if (/\bextends\b/.test(face[1]) || !writtenHere(body, code, seen)) return false;
      } else if (alias) {
        const from = pastTypeArguments(code, alias.index + alias[0].length);
        const body = /^\s*=/.exec(code.slice(from));
        const inner = new Set([...seen, name]);
        if (!body || !writtenHere(code.slice(from + body[0].length), code, inner)) return false;
      } else return false;
      at = pastTypeArguments(type, at + name.length);
    }
    if (!/^\s*[|&]/.test(type.slice(at))) return true;
  }
}

// The first parameter of the ones written between two parentheses.
function firstOf(parameters) {
  let depth = 0;
  for (let i = 0; i < parameters.length; i += 1) {
    if ("{[(".includes(parameters[i])) {
      const end = closing(parameters, i);
      if (end === -1) break;
      i = end;
    } else if (parameters[i] === "<") depth += 1;
    else if (parameters[i] === ">" && parameters[i - 1] !== "=") depth -= 1;
    else if (parameters[i] === "," && depth === 0) return parameters.slice(0, i).trim();
  }
  return parameters.trim();
}

// Whether the file of a template writes out every name it takes: a function whose props are taken
// apart with no rest and no type, or typed by object types of this file. Anything else is not told.
function tellsItsProps(template, code) {
  const name = escaped(template);
  const head = new RegExp(
    `\\bfunction\\s+${name}(?![\\w$])|\\bconst\\s+${name}\\s*=\\s*(?:async\\s+)?(?:function\\b\\s*[\\w$]*)?`,
  ).exec(code);
  if (!head) return false;
  const from = pastTypeArguments(code, head.index + head[0].length);
  const open = from + /^\s*/.exec(code.slice(from))[0].length;
  const close = code[open] === "(" ? closing(code, open) : -1;
  if (close === -1) return false;
  const first = firstOf(code.slice(open + 1, close));
  if (first === "") return true;
  const end = first.startsWith("{") ? closing(first, 0) : -1;
  const typed = /^\s*\??\s*:\s*([\s\S]+)$/.exec(
    end === -1 ? first.replace(/^[A-Za-z_$][\w$]*/, "") : first.slice(end + 1),
  );
  if (typed) return writtenHere(typed[1], code);
  return end !== -1 && !first.slice(0, end).includes("...");
}

// Whether a name stands nowhere in the template's own file.
const unwritten = (name, code) => !new RegExp(`(?<![\\w$-])${escaped(name)}(?![\\w$-])`).test(code);

// What is wrong with what one page declares, whatever the places pass.
function faultsOf({ page, props, template, uses, code }) {
  const found = [];
  const same = props.same.map((item) => item.name);
  if (props.content.length + same.length === 0)
    found.push(`${page} declares ${PROPS} and names none`);
  for (const [group, names] of [
    [CONTENT, props.content],
    [SAME, same],
  ]) {
    if (names.includes("")) found.push(`${page} has an entry with no name under ${group}`);
    for (const name of twice(names.filter(Boolean)))
      found.push(`${page} names ${name} twice under ${group}`);
  }
  for (const name of new Set(same.filter((item) => item && props.content.includes(item)))) {
    found.push(`${page} puts ${name} in both groups of ${PROPS}`);
  }
  for (const { name, value, except } of props.same) {
    if (value !== null && value !== OWN_VALUE)
      found.push(
        `${page} writes ${name} with ${PROPS_KEY.value}: ${value}, and the one word read there is ${OWN_VALUE}`,
      );
    for (const file of twice(except.map((one) => plain(one.file)).filter(Boolean)))
      found.push(`${page} lets ${file} differ on ${name} twice`);
    for (const { file, why } of except) {
      if (!file) found.push(`${page}: an exception of ${name} names no file`);
      else if (!why) found.push(`${page} lets ${file} differ on ${name} without a reason (why)`);
      if (file && !uses.some((use) => use.file === plain(file)))
        found.push(
          `${page} lets ${file} differ on ${name}, and it is no place that draws ${template}`,
        );
    }
  }
  // A name no place passes is only a mistake where the template's own file shows it takes none such.
  const absent = [...props.content, ...same].filter(
    (name) => name && !uses.some((use) => name in use.props) && unwritten(name, code),
  );
  const told = absent.length > 0 && tellsItsProps(template, code);
  if (told) found.push(...absent.map((name) => `${page}: ${template} takes no ${name}`));
  return { found, untold: told ? [] : absent };
}

// One template a page declares the props of: what is red, what cannot be read, what no longer
// needs its exception, and the count of each group.
function judged({ page, template, props, uses, code }) {
  const { found: faults, untold } = faultsOf({ page, props, template, uses, code });
  if (props.content.length + props.same.length === 0) return { ...nothing(), problems: faults };
  const of = `${page}, ${template}`;
  const departures = [];
  const unread = new Map();
  const stale = [];
  let alike = 0;
  for (const prop of props.same.filter((item) => item.name)) {
    const { name } = prop;
    const off = new Set(prop.except.map((one) => plain(one.file)));
    const held = uses.filter((use) => !off.has(use.file));
    const found = heldAlike(prop, held, uses);
    departures.push(...found.problems.map((line) => `${of}: ${line}`));
    for (const place of placesOf(found.unread, uses))
      unread.set(place, [...(unread.get(place) ?? []), name]);
    if (found.agreed === null) continue;
    alike += 1;
    for (const file of off) {
      const there = uses.filter((use) => use.file === file);
      if (there.length > 0 && there.every((use) => asPassed(prop, use) === found.agreed))
        stale.push(`${name} at ${file}`);
    }
  }
  const known = new Set([...props.content, ...props.same.map((item) => item.name)]);
  const passed = [...new Set(uses.flatMap((use) => Object.keys(use.props)))].sort();
  const outside = passed
    .filter((name) => !known.has(name))
    .map((name) => {
      const at = uses.filter((use) => name in use.props);
      return `${of}: ${name} is passed at ${few(placesOf(at, uses))} and is in neither group of ${PROPS}: put it under ${PROPS_KEY.same} (every place passes it alike) or ${PROPS_KEY.content} (each screen fills its own)`;
    });
  const places = [...unread].map(([place, names]) => `${few(names)} at ${place}`);
  const said = [
    places.length > 0 && `cannot be read: ${few(places)}`,
    stale.length > 0 && `no longer differs: ${few(stale)}, so the exception can be taken out`,
    untold.length > 0 && `cannot tell whether ${template} takes ${few(untold)}`,
  ].filter(Boolean);
  const count = `${uses.length} place${uses.length === 1 ? "" : "s"}`;
  return {
    problems: [...faults, ...departures, ...outside],
    departs: departures.length > 0,
    notes: said.length > 0 ? [`${of}: ${said.join("; ")}`] : [],
    done: [
      `${of}, ${count}: ${alike} of ${props.same.length} under ${PROPS_KEY.same} read alike at every place held to it, ${props.content.length} under ${PROPS_KEY.content} left to each screen`,
    ],
  };
}

// The judgement of the pages that declare what their template decides, from the pages, the sources
// and the prefixes the build reads as a folder: what is red, what is said, and the counts.
export function factsFrom({ pages, sources, aliases }) {
  const kinds = readKinds(pages);
  const saying = kinds.filter((kind) => kind.props !== null);
  const found = nothing();
  if (saying.length === 0) return found;
  const names = new Set(saying.map((kind) => kind.template.name).filter(Boolean));
  const about = kinds.filter((kind) => names.has(kind.template.name)).map((kind) => kind.file);
  const read = readingFrom(sources, aliases);
  const { templates } = usesOf(
    Object.fromEntries(about.map((file) => [file, pages[file]])),
    read,
    null,
  );
  for (const kind of saying.filter((item) => !item.template.name)) {
    found.problems.push(
      `${kind.file} declares ${PROPS} and names no template (${KEY.frame}.${KEY.frameName})`,
    );
  }
  for (const template of templates) {
    const by = saying.filter((kind) => kind.template.name === template.name);
    const [{ file: page, props }] = by;
    if (by.length > 1) {
      found.problems.push(
        `${by.map((kind) => kind.file).join(" and ")} both declare ${PROPS} for ${template.name}: one page speaks for a template`,
      );
    } else if (template.file === null) {
      found.problems.push(
        `${page} declares ${PROPS} for ${template.name}, and no file of the source that declares ${template.name} was found: write ${KEY.frame}.${KEY.frameImport} as the screens import it`,
      );
    } else {
      const code = read.code[template.file];
      const one = judged({ page, template: template.name, props, uses: template.uses, code });
      found.templates[page] = { name: template.name, uses: template.uses, code };
      for (const key of ["problems", "notes", "done"]) found[key].push(...one[key]);
      found.departs ||= one.departs;
    }
  }
  return found;
}

// The same from the repository on disk. No source is read where no page declares anything.
export function templateUseFacts(root) {
  const pages = readPages(root);
  if (readKinds(pages).every((kind) => kind.props === null)) return nothing();
  return factsFrom({ pages, sources: readSources(root), aliases: aliasesAt(root) });
}

// Why what a page says its template decides does not hold, or null. The way out is said where a
// place departs; each fault of the page itself names its own.
export function templateUseProblem(facts) {
  const problems = facts?.problems ?? [];
  if (problems.length === 0) return null;
  const more = problems.length > SHOWN ? `; and ${problems.length - SHOWN} more` : "";
  const way = facts.departs
    ? ` What ${SAME} names is passed alike at every place, or at none: change the places left. A place that must differ goes under ${PROPS_KEY.except} of that prop with its reason, and the owner is asked: decide --ask --hard-to-undo --item '${kindItem("PAGE", "FILE", "PROP")}'.`
    : "";
  return `${problems.slice(0, SHOWN).join("; ")}${more}.${way} node tools/design-assembly/template-uses.mjs lists every place`;
}

// What the gate says without failing, at most one line for each template: what it could not read,
// and the exceptions nothing needs any more.
export const templateUseNotes = (facts) => facts?.notes ?? [];

// What the check read on its way, one line for each template a page speaks for: how much of it is
// held at every place, and how much is left to each screen.
export const templateUseDone = (facts) => facts?.done ?? [];

// The exceptions of `now` that `before` lacks, each { file, part, why }: a part where the whole file
// was out already is narrower, and is none. One whose file was only moved (the same part and words,
// the old file gone, the new file new) is the old one, and an old one is moved to one file.
function broughtIn(before, now, { there, was }) {
  const gone = before.filter((one) => !there(one.file));
  return now
    .filter((one) => one.file !== "")
    .filter(
      (one) =>
        !before.some(
          (old) => old.file === one.file && (old.part === one.part || old.part === null),
        ),
    )
    .filter((one) => {
      const at = was(one.file)
        ? -1
        : gone.findIndex((old) => old.part === one.part && old.why === one.why);
      if (at !== -1) gone.splice(at, 1);
      return at === -1;
    });
}

// What a page leaves out of its kind, and the places it lets off a prop its template decides.
const outsideOf = (kind) => (kind?.outside ?? []).map((one) => ({ ...one, file: plain(one.file) }));
const letOffOf = (kind) =>
  (kind?.props?.same ?? []).flatMap(({ name, except }) =>
    except.map(({ file, why }) => ({ file: plain(file), part: name, why })),
  );
const says = (kind) =>
  Boolean(kind?.props) && kind.props.content.length + kind.props.same.length > 0;

// What a branch takes out of what the pages of kinds hold (spec 0038, M7): `asked`, the words of each
// item only the owner lets go, by the item; `opened`, what is said and not asked. An exception the
// branch adds is asked, and so is what goes around one: a prop held as the same and let go, a new
// prop left to each screen that one place alone passes, and the words of a template taken away, with
// their page or without it.
//
// `before` and `now` hold the pages the branch changed, by path, as its base and this checkout have
// them; `renamed`, the pages renamed, { from, to } by name; `templates`, what the check read of each
// page's template; `there` and `was`, whether a file is in this checkout, and was in the base.
export function exceptionsOf({ before, now, renamed = [], templates = {}, there, was }) {
  const named = (pages) => new Map(readKinds(pages).map((kind) => [kind.name, kind]));
  const [then, today] = [named(before), named(now)];
  const found = { asked: {}, opened: [] };
  const ask = (words, ...item) => {
    found.asked[kindItem(...item)] ??= words;
  };
  const silenced = (name, old) =>
    ask(`taking away what ${old.file} says ${old.template.name} decides (${PROPS})`, name);
  for (const [name, kind] of today) {
    const from = renamed.find((pair) => pair.to === name)?.from ?? name;
    const old = then.get(from) ?? null;
    then.delete(from);
    const template = kind.template.name;
    // A file left out of the kind is asked only where the page says what its template decides, now or
    // until this branch: elsewhere it is mostly a piece of a screen the page took for a screen.
    const told = says(old) || says(kind);
    const left = told ? broughtIn(outsideOf(old), outsideOf(kind), { there, was }) : [];
    for (const { file, part } of left) {
      const on = part === null ? "" : ` on ${part}`;
      ask(
        `${file} ${part === null ? "leaving" : "departing from"} the kind ${name}${on}`,
        name,
        file,
        part,
      );
    }
    for (const { file, part } of broughtIn(letOffOf(old), letOffOf(kind), { there, was }))
      ask(
        `${file} passing ${part} to ${template} otherwise than its other places`,
        name,
        file,
        part,
      );
    if (!says(old)) continue;
    if (!says(kind)) {
      silenced(name, old);
      continue;
    }
    const known = templates[kind.file] ?? null;
    const same = new Map(kind.props.same.map((prop) => [prop.name, prop]));
    for (const prop of old.props.same.filter((one) => one.name)) {
      const next = same.get(prop.name);
      const own = next?.value === OWN_VALUE && prop.value !== OWN_VALUE;
      if (next && !own) continue;
      const content = kind.props.content.includes(prop.name);
      // A prop the template surely takes no more holds nothing: the page had to drop its name.
      const taken =
        old.template.name !== template ||
        !known ||
        !unwritten(prop.name, known.code) ||
        !tellsItsProps(template, known.code);
      if (!next && !content && !taken) continue;
      const how = own
        ? "now given a value of each place's own"
        : content
          ? "now left to each screen"
          : "now named nowhere";
      ask(
        `${prop.name}, which ${old.file} held the same at every place of ${old.template.name}, ${how},`,
        name,
        null,
        prop.name,
      );
    }
    // A prop new to the page and left to each screen: where one place of several passes it, it is a
    // setting of that one place, and the owner is asked; else it is said. A page that speaks for
    // another template now says it for the first time. Where the places could not be read the page is
    // red already: there is no count to give.
    const had = new Set([...old.props.content, ...old.props.same.map((prop) => prop.name)]);
    const opened = new Set(kind.props.content.filter((one) => one && !had.has(one)));
    for (const prop of known ? opened : []) {
      const at = known.uses.filter((use) => prop in use.props);
      const of = known.uses.length;
      if (at.length === 1 && of > 1 && old.template.name === template) {
        ask(
          `${prop}, which this branch puts under ${CONTENT} of ${kind.file} and passes to ${template} at one place of ${of} (${at[0].file}),`,
          name,
          null,
          prop,
        );
        continue;
      }
      found.opened.push(
        `${kind.file}, ${template}: this branch puts ${prop} under ${CONTENT}, passed at ${at.length} of ${of} places; the gate cannot tell a prop each screen fills from one its template should decide`,
      );
    }
  }
  // What is left in `then` went with its page.
  for (const [name, old] of then) if (says(old)) silenced(name, old);
  return found;
}

// A page that declares one prop its two places do not pass alike, for the gate to see the check fail
// on every repository, one that declares nothing included.
const PLANTED = {
  pages: {
    "design/patterns/changed-copy.md":
      "---\nnhom: changed-copy\nkhuon:\n  ten: ChangedCopy\n  props:\n    same: [wide]\n---\n",
  },
  sources: {
    "changed-copy.jsx": "export function ChangedCopy({ wide }) {\n  return wide;\n}\n",
    "one.jsx":
      'import { ChangedCopy } from "./changed-copy";\nexport const One = () => <ChangedCopy wide />;\n',
    "two.jsx":
      'import { ChangedCopy } from "./changed-copy";\nexport const Two = () => <ChangedCopy />;\n',
  },
  aliases: [],
};

// The check as the gate runs it.
export const TEMPLATE_USE = {
  run: (state) => templateUseProblem(state.templateUse),
  notes: (state) => templateUseNotes(state.templateUse),
  done: (state) => templateUseDone(state.templateUse),
  change: (state) => ({ ...state, templateUse: factsFrom(PLANTED) }),
};
