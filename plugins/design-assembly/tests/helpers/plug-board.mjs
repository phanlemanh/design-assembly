// The four kinds of repository spec 0019 names for its test plan (no ledger, adopted, built by the
// guide, no Makefile), and what the plug board, status, the adopting preview and the guide's preview
// print on each, the machine text of a plug file put back to one word. The record of what plugin 0.80.0 printed (`plug-board-on-0.80.0.json`) was made
// with this module before item 14.1 was built, so a test can show that apart from the new `next:`
// lines under an absent plug from outside, no byte moved.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { adopted, empty, floor, guided, noMakefile, SCRIPTS } from "./core-family.mjs";
import { plain } from "./four-kinds.mjs";

const NO_NETWORK = path.join(SCRIPTS, "../tests/helpers/no-network.mjs");

export const KINDS = {
  "no ledger": () => floor(),
  adopted: () => adopted(),
  guided: () => guided(),
  "no Makefile": () => noMakefile(),
};

// A session that holds one plug with a measure, one server that is there, and one that waits for a
// sign-in: every state the board shows of a plug from outside.
const SESSION = ["--skill", "frontend-design", "--server", "reui", "--needs-sign-in", "mobbin"];

// The commands asked, each with its arguments: none writes.
export const READS = {
  plugs: ["plugs.mjs", "--dry-run"],
  "plugs --json": ["plugs.mjs", "--dry-run", "--json"],
  "plugs in a session": ["plugs.mjs", "--dry-run", ...SESSION],
  "plugs in a session --json": ["plugs.mjs", "--dry-run", "--json", ...SESSION],
  status: ["status.mjs"],
  "adopt --dry-run": ["adopt.mjs", "--dry-run"],
  "apply --dry-run": ["apply.mjs", "--dry-run"],
};

const ran = (file, args) =>
  spawnSync(execPath, ["--import", NO_NETWORK, file, ...args], {
    encoding: "utf8",
    env: { ...env, DESIGN_ASSEMBLY_CORES: path.join(empty(), "cores.json") },
  });

// What a plug file says must be on the machine, put back to one word: it is the plug file's own text,
// which no code changes, and one of them names a tool that only the plug's folder may name.
export const hideMachine = (text) =>
  String(text)
    .replace(/^( +on the machine: ).*$/gm, "$1<machine>")
    .replace(/("machine": )"(?:[^"\\]|\\.)*"/g, '$1"<machine>"');

// What each command prints on a repository and how it ends, with the changing words put back.
export function observe(dir, version) {
  const seen = {};
  for (const [name, [script, ...args]] of Object.entries(READS)) {
    const run = ran(path.join(SCRIPTS, script), ["--target", dir, ...args]);
    seen[name] = {
      exit: run.status,
      out: hideMachine(plain(run.stdout, dir, version)),
      err: hideMachine(plain(run.stderr, dir, version)),
    };
  }
  return seen;
}

export const RECORD = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "plug-board-on-0.80.0.json",
);

export const readRecord = () => JSON.parse(readFileSync(RECORD, "utf8"));
export const writeRecord = (data) => writeFileSync(RECORD, `${JSON.stringify(data, null, 2)}\n`);
