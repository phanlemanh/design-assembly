// Types for the measure of what stands at each place, so the repository's own browser test can call
// it under a strict type check.
import type { Page, TestType } from "@playwright/test";

// One state of a screen: its name (`<path> <state>`), its address, and how it is reached: by steps,
// then the words to wait for, or by a function of the repository's own. A step is one of those
// playwright-steps.mjs takes; a list that knows more kinds is taken, and the state is named as not
// reached.
export interface PlaceRoute {
  title: string;
  url: string;
  steps?: readonly unknown[];
  shows?: string;
  open?: (page: Page) => Promise<void>;
}

// A thing measured: where it stands, what it is, and the shape it is drawn in. A measure that says
// nothing of it, such as the letter size of a box to tick, is null.
export interface MeasuredPart {
  surface: "page" | "record" | "layer";
  chain: { name: string; alone: boolean }[];
  region: string;
  kind: string;
  name: string;
  height: number | null;
  width: number | null;
  font: number | null;
  weight: number | null;
  radius: number | null;
  padding: [number, number, number, number];
  gap: number | null;
}

export declare const test: TestType<
  { page: Page } & Record<string, unknown>,
  Record<string, unknown>
>;
export declare function readPlaces(page: Page): Promise<MeasuredPart[]>;
export declare function walkPlaces(
  page: Page,
  stops: readonly (PlaceRoute & { address: string; state: string; listed?: boolean })[],
  widths: readonly number[],
): Promise<{
  readings: { address: string; state: string; width: number; parts: MeasuredPart[] }[];
  missed: { at: string; state: string; why: string }[];
}>;
export declare function measurePlaces(
  page: Page,
  routes: readonly PlaceRoute[],
  root?: string,
): Promise<void>;
