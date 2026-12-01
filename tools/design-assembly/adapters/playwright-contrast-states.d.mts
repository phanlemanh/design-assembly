// Types for the measure of contrast in both colour schemes and under the pointer, so the
// repository's own browser test can call it under a strict type check.
import type { Page } from "@playwright/test";

export declare const SCHEMES: readonly ["light", "dark"];
export declare function pointedScope(index: number): string;
export declare function settle(page: Page): Promise<unknown>;
export declare function contrastProblems(
  page: Page,
  measure: (scope?: string) => Promise<string[]>,
  options?: { pointer?: boolean },
): Promise<string[]>;
