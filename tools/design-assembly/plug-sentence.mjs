// What a plug from outside the owner chose at a builder's socket is, for the tools a repository
// runs with no plugin beside them (spec 0032): its kind, the name a session calls it by, the
// package that carries it and its roles there, from the installed table made of the plugin's plug
// files (plugs/outside-plugs.mjs, M5); and the one sentence the rules page, the rules slot of the
// brief and the answer for the loop all say of it (M9).
// owner-calls.mjs imports this file too: neither may use the other's exports while it loads.
import { BUILDER_SOCKETS } from "./owner-calls.mjs";
import { OUTSIDE_PLUGS } from "./plugs/outside-plugs.mjs";

// How a builder reaches a plug, by its kind: a skill it calls, a server it asks, a package it uses.
const KIND_WORDS = {
  skill: (name) => `the skill \`${name}\``,
  mcp: (name) => `the server \`${name}\``,
  package: (name) => `the package \`${name}\``,
};

// What the table says of a plug at a socket: kind, call, provided_by and its roles there. A plug the
// table does not have is a skill called by its own id, a composer, as before this spec.
export function plugFacts(plug, socket) {
  const known = Object.hasOwn(OUTSIDE_PLUGS, plug) ? OUTSIDE_PLUGS[plug] : null;
  return {
    kind: known?.kind ?? "skill",
    call: known?.call ?? plug,
    provided_by: known?.provided_by ?? null,
    roles: known?.roles?.[socket] ?? ["composer"],
  };
}

// Whether a plug the owner chose at a socket is an eye there: the review hands it the pictures.
export const isEye = ({ plug, socket }) => plugFacts(plug, socket).roles.includes("eye");

// Whether every screen a branch builds owes a line on its list for a plug chosen at a socket: it is
// met by every screen, or the plug is an eye there, which looks at every screen built.
export const owesLine = (chosen) => BUILDER_SOCKETS[chosen.socket].each_screen || isEye(chosen);

// The sentence of one plug, for the rules page, the brief and the answer for the loop.
export function plugSentence({ socket, plug, id }) {
  const about = BUILDER_SOCKETS[socket];
  const { kind, call } = plugFacts(plug, socket);
  const use = (KIND_WORDS[kind] ?? KIND_WORDS.skill)(call);
  const eye = isEye({ plug, socket });
  const review = eye
    ? ` After you build or change a screen, review it with the plugin's review command and hand ${use} its pictures and pack; then declare what it found, or why it did not look.`
    : "";
  const declare = owesLine({ socket, plug })
    ? ` Each screen's list says you used it, or why not, with one choice whose basis is \`decision:${id}\`: the gate fails without it.`
    : "";
  return `At the ${about.name} socket the owner chose ${plug} (\`decision:${id}\`): ${about.when}, use ${use}.${review}${declare}`;
}
