import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { GAP, SESSION_TITLE, SMALL, cell, glyph, iconButton, listBlock, nameText, providerIcon, row, smallText, windowCard, windowHead } from "./kit.js";
import { inPanel, isOnBar } from "../lib/prefs.js";
import { SESSION_NUMBERS, settingsRows } from "../lib/settings.js";
import { marksActiveAccount } from "../providers/index.js";

const COLUMN_W = 44;
const BOX = 14;
const COLUMN_GAP_BACK = -GAP;
const SESSION = "session";

const column = () => div().w(COLUMN_W).flex_none().flex().items_center().justify_center();

const columns = (...cells) => h_flex().flex_none().ml(COLUMN_GAP_BACK).children(cells);

function checkBox(on, c) {
  return div().size(BOX).rounded(4).flex().items_center().justify_center().text_size(10).text_color(c.accFg)
    .border(1).border_color(on ? c.acc : c.fg3).when(on, (e) => e.bg(c.acc)).child(on ? "✓" : "");
}

function toggling(onToggle) {
  return (_e, cx) => {
    onToggle();
    cx.notify();
  };
}

const boxCell = ({ id, on, onToggle }, look) => column().id(id).h(look.size.row)
  .when(onToggle != null, (e) => e.cursor_pointer().on_click(toggling(onToggle)))
  .child(checkBox(on, look.color));

function expandable(el, id, win) {
  const { look, act, expanded } = win;
  return el.cursor_pointer().on_click((_e, cx) => act.expand(id, cx))
    .child(glyph(expanded === id ? "chevron-down" : "chevron-right", look.color.fg3, look));
}

function partRow({ id, name, bar, panel = null }, look) {
  const c = look.color;
  const live = bar.onToggle != null || panel?.onToggle != null;
  return row(id, look).child(cell(look)).child(nameText(name, live ? c.fg2 : c.fg3))
    .child(columns(boxCell({ id: `${id}-bar`, ...bar }, look), panel ? boxCell({ id: `${id}-panel`, ...panel }, look) : column()));
}

function agentRow({ id, icon, name, dim, reason, parts, bar, panel }, win) {
  const { look } = win;
  const c = look.color;
  const title = h_flex().id(`p-${id}`).flex_1().min_w(0).h(look.size.row).gap(GAP).items_center()
    .child(cell(look, icon))
    .child(div().flex_none().text_color(dim ? c.fg3 : c.fg).child(name))
    .child(div().flex_1().min_w(0).truncate().text_size(SMALL).text_color(c.quiet).child(reason ?? ""));
  if (parts.length) expandable(title, id, win);
  const head = row(`p-${id}-row`, look).when(parts.length > 0, (e) => e.hover((s) => s.bg(c.raise))).child(title)
    .child(columns(boxCell({ id: `p-${id}-bar`, ...bar }, look), boxCell({ id: `p-${id}-panel`, ...panel }, look)));
  return parts.length && win.expanded === id ? [head, ...parts.map((p) => partRow(p, look))] : [head];
}

function providerRows(r, win) {
  const { look, act } = win;
  const p = r.provider;
  return agentRow({
    id: p.id, name: p.name, dim: r.dim, reason: r.reason,
    icon: providerIcon(p.id, p.icon, r.dim ? look.color.fg3 : look.color.fg),
    bar: { on: r.on, onToggle: () => (r.kind === "spend" ? act.toggleSpendBar(p.id) : act.toggleProvider(p.id)) },
    panel: { on: r.inPanel, onToggle: () => act.togglePanel(p.id) },
    parts: r.windows.map((w) => ({
      id: `w-${p.id}-${w.id}`, name: w.long,
      bar: { on: w.on, onToggle: r.on ? () => act.toggleWindow(p.id, w.id, w.offBarByDefault) : null },
      panel: { on: r.inPanel && w.inPanel, onToggle: r.inPanel ? () => act.togglePanelWindow(p.id, w.id) : null },
    })),
  }, win);
}

function sessionRows(win) {
  const { look, act, prefs } = win;
  return agentRow({
    id: SESSION, name: SESSION_TITLE, dim: false, reason: null, icon: glyph("session", look.color.fg2, look),
    bar: { on: SESSION_NUMBERS.some(({ id }) => isOnBar(prefs, id)), onToggle: act.toggleSessionOnBar },
    panel: { on: inPanel(prefs, SESSION), onToggle: () => act.togglePanel(SESSION) },
    parts: SESSION_NUMBERS.map(({ id, name }) => ({ id: `s-${id}`, name, bar: { on: isOnBar(prefs, id), onToggle: () => act.toggleOnBar(id) } })),
  }, win);
}

const optionRow = ([id, name, on, onToggle], look) => row(id, look).cursor_pointer().hover((s) => s.bg(look.color.raise))
  .on_click(toggling(onToggle)).child(nameText(name, look.color.fg)).child(boxCell({ id: `${id}-box`, on, onToggle: null }, look));

function settingsHead(canGoBack, { look, act }) {
  const c = look.color;
  const label = (text) => column().child(smallText(text, c.fg3));
  return windowHead(look)
    .child(canGoBack
      ? iconButton({ id: "ul-back", icon: "back", label: "Back to limits", enabled: true, onClick: (cx) => act.show("limits", cx) }, look)
      : glyph("gear", c.fg2, look, BOX))
    .child(div().flex_1().min_w(0).truncate().font_weight(500).child("Settings"))
    .child(columns(label("Bar"), label("Window")));
}

export function settingsWindow(canGoBack, states, win) {
  const { look, act, prefs } = win;
  const options = [
    ["opt-reset-time", "Always show time to reset", prefs.showResetTime, act.toggleResetTime],
    ["opt-left", "Show percent left", prefs.showLeft, act.toggleLeft],
    ["opt-forecast", "Show run-out estimate", prefs.showForecast, act.toggleForecast],
    ["opt-run-out-bar", "Run-out warning on the bar", prefs.runOutOnBar, act.toggleRunOutBar],
    ["opt-bars", "Show bars", prefs.showBars, act.toggleBars],
    ["opt-other-machines", "Read agents on other machines", prefs.otherMachines, act.toggleOtherMachines],
    ...(marksActiveAccount(win.providers) ? [["opt-mark-account", "Mark the account this session uses", prefs.markAccount, act.toggleMarkAccount]] : []),
  ];
  return windowCard(win.place, look, act.close, {
    id: "ul-settings-list",
    head: settingsHead(canGoBack, win),
    rows: [
      listBlock([...settingsRows(prefs, states, win.providers).flatMap((r) => providerRows(r, win)), ...sessionRows(win)], look),
      listBlock(options.map((o) => optionRow(o, look)), look),
    ],
  });
}
