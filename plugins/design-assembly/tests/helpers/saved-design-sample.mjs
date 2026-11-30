// The made-up content of the reader's sample file (spec 0020, criterion 3), and the export the
// reader must give back for it. Names and values are invented; only the shapes follow what was
// read on a real file: many collections and modes, modes out of order, aliases within and across
// collections and into a library copy, the four types of variable, two copies of one library
// collection told apart by version, a hidden collection, a hidden variable, a type and a kind of
// value the reader does not read, and deleted nodes. A frame and a blob carry fields the reader
// skips.
const guid = (sessionID, localID) => ({ sessionID, localID });
const at = (localID, session = 1) => guid(session, localID);
const ON_CANVAS = { guid: guid(0, 1), position: "!" };
const colour = (r, g, b, a) => ({
  value: { colorValue: { r, g, b, a } },
  dataType: "COLOR",
  resolvedDataType: "COLOR",
});
const float = (value, resolvedDataType = "FLOAT") => ({
  value: { floatValue: value },
  dataType: "FLOAT",
  resolvedDataType,
});
const alias = (target, resolvedDataType = "COLOR") => ({
  value: { alias: target.key ? { assetRef: target } : { guid: target } },
  dataType: "ALIAS",
  resolvedDataType,
});
const values = (...pairs) => ({
  entries: pairs.map(([modeID, variableData]) => ({ modeID, variableData })),
});
const mode = (localID, name, sortPosition, session = 1) => ({
  id: at(localID, session),
  name,
  sortPosition,
});

function set(localID, name, modes, extra = {}) {
  return {
    guid: at(localID, extra.session ?? 1),
    phase: "CREATED",
    parentIndex: ON_CANVAS,
    type: "VARIABLE_SET",
    name,
    isPublishable: true,
    version: "1",
    variableSetModes: modes,
    ...extra,
    session: undefined,
  };
}
function variable(localID, name, setId, type, data, extra = {}) {
  const variableSetID = setId.key ? { assetRef: setId } : { guid: setId };
  return {
    guid: at(localID, extra.session ?? 1),
    phase: "CREATED",
    parentIndex: ON_CANVAS,
    type: "VARIABLE",
    name,
    isPublishable: true,
    version: "1",
    variableSetID,
    variableResolvedType: type,
    variableDataValues: data,
    ...extra,
    session: undefined,
  };
}
const library = (version) => ({ key: "SETKEY", version });
const libraryVariable = (version) => ({ key: "VARKEY", version });
const copyOf = (version) => ({
  session: 2,
  key: "SETKEY",
  sourceLibraryKey: "LIB",
  isPublishable: false,
  version,
});

