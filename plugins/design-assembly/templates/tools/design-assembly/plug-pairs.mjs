// Each screen a branch adds or changes, with each plug from outside the owner chose that it owes a
// line for (spec 0027, criterion 3; spec 0032, criteria 9 and 14): a plug at a socket every screen
// meets, or a plug that is an eye. The gate fails on a pair no list of the branch declares, and the
// command that says which screens a branch touches gives the pairs, read the same way.
import { BUILDER_SOCKETS, outsidePlugs } from "./owner-calls.mjs";
import { owesLine } from "./plug-sentence.mjs";
import { chosenItem } from "./waiting.mjs";

// The choice of a list that says the screen used a plug, or why not: one that rests on its row.
const restsOn = (list, id) =>
  (list.choices ?? []).some((choice) => String(choice?.basis ?? "").includes(`decision:${id}`));

// The lists of what a builder chose alone this branch writes for a screen: those of the waiting
// list for that screen that the base did not have already.
export function branchLists(waiting, branch) {
  const before = new Set(branch?.lists_before ?? []);
  return (id) =>
    (waiting?.chosen ?? []).filter((row) => row.item === chosenItem(id) && !before.has(row.id));
}

// Each screen of `touched` with each plug it owes, and whether a list of the branch declares it.
export function plugPairs(rows, touched, lists) {
  const owed = outsidePlugs(rows).filter(owesLine);
  return touched.flatMap((screen) =>
    owed.map((plug) => ({
      screen,
      socket: plug.socket,
      plug: plug.plug,
      row: `decision:${plug.id}`,
      declared: lists(screen).some((list) => restsOn(list, plug.id)),
    })),
  );
}

// The gate's line for each pair no list declares.
export function unusedPlugs(rows, touched, lists) {
  return plugPairs(rows, touched, lists)
    .filter((pair) => !pair.declared)
    .map(
      ({ screen, socket, plug, row }) =>
        `screen ${screen}: the owner chose ${plug} at the ${BUILDER_SOCKETS[socket].name} socket (${row}), and no list of this branch for the screen says it was used, or why not; declare it with decide --chosen --screen ${screen} --choice '{"kind":"rules","what":"…","where":"FILE:LINE","basis":"${row}"}'`,
    );
}
