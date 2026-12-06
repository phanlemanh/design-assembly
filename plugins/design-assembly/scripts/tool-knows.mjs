// Whether the repository's own copy of the tool, the one its gate runs, reads a part of the contract
// a newer plugin added. A command that writes such a part on a repository whose copy predates it
// would turn that gate red with a sentence about a shape it never knew; it says instead that the
// tool is brought up with upgrade first.
//
// The copy is read as text and never run: it knows the part when the file of the copy that would
// read it names the word that part is read by. The copy decides, not the stamp: the stamp says which
// version the copy came from, not what a copy changed since, or one with no stamp, reads; and the
// version that brings a part is not fixed until the pull request that carries it is merged.
//
// The commands that write the waiting list ask one thing more (spec 0030, item 27.2): whether the
// copy is a released tool older than this plugin. There the version decides, because no word tells
// every part a newer plugin may write; the way up is one command.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  installedTree,
  isForward,
  readStamp,
  releaseOf,
  stampHome,
  TOOL_COPY,
  treeHash,
  VERSION,
} from "./stamp.mjs";

// The folder that keeps the tool a call at `root` is judged by: where its stamp is, so that a call
// aimed at one package of a workspace reads the tool at the workspace's root (item 27.3); else the
// folder itself.
export const toolHome = (root) => stampHome(root) ?? root;

// The released version of the tool the repository runs, where it is older than this plugin: read
// from the stamp, else from the copy's tree when that is a release's. Null where the repository
// keeps no copy, where its copy is this plugin's tool, or where no version can be told (then the
// word a part is read by decides, above). A stamp that cannot be read is the command's to say.
export function olderRelease(root) {
  const home = toolHome(root);
  const tree = treeHash(path.join(home, TOOL_COPY));
  if (tree === null || tree === installedTree()) return null;
  let stamp;
  try {
    stamp = readStamp(home);
  } catch {
    return null;
  }
  const version = stamp?.version ?? releaseOf(tree);
  return version && isForward(version, VERSION) ? version : null;
}

// Why a command that writes the waiting list writes nothing here, or null (spec 0030, item 27.2):
// the skill is newer than the gate, so a file it writes may be one the gate cannot read, or one
// the gate reads as broken once the tool is brought up. It says so, and names the way up.
export function upgradeFirst(root, what) {
  const version = olderRelease(root);
  if (version === null) return null;
  return `the repository's copy of the tool, ${TOOL_COPY}, is design-assembly ${version}, older than this plugin, ${VERSION}, so its gate may not read the ${what} this would write: bring the tool up first with init (init.mjs runs the upgrade), then run this again`;
}

// Null when the repository has no copy of the tool (a command that lays the tool lays the newer
// one), or when its copy knows the part; else the sentence that says why nothing is written.
// `file` is the file of the copy, `word` the name it reads the part by, `part` the part as a person
// reads it, `what` what would be written: a row, or a question.
export function toolPredates(root, { file, word, part, what = "row" }) {
  const copy = path.join(toolHome(root), TOOL_COPY);
  if (!existsSync(copy)) return null;
  let text;
  try {
    text = readFileSync(path.join(copy, file), "utf8");
  } catch {
    text = "";
  }
  if (text.includes(word)) return null;
  return `the repository's copy of the tool, ${TOOL_COPY}, predates ${part}, so its gate would read the ${what} as broken: bring the tool up with upgrade first`;
}
