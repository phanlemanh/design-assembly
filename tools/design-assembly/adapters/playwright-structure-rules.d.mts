// Types for the browser test of the structure rules, so the repository's own browser test can call
// it under a strict type check.
import type { Page, TestType } from "@playwright/test";

export interface RulesScreen {
  title: string;
  screen: { id: string; route: string } & Record<string, unknown>;
  plan: unknown;
}

export declare const test: TestType<
  { page: Page } & Record<string, unknown>,
  Record<string, unknown>
>;
export declare function rulesScreens(root?: string): RulesScreen[];
export declare function rulesCheck(page: Page, item: RulesScreen): Promise<void>;
