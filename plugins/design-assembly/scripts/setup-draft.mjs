// The copy of a repository the draft of init runs on (spec 0028, mechanism 1): the draft says where
// each of the seven parts will stand and how many cards the owner will see, so it makes the real
// run on a copy and reads the copy, and the promise is what the run does. The copy is a folder of
// the system's temporary folder, never one of the repository's: it holds the repository's files,
// without its git folder, and of each installed package only what is read of it (its package.json,
// its licence file and its stylesheets). No link is made, and links are not followed except to read a package.
import {
  copyFileSync,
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

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of entriesOf(from)) {
    if (SKIPPED.has(entry.name) || entry.isSymbolicLink()) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === PACKAGES) copyPackages(source, target);
      else copyTree(source, target);
    } else if (entry.isFile()) {
      copyFileSync(source, target);
    }
  }
}

// A copy of the repository for the draft, in a new temporary folder.
export function draftCopy(root) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-draft-"));
  copyTree(root, dir);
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
