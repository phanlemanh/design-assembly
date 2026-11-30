// What init asks of the machine (spec 0019): the read-only probes the plug files list, each run once,
// and the list of plugins Claude Code's own program says are installed, when that program is on this
// machine. Each command runs alone, without a shell, with a time limit, from the programs on PATH;
// no other command is run, and nothing is installed. What each said is given back as it said it.
import { spawnSync } from "node:child_process";

// A probe that has not answered by then is taken as not found.
const LIMIT_MS = 10_000;
// The command that lists the plugins installed for this person, as Claude Code documents it.
export const PLUGIN_LIST = "claude plugin list --json";

const firstLine = (text) =>
  String(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean) ?? "";
const list = (value) => (Array.isArray(value) ? value : []);

// Runs one command, its words split at white space: a probe holds no character a shell joins or
// redirects with, as the shape check of the plug files holds.
function ran(command) {
  const [program, ...args] = command.split(/\s+/).filter(Boolean);
  return spawnSync(program, args, { encoding: "utf8", timeout: LIMIT_MS, shell: false });
}

// Every thing on the machine the plug files name, once per probe, with the plugs that need it.
export function probesOf(plugs) {
  const found = new Map();
  for (const plug of plugs) {
    for (const way of list(plug.get).filter((each) => each.kind === "machine")) {
      const known = found.get(way.probe);
      if (known) known.plugs.push(plug.id);
      else
        found.set(way.probe, {
          plugs: [plug.id],
          thing: way.thing,
          probe: way.probe,
          install: way.install,
        });
    }
  }
  return [...found.values()];
}

// Each probe run, with whether it found its thing and the first line it said.
export function runProbes(plugs) {
  return probesOf(plugs).map((probe) => {
    const result = ran(probe.probe);
    const found = !result.error && result.status === 0;
    return { ...probe, found, said: firstLine(result.stdout) || firstLine(result.stderr) };
  });
}

// The id of an installed plugin, as the list gives it: its id, or its name at its marketplace.
function idOf(entry) {
  if (typeof entry === "string") return entry;
  if (typeof entry?.id === "string") return entry.id;
  if (typeof entry?.name === "string") {
    return typeof entry.marketplace === "string"
      ? `${entry.name}@${entry.marketplace}`
      : entry.name;
  }
  return null;
}

// The marketplace of the plugins Claude Code carries itself: nobody installed them.
const BUILT_IN = "@builtin";
const plural = (count) => `${count} ${count === 1 ? "plugin" : "plugins"}`;

// What the list says in words: the plugins a person installed, the disabled ones among them apart,
// and the ones Claude Code carries itself named and not counted. An id listed twice (once per
// scope) counts once, and is disabled only when no entry of it is enabled.
function countSaid(entries) {
  const enabled = new Map();
  for (const entry of entries) {
    const id = idOf(entry);
    if (!id) continue;
    enabled.set(id, enabled.get(id) === true || entry?.enabled !== false);
  }
  const ids = [...enabled.keys()];
  const builtIn = ids.filter((id) => id.endsWith(BUILT_IN)).length;
  const own = ids.filter((id) => !id.endsWith(BUILT_IN));
  const disabled = own.filter((id) => enabled.get(id) === false).length;
  return [
    `${plural(own.length)} installed`,
    disabled > 0 ? ` (${disabled} disabled)` : "",
    builtIn > 0 ? `; ${builtIn} built into Claude Code, not counted` : "",
  ].join("");
}

// What Claude Code's own program lists as installed: `listed` false when the program is not on this
// machine or its answer cannot be read, with why. `installed` holds every id the list gives, the
// built-in and disabled ones too: whether a plug's plugin is on the machine is read by its id.
export function installedPlugins() {
  const result = ran(PLUGIN_LIST);
  if (result.error?.code === "ENOENT") {
    return { listed: false, installed: null, said: "not on this machine" };
  }
  if (result.error || result.status !== 0) {
    const why =
      firstLine(result.stderr) || result.error?.message || `it ended with ${result.status}`;
    return { listed: false, installed: null, said: `its answer could not be read: ${why}` };
  }
  let data;
  try {
    data = JSON.parse(result.stdout);
  } catch {
    return { listed: false, installed: null, said: "its answer is not JSON that can be read" };
  }
  const entries = Array.isArray(data) ? data : list(data?.plugins);
  const installed = [...new Set(entries.map(idOf).filter(Boolean))].sort();
  return { listed: true, installed, said: countSaid(entries) };
}
