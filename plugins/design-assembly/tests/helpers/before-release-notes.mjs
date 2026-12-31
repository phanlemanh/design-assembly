// A repository made today and given the tool of a release before spec 0029 stands for one set up
// on that release; it then carries no check of the release notes, and none of what a template decides
// or where a rule applies (spec 0038), which that tool would read as unknown checks. This takes them out of the gate's list,
// as such a repository never had them.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const THEME = "design/theme.json";
const LATER = ["release-notes", "template-use", "rule-places"];

export function beforeReleaseNotes(dir) {
  const file = path.join(dir, THEME);
  if (!existsSync(file)) return dir;
  const theme = JSON.parse(readFileSync(file, "utf8"));
  const checks = Object.fromEntries(
    Object.entries(theme.checks ?? {}).map(([id, list]) => [
      id,
      Array.isArray(list) ? list.filter((check) => !LATER.includes(check?.kind)) : list,
    ]),
  );
  writeFileSync(file, `${JSON.stringify({ ...theme, checks }, null, 2)}\n`);
  return dir;
}
