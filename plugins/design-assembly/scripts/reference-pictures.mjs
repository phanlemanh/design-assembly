// The pictures a question of references shows the owner (spec 0036), on the decision sheet and
// once answered. The pictures of the sources are in the repository already, under
// design/references/<kind>/. The pictures of the repository's own screen, as it stands and with the
// change, wait in the folder git shares between worktrees (spec 0034) until the owner answers:
// then the group the answer took goes to design/shots/<question id>/, the rest is let go, and the
// page to click goes unless the answer took the change. Nothing here draws, serves or fetches.
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

import { KEPT_FOLDER, sharedShots } from "./kept-shots.mjs";

const SHOTS = "design/shots";

// The lines under a question on the sheet: what to look at, side by side, and what to click.
export function shownLines(item) {
  const { pictures, trial, no_trial: why } = item;
  if (!pictures) return [];
  const mark = (group) => (pictures.recommends === group ? " (recommended)" : "");
  return [
    `      pictures of the sources: ${pictures.sources.length > 0 ? pictures.sources.join(", ") : "none, the sources are behind the person's own sign-in"}`,
    `      the screen, in <git-common-dir>/${KEPT_FOLDER}/${item.id}:`,
    `        as it stands${mark("keep")}: ${pictures.keep.join(", ")}`,
    pictures.change
      ? `        the change${mark("change")}: ${pictures.change.join(", ")}`
      : `        no trial of the change: ${why}`,
    ...(trial ? [`      to click: ${trial.path} (${trial.file})`] : []),
  ];
}

// The group of pictures an answer took: the recommended one when kept, the other when refused, and
// both when the owner answered in their own words, which the machine reads later.
function groupsOf(pictures, answer) {
  const other = pictures.recommends === "keep" ? "change" : "keep";
  if (answer === "keep") return [pictures.recommends];
  if (answer === "refuse") return pictures[other] ? [other] : ["keep"];
  return ["keep", "change"];
}

// Where the page to click still has a use: another question that names it waits, or took a change.
function stillUsed(rows, row, answered) {
  return rows.some((other) => {
    if (other.id === row.id || other.trial?.file !== row.trial.file) return false;
    const answer = answered.get(other.id) ?? other.answer;
    return !answer || !groupsOf(other.pictures, answer).every((group) => group === "keep");
  });
}

// The files an answer to questions of references writes and deletes, as decide reports them.
export function picturesAtAnswer(root, { moved = [] }, rows, dryRun) {
  const done = { lines: [], changes: {} };
  const answered = new Map(moved.map((item) => [item.id, item.answer]));
  const asked = rows.filter((row) => row.pictures && answered.has(row.id));
  if (dryRun || asked.length === 0) return done;
  const say = (change, file, what) => {
    done.lines.push(`${change.padEnd(9)} ${file}`);
    done.changes[file] = [what];
  };
  const shared = sharedShots(root);
  for (const row of asked) {
    const groups = groupsOf(row.pictures, answered.get(row.id));
    const from = shared === null ? null : path.join(shared, row.id);
    const names = groups.flatMap((group) => row.pictures[group] ?? []);
    for (const name of names) {
      if (from === null || !existsSync(path.join(from, name))) continue;
      const file = `${SHOTS}/${row.id}/${name}`;
      mkdirSync(path.join(root, SHOTS, row.id), { recursive: true });
      const was = existsSync(path.join(root, file));
      copyFileSync(path.join(from, name), path.join(root, file));
      say(was ? "update" : "create", file, `the picture the answer to ${row.id} took`);
    }
    if (from !== null) rmSync(from, { recursive: true, force: true });
    const page = row.trial?.file;
    if (!page || groups.includes("change") || !existsSync(path.join(root, page))) continue;
    if (stillUsed(rows, row, answered)) continue;
    rmSync(path.join(root, page));
    say(
      "deleted",
      page,
      `the trial page ${page} goes: the answer to ${row.id} keeps the screen as it stands`,
    );
  }
  return done;
}
