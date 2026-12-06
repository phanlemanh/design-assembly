// The guard of the setup (spec 0030, mechanism 5; the machine's choice M1): while the setup's journal
// is open, every file of the setup is written by a command of the plugin and its one commit is
// init --finish's. So, as a PreToolUse hook, it stops an edit of a file of the repository (Edit,
// Write, MultiEdit, NotebookEdit), a Bash command that commits, resets, rebases or makes a branch,
// and one that writes into design/ by a redirection or tee. Once HEAD is the setup's commit, it stops
// `git commit --amend` and a `git reset` that moves HEAD (one that names another commit and no
// path); `git reset`, `git reset --hard` and a reset of paths leave HEAD where it is, and go on.
// Every refusal names the command of the plugin that does the thing, and the way out,
// `init --abandon --target <root>`, with the root the setup runs on, wherever the session stands. A journal opened on a commit HEAD no
// longer is, is stale: nothing is stopped. A closed journal with another commit on top of the
// setup's: nothing is stopped. The commands of the plugin run git inside node, which no hook sees.
// The Bash part reads the words of a command only, so it slows drift rather than stopping it; the
// tree the setup's commit carries is what holds (status reads it).
// Usage, as a PreToolUse hook: node setup-guard.mjs --hook, the hook's input on stdin.
// Exit: 0 let the call go on; 2 stop it, the reason on stderr for the agent.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { argv, env, exit, stderr, stdin } from "node:process";
import { fileURLToPath } from "node:url";

import { gitFolderOf, spelledFrom } from "./setup-journal.mjs";
import { headHash, journalStale, setupCommitOf } from "./setup-marks.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const INIT = path.join(HERE, "init.mjs");
const DECIDE = path.join(HERE, "decide.mjs");
const JOURNAL = "design-assembly-setup.json";
const EDITS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);
// A git command that commits, resets, rebases or makes a branch; the options git takes before its
// command (-C, -c) let through.
const GIT = String.raw`\bgit(?:\s+-[Cc]\s+\S+)*\s+`;
const MOVES = new RegExp(
  `${GIT}(?:commit\\b|reset\\b|rebase\\b|checkout\\s+(?:\\S+\\s+)*-[bB]\\b|switch\\s+(?:\\S+\\s+)*-[cC]\\b)`,
);
// A redirection or tee into the design folder.
const INTO_DESIGN = /(?:>>?|\btee\b(?:\s+-\S+)*)\s*["']?(?:\.\/)?(?:[^\s"';|&]*\/)?design\//;
const AMEND = new RegExp(`${GIT}commit\\b[^;&|]*--amend\\b`);
// A git reset, with the words after it up to the end of its command.
const RESET = new RegExp(`${GIT}reset\\b([^;&|]*)`, "g");

const git = (cwd, args) => spawnSync("git", ["-C", cwd, ...args], { encoding: "utf8", env });

// Whether a reset of the command moves HEAD: it names one commit other than HEAD, and no path.
// With no commit it resets to HEAD; with paths (after `--`, or after the commit) it changes the
// index only.
export function resetMovesHead(command, cwd) {
  for (const found of command.matchAll(RESET)) {
    const words = found[1]
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.replace(/^["']|["']$/g, ""));
    const dashes = words.indexOf("--");
    if (dashes !== -1 && words.length > dashes + 1) continue;
    const named = (dashes === -1 ? words : words.slice(0, dashes)).filter(
      (word) => !word.startsWith("-"),
    );
    if (named.length !== 1) continue;
    const commit = git(cwd, ["rev-parse", "--verify", "--quiet", `${named[0]}^{commit}`]);
    if (commit.status === 0 && commit.stdout.trim() !== headHash(cwd)) return true;
  }
  return false;
}

// The root of the repository a folder is in, spelled from that folder.
const topOf = (cwd) => {
  const up = git(cwd, ["rev-parse", "--show-cdup"]);
  return path.resolve(cwd, up.status === 0 ? up.stdout.trim() : ".");
};

const real = (file) => {
  let dir = file;
  const rest = [];
  for (;;) {
    try {
      return path.join(realpathSync(dir), ...rest.reverse());
    } catch {
      const up = path.dirname(dir);
      if (up === dir) return file;
      rest.push(path.basename(dir));
      dir = up;
    }
  }
};

// The open journal of the repository a folder is in, read; null where none is, or it is stale.
function openJournalAt(dir) {
  const gitDir = gitFolderOf(dir);
  const file = gitDir ? path.join(gitDir, JOURNAL) : null;
  if (!file || !existsSync(file)) return null;
  let known;
  try {
    known = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
  return journalStale(known.root ?? dir, known) ? null : { ...known, file };
}

const wayOut = (root) =>
  `To take the setup back at any time, run node ${INIT} --abandon --target ${root} (add --dry-run to see first what it puts back).`;

const openSaid = (what, root) =>
  `design-assembly: the setup of the design system is open in this repository, and ${what}. Every file of the setup is written by a command of the plugin: node ${INIT} writes the setup's files, node ${DECIDE} the owner's answers on the one sheet, and node ${INIT} --finish --target ${root} makes the setup's one commit. ${wayOut(root)}`;

// Why a call waits while the setup is open, or null.
function whileOpen(input, cwd) {
  if (EDITS.has(input.tool_name)) {
    const given = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
    if (typeof given !== "string" || given === "") return null;
    const file = path.resolve(cwd, given);
    const known = openJournalAt(path.dirname(file));
    if (!known?.root) return null;
    const relative = path.relative(real(known.root), real(file));
    if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
    return openSaid(
      `${relative} is not written by hand while it is`,
      spelledFrom(path.dirname(file), known.root),
    );
  }
  const command = String(input.tool_input?.command ?? "");
  if (!MOVES.test(command) && !INTO_DESIGN.test(command)) return null;
  const known = openJournalAt(cwd);
  if (!known) return null;
  return openSaid(
    MOVES.test(command)
      ? "no commit, reset, rebase or branch is made by hand while it is"
      : "nothing is written into design/ by hand while it is",
    known.root ? spelledFrom(cwd, known.root) : topOf(cwd),
  );
}

// Why a call waits once HEAD is the setup's commit, or null.
function onSetupCommit(input, cwd) {
  if (input.tool_name !== "Bash") return null;
  const command = String(input.tool_input?.command ?? "");
  const amends = AMEND.test(command);
  if (!amends && !/\breset\b/.test(command)) return null;
  const setup = setupCommitOf(cwd);
  if (!setup || setup.hash !== headHash(cwd)) return null;
  if (!amends && !resetMovesHead(command, cwd)) return null;
  return `design-assembly: HEAD is the setup's commit (${setup.hash.slice(0, 12)}), and it is not amended or moved by hand: status reads the tree it carries, and a change after it is a commit of its own. Build on top with a new commit; the screens are built with node ${DECIDE} and the plugin's guide. ${wayOut(topOf(cwd))}`;
}

// Why the call waits, or null.
export function setupWaits(input) {
  if (!input || typeof input !== "object") return null;
  const cwd = typeof input.cwd === "string" && input.cwd !== "" ? input.cwd : ".";
  return whileOpen(input, cwd) ?? onSetupCommit(input, cwd);
}

function readInput() {
  try {
    return JSON.parse(readFileSync(stdin.fd, "utf8"));
  } catch {
    return null;
  }
}

if (argv.includes("--hook")) {
  const why = (() => {
    try {
      return setupWaits(readInput());
    } catch {
      return null;
    }
  })();
  if (why) {
    stderr.write(`${why}\n`);
    exit(2);
  }
  exit(0);
}
