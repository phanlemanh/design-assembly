// What a person presses, measured on the page as it is drawn: each control's box in both
// directions against the target size of the conformance level, and the controls of every row of
// every table against the window. The browser test of the pages calls it; this file starts no
// browser.
import { POINTED } from "./playwright-contrast-states.mjs";

// Every control smaller than `min` CSS pixels in either direction that its spacing does not make up
// for, one line each. As WCAG 2.5.8 allows, a link inside a sentence is not a target of its own,
// and a small control passes when a circle of `min` across, centred on it, meets no other control
// and no such circle of another small one. A control not drawn, drawn for a screen reader only, or
// disabled, is not measured, and is not counted as another target either; a box ticked through
// its label is measured by the label.
export function smallTargets(page, min) {
  return page.evaluate(
    ({ selector, min }) => {
      const { document, getComputedStyle } = globalThis;
      const targets = [];
      for (const node of document.querySelectorAll(selector)) {
        if (!node.checkVisibility() || node.matches(":disabled")) continue;
        let box = node.getBoundingClientRect();
        // Drawn for a screen reader only (a skip link until it takes focus): not a target.
        const style = getComputedStyle(node);
        const clipped =
          style.clip === "rect(0px, 0px, 0px, 0px)" || style.clipPath === "inset(50%)";
        if (clipped || (box.width <= 1 && box.height <= 1)) continue;
        if (node.matches("a[href]") && getComputedStyle(node).display === "inline") continue;
        // A box ticked through its label is pressed anywhere on the label.
        const label = node.labels?.[0] ?? node.closest("label");
        if (label) {
          const around = label.getBoundingClientRect();
          if (around.width * around.height > box.width * box.height) box = around;
        }
        const name = (node.getAttribute("aria-label") ?? node.textContent ?? "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 60);
        targets.push({ node, box, name: name || node.tagName });
      }
      const small = (item) => item.box.width < min || item.box.height < min;
      const centre = (box) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
      // How far a point is from a box: none when it is inside.
      const away = (point, box) =>
        Math.hypot(
          Math.max(box.left - point.x, 0, point.x - box.right),
          Math.max(box.top - point.y, 0, point.y - box.bottom),
        );
      const problems = [];
      for (const item of targets.filter(small)) {
        const here = centre(item.box);
        const crowded = targets.some(
          (other) =>
            other !== item &&
            !other.node.contains(item.node) &&
            !item.node.contains(other.node) &&
            (away(here, other.box) < min / 2 ||
              (small(other) &&
                Math.hypot(here.x - centre(other.box).x, here.y - centre(other.box).y) < min)),
        );
        if (!crowded) continue;
        const size = `${Math.round(item.box.width)}×${Math.round(item.box.height)}px`;
        problems.push(
          `«${item.name}» is ${size}, below ${min}×${min}px, with another target too close`,
        );
      }
      return problems;
    },
    { selector: POINTED, min },
  );
}

// The buttons of a row: what a person does with it. A link in a column is data that scrolls.
const ROW_BUTTONS = "button, [role=button]";

// Every button of every row of every table that is drawn outside a window `width` pixels wide:
// a table may scroll sideways inside itself, but what a person does with a row stays in view.
export function rowControlsOutside(page, width) {
  return page.evaluate(
    ({ selector, edge }) => {
      const { document } = globalThis;
      const problems = [];
      for (const [table, node] of [...document.querySelectorAll("table")].entries()) {
        for (const [row, line] of [...node.querySelectorAll("tbody tr")].entries()) {
          if (!line.checkVisibility()) continue;
          for (const control of line.querySelectorAll(selector)) {
            const box = control.getBoundingClientRect();
            if (box.width === 0 || (box.left >= 0 && box.right <= edge)) continue;
            const name = (control.getAttribute("aria-label") ?? control.textContent ?? "").trim();
            problems.push(
              `row ${row + 1} of table ${table + 1}: «${name.slice(0, 60)}» is outside a ${edge}px window`,
            );
          }
        }
      }
      return problems;
    },
    { selector: ROW_BUTTONS, edge: width },
  );
}
