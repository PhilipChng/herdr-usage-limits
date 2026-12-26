import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { DIMMED, GAP, SMALL, activeAccountDot, cell, glyph, groupHead, listBlock, nameText, numberColor, providerIcon, row, smallText, timeCell, usageBar } from "./kit.js";

const LIMIT_BAR_W = 110;
const FOLDED_BAR_W = 44;
const PERCENT_W = 38;
const LEFT_W = 60;
const NUMBER = 12;
const CHIP_H = 16;
const MESSAGE_PADDING = 5;
const THIS_SESSION = "this session";

const faded = (el, dim) => el.when(dim, (e) => e.opacity(DIMMED));

export const numberText = (text, level, look) => div().flex_none().whitespace_nowrap().font_family(look.font.mono).font_weight(600).text_size(NUMBER)
  .text_color(numberColor(level, text, look.color, look.color.fg)).child(text);

const percentCell = (r, look) => div().w(PERCENT_W).flex_none().flex().justify_end().child(numberText(r.percent, r.level, look));

const leftCell = (r, look) => div().w(LEFT_W).flex_none().flex().justify_end().text_size(SMALL)
  .child(timeCell({ icon: r.leftIcon, text: r.left, level: r.leftLevel }, look.color, look.color.quiet));

const beforeNumbers = (r, look) => (r.detail === ""
  ? usageBar(LIMIT_BAR_W, r, look.color)
  : smallText(r.detail, look.color.quiet).flex_none().whitespace_nowrap());

function limitRow(r, g, look) {
  return faded(row(`ul-row-${g.providerId}-${r.id}`, look), g.dim)
    .when(r.hint != null, (e) => e.tooltip(r.hint))
    .child(cell(look))
    .child(nameText(r.long, look.color.fg2))
    .child(beforeNumbers(r, look))
    .child(percentCell(r, look))
    .when(r.detail === "", (e) => e.child(leftCell(r, look)));
}

const messageRow = (g, name, text, color, look) => row(`ul-${name}-${g.providerId}`, look).py(MESSAGE_PADDING)
  .child(cell(look)).child(div().flex_1().min_w(0).text_color(color).child(text));

const tokensRow = (g, look) => faded(row(`ul-tokens-${g.providerId}`, look), g.dim)
  .child(cell(look))
  .child(nameText("Tokens", look.color.fg2))
  .child(smallText(`${g.today} today · ${g.week} in 7 days`, look.color.quiet));

function readingRows(g, look) {
  if (g.kind === "spend") return g.today == null ? [] : [tokensRow(g, look)];
  return g.rows.map((r) => limitRow(r, g, look));
}

function blockRows(g, look) {
  const c = look.color;
  const readings = readingRows(g, look);
  if (g.failed) {
    const age = g.age == null ? [] : [messageRow(g, "age", g.age, c.quiet, look).text_size(SMALL)];
    return [messageRow(g, "error", g.status, c.hot, look), ...age, ...readings];
  }
  return readings.length ? readings : [messageRow(g, "status", g.status, c.fg2, look)];
}

const planChip = (plan, c) => div().flex_none().h(CHIP_H).px(6).flex().items_center().rounded(4).bg(c.raise).text_size(SMALL).font_weight(500).text_color(c.fg2).child(plan);

const thisSession = (folded, c) => h_flex().gap(4).items_center().flex_none()
  .child(activeAccountDot(c)).when(!folded, (e) => e.child(smallText(THIS_SESSION, c.acc)));

function groupName(g, look) {
  const c = look.color;
  return groupHead(`ul-head-${g.providerId}`, look)
    .child(cell(look, providerIcon(g.providerId, g.icon, c.fg)))
    .child(div().flex_none().font_weight(600).child(g.name))
    .when(g.plan != null, (e) => e.child(planChip(g.plan, c)))
    .when(g.active === true, (e) => e.child(thisSession(g.folded, c)));
}

const rightText = (text, color) => div().flex_1().min_w(0).flex().justify_end()
  .child(div().min_w(0).truncate().text_size(SMALL).text_color(color).child(text));

function foldedNumbers(g, look) {
  const s = g.summary;
  return faded(h_flex().gap(GAP).items_center().flex_none(), g.dim)
    .when(!g.failed, (e) => e.child(usageBar(FOLDED_BAR_W, s, look.color)))
    .child(percentCell(s, look))
    .child(leftCell(s, look));
}

function foldedHead(head, g, look) {
  const c = look.color;
  const label = g.failed || !g.summary ? g.status : g.foldedLabel ?? g.summary.long;
  return head.child(rightText(label, g.failed ? c.hot : c.fg3)).when(g.summary != null, (e) => e.child(foldedNumbers(g, look)));
}

const isStale = (g) => g.dim && !g.failed;

const openHead = (head, g, look) => head.when(isStale(g), (e) => e.child(rightText(g.status, look.color.fg3)));

function foldable(head, g, win) {
  const { look, act, hovered } = win;
  return head.cursor_pointer()
    .on_hover((on, cx) => act.hoverHeader(g.providerId, on, cx))
    .on_click((_e, cx) => act.fold(g.providerId, cx))
    .when(g.folded || hovered === g.providerId, (e) => e.child(glyph(g.folded ? "chevron-right" : "chevron-down", look.color.fg3, look)));
}

export function agentGroup(g, win) {
  const { look } = win;
  const name = groupName(g, look);
  const head = g.kind === "spend" ? name : foldable(name, g, win);
  if (g.folded) return [foldedHead(head, g, look)];
  return [openHead(head, g, look), listBlock(blockRows(g, look), look)];
}

