import { div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { DIMMED, SMALL, activeAccountDot, levelColor, modIcon, numberColor, providerIcon, timeCell, usageBar } from "./kit.js";
import { DENSITY } from "../lib/view.js";

const BAR_W = 30;
const TEXT = 12;
const ICON = 13;
const GROUP_GAP = 16;
const ACCOUNT_TAG_GAP = 4;

const label = (text, c) => div().text_size(SMALL).text_color(c.fg3).child(text);

const accountTag = (tag, c) => div().flex_none().whitespace_nowrap().text_size(SMALL).text_color(c.fg).font_semibold().child(tag);

function groupIcon(g, c) {
  const icon = providerIcon(g.providerId, g.icon, c.fg, ICON);
  if (g.tag == null) return icon;
  return h_flex().gap(ACCOUNT_TAG_GAP).items_center().flex_none().child(icon).child(accountTag(g.tag, c));
}

const segmentRow = () => h_flex().gap(5).items_center().flex_none();
const value = (text, color) => div().whitespace_nowrap().text_color(color).child(text);
const partsGap = (density) => (density === DENSITY.FULL ? 10 : 8);

const shownTime = (s, density) => {
  if (density !== DENSITY.BRIEF) return s.timeShown ? s.time : null;
  return s.timeBrief ? { ...s.time, text: s.time.brief } : null;
};

function segment(s, density, c) {
  const time = shownTime(s, density);
  return segmentRow()
    .when(density < DENSITY.NO_LABELS, (e) => e.child(label(s.short, c)))
    .when(density === DENSITY.FULL, (e) => e.child(usageBar(BAR_W, s, c)))
    .child(value(s.text, numberColor(s.level, s.text, c, c.fg2)))
    .when(time != null, (e) => e.child(timeCell(time, c, c.fg3)));
}

function providerGroup(g, density, c) {
  return h_flex().id(`ul-${g.providerId}`).gap(partsGap(density)).items_center().flex_none()
    .opacity(g.dim ? DIMMED : 1)
    .when(g.active === true, (e) => e.child(activeAccountDot(c)))
    .child(groupIcon(g, c))
    .when(g.mark != null, (e) => e.child(div().text_color(c.fg3).child(g.mark)))
    .children(g.segments.map((s) => segment(s, density, c)))
    .when(g.spend != null, (e) => e.child(segmentRow().child(label("today", c)).child(value(g.spend, c.fg2))));
}

function sessionSegment(n, density, c) {
  return segmentRow()
    .when(n.label != null, (e) => e.child(label(n.label, c)))
    .when(n.icon != null, (e) => e.child(svg(modIcon(n.icon)).size(ICON).text_color(c.fg3)))
    .when(n.fill != null && density === DENSITY.FULL, (e) => e.child(usageBar(BAR_W, { ...n, tick: null }, c)))
    .child(value(n.text, levelColor(n.level, c, c.fg2)));
}

const sessionNumbers = (numbers, density, c) => h_flex().gap(partsGap(density)).items_center().flex_none()
  .children(numbers.map((n) => sessionSegment(n, density, c)));

function limitsButton({ model, numbers, density, act }, c) {
  return h_flex().id("ul-content").h_full().gap(GROUP_GAP).items_center().flex_none().cursor_pointer()
    .on_mouse_down("left", act.press)
    .on_click((_e, cx) => act.open(cx))
    .when(numbers.length > 0, (e) => e.child(sessionNumbers(numbers, density, c)))
    .when(model.empty, (e) => e.child(div().id("ul-empty").child(svg(modIcon("gauge")).size(14).text_color(c.fg3))))
    .children(model.groups.map((g) => providerGroup(g, density, c)));
}

export function statusBar(bar, look) {
  const c = look.color;
  return h_flex().id("root").size_full().px(12).items_center().justify_end().overflow_hidden()
    .bg(c.side).when(bar.border !== false, (e) => e.border_t(1).border_color(c.line)).text_size(TEXT).text_color(c.fg2)
    .when(look.font.ui != null, (e) => e.font_family(look.font.ui))
    .on_size_change(bar.act.resize)
    .child(limitsButton(bar, c));
}
