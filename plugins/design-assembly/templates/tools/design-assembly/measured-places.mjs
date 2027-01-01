// What stands at one place measures the same on every screen (spec 0039, slice 1). A screen read
// alone is never wrong by its sizes: that the button of its header is 32px high shows only beside
// the screens where it is 28px. This file compares what the repository's browser test measured
// (adapters/playwright-places.mjs); it starts no browser and writes nothing.
//
// A place is where a thing stands, told by the machine: the kind of surface (page, record, layer),
// the nearest named block around it (`data-slot`, or the region of the page where nothing nearer
// has a name) and the kind of element, `page/page-header/button`. Places are compared at one width
// at a time. A block that is never the nearest one to hold two things is a wrapper, not a place,
// and the block around it names the place instead. Two sizes drawn together in one state, on two
// screens or more, are two things that stand there, and neither is set against the other.
//
// A screen that is meant to differ at a place, and one that owes the change, stand in
// design/rule-places.json beside the places of the rules, each written by whoever builds:
//
//   { "version": 1, "measured": {
//       "except": [{ "place": "page/item/icon-button", "at": "/people", "widths": [320],
//                    "why": "a list of people is worked with the thumb" }],
//       "debt": [{ "place": "page/empty/button", "at": "/contacts", "item": "NQ-F" }] } }
//
// A difference is only told. Where a rule of the decision ledger states the size of a place
// (measured-sizes.mjs), a screen that draws another one is red, and that size is not told as a
// difference a second time. What this comparison cannot see is in references/limits.json
// (`measured-places-*`).

// The browser test that measures, beside the repository's other browser tests.
export const MEASURED_TEST = "tests/e2e/measured-places.spec.ts";
// Two sizes this far apart, in CSS pixels, are still one size.
export const TOLERANCE = 1;
// What is compared, in the order a line names it.
export const MEASURES = ["height", "width", "font", "weight", "radius", "padding", "gap"];
const UNIT = { weight: "" };
const SHOWN = 3;
const few = (list) =>
  list.length > SHOWN
    ? `${list.slice(0, SHOWN).join(", ")} and ${list.length - SHOWN} more`
    : list.join(", ");
const counted = (count, one) => `${count} ${one}${count === 1 ? "" : "s"}`;

// ---- what the repository says of its places -------------------------------------------------------

const GROUPS = {
  except: { says: "why", lacks: "no reason (why)" },
  debt: { says: "item", lacks: "no item of work that pays it (item)" },
};
const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isWidth = (value) => Number.isInteger(value) && value > 0;

// The entries of `measured` in the file of places, and what is wrong with them, a line each.
export function readMeasured(measured) {
  const found = { except: [], debt: [], problems: [] };
  if (measured === undefined) return found;
  const wrong = (words) => found.problems.push(`measured: ${words}`);
  if (!isMap(measured)) {
    wrong("is not a list of places let off and owed");
    return found;
  }
  for (const key of Object.keys(measured)) if (!(key in GROUPS)) wrong(`unknown key ${key}`);
  const seen = [];
  for (const [group, { says, lacks }] of Object.entries(GROUPS)) {
    if (measured[group] !== undefined && !Array.isArray(measured[group])) {
      wrong(`${group} is not a list`);
      continue;
    }
    for (const one of measured[group] ?? []) {
      const word = (key) => (typeof one?.[key] === "string" ? one[key].trim() : "");
      const [place, at, words] = [word("place"), word("at"), word(says)];
      const named = `${place || "an entry"} at ${at || "no address"}`;
      if (!place || !at) {
        wrong(`an entry of ${group} names no ${place ? "address (at)" : "place"}`);
        continue;
      }
      const widths = one.widths ?? null;
      if (widths !== null && !(Array.isArray(widths) && widths.length > 0 && widths.every(isWidth)))
        wrong(`${named}: widths is not a list of whole numbers`);
      else if (!words) wrong(`${named} has ${lacks}`);
      else {
        const meets = (old) =>
          old.widths === null || widths === null || old.widths.some((w) => widths.includes(w));
        if (seen.some((old) => old.place === place && old.at === at && meets(old)))
          wrong(`names ${named} twice`);
        const entry = { place, at, ...(widths === null ? {} : { widths }), [says]: words };
        seen.push({ place, at, widths });
        found[group].push(entry);
      }
    }
  }
  return found;
}

