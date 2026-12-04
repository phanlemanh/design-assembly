// The allowance the recordings of older versions get for item 26.7 (plugin 0.123.0): the four
// questions of the table of colour roles are answered on the one sheet of decide, in words, no
// longer with the guide (spec 0028). `beforeRoleCards` takes what status prints now on the guided
// repository and gives back what it printed before: each card of the table says «answer with:
// /design-assembly:new» again, the formula's recommendation reads as it did, and the line of the
// next commands that counts the cards with the other answers is split back into the decide line and
// the guide's line, in the order the cards are listed. Only the guided repository moved: elsewhere
// the cards were already answered with decide. Anything else that moved stays, so a recording still
// turns red on it.
const ROLE = /^color-roles-/;
const CARD = /^ {2}\d+\. ([\w-]+): /;
const MORE = /^ {2}and \d+ more, listed with --json: (.+)$/;
const DECIDE = "/design-assembly:decide";
const GUIDE = "/design-assembly:new";
const SHOWN = 5;
const SAID_NOW =
  "answer it here, in words («giữ» keeps it, or name the values), and the guide applies it.";
const SAID_BEFORE =
  "answer it in the guide, on the sheet that draws each value on this repository's screen.";
const LINE = new RegExp(`^(next|then): ${DECIDE}, (\\d+) answers? waits? on the owner \\((.*)\\)$`);

const plural = (count) => `${count} ${count === 1 ? "answer waits" : "answers wait"}`;
const listed = (ids) => `${ids.slice(0, SHOWN).join(", ")}${ids.length > SHOWN ? ", ..." : ""}`;

// Every card in the order status lists them: those drawn, then those named on the line after.
function cardsOf(lines) {
  return lines.flatMap((line) => {
    const card = line.match(CARD)?.[1];
    if (card) return [card];
    const more = line.match(MORE)?.[1];
    return more ? more.split(", ") : [];
  });
}

export function beforeRoleCards(given, kind) {
  if (typeof given !== "string" || kind !== "guided") return given;
  const lines = given.replaceAll(SAID_NOW, SAID_BEFORE).split("\n");
  const ids = cardsOf(lines);
  const roles = ids.filter((id) => ROLE.test(id));
  if (roles.length === 0) return lines.join("\n");
  const others = ids.filter((id) => !ROLE.test(id));
  let card = null;
  return lines
    .flatMap((line) => {
      card = line.match(CARD)?.[1] ?? card;
      if (card && ROLE.test(card) && line === `     answer with: ${DECIDE}`) {
        return [`     answer with: ${GUIDE}`];
      }
      const next = line.match(LINE);
      // Split only the line that counts and names the cards themselves: any other line is left as
      // printed, so a recording still sees what it says.
      if (!next || Number(next[2]) !== ids.length || next[3] !== listed(ids)) return [line];
      return [
        [DECIDE, others],
        [GUIDE, roles],
      ]
        .filter(([, mine]) => mine.length > 0)
        .sort(([, a], [, b]) => ids.indexOf(a[0]) - ids.indexOf(b[0]))
        .map(
          ([command, mine], index) =>
            `${index === 0 ? next[1] : "then"}: ${command}, ${plural(mine.length)} on the owner (${listed(mine)})`,
        );
    })
    .join("\n");
}
