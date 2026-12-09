// Derived from references/plugs of the plugin, written by scripts/outside-table.mjs --write
// (spec 0032, M5): what the installed tools need of each plug from outside that fills a socket a
// builder meets. Do not edit: a test of the plugin holds it equal to the plug files.
export const OUTSIDE_PLUGS = {
  "accessibility-review": {
    kind: "skill",
    call: "design:accessibility-review",
    provided_by: "design@knowledge-work-plugins",
    roles: {
      "accessibility-report": ["eye"],
    },
  },
  axe: {
    kind: "skill",
    call: "axe-core",
    provided_by: null,
    roles: {
      "design-review": ["composer"],
      "accessibility-report": ["composer"],
    },
  },
  "design-critique": {
    kind: "skill",
    call: "design:design-critique",
    provided_by: "design@knowledge-work-plugins",
    roles: {
      "design-review": ["eye"],
    },
  },
  "frontend-design": {
    kind: "skill",
    call: "frontend-design:frontend-design",
    provided_by: "frontend-design@claude-plugins-official",
    roles: {
      "screen-build": ["composer"],
    },
  },
  "ux-copy": {
    kind: "skill",
    call: "design:ux-copy",
    provided_by: "design@knowledge-work-plugins",
    roles: {
      content: ["composer", "eye"],
    },
  },
  "ux-ui-craft": {
    kind: "skill",
    call: "acceptance-gate:ux-ui-craft",
    provided_by: "acceptance-gate@delivery-loop",
    roles: {
      "screen-build": ["composer"],
    },
  },
};