// The entries a branch writes: those of today that stood in no such words before.
export function newMeasured(now, before) {
  const words = (entry) => JSON.stringify(entry);
  const added = (group) => {
    const old = new Set(before[group].map(words));
    return now[group].filter((entry) => !old.has(words(entry)));
  };
  return { let_off: added("except"), owed: added("debt") };
}

const where = ({ place, at, widths }) =>
  `${place} at ${at}${widths ? ` (${widths.map((width) => `${width}px`).join(", ")})` : ""}`;
export const measuredSaid = {
  where,
  letOff: (entry) => `this branch lets off ${where(entry)}: ${entry.why}`,
  owed: (entry) => `this branch owes ${where(entry)}: ${entry.item}`,
};

// ---- the comparison -------------------------------------------------------------------------------

const close = (a, b) =>
  Array.isArray(a)
    ? a.every((side, index) => Math.abs(side - b[index]) <= TOLERANCE)
    : Math.abs(a - b) <= TOLERANCE;
const has = (values, value) => values.some((one) => close(one, value));
// Whether two screens show the same at a place. `pairs` are the values that are two things there: a
// screen that draws only one of a pair is not one that draws the other wrong.
const alike = (a, b, pairs = []) => {
  const met = (one, others) =>
    has(others, one) ||
    pairs.some(([x, y]) => (close(x, one) && has(others, y)) || (close(y, one) && has(others, x)));
  return a.every((one) => met(one, b)) && b.every((one) => met(one, a));
};
// On how many screens two sizes stand together before they are two things. One screen alone may
// have drawn one of the two wrong.
const TOGETHER = 2;

// The blocks that name a place: each is, for something measured on some screen, the nearest block
// that holds more than that one thing. Every other is a wrapper, also where one is put around a
// whole group: what stands in the group has the group nearer.
function blocksOf(readings) {
  const names = new Set();
  for (const { parts } of readings)
    for (const { chain } of parts) {
      const nearest = chain.find((block) => !block.alone);
      if (nearest) names.add(nearest.name);
    }
  return names;
}
const placeOf = (part, blocks) =>
  [
    part.surface,
    part.chain.find((block) => blocks.has(block.name))?.name ?? part.region,
    part.kind,
  ].join("/");

const under = (map, key, make) => map.get(key) ?? map.set(key, make()).get(key);

// The pairs of values that are two things of one place, by place and measure: those one reading
// shows together, on enough screens. Two states of one screen are two readings: a button that is
// one size in the empty state and another in the failed one is never a pair by that.
function pairsOf(readings, blocks) {
  const seen = new Map();
  for (const { address, parts } of readings) {
    const here = new Map();
    for (const part of parts)
      for (const measure of MEASURES) {
        const value = part[measure];
        if (value === null || value === undefined) continue;
        const values = under(here, `${placeOf(part, blocks)} ${measure}`, () => []);
        if (!has(values, value)) values.push(value);
      }
    for (const [key, values] of here)
      for (const [index, one] of values.entries())
        for (const other of values.slice(index + 1)) {
          const known = under(seen, key, () => []);
          const same = known.find(
            ({ pair: [x, y] }) =>
              (close(x, one) && close(y, other)) || (close(x, other) && close(y, one)),
          );
          if (same) same.at.add(address);
          else known.push({ pair: [one, other], at: new Set([address]) });
        }
  }
  return (place, measure) =>
    (seen.get(`${place} ${measure}`) ?? [])
      .filter(({ at }) => at.size >= TOGETHER)
      .map(({ pair }) => pair);
}

