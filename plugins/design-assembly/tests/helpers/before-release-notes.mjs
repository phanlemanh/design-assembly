// A repository made today and given the tool of a release before spec 0029 stands for one set up
// on that release; it then carries no check of the release notes, which that tool would read as an
// unknown check. This takes the check out of the gate's list, as such a repository never had it.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const THEME = "design/theme.json";
const KIND = "release-notes";

export function beforeReleaseNotes(dir) {
  const file = path.join(dir, THEME);
  if (!existsSync(file)) return dir;
  const theme = JSON.parse(readFileSync(file, "utf8"));
  const checks = Object.fromEntries(
    Object.entries(theme.checks ?? {}).map(([id, list]) => [
      id,
      Array.isArray(list) ? list.filter((check) => check?.kind !== KIND) : list,
    ]),
  );
  writeFileSync(file, `${JSON.stringify({ ...theme, checks }, null, 2)}\n`);
  return dir;
}
