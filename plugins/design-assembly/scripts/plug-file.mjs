// What a plug file from outside may say, and the role the plug plays at each socket it fills
// (spec 0032, principle P2). A role says when the plug runs: a source once, at setup, chosen by the
// owner; a composer while a builder makes a screen; an eye on the pictures of a screen once it is
// built, handed them by the review command. One plug may play two roles at one socket, as a skill
// that writes the words of a screen and reviews them. Nothing here reads a file or writes one.

// What a plug file may say. `skills` and `mcp_servers` are the names a session lists it under, kept
// apart; `measured` names, for each socket it fills, the decision record that holds its measure
// and whether that measure beat the plugin's plug at holding the decision or at what the user must
// guess; `recommended_by_owner` is the owner's named exception, with their words and the day;
// `machine` says, in a sentence, what must be installed on the machine for a plug that needs it to
// run, as `sends` says where a plug that needs the network sends what; `ways` lists, for a tool whose
// system a person brings in as a file, each way to get that file, the first the one a person is led
// to: how, and either the kind the bridge in reads it as (`reads`) or why it is not read yet
// (`not_read`); `get` lists the ways to get the plug itself, each of one kind of WAY_KINDS; `roles`
// names, for each socket it fills, the roles it plays there.
export const PLUG_KEYS = Object.freeze([
  "id",
  "about",
  "kind",
  "sockets",
  "names",
  "skills",
  "mcp_servers",
  "needs",
  "sends",
  "machine",
  "ways",
  "get",
  "detect",
  "measured",
  "recommended_by_owner",
  "roles",
  "file",
]);

// The roles, in the words of the file; a person reads them as source, composer and eye.
export const ROLES = Object.freeze(["source", "composer", "eye"]);
// The one socket whose plugs that are skills were its eyes before a file could say its roles.
const EYES_BEFORE_ROLES = "design-review";

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);

// The roles a plug plays at a socket: those its file names there, else what was read before files
// named any: a skill at the design review socket is an eye, any other plug a composer.
export function rolesOf(plug, socket) {
  const named = isObject(plug?.roles) ? plug.roles[socket] : undefined;
  if (Array.isArray(named)) return [...named];
  return socket === EYES_BEFORE_ROLES && plug?.kind === "skill" ? ["eye"] : ["composer"];
}

// What a plug file's roles say wrongly, one line each, naming the file: each socket they name is
// one the plug fills, with a list of known roles, each once; and only a skill is an eye, since the
// review hands its pictures to a skill. A socket the plug fills and the roles leave out plays the
// role read before files named any (rolesOf).
export function rolesProblems(plug, where) {
  if (plug.roles === undefined) return [];
  if (!isObject(plug.roles)) return [`${where}: roles names, for each socket, the roles it plays`];
  const found = [];
  for (const [socket, roles] of Object.entries(plug.roles)) {
    const at = `${where}: roles at ${socket}`;
    if (!list(plug.sockets).includes(socket)) {
      found.push(`${at}, a socket it does not fill`);
      continue;
    }
    if (!Array.isArray(roles) || roles.length === 0 || new Set(roles).size !== roles.length) {
      found.push(`${at} are a list of roles, each once`);
      continue;
    }
    const strange = roles.filter((role) => !ROLES.includes(role));
    if (strange.length > 0) {
      found.push(`${at}: ${strange.join(", ")} is none of ${ROLES.join(", ")}`);
    } else if (roles.includes("eye") && plug.kind !== "skill") {
      found.push(`${at}: an eye is a skill the review hands its pictures to, and this is none`);
    }
  }
  return found;
}

// The plugin a plug comes in, as a session names it: the first way to get it that is a plugin of a
// marketplace, else none.
const pluginWayOf = (plug) => list(plug?.get).find((way) => way?.kind === "plugin") ?? null;

// The name a session calls a plug by (spec 0032, M9): a skill that comes in a plugin under that
// plugin's name and its own, written `plugin:skill`; else its first skill, server or name.
export function callOf(plug) {
  const first = (key) => (Array.isArray(plug?.[key]) ? plug[key][0] : undefined);
  const skill = first("skills");
  const way = pluginWayOf(plug);
  if (skill && way) return `${way.plugin}:${skill}`;
  return skill ?? first("mcp_servers") ?? first("names") ?? plug?.id;
}

// The package that carries a plug, as plugin@marketplace, or null where it comes in none.
export function providerOf(plug) {
  const way = pluginWayOf(plug);
  return way ? `${way.plugin}@${way.marketplace}` : null;
}
