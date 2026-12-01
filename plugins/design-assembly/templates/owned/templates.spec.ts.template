// decision:one-main-one-h1 decision:no-sideways-scroll decision:wcag-aa decision:focus-after-action
// decision:row-actions-in-view decision:asked-action-closes
// Every state of every screen, at every width of design/screen-sizes.json: one main region and one
// top heading, no sideways scroll, and the automated accessibility checks, with contrast measured in
// the light and the dark colour scheme and, at the widest width, under the pointer. The widths are a
// person's list; the narrowest is the reflow width of WCAG 2.2.
import { existsSync, readFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { contrastProblems } from "../../tools/design-assembly/adapters/playwright-contrast-states.mjs";
import {
  focusAfterRowLeft,
  type RowPlace,
  rowPlace,
} from "../../tools/design-assembly/adapters/playwright-focus.mjs";
import {
  rowControlsOutside,
  smallTargets,
} from "../../tools/design-assembly/adapters/playwright-targets.mjs";
import { ROUTES } from "./routes.ts";

const sizes = JSON.parse(
  readFileSync(new URL("../../design/screen-sizes.json", import.meta.url), "utf8"),
) as { widths: number[] };
// The target size the conformance level asks, as the gate holds it (design/theme.json); none where
// the repository has decided none.
const themeFile = new URL("../../design/theme.json", import.meta.url);
const theme = (existsSync(themeFile) ? JSON.parse(readFileSync(themeFile, "utf8")) : {}) as {
  checks?: Record<string, { kind: string; min?: number }[]>;
};
const target =
  Object.values(theme.checks ?? {})
    .flat()
    .find((check) => check.kind === "target-size")?.min ?? null;
// A pointer is a thing of the wide screen: the colours under it are measured there.
const widest = Math.max(...sizes.widths);

for (const route of ROUTES) {
  for (const width of sizes.widths) {
    test(`page ${route.title} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route.url);
      // Reach the state the way a person does, then wait until it is on the page. Where each
      // pressed control sat is kept: on a row (its table body, or the list a row's button opens),
      // in a dialog that asks, in a dialog that is a form, or elsewhere on the page.
      const places: string[] = [];
      // Where the row of the last control pressed on a row stood, to know where focus goes if
      // that row leaves.
      let rowBefore: RowPlace | null = null;
      for (const step of route.steps) {
        if ("press" in step) {
          const control = page.getByRole("button", { name: step.press, exact: true });
          places.push(
            await control.evaluate((button) => {
              const dialog = button.closest("[data-slot=dialog-content], [role=alertdialog]");
              if (dialog) return dialog.querySelector("input, textarea, select") ? "form" : "asks";
              return button.closest("tbody, [data-row-actions]") ? "row" : "page";
            }),
          );
          // A press on a row keeps where its row stood; a dialog that asks or a form keeps the row
          // it was opened for; a press anywhere else forgets it.
          if (places.at(-1) === "row") {
            rowBefore = await rowPlace(control);
            expect(
              rowBefore,
              `focus-after-action: the row of «${step.press}» was not found`,
            ).not.toBeNull();
          } else if (places.at(-1) === "page") rowBefore = null;
          await control.click();
        } else {
          places.push("field");
          await page.getByLabel(step.fill, { exact: true }).fill(step.text);
        }
      }
      await page.waitForFunction((text) => document.body.textContent?.includes(text), route.shows);
      // An open dialog hides the page behind it from assistive tech; the structure is still there.
      const structure = "one-main-one-h1: a page has exactly one main region and one top heading";
      await expect(page.getByRole("main", { includeHidden: true }), structure).toHaveCount(1);
      await expect(
        page.getByRole("heading", { level: 1, includeHidden: true }),
        structure,
      ).toHaveCount(1);
      // Let what is opening finish, so the page is measured as a person sees it.
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
            .map((animation) => animation.finished.catch(() => undefined)),
        ),
      );
      // A part that needs two dimensions, such as a table of data, scrolls inside itself.
      const sideways = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(
        sideways,
        `no-sideways-scroll: the page is ${sideways}px wider than a ${width}px screen. Let the wide part wrap, or scroll inside itself`,
      ).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          (violation) => `${violation.id}: ${violation.help} (${violation.nodes[0]?.html})`,
        ),
        "wcag-aa: the automated accessibility checks found these",
      ).toEqual([]);
      // A table may scroll sideways inside itself, but what a person does with a row stays in
      // view: the controls of every row of every table are inside the window at every width.
      expect(
        await rowControlsOutside(page, width),
        `row-actions-in-view: these controls of a row are outside a ${width}px window. Keep the column of actions in place when the table scrolls sideways`,
      ).toEqual([]);
      // What stays in place leaves room for what scrolls: in every table, the band between the
      // pinned columns is at least as wide as the widest column that scrolls through it.
      const cramped = await page.locator("table thead tr:first-child").evaluateAll((heads) =>
        heads.map((head) => {
          const place = head.closest("table")?.parentElement?.getBoundingClientRect().width ?? 0;
          const cells = [...head.children].map((cell) => ({
            width: cell.getBoundingClientRect().width,
            pinned: getComputedStyle(cell).position === "sticky",
          }));
          const pinned = cells.filter((cell) => cell.pinned).reduce((sum, c) => sum + c.width, 0);
          const widest = Math.max(0, ...cells.filter((c) => !c.pinned).map((c) => c.width));
          return head.checkVisibility() ? Math.ceil(widest - (place - pinned)) : 0;
        }),
      );
      expect(
        Math.max(0, ...cramped),
        `row-actions-in-view: at ${width}px the pinned columns leave too little room to read the widest column that scrolls between them. Make the pinned columns narrower, or pin fewer, on a narrow screen`,
      ).toBeLessThanOrEqual(0);
      // What a person presses is large enough both ways, or has room around it (WCAG 2.5.8).
      if (target !== null) {
        expect(
          await smallTargets(page, target),
          `target-size: these controls are smaller than ${target}×${target}px with another too close. Make them larger, or leave room around them`,
        ).toEqual([]);
      }
      // A record opens the way the person chose (design/blueprint.json, record panel; the gate's
      // record-panel row holds the choice, this measures what it draws): beside the
      // list where both fit, from 1024px, and in its place below that; over the list; or in its
      // place at every width. Inside the window either way, and, once a person opened it, with focus.
      const panel = page.locator("[data-record-panel]");
      if ((await panel.count()) > 0) {
        const seen = await panel.first().evaluate((node) => {
          const box = node.getBoundingClientRect();
          const place = document.querySelector("table")?.parentElement;
          const list = place?.checkVisibility() ? place.getBoundingClientRect() : null;
          return {
            layout: node.getAttribute("data-record-panel"),
            top: Math.round(box.top),
            left: Math.round(box.left),
            right: Math.round(box.right),
            listRight: list ? Math.round(list.right) : null,
            modal: node.closest("[role=dialog]") !== null,
            focused: node.contains(document.activeElement),
          };
        });
        const wrong = [];
        if (seen.left < 0 || seen.right > width) wrong.push("it is not inside the window");
        if (seen.layout === "beside" && width >= 1024) {
          if (seen.listRight === null) wrong.push("the list is hidden where both fit");
          else if (seen.listRight > seen.left) wrong.push("it is not beside the list");
        }
        if (seen.layout === "beside" && width < 1024 && seen.listRight !== null) {
          wrong.push("the list still shows where only one fits");
        }
        if (seen.layout === "over" && !seen.modal) wrong.push("it is not a dialog over the list");
        // A sheet over the list leaves the application frame's header, the page's banner: it
        // starts below it, and the header can still be seen and pressed.
        const banner = await page.evaluate(() => {
          const node = [...document.querySelectorAll("header, [role=banner]")].find(
            (item) =>
              item.getAttribute("role") === "banner" ||
              item.closest("main, article, aside, nav, section, [role=dialog]") === null,
          );
          if (!node) return null;
          const box = node.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return { bottom: Math.round(box.bottom), clear: hit !== null && node.contains(hit) };
        });
        if (seen.layout === "over" && banner && seen.top < banner.bottom) {
          wrong.push("it starts above the bottom of the frame's header");
        }
        if (seen.layout === "over" && banner && !banner.clear) {
          wrong.push("something covers the frame's header");
        }
        if (seen.layout === "in-place" && seen.listRight !== null) {
          wrong.push("the list still shows beside it");
        }
        if (route.steps.length > 0 && !seen.focused) wrong.push("focus is not in it");
        expect(
          wrong,
          `record-panel: at ${width}px the record that opened ${seen.layout} the list is wrong: ${wrong.join("; ")}. Open it with WithRecord, never with a panel of the screen's own`,
        ).toEqual([]);
      }
      // An action on a row that asks first closes its dialog once the person answers: the row
      // waits for the answer on its own, so the other rows can still be used, and a failure is
      // told the way any action done at once tells it.
      if (places.at(-1) === "asks" && places.at(-2) === "row") {
        await expect(
          page.locator("[data-slot=dialog-content], [role=alertdialog]"),
          "asked-action-closes: the dialog that asked about a row is still open after the person answered. Close it at once and let the row's own button wait; tell the result in a toast",
        ).toHaveCount(0);
      }
      // Looked at once the page has settled, before the pointer moves: a control that left must not
      // take focus with it.
      if (route.steps.some((step) => "press" in step)) {
        const lost = await page.evaluate(
          () => document.activeElement === null || document.activeElement === document.body,
        );
        expect(
          lost,
          "focus-after-action: after the last action nothing has focus. Move it to what follows the control that left, or back to where the person was",
        ).toBe(false);
        // A row that left sends focus where design/behaviors.md says: the row that took its
        // place, or the row before; with no row left, the button of what shows instead; else the
        // screen's heading.
        expect(await focusAfterRowLeft(page, rowBefore), "focus-after-action").toBeNull();
      }
      // Contrast as it is drawn, in both colour schemes and with the pointer on each control: a pair
      // a component makes on its own, a ground drawn with transparency and a hover colour. Last, as
      // it leaves the pointer on a control. What the check cannot resolve is said beside the result.
      if (width === widest) test.slow();
      const contrast = async (scope?: string) => {
        let builder = new AxeBuilder({ page }).withRules(["color-contrast"]);
        if (scope) builder = builder.include(scope);
        const { violations: found, incomplete } = await builder.analyze();
        for (const node of incomplete.flatMap((item) => item.nodes)) {
          test.info().annotations.push({ type: "contrast not resolved", description: node.html });
        }
        return found.flatMap((violation) =>
          violation.nodes.map(
            (node) =>
              `${violation.id}: ${(node.failureSummary ?? violation.help).replace(/\s+/g, " ")} (${node.html})`,
          ),
        );
      };
      expect(
        await contrastProblems(page, contrast, { pointer: width === widest }),
        "wcag-aa: the contrast of these is below what WCAG AA asks. Change the colour role in that scheme, or the ground the component draws under it",
      ).toEqual([]);
    });
  }
}
