// The copy of a repository the draft of init runs on (spec 0028, mechanism 1): the draft says where
// each of the seven parts will stand and how many cards the owner will see, so it makes the real
// run on a copy and reads the copy, and the promise is what the run does. The copy is a folder of
// the system's temporary folder, never one of the repository's: it holds the repository's files,
// without its git folder, and of each installed package only what is read of it (its package.json,
// its licence file and its stylesheets). No link is made, and links are not followed except to read a package.
// It never holds a file that looks like a secret, nor one git ignores (issue #347): the run reads
// neither, and a copy in the temporary folder must not carry them. Of the files git ignores, only
// the installed packages and the files the setup merges into are copied.
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env } from "node:process";

import { Refusal } from "./command.mjs";
import { looksSecret, MERGED_IGNORED } from "./setup-files.mjs";

// Never copied: the repository's history.
const SKIPPED = new Set([".git"]);
const PACKAGES = "node_modules";
// What is read of an installed package: its manifest and the licence it ships.
const READ_OF_PACKAGE = /^(package\.json|licen[cs]e(\.[a-z]+)?|copying(\.[a-z]+)?)$/i;
const STYLESHEET = /\.css$/i;
// How deep into a package its stylesheets are looked for.
const DEEPEST = 3;

const statOf = (file) => {
  try {
    return statSync(file);
  } catch {
    return null;
  }
};
const entriesOf = (dir) => {
  try {
    return readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
};
// A file copied as its bytes, never as a link.
const copyBytes = (from, to) => {
  mkdirSync(path.dirname(to), { recursive: true });
  writeFileSync(to, readFileSync(from));
};

// What is read of one package: its manifest, its licence and its stylesheets (where its typefaces
// are declared), never its fonts or its code. A package a link points to is read through the link.
function copyPackage(from, to, depth = 0) {
  for (const entry of entriesOf(from)) {
    const file = path.join(from, entry.name);
    const stat = statOf(file);
    if (stat?.isDirectory()) {
      if (entry.name !== PACKAGES && !entry.name.startsWith(".") && depth < DEEPEST) {
        copyPackage(file, path.join(to, entry.name), depth + 1);
      }
    } else if (
      stat?.isFile() &&
      (READ_OF_PACKAGE.test(entry.name) || STYLESHEET.test(entry.name))
    ) {
      copyBytes(file, path.join(to, entry.name));
    }
  }
}

// The packages of a folder of installed packages, scoped ones included.
function copyPackages(from, to) {
  for (const entry of entriesOf(from)) {
    const source = path.join(from, entry.name);
    const stat = statOf(source);
    if (!stat) continue;
    if (stat.isFile()) {
      if (entry.name.endsWith(".json")) copyBytes(source, path.join(to, entry.name));
      continue;
    }
    if (!stat.isDirectory() || entry.name.startsWith(".")) continue;
    if (entry.name.startsWith("@")) {
      for (const scoped of entriesOf(source)) {
        copyPackage(path.join(source, scoped.name), path.join(to, entry.name, scoped.name));
      }
    } else {
      copyPackage(source, path.join(to, entry.name));
    }
  }
}

const git = (root, args) =>
  spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env, maxBuffer: 64 * 1024 * 1024 });

// Whether a folder is inside a git work tree. Without git on the machine, a folder that holds a
// git folder is taken as one, so that it is refused rather than copied whole.
function insideGit(root) {
  const ran = git(root, ["rev-parse", "--is-inside-work-tree"]);
  if (ran.error) return existsSync(path.join(root, ".git"));
  return ran.status === 0 && ran.stdout.trim() === "true";
}

// What git ignores in a repository, by path from its root: a folder git ignores whole is one entry
// that ends in "/". Outside git, nothing. Inside git, a list git cannot give stops the copy: an
// empty list would let every ignored file in.
function ignoredOf(root) {
  const ran = git(root, [
    "ls-files",
    "--others",
    "--ignored",
    "--exclude-standard",
    "--directory",
    "-z",
  ]);
  if (!ran.error && ran.status === 0) return new Set(ran.stdout.split("\0").filter(Boolean));
  if (!insideGit(root)) return new Set();
  const why =
    (ran.error?.message ?? ran.stderr ?? "").trim().split("\n")[0] || `exit ${ran.status}`;
  throw new Refusal(
    `git cannot list the files it ignores in ${root} (${why}), so nothing was copied for the draft`,
  );
}

// Whether a file of the repository goes in the copy. Inside a folder git ignores whole, only a file
// the setup merges into does. A folder is never left out for its name alone.
function kept(file, isDirectory, { ignored, insideIgnored }) {
  if (!isDirectory && looksSecret(file)) return { copy: false };
  if (isDirectory) {
    const whole = insideIgnored || ignored.has(`${file}/`);
    if (!whole) return { copy: true, insideIgnored: false };
    const holdsMerged = MERGED_IGNORED.some((merged) => merged.startsWith(`${file}/`));
    return { copy: holdsMerged, insideIgnored: true };
  }
  if (MERGED_IGNORED.includes(file)) return { copy: true };
  return { copy: !insideIgnored && !ignored.has(file) };
}

function copyTree(from, to, where = { ignored: new Set(), insideIgnored: false, at: "" }) {
  mkdirSync(to, { recursive: true });
  for (const entry of entriesOf(from)) {
    if (SKIPPED.has(entry.name) || entry.isSymbolicLink()) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    const file = where.at ? `${where.at}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (entry.name === PACKAGES) {
        copyPackages(source, target);
        continue;
      }
      const verdict = kept(file, true, where);
      if (verdict.copy) {
        copyTree(source, target, { ...where, insideIgnored: verdict.insideIgnored, at: file });
      }
    } else if (entry.isFile() && kept(file, false, where).copy) {
      copyFileSync(source, target);
    }
  }
}

// A copy of the repository for the draft, in a new temporary folder.
export function draftCopy(root) {
  // Asked before the folder is made, so that a refusal leaves no folder behind.
  const ignored = ignoredOf(root);
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-draft-"));
  copyTree(root, dir, { ignored, insideIgnored: false, at: "" });
  return dir;
}

// Takes the draft's copy away: only a folder draftCopy made, in the temporary folder.
export function dropCopy(dir) {
  const inside = path.relative(tmpdir(), dir);
  if (inside.startsWith("..") || !path.basename(dir).startsWith("design-assembly-draft-")) {
    throw new Error(`${dir} is not a copy the draft made`);
  }
  rmSync(dir, { recursive: true, force: true });
}
