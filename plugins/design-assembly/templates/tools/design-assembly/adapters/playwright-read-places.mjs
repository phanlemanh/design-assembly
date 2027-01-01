// What stands on the page as it is drawn now (spec 0039): every button, field and heading, with the
// surface and the named blocks around it and the shape it is drawn in. It reads one page and
// compares nothing; playwright-places.mjs walks the screens and calls it. This file starts no
// browser and loads no test runner.

// Run in the page. Returns one entry a thing measured, in the order of the page.
function readHere() {
  const { document, getComputedStyle, NodeFilter } = globalThis;
  const CONTROL =
    'button, [role="button"], a[data-slot="button"], input:not([type="hidden"]), textarea, select, [role="combobox"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]';
  const HEADING = "h1, h2, h3, h4, h5, h6";
  const RECORD = '[data-record-panel], [data-slot="record-panel"]';
  const LAYER =
    'dialog, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [role="tooltip"], [popover], [data-slot="popover-content"], [data-slot="dropdown-menu-content"]';
  const REGION =
    'header, nav, main, aside, footer, form, table, dialog, section[aria-label], section[aria-labelledby], [role="banner"], [role="navigation"], [role="main"], [role="complementary"], [role="contentinfo"], [role="form"], [role="search"], [role="toolbar"], [role="tablist"], [role="tabpanel"], [role="grid"], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';
  // A landmark and the element that means it are one region.
  const MEANS = {
    banner: "header",
    navigation: "nav",
    complementary: "aside",
    contentinfo: "footer",
    grid: "table",
    alertdialog: "dialog",
  };
  const number = (value) => Number.parseFloat(value) || 0;
  const round = (value) => Math.round(value * 10) / 10;
  const drawn = (node) => {
    const box = node.getBoundingClientRect();
    return (
      box.width > 1 &&
      box.height > 1 &&
      node.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    );
  };

  // The lines of text drawn inside a node: how many, none where there is no text to see. Text kept
  // for a screen reader sits in a box of one pixel and is not seen.
  const linesIn = (node) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const lines = [];
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (text.textContent.trim() === "" || !drawn(text.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const box of range.getClientRects()) {
        const middle = (box.top + box.bottom) / 2;
        if (!lines.some((line) => middle > line.top && middle < line.bottom)) lines.push(box);
      }
    }
    return lines.length;
  };

  const kindOf = (node, text) => {
    if (node.matches(HEADING)) return node.tagName.toLowerCase();
    const role = node.getAttribute("role");
    if (role === "combobox" || node.matches("select")) return "select";
    if (["tab", "switch", "checkbox", "radio"].includes(role)) return role;
    if (node.matches("textarea")) return "textarea";
    if (node.matches("input")) {
      if (["checkbox", "radio"].includes(node.type)) return node.type;
      if (["button", "submit", "reset", "image"].includes(node.type)) return "button";
      return node.type === "text" ? "field" : `field:${node.type}`;
    }
    return text ? "button" : "icon-button";
  };

  const measured = [...document.querySelectorAll(`${CONTROL}, ${HEADING}`)].filter(
    (node) => drawn(node) && !node.closest('[inert], [aria-hidden="true"]'),
  );
  // What a block holds beside one element: another thing measured, or words of its own.
  const held = new Map();
  const holds = (block) => {
    if (!held.has(block))
      held.set(block, {
        count: measured.filter((node) => block.contains(node)).length,
        words: (block.innerText ?? "").replace(/\s+/g, " ").trim(),
      });
    return held.get(block);
  };
  const aloneIn = (block, node) => {
    const { count, words } = holds(block);
    return count === 1 && words === (node.innerText ?? "").replace(/\s+/g, " ").trim();
  };

  // Whether another thing measured in the same box stands against this one, side by side or one under
  // the other, as the buttons of a joined group do: each with the wrappers of its own taken off. A
  // border they share makes them meet by a pixel.
  const boxIn = (node) => {
    let up = node.parentElement;
    while (up?.parentElement && aloneIn(up, node)) up = up.parentElement;
    return up;
  };
  const boxes = new Map(measured.map((node) => [node, node.getBoundingClientRect()]));
  const joined = (node) => {
    const a = boxes.get(node);
    const meets = (end, start) => Math.abs(end - start) <= 1.5;
    const beside = (from, to, otherFrom, otherTo) =>
      Math.min(to, otherTo) - Math.max(from, otherFrom) > (to - from) / 2;
    return [...boxes].some(([other, b]) => {
      if (other === node || boxIn(other) !== boxIn(node)) return false;
      const across = meets(a.right, b.left) || meets(b.right, a.left);
      const down = meets(a.bottom, b.top) || meets(b.bottom, a.top);
      return (
        (across && beside(a.top, a.bottom, b.top, b.bottom)) ||
        (down && beside(a.left, a.right, b.left, b.right))
      );
    });
  };
  // The roundest corner of a box. A corner where two joined things meet is square, which says where
  // the thing stands in its group and not how it is drawn: one with no other corner has none to say.
  const cornerOf = (node, style, box) => {
    const most = Math.min(box.width, box.height) / 2;
    const corners = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((corner) => {
      const said = style[`border${corner}Radius`];
      return said.endsWith("%") ? (number(said) / 100) * 2 * most : Math.min(number(said), most);
    });
    const roundest = round(Math.max(...corners));
    return roundest === 0 && joined(node) ? null : roundest;
  };

  return measured
    .filter((node) => {
      // A button whose layer is open is drawn as pressed.
      const opens = (node.getAttribute("aria-haspopup") ?? "false") !== "false";
      return !(opens && node.getAttribute("aria-expanded") === "true");
    })
    .map((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const lines = linesIn(node);
      const typed = node.matches(
        'textarea, select, input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="image"], [type="file"])',
      );
      const text = lines > 0 || typed;
      const kind = kindOf(node, text);
      const chain = [];
      let region = null;
      const surface = node.parentElement?.closest(`${RECORD}, ${LAYER}`) ?? null;
      for (let up = node.parentElement; up; up = up.parentElement) {
        if (region === null && up.matches(REGION)) {
          const said = up.getAttribute("role") ?? up.tagName.toLowerCase();
          region = MEANS[said] ?? said;
        }
        const name = up.getAttribute("data-slot");
        // A block around the whole page is its frame, and names no place in it.
        const frame = up.matches("main, [role=main]") || up.querySelector("main, [role=main]");
        if (name && !frame) chain.push({ name, alone: aloneIn(up, node) });
      }
      const icon = node.querySelector("svg, img") !== null;
      return {
        surface: surface === null ? "page" : surface.matches(RECORD) ? "record" : "layer",
        chain,
        region: region ?? "body",
        kind,
        name: (node.getAttribute("aria-label") ?? node.innerText ?? "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 60),
        // The height of text that wraps, or of a field that grows, says how much is written in it.
        height: lines > 1 || kind === "textarea" ? null : round(box.height),
        width: kind === "icon-button" ? round(box.width) : null,
        font: text ? number(style.fontSize) : null,
        weight: text ? number(style.fontWeight) : null,
        radius: cornerOf(node, style, box),
        padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(
          (side) => round(number(side)),
        ),
        gap: icon && lines > 0 && /flex|grid/.test(style.display) ? number(style.columnGap) : null,
      };
    });
}

// The page as it stands, with nothing focused and the pointer away from it: a field that is being
// written in, or a button under the pointer, is drawn in a state and not in its shape.
export async function readPlaces(page) {
  await page.mouse.move(-10, -10);
  await page.evaluate(() => globalThis.document.activeElement?.blur?.());
  return page.evaluate(readHere);
}
