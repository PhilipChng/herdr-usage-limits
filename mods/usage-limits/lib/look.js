const SIZE = Object.freeze({ row: 30, row2: 46, head: 36, icon: 16, r: 8, rBox: 10 });
const MONO = "JetBrains Mono";
const THREE_QUARTERS = "bf";
const ONE_FIFTH = "33";
const SOLID_COLOR = /^#[0-9a-f]{6}$/i;

const objectOr = (value, fallback) => (value && typeof value === "object" ? value : fallback);
const faded = (color, share) => (SOLID_COLOR.test(color ?? "") ? `${color}${share}` : color);
const known = (values) => Object.fromEntries(Object.entries(values).filter(([, value]) => value != null));

const themeColors = (t) => ({
  side: t.chrome, block: t.popover, line: t.border, raise: t.selected,
  fg: t.foreground, fg2: t.muted, fg3: t.dim, quiet: t.dim,
  acc: t.accent, accFg: t.accent_foreground,
  warn: t.ansi3 ?? t.done, hot: t.ansi1 ?? t.blocked, calm: faded(t.muted, THREE_QUARTERS),
});

function patchbayColors(c) {
  const quiet = c.blockQuiet ?? c.fg3;
  return known({
    side: c.side, block: c.block, line: faded(quiet, ONE_FIFTH) ?? c.line, raise: c.raise,
    fg: c.fg, fg2: c.fg2, fg3: c.fg3, quiet,
    acc: c.acc, accFg: c.accFg, warn: c.run, hot: c.wait, calm: faded(quiet, THREE_QUARTERS),
  });
}

const leftFromOtherAppearance = (published, settings) => typeof published.dark === "boolean" && typeof settings.dark === "boolean" && published.dark !== settings.dark;

export function lookOf(published, theme, settings) {
  const app = objectOr(settings, {});
  const said = objectOr(published, {});
  const ui = leftFromOtherAppearance(said, app) ? {} : said;
  const font = objectOr(ui.font, {});
  return {
    color: { ...themeColors(theme), ...patchbayColors(objectOr(ui.color, {})) },
    size: { ...SIZE, ...objectOr(ui.size, {}) },
    font: { ui: font.ui ?? null, mono: font.mono ?? app.font_family ?? MONO },
  };
}
