// Types for where focus goes when a row leaves, so the repository's own browser test can call it
// under a strict type check.
import type { Locator, Page } from "@playwright/test";

export interface RowPlace {
  table: number;
  row: number;
  rows: number;
}
export declare function rowPlace(locator: Locator): Promise<RowPlace | null>;
export declare function focusAfterRowLeft(
  page: Page,
  place: RowPlace | null,
): Promise<string | null>;
