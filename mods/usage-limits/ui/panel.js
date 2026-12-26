import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { GAP, SESSION_TITLE, SMALL, cell, glyph, iconButton, listBlock, nameText, row, smallText, usageBar, windowCard, windowHead } from "./kit.js";
import { agentGroup, numberText } from "./card.js";

const SESSION_BAR_W = 60;
const SESSION_PADDING = 6;

const wideRow = (id, look) => row(id, look).min_h(look.size.row2).py(SESSION_PADDING);

const twoLines = (title, beside, under, look) => v_flex().flex_1().min_w(0)
  .child(h_flex().min_w(0).gap(GAP).items_center()
    .child(div().flex_none().font_weight(600).child(title))
    .when(Boolean(beside), (e) => e.child(div().min_w(0).truncate().text_size(SMALL).text_color(look.color.quiet).child(beside))))
  .child(smallText(under, look.color.quiet));

function sessionRow(s, look) {
  const c = look.color;
  const { context } = s;
  const stats = [s.who, context.detail, s.calls, s.compactions, s.last].filter(Boolean).join(" · ");
  return wideRow("ul-session", look)
    .child(glyph("session", c.fg2, look))
    .child(twoLines(SESSION_TITLE, s.title, stats, look))
    .child(smallText("context", c.quiet).flex_none())
    .when(context.fill != null, (e) => e.child(usageBar(SESSION_BAR_W, { ...context, tick: null }, c)))
    .child(numberText(context.text, context.level, look));
}

const pressable = (el, c, onClick) => el.cursor_pointer().hover((s) => s.bg(c.raise)).on_click((_e, cx) => onClick(cx));

function choiceRows(win) {
  const { look, act, choosing, choices } = win;
  const c = look.color;
  const pick = pressable(wideRow("ul-pick-session", look), c, act.togglePicker)
    .child(glyph("session", c.fg2, look))
    .child(twoLines(SESSION_TITLE, null, choosing ? "Cancel" : "Choose Codex session…", look))
    .child(glyph(choosing ? "chevron-down" : "chevron-right", c.fg3, look));
  if (!choosing) return [pick];
  return [pick, ...choices.choices.map((choice) => pressable(row(`ul-session-${choice.id}`, look), c, (cx) => act.chooseSession(choice, cx))
    .child(cell(look)).child(nameText(choice.title || choice.id, c.fg2)))];
}

const changeRow = ({ look, act }) => pressable(row("ul-change-session", look), look.color, act.changeSession)
  .child(cell(look)).child(nameText("Change Codex session", look.color.fg2));

function sessionBlock(session, win) {
  const rows = [
    ...(session ? [sessionRow(session, win.look)] : []),
    ...(win.choices ? choiceRows(win) : []),
    ...(win.manual ? [changeRow(win)] : []),
  ];
  return rows.length ? [listBlock(rows, win.look)] : [];
}

function limitsHead(updated, { look, act, cooling }) {
  const c = look.color;
  return windowHead(look)
    .child(glyph("gauge", c.fg2, look))
    .child(div().flex_1().min_w(0).truncate().font_weight(500).child("Limits"))
    .child(smallText(updated, c.fg3).flex_none())
    .child(iconButton({ id: "ul-refresh", icon: "refresh", label: cooling ? "Refreshing…" : "Refresh now", enabled: !cooling, onClick: act.refresh }, look))
    .child(iconButton({ id: "ul-settings", icon: "gear", label: "Settings", enabled: true, onClick: (cx) => act.show("settings", cx) }, look));
}

export function limitsWindow(model, session, win) {
  return windowCard(win.place, win.look, win.act.close, {
    id: "ul-list",
    head: limitsHead(model.updated, win),
    rows: [...sessionBlock(session, win), ...model.groups.flatMap((g) => agentGroup(g, win))],
  });
}
