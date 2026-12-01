// Types for the measure of targets and of the controls of every row, so the repository's own
// browser test can call it under a strict type check.
import type { Page } from "@playwright/test";

export declare function smallTargets(page: Page, min: number): Promise<string[]>;
export declare function rowControlsOutside(page: Page, width: number): Promise<string[]>;
