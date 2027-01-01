// The part of the browser adapter that measures what stands at each place of each screen (spec
// 0039): every button, field and heading, with the surface and the blocks around it and the shape
// it is drawn in. The repository says how its screens are opened; this file opens them at every
// width of design/screen-sizes.json, reads, and hands the readings to measured-places.mjs, which
// compares. Only the repository's browser test imports this file, so the gate, which never starts a
// browser, never loads the test runner.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { stdout } from "node:process";
import { fileURLToPath, URL } from "node:url";

import { expect, test } from "@playwright/test";

import { settleIn } from "../floating-parts.mjs";
import { comparePlaces, measuredFailures, measuredLines, stopsOf } from "../measured-places.mjs";
import { LEDGER } from "../ledger.mjs";
import { measuredAt, PLACES_FILE, sizesAt } from "../rule-places.mjs";
import { ledgerText } from "../screen-fragments.mjs";
import { builtScreens, readScreenLedger } from "../screen-ledger.mjs";
import { SIZES_FILE } from "../screens.mjs";
import { readPlaces } from "./playwright-read-places.mjs";
import { findStep, stepOf, takeStep } from "./playwright-steps.mjs";

export { readPlaces, test };

// The repository: this file sits in tools/design-assembly/adapters/ of it.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const HEIGHT = 800;
// How long a step, or the words of a state, may take to come.
const WAIT_MS = 10_000;
// How long a page may take to open, and how long one may keep changing before it is read as it is.
const OPEN_MS = 30_000;
const SETTLE = { quiet: 300, most: 5_000 };
// What one state at one width may take before the whole test counts as stuck.
const STOP_MS = 20_000;

// The built screens of the ledger with their addresses, under the repository's own spelling of it.
function screensAt(root) {
  const text = ledgerText(root);
  const ledger = text === null || text === undefined ? null : readScreenLedger(text);
  const key = ledger?.keys?.addresses ?? "addresses";
  const addresses = new Map((ledger?.screens ?? []).map((screen) => [screen.id, screen[key]]));
  return builtScreens(ledger).map((screen) => ({
    id: screen.id,
    route: screen.path,
    states: screen.states,
    addresses: Array.isArray(addresses.get(screen.id)) ? addresses.get(screen.id) : [],
  }));
}
function widthsAt(root) {
  const file = path.join(root, SIZES_FILE);
  const widths = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).widths : [];
  return [...new Set((widths ?? []).map(Number).filter((width) => width > 0))];
}

// Let what is changing finish. An animation that never ends is not waited for.
const settle = (page) =>
  Promise.race([
    page.evaluate(settleIn, SETTLE),
    new Promise((done) => globalThis.setTimeout(done, 2 * SETTLE.most)),
  ]);

// One state, opened the way the repository says. Why it was not reached, or null.
async function open(page, stop) {
  if (typeof stop.open === "function") {
    await stop.open(page);
    return null;
  }
  const answer = await page.goto(stop.url, { timeout: OPEN_MS });
  if (stop.listed) {
    if ((answer?.status() ?? 200) >= 400) return `it answers ${answer.status()}`;
    await settle(page);
    const went = new URL(page.url()).pathname;
    if (went !== new URL(stop.url, page.url()).pathname) return `it opens ${went} instead`;
  }
  for (const step of stop.steps ?? []) {
    const { kind, said } = stepOf(step);
    if (kind === null) return said;
    const control = await findStep(page, step, WAIT_MS);
    if (control === null) return `${said} is not on the page`;
    await takeStep(page, step, control, WAIT_MS);
  }
  if (stop.shows) {
    const came = await page
      .waitForFunction((text) => globalThis.document.body.textContent?.includes(text), stop.shows, {
        timeout: WAIT_MS,
      })
      .then(
        () => true,
        () => false,
      );
    if (!came) return `its words «${stop.shows}» did not come`;
  }
  return null;
}

// Every state at every width: the readings, and what was not reached with why.
export async function walkPlaces(page, stops, widths) {
  const readings = [];
  const missed = [];
  for (const stop of stops)
    for (const width of widths) {
      let why;
      try {
        await page.setViewportSize({ width, height: HEIGHT });
        why = await open(page, stop);
        if (why === null) {
          await settle(page);
          readings.push({
            address: stop.address,
            state: stop.state,
            width,
            parts: await readPlaces(page),
          });
        }
      } catch (error) {
        why = String(error?.message ?? error).split("\n")[0];
      }
      if (why !== null) {
        missed.push({ at: stop.address, state: stop.state, why: `at ${width}px, ${why}` });
        // A state that cannot be reached at one width is not waited for at the others.
        break;
      }
    }
  return { readings, missed };
}

// The whole comparison, in a test: what differs is said beside the result and is never a failure.
// It fails where a screen departs from a size a rule of the decision ledger states, and where what
// the repository says of its places or sizes does not read.
export async function measurePlaces(page, routes, root = ROOT) {
  const widths = widthsAt(root);
  const { stops, missed } = stopsOf(screensAt(root), routes);
  test.setTimeout(60_000 + stops.length * widths.length * STOP_MS);
  const walked = await walkPlaces(page, stops, widths);
  const said = measuredAt(root);
  const { sizes, problems } = sizesAt(root);
  const found = comparePlaces(walked.readings, said, sizes);
  const lines = measuredLines(found, {
    file: PLACES_FILE,
    reached: {
      measured: stops.length - walked.missed.length,
      listed: stops.length + missed.length,
    },
    missed: [...missed, ...walked.missed],
  });
  for (const line of lines) {
    test.info().annotations.push({ type: "measured-places", description: line });
    stdout.write(`measured-places: ${line}\n`);
  }
  expect(said.problems, `${PLACES_FILE} does not read`).toEqual([]);
  expect(problems, `${LEDGER} states a size that does not read`).toEqual([]);
  expect(
    measuredFailures(found),
    `a screen departs from a size ${LEDGER} states: give it that size, or write it in ${PLACES_FILE} under measured`,
  ).toEqual([]);
}
