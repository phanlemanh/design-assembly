// The marks a brief leaves that it was read, outside the repository: one file per screen in a
// folder of this machine's temporary files kept for that repository, so the hook that asks for the
// brief before a screen is built (brief-first.mjs) can see it was run, and the brief still writes
// nothing into the repository. DESIGN_ASSEMBLY_BRIEFS names another folder.
import { createHash } from "node:crypto";
import { mkdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env } from "node:process";

// How long a brief read stays fresh: a working day.
export const BRIEF_FRESH_MS = 12 * 60 * 60 * 1000;

// The folder of the marks of one repository.
export function marksOf(root) {
  const base = env.DESIGN_ASSEMBLY_BRIEFS || path.join(tmpdir(), "design-assembly-briefs");
  const real = realpathSync(root);
  return path.join(base, createHash("sha1").update(real).digest("hex").slice(0, 16));
}

const markFile = (root, screen) => path.join(marksOf(root), `${encodeURIComponent(screen)}.mark`);

// Leaves the mark that the brief of `screen` was read now. A mark that cannot be left is let go:
// the brief is read all the same.
export function markBrief(root, screen) {
  try {
    mkdirSync(marksOf(root), { recursive: true });
    writeFileSync(markFile(root, screen), `${new Date().toISOString()}\n`);
  } catch {
    // The hook then asks again; nothing of the brief depends on the mark.
  }
}

// Whether the brief of `screen` was read within BRIEF_FRESH_MS of `now`.
export function briefFresh(root, screen, now = Date.now()) {
  try {
    return now - statSync(markFile(root, screen)).mtimeMs <= BRIEF_FRESH_MS;
  } catch {
    return false;
  }
}
