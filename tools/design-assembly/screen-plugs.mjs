// The plugs part of the answer the loop reads about the screens (spec 0032, criterion 10): each plug
// from outside the owner chose at a socket a builder meets, with what it is there and the sentence
// the rules page says of it, read from the decision ledger and the installed table of the plugs
// from outside; no plugin is needed beside the tools. A row that cannot be read is said apart, and
// changes nothing else of the answer.
import { readLedger } from "./ledger.mjs";
import { BUILDER_SOCKETS, outsidePlugs, PLUG_SOURCE } from "./owner-calls.mjs";
import { plugFacts, plugSentence } from "./plug-sentence.mjs";
import { OUTSIDE_PLUGS } from "./plugs/outside-plugs.mjs";

// The version of this part's shape, and where the review the eyes are handed pictures by lives.
export const PLUGS_VERSION = 1;
export const REVIEW = { plugin: "design-assembly", command: "review" };

// The rows of the decision ledger, or why they cannot be read.
function rowsOf(root) {
  try {
    return { rows: readLedger(root) ?? [] };
  } catch (error) {
    return { rows: [], problem: String(error?.message ?? error).split("\n")[0] };
  }
}

// A plug row of a builder's socket whose source names no plug at all.
function unshaped(rows) {
  return Object.keys(BUILDER_SOCKETS).flatMap((socket) => {
    const row = rows.find((item) => String(item?.id) === `plug-${socket}`);
    const source = String(row?.source ?? "");
    if (!row || PLUG_SOURCE.test(source)) return [];
    return [
      {
        row: `decision:plug-${socket}`,
        why: `its source is ${JSON.stringify(source)}, not plug:<id>`,
      },
    ];
  });
}

// One plug chosen from outside, as the gate reads the rows (outsidePlugs): what it is at its
// socket, or, for a plug this plugin does not know, why its facts cannot be said.
function readChosen({ socket, plug, id }) {
  const row = `decision:${id}`;
  if (!Object.hasOwn(OUTSIDE_PLUGS, plug)) {
    return {
      unread: {
        row,
        why: `${plug} is no plug from outside that this plugin knows; the gate still asks each screen a branch adds or changes to say, resting on ${row}, whether it was used`,
      },
    };
  }
  const { kind, call, provided_by, roles } = plugFacts(plug, socket);
  return {
    chosen: {
      socket,
      plug,
      acts_as: roles,
      kind,
      call,
      provided_by,
      row,
      says: plugSentence({ socket, plug, id }),
    },
  };
}

// The plugs part for the repository at `root`, sorted by socket, then plug.
export function plugsPart(root) {
  const { rows, problem } = rowsOf(root);
  const read = outsidePlugs(rows).map(readChosen);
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
      ...unshaped(rows),
      ...read.flatMap((entry) => (entry.unread ? [entry.unread] : [])),
    ],
  };
}