export const SAMPLE = {
  type: "NODE_CHANGES",
  sessionID: 0,
  blobs: [{ bytes: [1, 2, 3] }],
  nodeChanges: [
    { guid: guid(0, 0), phase: "CREATED", type: "DOCUMENT", name: "Document" },
    {
      guid: guid(0, 1),
      phase: "CREATED",
      type: "CANVAS",
      name: "Page",
      parentIndex: { guid: guid(0, 0), position: "!" },
    },
    set(10, "Base", [mode(11, "Value", "a")]),
    set(20, "Look", [mode(22, "Dark", "b"), mode(21, "Light", "a")]),
    set(30, "Tone", [mode(31, "Plain", "a"), mode(32, "Strong", "b"), mode(33, "Quiet", "c")]),
    set(40, "Hidden", [mode(41, "Value", "a")], { isPublishable: false }),
    set(50, "Look", [mode(51, "Light", "a", 2), mode(52, "Dark", "b", 2)], copyOf("v2")),
    set(60, "Look", [mode(61, "Light", "a", 2)], copyOf("v1")),
    set(70, "Gone", [mode(71, "Value", "a")], { isSoftDeleted: true }),
    variable(100, "ink/500", at(10), "COLOR", values([at(11), colour(0.1, 0.2, 0.3, 1)])),
    variable(101, "ink/alpha/10", at(10), "COLOR", values([at(11), colour(0, 0, 0, 0.1)])),
    variable(102, "space/4", at(10), "FLOAT", values([at(11), float(4)])),
    variable(103, "line/tall", at(10), "FLOAT", values([at(11), float(1.2)])),
    variable(
      104,
      "color/primary",
      at(20),
      "COLOR",
      values([at(21), alias(at(100))], [at(22), alias(at(100))]),
    ),
    variable(
      105,
      "show/icon",
      at(20),
      "BOOLEAN",
      values(
        [at(21), { value: { boolValue: true }, dataType: "BOOLEAN", resolvedDataType: "BOOLEAN" }],
        [at(22), { value: { boolValue: false }, dataType: "BOOLEAN", resolvedDataType: "BOOLEAN" }],
      ),
    ),
    variable(
      106,
      "label/tone",
      at(20),
      "STRING",
      values(
        [at(21), { value: { textValue: "Plain" }, dataType: "STRING", resolvedDataType: "STRING" }],
        [
          at(22),
          { value: { textValue: "Strong" }, dataType: "STRING", resolvedDataType: "STRING" },
        ],
      ),
      { isPublishable: false, description: "a hidden one" },
    ),
    variable(
      107,
      "icon/fg",
      at(30),
      "COLOR",
      values(
        [at(31), alias(at(104))],
        [at(32), alias(at(104))],
        [at(33), alias(libraryVariable("v2"))],
      ),
    ),
    variable(108, "radius/sm", at(40), "FLOAT", values([at(41), float(2)])),
    variable(109, "motion/fast", at(10), "TIMING", values([at(11), float(200, "TIMING")])),
    variable(
      110,
      "color/mixed",
      at(20),
      "COLOR",
      values(
        [
          at(21),
          {
            value: { expressionValue: { op: 1, args: [colour(1, 1, 1, 1)] } },
            dataType: "EXPRESSION",
            resolvedDataType: "COLOR",
          },
        ],
        [at(22), colour(1, 0, 0, 1)],
      ),
    ),
    variable(111, "old/thing", at(10), "FLOAT", values([at(11), float(1)]), {
      isSoftDeleted: true,
    }),
    variable(112, "gone/one", at(70), "FLOAT", values([at(71), float(1)])),
    variable(113, "removed/one", at(10), "FLOAT", values([at(11), float(1)]), { phase: "REMOVED" }),
    variable(
      200,
      "color/primary",
      library("v2"),
      "COLOR",
      values([at(51, 2), colour(0, 0, 1, 1)], [at(52, 2), colour(0, 0, 0.5, 1)]),
      { session: 2, ...libraryVariable("v2"), sourceLibraryKey: "LIB", isPublishable: false },
    ),
    variable(
      201,
      "color/primary",
      library("v1"),
      "COLOR",
      values([at(61, 2), colour(0, 1, 0, 1)]),
      { session: 2, ...libraryVariable("v1"), sourceLibraryKey: "LIB", isPublishable: false },
    ),
    {
      guid: at(900),
      phase: "CREATED",
      type: "FRAME",
      name: "Card",
      parentIndex: ON_CANVAS,
      fillPaints: [{ color: { r: 1, g: 1, b: 1, a: 1 }, opacity: 0.5, visible: true }],
      opacity: 0.25,
      count: 2 ** 40,
      big: 2 ** 52,
      tags: ["a", "b"],
      flag: 200,
      shift: -77,
      description: "skipped",
    },
  ],
};

const C = (session, local) => `VariableCollectionId:${session}:${local}`;
const V = (local, session = 1) => `VariableID:${session}:${local}`;
const M = (local, session = 1) => `${session}:${local}`;
const own = { remote: false, hiddenFromPublishing: false };
const copy = { remote: true, hiddenFromPublishing: true };
const ALIAS = (id) => ({ type: "VARIABLE_ALIAS", id });

