// The plugs part of the answer the loop reads about the screens (spec 0032, criterion 10): each plug
// from outside the owner chose at a socket a builder meets, with what it is there and the sentence
// the rules page says of it, read from the decision ledger and the installed table of the plugs
// from outside; no plugin is needed beside the tools. A row that cannot be read is said apart, and
// changes nothing else of the answer.
import { readLedger } from "./ledger.mjs";
import { BUILDER_SOCKETS } from "./owner-calls.mjs";
import { plugFacts, plugSentence } from "./plug-sentence.mjs";
import { OUTSIDE_PLUGS } from "./plugs/outside-plugs.mjs";

// The version of this part's shape, and where the review the eyes are handed pictures by lives.
export const PLUGS_VERSION = 1;
export const REVIEW = { plugin: "design-assembly", command: "review" };
// What a row names for a socket the owner left empty, and the shape of a plug's name in a row.
const NO_PLUG = "none";
const PLUG_SOURCE = /^plug:([a-z0-9][a-z0-9-]*)$/;

// The rows of the decision ledger, or why they cannot be read.
function rowsOf(root) {
  try {
    return { rows: readLedger(root) ?? [] };
  } catch (error) {
    return { rows: [], problem: String(error?.message ?? error).split("\n")[0] };
  }
}

// One row of a builder's socket: the plug chosen there, nothing, or why it cannot be read.
function readRow(socket, about, row) {
  const at = `decision:plug-${socket}`;
  const source = String(row?.source ?? "");
  const named = PLUG_SOURCE.exec(source)?.[1];
  if (!named) {
    return { unread: { row: at, why: `its source is ${JSON.stringify(source)}, not plug:<id>` } };
  }
  if (named === NO_PLUG || about.own.includes(named)) return {};
  if (!Object.hasOwn(OUTSIDE_PLUGS, named)) {
    return {
      unread: {
        row: at,
        why: `${named} is no plug from outside that this plugin knows at a builder's socket`,
      },
    };
  }
  const { kind, call, provided_by, roles } = plugFacts(named, socket);
  return {
    chosen: {
      socket,
      plug: named,
      acts_as: roles,
      kind,
      call,
      provided_by,
      row: at,
      says: plugSentence({ socket, plug: named, id: `plug-${socket}` }),
    },
  };
}

// The plugs part for the repository at `root`, sorted by socket, then plug.
export function plugsPart(root) {
  const { rows, problem } = rowsOf(root);
  const read = Object.entries(BUILDER_SOCKETS).flatMap(([socket, about]) => {
    const row = rows.find((item) => String(item?.id) === `plug-${socket}`);
    return row ? [readRow(socket, about, row)] : [];
  });
  const chosen = read
    .flatMap((entry) => (entry.chosen ? [entry.chosen] : []))
    .sort((one, other) =>
      one.socket === other.socket
        ? one.plug.localeCompare(other.plug)
        : one.socket.localeCompare(other.socket),
    );
  return {
    version: PLUGS_VERSION,
    review: REVIEW,
    chosen,
    unread: [
      ...(problem ? [{ row: null, why: `the decision ledger cannot be read: ${problem}` }] : []),
      ...read.flatMap((entry) => (entry.unread ? [entry.unread] : [])),
    ],
  };
}
