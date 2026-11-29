// What a repository declares for everyone who opens it (spec 0019): the plugins in the settings
// Claude Code reads for the repository, with the marketplaces they come from, and the servers in its
// list of servers. Each is merged into the text a team already keeps: a member is only ever added,
// a member already there is kept byte for byte and, when it says something else, said. Nothing here
// writes a file, approves a server, grants a permission or holds a secret: a server is its type and
// address alone, and the caller writes the texts this gives back.
import { addMember } from "./json-merge.mjs";
import { Refusal } from "./command.mjs";
import { wayOf } from "./plugs.mjs";

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
// The kinds of way a repository can declare: a plugin in the settings, a server in the list.
export const DECLARED_KINDS = ["plugin", "mcp"];

// The way a plug is declared by, or null when it is got some other way (a package, a thing on the
// machine, an account): its way to be got, when that is a plugin or a server.
export function declaredWayOf(plug) {
  const way = wayOf(plug);
  return way && DECLARED_KINDS.includes(way.kind) ? way : null;
}

// The key the settings enable a plugin by.
export const pluginKey = (way) => `${way.plugin}@${way.marketplace}`;

// A JSON text read as an object, or a refusal that says the file is not one and nothing was written.
function objectOf(file, text, keys) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Refusal(
      `${file} is not JSON that can be read (${error.message}). Nothing was written; mend it by hand, then run this again`,
    );
  }
  if (!isObject(data)) {
    throw new Refusal(
      `${file} holds no object of keys. Nothing was written; mend it by hand, then run this again`,
    );
  }
  for (const key of keys.filter((name) => name in data && !isObject(data[name]))) {
    throw new Refusal(
      `${file} keeps ${key} as something other than an object of entries. Nothing was written; mend it by hand, then run this again`,
    );
  }
  return data;
}

// Adds a member under a key of the root, making the key when the text has none.
function added(text, data, key, name, value) {
  return data[key] === undefined
    ? addMember(text, [], key, { [name]: value })
    : addMember(text, [key], name, value);
}

// A marketplace's source as a person reads it.
const sourceSaid = (source) =>
  isObject(source) ? (source.repo ?? source.url ?? source.path ?? JSON.stringify(source)) : "?";

// The settings with each plugin enabled and its marketplace known, merged into the text the
// repository keeps (null when it keeps none). Gives the new text, null when it would not change or
// no file would be made, and what was kept as the team wrote it.
export function mergeSettings(file, text, ways) {
  const keys = ["enabledPlugins", "extraKnownMarketplaces"];
  let out = text ?? "{}";
  const kept = [];
  objectOf(file, out, keys);
  for (const way of ways) {
    const data = objectOf(file, out, keys);
    const key = pluginKey(way);
    const enabled = data.enabledPlugins?.[key];
    if (enabled === undefined) out = added(out, data, "enabledPlugins", key, true);
    else if (enabled !== true) {
      kept.push(`${file} turns ${key} off; it stays as the team wrote it`);
    }
    // A marketplace Claude Code adds for the person is not declared.
    if (way.added_for_you === true) continue;
    const now = objectOf(file, out, keys);
    const known = now.extraKnownMarketplaces?.[way.marketplace];
    const source = { source: "github", repo: way.source };
    if (known === undefined) {
      out = added(out, now, "extraKnownMarketplaces", way.marketplace, { source });
    } else if (!(known?.source?.source === "github" && known.source.repo === way.source)) {
      kept.push(
        `${file} declares the marketplace ${way.marketplace} from ${sourceSaid(known?.source)}, not ${way.source}; it stays as the team wrote it`,
      );
    }
  }
  return { text: changedText(text, out), kept: [...new Set(kept)] };
}

// The list of servers with each server added, its type and address alone, merged into the text the
// repository keeps (null when it keeps none). Gives the new text, null when it would not change or
// no file would be made, and what was kept as the team wrote it.
export function mergeServers(file, text, ways) {
  const keys = ["mcpServers"];
  let out = text ?? "{}";
  const kept = [];
  objectOf(file, out, keys);
  for (const way of ways) {
    const data = objectOf(file, out, keys);
    const entry = { type: way.transport, url: way.url };
    const there = data.mcpServers?.[way.server];
    if (there === undefined) out = added(out, data, "mcpServers", way.server, entry);
    else if (JSON.stringify(there) !== JSON.stringify(entry)) {
      kept.push(
        `${file} declares a server ${way.server} of its own; it stays as the team wrote it`,
      );
    }
  }
  return { text: changedText(text, out), kept: [...new Set(kept)] };
}

// The text to write: null when nothing changed, and a new file ends with a line break.
function changedText(before, out) {
  if (before === null) return out === "{}" ? null : `${out}\n`;
  return out === before ? null : out;
}
