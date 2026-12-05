// The allowance the recordings of older versions get for item 26.8 (plugin 0.125.0): the guide
// writes design/defaults.json, the file that says where each default the setup lays comes from,
// and upgrade brings the plugin's lengths to a repository set up before them: the stylesheet's
// lengths block, that file and the rules page's section (decision 0176). `beforeLengths` takes what
// a command prints now and gives back what it printed before: the guide's preview line of that one
// file is taken out; in an upgrade's list of files that creates it, so are the updates of the
// stylesheet (src/index.css, the one the recorded kinds keep) and of the rules page, and a list
// left empty says «nothing to write» again. Anything else that moved stays, so a recording still
// turns red on it.
const DEFAULTS_LINE = /^\s*(create|unchanged|update)\s+design\/defaults\.json$/;
const DEFAULTS_CREATED = /^\s*create\s+design\/defaults\.json$/;
// The stylesheet the recorded kinds keep (stylesheetOf gives it for each of them) and the rules page
// the scripts write: only an update of them, beside the defaults file created, is the lengths step.
const LENGTHS_LINE = /^\s*update\s+(src\/index\.css|\.claude\/rules\/design-assembly\.md)$/;
const LISTED = /^\s{2}\S/;
const NOTHING = "  nothing to write";

export function beforeLengths(given) {
  if (typeof given !== "string") return given;
  const lines = given.split("\n");
  if (!lines.some((line) => DEFAULTS_LINE.test(line))) return given;
  const upgrade = lines.some((line) => DEFAULTS_CREATED.test(line));
  const gone = (line) => DEFAULTS_LINE.test(line) || (upgrade && LENGTHS_LINE.test(line));
  const kept = lines.filter((line) => !gone(line));
  // A list of files that only held the lengths says it has nothing to write, as before.
  const at = kept.indexOf("files:");
  if (upgrade && at !== -1 && !LISTED.test(kept[at + 1] ?? "")) kept.splice(at + 1, 0, NOTHING);
  return kept.join("\n");
}