export const EXPECTED = {
  meta: {
    variableCollections: {
      [C(1, 10)]: {
        id: C(1, 10),
        name: "Base",
        modes: [{ modeId: M(11), name: "Value" }],
        defaultModeId: M(11),
        ...own,
        variableIds: [V(100), V(101), V(102), V(103)],
      },
      [C(1, 20)]: {
        id: C(1, 20),
        name: "Look",
        modes: [
          { modeId: M(21), name: "Light" },
          { modeId: M(22), name: "Dark" },
        ],
        defaultModeId: M(21),
        ...own,
        variableIds: [V(104), V(105), V(106), V(110)],
      },
      [C(1, 30)]: {
        id: C(1, 30),
        name: "Tone",
        modes: [
          { modeId: M(31), name: "Plain" },
          { modeId: M(32), name: "Strong" },
          { modeId: M(33), name: "Quiet" },
        ],
        defaultModeId: M(31),
        ...own,
        variableIds: [V(107)],
      },
      [C(1, 40)]: {
        id: C(1, 40),
        name: "Hidden",
        modes: [{ modeId: M(41), name: "Value" }],
        defaultModeId: M(41),
        remote: false,
        hiddenFromPublishing: true,
        variableIds: [V(108)],
      },
      [C(2, 50)]: {
        id: C(2, 50),
        name: "Look",
        key: "SETKEY",
        modes: [
          { modeId: M(51, 2), name: "Light" },
          { modeId: M(52, 2), name: "Dark" },
        ],
        defaultModeId: M(51, 2),
        ...copy,
        variableIds: [V(200, 2)],
      },
      [C(2, 60)]: {
        id: C(2, 60),
        name: "Look",
        key: "SETKEY",
        modes: [{ modeId: M(61, 2), name: "Light" }],
        defaultModeId: M(61, 2),
        ...copy,
        variableIds: [V(201, 2)],
      },
    },
    variables: {
      [V(100)]: {
        id: V(100),
        name: "ink/500",
        variableCollectionId: C(1, 10),
        resolvedType: "COLOR",
        valuesByMode: { [M(11)]: { r: 0.1, g: 0.2, b: 0.3, a: 1 } },
        ...own,
      },
      [V(101)]: {
        id: V(101),
        name: "ink/alpha/10",
        variableCollectionId: C(1, 10),
        resolvedType: "COLOR",
        valuesByMode: { [M(11)]: { r: 0, g: 0, b: 0, a: 0.1 } },
        ...own,
      },
      [V(102)]: {
        id: V(102),
        name: "space/4",
        variableCollectionId: C(1, 10),
        resolvedType: "FLOAT",
        valuesByMode: { [M(11)]: 4 },
        ...own,
      },
      [V(103)]: {
        id: V(103),
        name: "line/tall",
        variableCollectionId: C(1, 10),
        resolvedType: "FLOAT",
        valuesByMode: { [M(11)]: 1.2 },
        ...own,
      },
      [V(104)]: {
        id: V(104),
        name: "color/primary",
        variableCollectionId: C(1, 20),
        resolvedType: "COLOR",
        valuesByMode: { [M(21)]: ALIAS(V(100)), [M(22)]: ALIAS(V(100)) },
        ...own,
      },
      [V(105)]: {
        id: V(105),
        name: "show/icon",
        variableCollectionId: C(1, 20),
        resolvedType: "BOOLEAN",
        valuesByMode: { [M(21)]: true, [M(22)]: false },
        ...own,
      },
      [V(106)]: {
        id: V(106),
        name: "label/tone",
        variableCollectionId: C(1, 20),
        resolvedType: "STRING",
        valuesByMode: { [M(21)]: "Plain", [M(22)]: "Strong" },
        remote: false,
        hiddenFromPublishing: true,
      },
      [V(107)]: {
        id: V(107),
        name: "icon/fg",
        variableCollectionId: C(1, 30),
        resolvedType: "COLOR",
        valuesByMode: { [M(31)]: ALIAS(V(104)), [M(32)]: ALIAS(V(104)), [M(33)]: ALIAS(V(200, 2)) },
        ...own,
      },
      [V(108)]: {
        id: V(108),
        name: "radius/sm",
        variableCollectionId: C(1, 40),
        resolvedType: "FLOAT",
        valuesByMode: { [M(41)]: 2 },
        ...own,
      },
      [V(110)]: {
        id: V(110),
        name: "color/mixed",
        variableCollectionId: C(1, 20),
        resolvedType: "COLOR",
        valuesByMode: { [M(22)]: { r: 1, g: 0, b: 0, a: 1 } },
        ...own,
      },
      [V(200, 2)]: {
        id: V(200, 2),
        name: "color/primary",
        key: "VARKEY",
        variableCollectionId: C(2, 50),
        resolvedType: "COLOR",
        valuesByMode: {
          [M(51, 2)]: { r: 0, g: 0, b: 1, a: 1 },
          [M(52, 2)]: { r: 0, g: 0, b: 0.5, a: 1 },
        },
        ...copy,
      },
      [V(201, 2)]: {
        id: V(201, 2),
        name: "color/primary",
        key: "VARKEY",
        variableCollectionId: C(2, 60),
        resolvedType: "COLOR",
        valuesByMode: { [M(61, 2)]: { r: 0, g: 1, b: 0, a: 1 } },
        ...copy,
      },
    },
  },
};

export const EXPECTED_LEFT = {
  deleted: { collections: 1, variables: 3 },
  types: { TIMING: 1 },
  values: { EXPRESSION: 1 },
  aliases: 0,
  noCollection: 0,
};
