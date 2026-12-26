import { closeOverlay, openOverlay, props, setShared, settings, shared } from "herdr";
import { MOD } from "./lib/mod.js";
import { KEY_BINDINGS } from "./lib/session-binding.js";
import { hoveredAfter } from "./lib/view.js";
import { closedByThisPress, placeOf } from "./lib/place.js";
import { SESSION_NUMBERS, spendBarOn } from "./lib/settings.js";
import { toggleAllOnBar, toggleFolded, toggleMarkAccount, toggleOnBar, togglePanel, togglePanelWindow, toggleProvider, toggleShowBars, toggleShowForecast, toggleRunOutOnBar, toggleOtherMachines, toggleShowLeft, toggleShowResetTime, toggleSpendOnBar, toggleWindow } from "./lib/prefs.js";

export const KEY_STATE = "usage-limits.state";
export const KEY_PREFS = "usage-limits.prefs";
export const KEY_REFRESH = "usage-limits.refresh";
export const KEY_SESSION = "usage-limits.session";
export const KEY_CLOSED = "usage-limits.closed";
export const WINDOW_VIEW = "window";
const REFRESH_COOLDOWN_S = 30;
const SESSION_REREAD_ON_OPEN_MS = 10 * 1000;

export const nowS = () => Math.floor(Date.now() / 1000);
export const states = () => shared(KEY_STATE) ?? {};
export const refreshCooling = () => nowS() - Math.floor((shared(KEY_REFRESH) ?? 0) / 1000) < REFRESH_COOLDOWN_S;

export function barActions(view) {
  return {
    resize(size, cx) {
      view.width = size.width;
      cx.notify();
    },
    press(event) {
      view.pressed = { at: Date.now(), bounds: event.bounds };
    },
    open(cx) {
      const { at, bounds } = view.pressed ?? {};
      const closedAt = shared(KEY_CLOSED);
      if (!bounds || closedByThisPress(closedAt, at)) return;
      if (view.opened && (closedAt ?? 0) < view.opened.at) {
        closeOverlay(view.opened.overlay);
        view.opened = null;
        return;
      }
      if (Date.now() - view.sessionReadAtMs >= SESSION_REREAD_ON_OPEN_MS) view.readSession(cx);
      const place = placeOf(bounds, globalThis.window?.viewport_size?.() ?? null, Number(settings()?.zoom));
      const openedAt = Date.now();
      const overlay = openOverlay({
        mod: MOD, kind: "popup", frame: "none", at: place.at, width: place.width, height: place.height,
        props: { ...props(), view: WINDOW_VIEW, place: place.card },
      });
      view.opened = { at: openedAt, overlay };
    },
  };
}

function sessionActions(view) {
  const bind = (change) => setShared(KEY_BINDINGS, change(shared(KEY_BINDINGS) ?? {}));
  const terminal = () => shared(KEY_SESSION)?.terminal;
  return {
    togglePicker(cx) {
      view.choosing = !view.choosing;
      cx.notify();
    },
    chooseSession(row, cx) {
      const choices = shared(KEY_SESSION)?.choices;
      if (!terminal() || !choices?.choices.some((c) => c.id === row.id)) return;
      view.choosing = false;
      bind((all) => ({ ...all, [terminal()]: { pid: choices.pid, identity: choices.identity, id: row.id } }));
      cx.notify();
    },
    changeSession(cx) {
      bind(({ [terminal()]: _dropped, ...others }) => others);
      cx.notify();
    },
  };
}

function panelActions(view) {
  return {
    close: () => closeOverlay(props().overlay),
    hoverHeader(id, on, cx) {
      view.hovered = hoveredAfter(view.hovered, id, on);
      cx.notify();
    },
    show(panel, cx) {
      view.panel = panel;
      cx.notify();
    },
    expand(id, cx) {
      view.expanded = view.expanded === id ? null : id;
      cx.notify();
    },
    refresh(cx) {
      if (!refreshCooling()) setShared(KEY_REFRESH, Date.now());
      cx.notify();
    },
    fold(id, cx) {
      setShared(KEY_PREFS, toggleFolded(view.prefs(), id));
      cx.notify();
    },
  };
}

function prefsActions(view) {
  const save = (change) => setShared(KEY_PREFS, change(view.prefs()));
  return {
    togglePanel: (id) => save((p) => togglePanel(p, id)),
    toggleProvider: (id) => save((p) => toggleProvider(p, id)),
    togglePanelWindow: (providerId, windowId) => save((p) => togglePanelWindow(p, providerId, windowId)),
    toggleWindow: (providerId, windowId, offBarByDefault) => save((p) => toggleWindow(p, providerId, windowId, offBarByDefault)),
    toggleSpendBar: (id) => save((p) => toggleSpendOnBar(p, id, spendBarOn(p, states(), id, view.providers))),
    toggleResetTime: () => save(toggleShowResetTime),
    toggleLeft: () => save(toggleShowLeft),
    toggleBars: () => save(toggleShowBars),
    toggleForecast: () => save(toggleShowForecast),
    toggleRunOutBar: () => save(toggleRunOutOnBar),
    toggleOtherMachines: () => save(toggleOtherMachines),
    toggleMarkAccount: () => save(toggleMarkAccount),
    toggleOnBar: (row) => save((p) => toggleOnBar(p, row)),
    toggleSessionOnBar: () => save((p) => toggleAllOnBar(p, SESSION_NUMBERS.map(({ id }) => id))),
  };
}

export function windowActions(view) {
  return { ...sessionActions(view), ...panelActions(view), ...prefsActions(view) };
}
