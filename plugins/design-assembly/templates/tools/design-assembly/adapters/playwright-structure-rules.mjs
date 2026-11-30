// The part of the browser adapter that runs inside the plugin's browser test of the structure rules
// (structure-rules.mjs): the built screens, each with its title, and the check of one screen as it
// first shows. Only that test imports this file, so the gate, which never starts a browser, never
// loads the test runner.
import path from "node:path";
import { stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

import { builtScreens, readScreenLedger } from "../screen-ledger.mjs";
import { ledgerText } from "../screen-fragments.mjs";
import { MARK } from "../screen-actions-seen.mjs";
import { checkRulesScreen, rulesPlanOf } from "../structure-rules.mjs";

export { test };

// The repository: this file sits in tools/design-assembly/adapters/ of it.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

// Each built screen to open, with the title of its test.
export function rulesScreens(root = ROOT) {
  const plan = rulesPlanOf(root, builtScreens(readScreenLedger(ledgerText(root))));
  return plan.screens.map((screen) => ({
    title: `structure rules of ${screen.route} (${screen.id})`,
    screen,
    plan,
  }));
}

// The check of one screen, in a test: structure-rules.mjs opens it and holds both rules; what was
// not opened, and why, is said beside the result.
export async function rulesCheck(page, { screen, plan }) {
  const { problems, notes } = await checkRulesScreen(page, screen, plan, MARK);
  for (const note of notes) {
    test.info().annotations.push({ type: "structure-rules", description: note });
    stdout.write(`structure-rules: ${note}\n`);
  }
  expect(
    problems,
    "structure rules: each task's buttons keep its own verb, and every open dialog or panel shows a way to close it",
  ).toEqual([]);
}
