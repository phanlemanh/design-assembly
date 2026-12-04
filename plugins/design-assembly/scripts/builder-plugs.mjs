// The plugs from outside the owner chose at the sockets a builder meets (spec 0027), as the rules
// page and the rules slot of the brief say them: one sentence for each, naming the socket, what to
// use and when, and the row of the decision ledger it rests on. Which plugs those are is read the
// way the gate reads them (owner-calls.mjs), so the page, the brief and the gate never differ; what
// each is called and how it is got comes from the plugin's plug files. Nothing here writes.
import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { BUILDER_SOCKETS, outsidePlugs } from "../templates/tools/design-assembly/owner-calls.mjs";
import { readCapabilities } from "./capabilities.mjs";
import { FIXED_SECTION } from "./principles.mjs";

// The section of the rules page that says them, right after what the owner fixed before any value.
export const PLUGS_SECTION = "Plugs the owner chose";

// How a builder reaches a plug, by its kind: a skill it calls, a server it asks, a package it uses.
const KIND_WORDS = {
  skill: (name) => `the skill \`${name}\``,
  mcp: (name) => `the server \`${name}\``,
  package: (name) => `the package \`${name}\``,
};

// The name a builder calls a plug by: its first skill, else its first server, else its first name.
function callName(plug, file) {
  const first = (key) => (Array.isArray(file?.[key]) ? file[key][0] : undefined);
  return first("skills") ?? first("mcp_servers") ?? first("names") ?? plug;
}

// The sentence of one plug, for the rules page and the brief.
export function plugSentence({ socket, plug, id, kind, name }) {
  const about = BUILDER_SOCKETS[socket];
  const use = (KIND_WORDS[kind] ?? KIND_WORDS.skill)(name);
  const declare = about.each_screen
    ? ` Each screen's list says you used it, or why not, with one choice whose basis is \`decision:${id}\`: the gate fails without it.`
    : "";
  return `At the ${about.name} socket the owner chose ${plug} (\`decision:${id}\`): ${about.when}, use ${use}.${declare}`;
}

// The plugs from outside chosen at a builder's sockets, each with its sentence. `rows` are the
// rows of the decision ledger, or the ledger is read from `root`.
export function builderPlugs(rows, caps = readCapabilities()) {
  return outsidePlugs(rows).map((chosen) => {
    const file = caps.plugs.find((plug) => plug.id === chosen.plug);
    const found = { ...chosen, kind: file?.kind ?? "skill", name: callName(chosen.plug, file) };
    return { ...found, says: plugSentence(found) };
  });
}

// The same, for the repository at `root`. A decision ledger that cannot be read gives none here:
// the gate's own check of the ledger says why.
export function builderPlugsOf(root) {
  let rows;
  try {
    rows = readLedger(root) ?? [];
  } catch {
    rows = [];
  }
  return builderPlugs(rows);
}

// The rules page with its plug section said again from `plugs`, the rest kept byte for byte: the
// section stands where the page writes it, after what the owner fixed, else before the first other
// section, else at the end; with no plug it is taken out. A page the scripts did not write (no
// title of theirs) is returned as it is.
export function withPlugSection(page, plugs) {
  if (!page.includes("# Design rules the gate holds")) return page;
  const heading = `\n## ${PLUGS_SECTION}\n`;
  const sectionEnd = (text, from) => {
    const next = text.indexOf("\n## ", from + 1);
    return next === -1 ? text.length : next;
  };
  let rest = page;
  const at = rest.indexOf(heading);
  if (at !== -1) rest = rest.slice(0, at) + rest.slice(sectionEnd(rest, at));
  if (plugs.length === 0) return rest;
  const block = `${heading}\n${plugs.map((plug) => `- ${plug.says}`).join("\n")}\n`;
  const fixed = rest.indexOf(`\n## ${FIXED_SECTION}\n`);
  const first = rest.indexOf("\n## ");
  const place = fixed !== -1 ? sectionEnd(rest, fixed) : first !== -1 ? first : rest.length;
  const before = rest.slice(0, place).replace(/\n*$/, "\n");
  const after = rest.slice(place);
  return `${before}${block}${after.length > 0 ? after : ""}`;
}
