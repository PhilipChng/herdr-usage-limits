import { test } from "node:test";
import assert from "node:assert/strict";
import { lookOf } from "../lib/look.js";

const THEME = { chrome: "#101114", popover: "#25272b", border: "#ffffff18", selected: "#ffffff17", foreground: "#eeeeef", muted: "#98999b", dim: "#696a6d", accent: "#96b2d7", accent_foreground: "#17191d", ansi1: "#dc8c95", ansi3: "#d8be87", done: "#76a8ff", blocked: "#f0705f" };
const PATCHBAY = {
  dark: false, size: { row: 28, rBox: 12 }, font: { ui: "Inter", mono: "Menlo" },
  color: { side: "#f6f6f6", block: "#ffffff", blockQuiet: "#636363", line: "#dfdfdf", raise: "#ededed", fg: "#333333", fg2: "#525252", fg3: "#646464", acc: "#2266a4", accFg: "#fefefe", run: "#a04600", wait: "#a30014" },
};

test("look: without patchbay.ui the colors are the Herdr theme's and the fonts its own", () => {
  for (const nothing of [null, undefined, "x", {}]) {
    const { color, size, font } = lookOf(nothing, THEME, { dark: true, font_family: "Mono X" });
    assert.deepEqual([color.side, color.block, color.fg, color.warn, color.hot], ["#101114", "#25272b", "#eeeeef", "#d8be87", "#dc8c95"]);
    assert.equal(color.calm, "#98999bbf", "calm is a gray, never a warning color");
    assert.deepEqual([size.row, size.head, font], [30, 36, { ui: null, mono: "Mono X" }]);
  }
});

test("look: a theme with no ansi colors falls back to its status colors", () => {
  const { color } = lookOf(null, { ...THEME, ansi1: undefined, ansi3: undefined }, {});
  assert.deepEqual([color.warn, color.hot], ["#76a8ff", "#f0705f"]);
});

test("look: a published patchbay.ui gives colors, sizes and fonts; what it lacks comes from the theme", () => {
  const { color, size, font } = lookOf(PATCHBAY, THEME, { dark: false });
  assert.deepEqual([color.side, color.block, color.quiet, color.warn, color.hot, color.calm], ["#f6f6f6", "#ffffff", "#636363", "#a04600", "#a30014", "#636363bf"]);
  assert.deepEqual([size.row, size.rBox, size.row2], [28, 12, 46]);
  assert.deepEqual(font, { ui: "Inter", mono: "Menlo" });
  assert.equal(lookOf({ color: { side: "#010101" } }, THEME, {}).color.block, "#25272b");
});

test("look: a patchbay.ui left from the other appearance is not used", () => {
  assert.equal(lookOf(PATCHBAY, THEME, { dark: true }).color.side, "#101114");
});