// Every value measured at each place: by place, width, address and measure.
function gather(readings, blocks) {
  const places = new Map();
  for (const { address, width, parts } of readings)
    for (const part of parts) {
      const widths = under(places, placeOf(part, blocks), () => new Map());
      const at = under(
        under(widths, width, () => new Map()),
        address,
        () => ({}),
      );
      for (const measure of MEASURES) {
        const value = part[measure];
        if (value === null || value === undefined) continue;
        at[measure] ??= [];
        if (!at[measure].some((one) => String(one) === String(value))) at[measure].push(value);
      }
    }
  return places;
}

// One measure at one place and width, or null where every address shows the same: each value with
// the addresses that show it. An address with no such value, a button with no text, is not asked.
function differing(addresses, measure, pairs) {
  const asked = [...addresses].filter(([, values]) => values[measure] !== undefined);
  if (asked.length < 2) return null;
  const sets = asked.map(([, values]) => values[measure]);
  if (sets.every((one, index) => sets.slice(index + 1).every((other) => alike(one, other, pairs))))
    return null;
  const values = [];
  for (const [address, seen] of asked)
    for (const value of seen[measure]) {
      const known = values.find((one) => close(one.value, value));
      if (!known) values.push({ value, at: [address] });
      else if (!known.at.includes(address)) known.at.push(address);
    }
  const order = (one) => (Array.isArray(one.value) ? one.value[0] : one.value);
  return values
    .map((one) => ({ value: one.value, at: one.at.sort() }))
    .sort((a, b) => order(a) - order(b));
}

// The values of one width, put with the widths that show the same.
function addSet(sets, width, values) {
  const same = sets.find((one) => JSON.stringify(one.values) === JSON.stringify(values));
  if (same) same.widths.push(width);
  else sets.push({ widths: [width], values });
}

// One measure of one place held to the sizes a rule states: on how many addresses it was seen, on
// how many of those it is right at every width, and the other sizes with the addresses that draw
// them. An address let off, or that owes the change, is not asked.
function heldTo(widths, measure, want, off) {
  const [seen, wrong, sets] = [new Set(), new Set(), []];
  for (const [width, addresses] of [...(widths ?? [])].sort(([a], [b]) => b - a)) {
    const left = off(width);
    const others = [];
    for (const [address, values] of [...addresses].sort(([a], [b]) => (a < b ? -1 : 1))) {
      if (values[measure] === undefined || left.has(address)) continue;
      seen.add(address);
      for (const value of values[measure]) {
        if (has(want, value)) continue;
        wrong.add(address);
        const known = others.find((one) => one.value === value);
        if (!known) others.push({ value, at: [address] });
        else known.at.push(address);
      }
    }
    if (others.length > 0)
      addSet(
        sets,
        width,
        others.sort((a, b) => a.value - b.value),
      );
  }
  return { seen: seen.size, right: seen.size - wrong.size, sets };
}

