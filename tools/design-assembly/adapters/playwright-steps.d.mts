// Types for the steps of the browser test by role, so the repository's own browser test and its
// list of screens can read them.
import type { Locator, Page } from "@playwright/test";

export declare const CELL_MARK: string;

// One step that reaches a state: press a button, type into a field, or open a cell of a data grid
// by the words of its row and the header of its column.
export type SeenStep =
  | { press: string }
  | { fill: string; text: string }
  | { cell: { row: string; column: string; open?: "double-click" | "click" | "enter" } };

export declare function stepOf(step: unknown): {
  kind: "press" | "fill" | "cell" | null;
  said: string;
};
export declare function markCell(args: { row: string; column: string; mark: string }): boolean;
export declare function findStep(
  page: Page,
  step: SeenStep,
  timeout: number,
): Promise<Locator | null>;
export declare function takeStep(
  page: Page,
  step: SeenStep,
  control: Locator,
  timeout: number,
): Promise<void>;
