// Contrast as a person meets it: in the light and in the dark colour scheme, on the page at rest
// and with the pointer on each control a person can point at. The colour roles table measures the
// pairs it declares; this measures what the screens draw, which includes the pairs a component makes
// on its own and a ground drawn with transparency. The scheme is the one the device asks for
// (prefers-color-scheme): a repository that switches its theme by a class of its own is measured in
// light twice. The browser test of the pages calls it with its own way of measuring (the
// accessibility check, kept to contrast); this file starts no browser.

// The colour schemes a device may ask for.
export const SCHEMES = ["light", "dark"];
// What a person can point at, and press.
export const POINTED = [
  "button",
  "a[href]",
  "summary",
  "input[type=button]",
  "input[type=submit]",
  "input[type=reset]",
  ...[
    "button",
    "link",
    "menuitem",
    "menuitemcheckbox",
    "menuitemradio",
    "tab",
    "option",
    "switch",
    "checkbox",
    "radio",
    "combobox",
  ].map((role) => `[role=${role}]`),
].join(", ");
// The attribute that names one control, and the row it sits in, for the measure.
const MARK = "data-contrast-pointed";
// How long a colour may take to settle before the page is measured as it then is.
const SETTLE_MS = 2000;

// The scope of the measure for one control, as a selector the accessibility check takes.
export const pointedScope = (index) => `[${MARK}="${index}"]`;

// Lets what moves finish, so the page is measured as a person sees it: a dialog opening, a colour
// easing in under the pointer. A change of scheme or pointer starts its transitions only once the
// browser has drawn again, so two frames pass before they are gathered; what repeats for ever is
// not waited for, and nothing is waited for longer than SETTLE_MS.
export function settle(page) {
  return page.evaluate(async (most) => {
    const { document, requestAnimationFrame, setTimeout } = globalThis;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const moving = document
      .getAnimations()
      .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
      .map((animation) => animation.finished.catch(() => undefined));
    await Promise.race([Promise.all(moving), new Promise((done) => setTimeout(done, most))]);
  }, SETTLE_MS);
}

// The controls a person can point at on the page as it is: drawn, not disabled, inside the window,
// and the topmost thing at their centre (a control behind an open dialog cannot be pointed at).
// Controls that look alike (the same element, the same classes, the same name) are pointed at once:
// a table's rows repeat the same buttons. Each is marked with its number, and so is the row of a
// table it sits in, whose text the pointer colours too; each comes with its centre and its name.
// `drawn` counts the controls drawn at all, pointable or not.
function markPointable(page) {
  return page.evaluate(
    ({ selector, mark }) => {
      const { document, innerHeight, innerWidth } = globalThis;
      for (const node of document.querySelectorAll(`[${mark}]`)) node.removeAttribute(mark);
      const found = [];
      const seen = new Set();
      let drawn = 0;
      for (const node of document.querySelectorAll(selector)) {
        const box = node.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        drawn += 1;
        if (node.matches(":disabled, [aria-disabled=true]")) continue;
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const hit = document.elementFromPoint(x, y);
        if (hit === null || !node.contains(hit)) continue;
        const name = (node.getAttribute("aria-label") ?? node.textContent ?? "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 60);
        const look = `${node.tagName} ${node.className} ${name}`;
        if (seen.has(look)) continue;
        seen.add(look);
        node.setAttribute(mark, String(found.length));
        node.closest("tr")?.setAttribute(mark, String(found.length));
        found.push({ x, y, name: name || node.tagName });
      }
      return { found, drawn };
    },
    { selector: POINTED, mark: MARK },
  );
}

// Every place the contrast is below what is needed, in each colour scheme, on the page at rest and,
// when `pointer` is true, with the pointer on each control in turn. `measure(scope)` measures the
// page, or only the elements `scope` selects, and gives one line per place that fails. A control
// that is gone by the time it is measured (a toast that closed) is passed over. Where controls are
// drawn and none can be pointed at, that is a problem too: a measure that measures nothing proves
// nothing. The colour scheme the page had is given back at the end; the pointer is left in the
// corner of the window, so a test calls this after its other checks.
export async function contrastProblems(page, measure, { pointer = true } = {}) {
  const problems = [];
  const before = await page.evaluate(() =>
    globalThis.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );
  try {
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      await settle(page);
      for (const line of await measure()) problems.push(`${scheme}, at rest: ${line}`);
      if (!pointer) continue;
      const { found, drawn } = await markPointable(page);
      if (found.length === 0 && drawn > 0) {
        problems.push(`${scheme}: none of the ${drawn} control(s) drawn could be pointed at`);
      }
      for (const [index, control] of found.entries()) {
        await page.mouse.move(control.x, control.y);
        await settle(page);
        if ((await page.locator(pointedScope(index)).count()) === 0) continue;
        for (const line of await measure(pointedScope(index))) {
          problems.push(`${scheme}, pointer on «${control.name}»: ${line}`);
        }
      }
      // The next scheme is measured at rest with the pointer off the controls of this one.
      if (found.length > 0) {
        await page.mouse.move(0, 0);
        await settle(page);
      }
    }
  } finally {
    await page.evaluate((mark) => {
      for (const node of globalThis.document.querySelectorAll(`[${mark}]`)) {
        node.removeAttribute(mark);
      }
    }, MARK);
    await page.emulateMedia({ colorScheme: before });
  }
  return [...new Set(problems)];
}