// What the readings say: how many places were compared, the ones that stand at one address only,
// and each place that differs, once however many widths and measures it differs in; then which
// entries of the file of places hold something, and which hold nothing any more. A reading is
// { address, width, parts }, one for each state of each screen at each width. `stated` are the sizes
// the rules of the ledger state, each { rule, place, sizes }: what is measured of them is held to
// them, on one screen as on many, and is not compared between the screens.
export function comparePlaces(readings, said = readMeasured(), stated = []) {
  const entries = [...said.except, ...said.debt];
  const off = (place, width) =>
    new Set(
      entries
        .filter((one) => one.place === place && (one.widths ?? [width]).includes(width))
        .map((one) => one.at),
    );
  const found = {
    compared: 0,
    single: 0,
    differ: [],
    let_off: [],
    owed: [],
    stale: [],
    unseen: [],
    held: [],
    broken: [],
    unmeasured: [],
  };
  const blocks = blocksOf(readings);
  const pairs = pairsOf(readings, blocks);
  const places = gather(readings, blocks);
  const statedOf = (place, measure) =>
    stated.find((one) => one.place === place && measure in one.sizes)?.sizes[measure];
  for (const { rule, place, sizes } of stated)
    for (const [measure, want] of Object.entries(sizes)) {
      const one = { rule, place, measure, want };
      const { seen, right, sets } = heldTo(places.get(place), measure, want, (width) =>
        off(place, width),
      );
      if (seen === 0) found.unmeasured.push(one);
      else found.held.push({ ...one, right, seen });
      if (sets.length > 0) found.broken.push({ ...one, sets });
    }
  for (const [place, widths] of [...places].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (![...widths.values()].some((addresses) => addresses.size > 1)) {
      found.single += 1;
      continue;
    }
    found.compared += 1;
    const measures = new Map();
    for (const [width, all] of [...widths].sort(([a], [b]) => b - a)) {
      const left = off(place, width);
      const addresses = new Map([...all].filter(([address]) => !left.has(address)));
      for (const measure of MEASURES) {
        if (statedOf(place, measure)) continue;
        const values = differing(addresses, measure, pairs(place, measure));
        if (values === null) continue;
        addSet(
          under(measures, measure, () => []),
          width,
          values,
        );
      }
    }
    if (measures.size > 0)
      found.differ.push({
        place,
        measures: [...measures]
          .map(([measure, sets]) => ({ measure, sets }))
          .sort((a, b) => MEASURES.indexOf(a.measure) - MEASURES.indexOf(b.measure)),
      });
  }
  for (const entry of entries) {
    const seen = [...(places.get(entry.place) ?? [])].filter(
      ([width, addresses]) => (entry.widths ?? [width]).includes(width) && addresses.has(entry.at),
    );
    const breaks = seen.some(([, addresses]) =>
      Object.entries(addresses.get(entry.at)).some(([measure, values]) => {
        const want = statedOf(entry.place, measure);
        return want !== undefined && values.some((value) => !has(want, value));
      }),
    );
    const differs = seen.some(([, addresses]) =>
      [...addresses].some(([address, values]) => {
        const own = addresses.get(entry.at);
        return (
          address !== entry.at &&
          MEASURES.some(
            (one) =>
              own[one] &&
              values[one] &&
              !statedOf(entry.place, one) &&
              !alike(own[one], values[one], pairs(entry.place, one)),
          )
        );
      }),
    );
    if (seen.length === 0) found.unseen.push(entry);
    else if (!differs && !breaks) found.stale.push(entry);
    else found["why" in entry ? "let_off" : "owed"].push(entry);
  }
  return found;
}

// ---- the words ------------------------------------------------------------------------------------

const px = (value, unit = "px") => `${Math.round(value * 10) / 10}${unit}`;
const valueWords = (measure, value) =>
  Array.isArray(value) ? value.map((side) => px(side)).join(" ") : px(value, UNIT[measure] ?? "px");

const setsWords = (measure, sets) =>
  sets
    .map(({ widths, values }) => {
      const each = values.map((one) => `${valueWords(measure, one.value)} at ${few(one.at)}`);
      return `${each.join(", ")} (on a screen ${widths.map((width) => `${width}px`).join(", ")} wide)`;
    })
    .join("; ");

// One line for a place that differs: the first measure with its values and where each was seen,
// then the names of the others.
export function differWords({ place, measures }) {
  const [{ measure, sets }, ...others] = measures;
  const said = setsWords(measure, sets);
  const more = others.length > 0 ? `; also ${others.map((one) => one.measure).join(", ")}` : "";
  return `${place}: ${measure} ${said}${more}`;
}

