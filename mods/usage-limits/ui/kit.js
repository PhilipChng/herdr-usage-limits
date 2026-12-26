import { div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { PROVIDERS } from "../providers/index.js";
import { MOD } from "../lib/mod.js";

export const NO_READING = "—";
export const SESSION_TITLE = "This session";
export const DIMMED = 0.55;
export const GAP = 8;
export const SMALL = 11;
const TEXT = 13;
const PROVIDER_ICON = 14;
const TIME_ICON = 10;
const BUTTON = 22;
const BLOCK_MARGIN = 6;
export const HEAD_PADDING = BLOCK_MARGIN + GAP;

export const modIcon = (name) => `mods/${MOD}/icons/${name}.svg`;

const ONE_COLOR_GLYPHS = new Set(PROVIDERS.filter((p) => p.oneColorGlyph).map((p) => p.id));

export function providerIcon(id, path, color, size = PROVIDER_ICON) {
  return ONE_COLOR_GLYPHS.has(id) ? svg(path).size(size).text_color(color) : image(path).size(size);
}

export function levelColor(level, c, calm) {
  if (level === "hot") return c.hot;
  return level === "warn" ? c.warn : calm;
}

export const numberColor = (level, text, c, calm) => (text === NO_READING ? c.fg3 : levelColor(level, c, calm));

export function usageBar(width, { fill, tick, level }, c) {
  return div().relative().w(width).h(4).rounded(2).bg(c.line).flex_none()
    .child(div().absolute().left(0).top(0).h(4).rounded(2).w(Math.round(width * fill)).bg(levelColor(level, c, c.calm)))
    .when(tick != null, (b) => b.child(div().absolute().top(-2).left(Math.min(width - 1, Math.round(width * tick))).w(1).h(8).bg(c.fg)));
}

const ACTIVE_ACCOUNT_DOT_SIZE = 6;
export const activeAccountDot = (c) => div().size(ACTIVE_ACCOUNT_DOT_SIZE).rounded(ACTIVE_ACCOUNT_DOT_SIZE / 2).bg(c.acc).flex_none();

export const cell = (look, child = null) => div().size(look.size.icon).flex_none().flex().items_center().justify_center()
  .when(child != null, (e) => e.child(child));

export const glyph = (name, color, look, size = look.size.icon) => cell(look, svg(modIcon(name)).size(size).text_color(color));

export const smallText = (text, color) => div().text_size(SMALL).text_color(color).child(text);

export function timeCell({ icon, text, level }, c, calm) {
  const color = levelColor(level, c, calm);
  return h_flex().gap(3).items_center().flex_none().whitespace_nowrap().text_color(color)
    .when(icon != null, (e) => e.child(svg(modIcon(icon)).size(TIME_ICON).text_color(color)))
    .child(text);
}

export const nameText = (text, color) => div().flex_1().min_w(0).truncate().text_color(color).child(text);

export const row = (id, look) => h_flex().id(id).min_h(look.size.row).flex_none().px(GAP).gap(GAP).items_center();

export function listBlock(rows, look) {
  const c = look.color;
  rows[0].rounded_t(look.size.rBox);
  rows.at(-1).rounded_b(look.size.rBox);
  const lines = rows.flatMap((r, i) => (i === 0 ? [r] : [div().h(1).flex_none().ml(2 * GAP + look.size.icon).bg(c.line), r]));
  return v_flex().flex_none().mx(BLOCK_MARGIN).mb(BLOCK_MARGIN).rounded(look.size.rBox).overflow_hidden().bg(c.block).children(lines);
}

export const groupHead = (id, look) => h_flex().id(id).h(look.size.row).flex_none().mx(BLOCK_MARGIN).px(GAP).gap(GAP).items_center();

export const windowHead = (look) => h_flex().h(look.size.head).flex_none().px(HEAD_PADDING).gap(GAP).items_center();

export function iconButton({ id, icon, label, enabled, onClick }, look) {
  const c = look.color;
  return div().id(id).size(BUTTON).flex_none().rounded(BLOCK_MARGIN).flex().items_center().justify_center().tooltip(label)
    .when(enabled, (e) => e.cursor_pointer().hover((s) => s.bg(c.raise)).on_click((_e, cx) => onClick(cx)))
    .child(svg(modIcon(icon)).size(PROVIDER_ICON).text_color(enabled ? c.fg2 : c.fg3));
}

export function windowCard(place, look, close, parts) {
  const c = look.color;
  const above = place.side === "above";
  const card = v_flex().id("ul-window").w(place.width).max_h(place.maxHeight).flex_none().overflow_hidden()
    .rounded(look.size.rBox).border(1).border_color(c.line).bg(c.side).shadow_lg()
    .text_color(c.fg).text_size(TEXT).when(look.font.ui != null, (e) => e.font_family(look.font.ui))
    .child(parts.head)
    .child(v_flex().id(parts.id).min_h(0).overflow_y_scrollbar().children(parts.rows));
  const outside = (name) => div().id(`ul-outside-${name}`).flex_none().on_click(close);
  const beyond = outside("beyond").w_full().flex_1();
  const middle = h_flex().flex_none().items_stretch()
    .child(outside("left").w(place.left)).child(card).child(outside("right").w(place.right));
  return v_flex().h(place.height).pt(above ? place.margin : place.edge).pb(above ? place.edge : place.margin)
    .children(above ? [beyond, middle] : [middle, beyond]);
}
