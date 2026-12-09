// The plugs from outside the owner chose at the sockets a builder meets (spec 0027), as the rules
// page and the rules slot of the brief say them: one sentence for each, naming the socket, what to
// use and when, and the row of the decision ledger it rests on. Which plugs those are is read the
// way the gate reads them (owner-calls.mjs), and what each is and the sentence come from the tools'
// own plug-sentence.mjs, made from the plugin's plug files (spec 0032, M9): the page, the brief, the
// gate and the answer for the loop never differ. Nothing here writes.
import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { outsidePlugs } from "../templates/tools/design-assembly/owner-calls.mjs";
import { plugFacts, plugSentence } from "../templates/tools/design-assembly/plug-sentence.mjs";
import { FIXED_SECTION } from "./principles.mjs";

// The section of the rules page that says them, right after what the owner fixed before any value.
export const PLUGS_SECTION = "Plugs the owner chose";

// The plugs from outside chosen at a builder's sockets, each with its sentence. `rows` are the
// rows of the decision ledger, or the ledger is read from `root`.
export function builderPlugs(rows) {
  return outsidePlugs(rows).map((chosen) => {
    const { kind, call } = plugFacts(chosen.plug, chosen.socket);
    return { ...chosen, kind, name: call, says: plugSentence(chosen) };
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