const wantWords = ({ measure, want }) => want.map((size) => valueWords(measure, size)).join(" or ");
// What makes the browser test red, a line for each size a rule states that some screen departs from.
export const measuredFailures = (found) =>
  found.broken.map(
    (one) =>
      `${one.rule}: ${one.place} is to have ${one.measure} ${wantWords(one)}, and has ${setsWords(one.measure, one.sets)}`,
  );

// What the browser test prints: the counts, what it did not reach, each place that differs, and
// the entries of the file of places that hold nothing.
export function measuredLines(found, { file, reached, missed = [] } = {}) {
  const lines = [
    `${counted(found.compared, "place")} compared between screens, ${found.differ.length} measuring differently; ${found.single} more on one screen only`,
  ];
  if (reached) {
    lines.push(
      `measured ${reached.measured} of ${counted(reached.listed, "state")} of the screens`,
    );
  }
  for (const one of missed) lines.push(`not measured: ${one.at}, ${one.state}: ${one.why}`);
  for (const one of found.held)
    lines.push(
      `${one.rule}: ${one.place} has ${one.measure} ${wantWords(one)} on ${one.right} of ${counted(one.seen, "screen")}`,
    );
  for (const one of measuredFailures(found)) lines.push(`breaks ${one}`);
  for (const one of found.unmeasured)
    lines.push(
      `cannot tell: ${one.rule} states ${one.measure} of ${one.place}, which was measured on no screen`,
    );
  for (const one of found.differ) lines.push(`differs: ${differWords(one)}`);
  if (found.let_off.length > 0) lines.push(`${found.let_off.length} let off with a reason`);
  for (const one of found.owed) lines.push(`owed: ${where(one)} (${one.item})`);
  for (const one of found.stale) lines.push(`no longer needed: ${where(one)} in ${file}`);
  for (const one of found.unseen)
    lines.push(`cannot tell: ${where(one)} in ${file} was not measured`);
  return lines;
}

// ---- which screens, addresses and states ----------------------------------------------------------

// A part of a route that is filled in with a value: `:id`, `[id]`, `$id`, `*`, `{id}`.
const FILLED = /(?:^|\/)(?::|\[|\$|\*|\{)/;
// Whether a route cannot be opened as the ledger of screens writes it.
export const isFilled = (route) => FILLED.test(String(route));
const pathOf = (url) => String(url).split("?")[0];

// The states to open, and what is known before opening that it cannot be. `screens` are the built
// screens of the ledger, each with `id`, `route`, `states` and `addresses`, the addresses of a
// screen that has more than its route; `routes` is the repository's own list of how each state is
// reached. An address of the ledger that list leaves out is opened as it first shows.
export function stopsOf(screens, routes) {
  const stops = routes.map((route) => {
    const address = pathOf(route.url);
    const named = String(route.title ?? "");
    const state = named.startsWith(`${address} `) ? named.slice(address.length + 1) : named;
    return { ...route, address, state: state || "as it opens", listed: false };
  });
  const missed = [];
  for (const screen of screens) {
    const own = (screen.addresses ?? []).filter(
      (one) => typeof one === "string" && one.startsWith("/"),
    );
    const addresses = own.length > 0 ? own : [screen.route];
    const walked = stops.filter((stop) => addresses.includes(stop.address));
    for (const address of addresses) {
      if (walked.some((stop) => stop.address === address)) continue;
      const first = { address, state: "as it opens" };
      if (isFilled(address))
        missed.push({
          at: address,
          state: first.state,
          why: `the route has a part to fill in: list one address of it in addresses of the screen ${screen.id}`,
        });
      else stops.push({ ...first, url: address, listed: true });
    }
    // The states no one says how to reach. A screen opened as it first shows is in its first.
    const states = (screen.states ?? []).slice(walked.length > 0 ? 0 : 1);
    for (const state of states) {
      if (walked.some((stop) => stop.state === state)) continue;
      missed.push({
        at: addresses[0],
        state,
        why: "nothing says how this state is reached",
      });
    }
  }
  return { stops, missed };
}
