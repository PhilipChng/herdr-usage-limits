import { View } from "gpui-kit";
import { focused, props, setShared, settings, shared, theme } from "herdr";
import { activeAccountId, claudeConfigDirs, marksActiveAccount, providersFor } from "./providers/index.js";
import { KEY_CLOSED, KEY_PREFS, KEY_REFRESH, KEY_SESSION, KEY_STATE, WINDOW_VIEW, barActions, nowS, refreshCooling, states, windowActions } from "./actions.js";
import { readTerminalSession, readyOtherMachines, runProviderHelper } from "./io/helpers.js";
import { PANEL, barModel, cardModel, chooseDensity, sessionNumbersWidth, wanted } from "./lib/view.js";
import { effectivePrefs, inPanel } from "./lib/prefs.js";
import { sessionOnBar, sessionView } from "./lib/session.js";
import { KEY_BINDINGS } from "./lib/session-binding.js";
import { NEVER_FETCHED, asksSlowPlan, crashedState, fetchedState } from "./lib/fetch-state.js";
import { lookOf } from "./lib/look.js";
import { statusBar } from "./ui/bar.js";
import { limitsWindow } from "./ui/panel.js";
import { settingsWindow } from "./ui/settings.js";

const FETCH_EVERY_S = 5 * 60;
const NOT_INSTALLED_FETCH_EVERY_S = 60 * 60;
const TICK_MS = 60 * 1000;
const WINDOW_REDRAW_MS = 10 * 1000;
const BAR_PADDING_W = 24;
const KEY_UI = "patchbay.ui";
const NO_SESSION = { terminal: null, session: null, choices: null, manual: false };

const sessionWanted = (prefs) => inPanel(prefs, "session") || prefs.sessionOnBar.length > 0;
const marksAccount = (prefs, providers) => prefs.markAccount && marksActiveAccount(providers);
const readWanted = (prefs, providers) => sessionWanted(prefs) || marksAccount(prefs, providers);
const shownAccount = (prefs, providers, account) => (marksAccount(prefs, providers) ? account : null);

const isWindow = () => props()?.view === WINDOW_VIEW;
const look = () => lookOf(shared(KEY_UI), theme(), settings());
const boundSession = (terminal) => JSON.stringify(shared(KEY_BINDINGS)?.[terminal] ?? null);

function focusedTerminal() {
  const focus = focused();
  return focus?.terminal ?? focus?.agent ?? null;
}

function sayInWindow(view) {
  const said = { terminal: view.terminal, session: view.session, choices: view.sessionChoices, manual: view.sessionManual, activeAccount: view.activeAccount };
  if (JSON.stringify(said) !== JSON.stringify(shared(KEY_SESSION))) setShared(KEY_SESSION, said);
}

function saidByBar() {
  const said = shared(KEY_SESSION) ?? NO_SESSION;
  const here = focusedTerminal();
  return here == null || said.terminal === here ? said : NO_SESSION;
}

function drawWindow(view) {
  const prefs = view.prefs();
  const st = states();
  const said = saidByBar();
  const sessionShown = inPanel(prefs, "session");
  const model = cardModel(st, nowS(), view.providers, prefs, shownAccount(prefs, view.providers, said.activeAccount));
  const session = sessionShown ? sessionView(said.session?.data, said.session?.title) : null;
  const empty = model.empty && !session && !(sessionShown && (said.choices || said.manual));
  const win = {
    look: look(), act: view.act, place: props().place, prefs, providers: view.providers, cooling: refreshCooling(),
    hovered: view.hovered, expanded: view.expanded, choosing: view.choosing,
    choices: sessionShown ? said.choices : null, manual: sessionShown && said.manual,
  };
  return empty || view.panel === PANEL.SETTINGS ? settingsWindow(!empty, st, win) : limitsWindow(model, session, win);
}

export default class UsageLimits extends View {
  init(_props, cx) {
    this.providers = providersFor(props());
    if (isWindow()) {
      Object.assign(this, { act: windowActions(this), panel: PANEL.LIMITS, hovered: null, expanded: null, choosing: false });
      cx.timer.every(WINDOW_REDRAW_MS, (next) => next.notify());
      return;
    }
    Object.assign(this, {
      act: barActions(this), width: 0, pressed: null, opened: null, activeAccount: null,
      terminal: null, session: null, sessionReadAtMs: 0, sessionBusy: false, sessionChoices: null,
      sessionManual: false, sessionRevision: 0, sessionBound: null,
      lastFetchAtS: {}, fetching: {}, forcedNext: {}, unwanted: {},
    });
    this.sessionWas = readWanted(this.prefs(), this.providers);
    this.seenRefresh = shared(KEY_REFRESH) ?? 0;
    this.tick(cx, true);
    cx.timer.every(TICK_MS, (next) => this.tick(next, false));
  }

  async close() {
    if (isWindow()) setShared(KEY_CLOSED, Date.now());
  }

  prefs() {
    return effectivePrefs(shared(KEY_PREFS), props());
  }

  tick(cx, force) {
    const st = states();
    const prefs = this.prefs();
    for (const p of this.providers) {
      if (!wanted(prefs, p, st, this.providers)) continue;
      const every = st[p.id]?.installed === false ? NOT_INSTALLED_FETCH_EVERY_S : FETCH_EVERY_S;
      if (force || nowS() - (this.lastFetchAtS[p.id] ?? 0) >= every) this.fetch(p, cx, force);
    }
    this.readSession(cx);
    cx.notify();
  }

  fetch(p, cx, forced = false) {
    if (this.fetching[p.id]) {
      this.forcedNext[p.id] ||= forced;
      return;
    }
    this.fetching[p.id] = true;
    this.lastFetchAtS[p.id] = nowS();
    cx.spawn(async (later) => {
      const prev = states()[p.id] ?? NEVER_FETCHED;
      const withPlan = asksSlowPlan(p, prev, nowS(), forced);
      const next = await runProviderHelper(p, withPlan, { otherMachines: this.prefs().otherMachines }).then((r) => fetchedState(prev, p, r, nowS(), withPlan)).catch((e) => crashedState(prev, p, e, nowS()));
      this.fetching[p.id] = false;
      setShared(KEY_STATE, { ...states(), [p.id]: next });
      if (this.forcedNext[p.id]) {
        this.forcedNext[p.id] = false;
        this.fetch(p, later, true);
      }
      later.notify();
    });
  }

  forgetSession(cx) {
    Object.assign(this, { session: null, sessionChoices: null, sessionManual: false, activeAccount: null });
    cx.spawn(async () => sayInWindow(this));
  }

  readSession(cx) {
    const numbers = sessionWanted(this.prefs());
    if (!readWanted(this.prefs(), this.providers)) return this.forgetSession(cx);
    if (this.sessionBusy) return undefined;
    const { terminal, sessionRevision } = this;
    this.sessionReadAtMs = Date.now();
    if (!terminal) return this.forgetSession(cx);
    this.sessionBusy = true;
    cx.spawn(async (later) => {
      const read = await readTerminalSession(terminal, { claudeDirs: claudeConfigDirs(this.providers), numbers, otherMachines: this.prefs().otherMachines });
      this.sessionBusy = false;
      if (terminal !== this.terminal || sessionRevision !== this.sessionRevision) return this.readSession(later);
      const keep = sessionWanted(this.prefs());
      this.session = keep ? read.session : null;
      this.sessionChoices = keep ? read.choices : null;
      this.sessionManual = read.manual;
      this.activeAccount = activeAccountId(this.providers, read.account);
      sayInWindow(this);
      return later.notify();
    });
    return undefined;
  }

  followFocus(cx, prefs) {
    const terminal = focusedTerminal();
    const bound = boundSession(terminal);
    const wantedNow = readWanted(prefs, this.providers);
    if (terminal !== this.terminal) {
      Object.assign(this, { terminal, session: null, sessionChoices: null, sessionManual: false, activeAccount: null });
      this.readSession(cx);
    } else if (bound !== this.sessionBound) {
      this.sessionRevision += 1;
      this.readSession(cx);
    } else if (wantedNow && !this.sessionWas) {
      this.readSession(cx);
    }
    this.sessionBound = bound;
    this.sessionWas = wantedNow;
  }

  fetchNewlyWanted(cx, prefs) {
    const st = states();
    const want = this.providers.filter((p) => wanted(prefs, p, st, this.providers));
    for (const p of want) if (this.unwanted[p.id]) this.fetch(p, cx);
    this.unwanted = Object.fromEntries(this.providers.filter((p) => !want.includes(p)).map((p) => [p.id, true]));
    const asked = shared(KEY_REFRESH) ?? 0;
    if (asked === this.seenRefresh) return;
    this.seenRefresh = asked;
    for (const p of want) this.fetch(p, cx, true);
  }

  fetchMissingOnceMachinesConnect(cx, prefs) {
    const ready = prefs.otherMachines ? readyOtherMachines() : "";
    const before = this.readyMachines;
    this.readyMachines = ready;
    if (ready === "" || ready === before) return;
    const st = states();
    for (const p of this.providers) if (st[p.id]?.installed === false && p.kind !== "spend" && wanted(prefs, p, st, this.providers)) this.fetch(p, cx);
  }

  render(cx) {
    if (isWindow()) return drawWindow(this);
    const prefs = this.prefs();
    this.followFocus(cx, prefs);
    this.fetchNewlyWanted(cx, prefs);
    this.fetchMissingOnceMachinesConnect(cx, prefs);
    const model = barModel(states(), prefs, nowS(), this.providers, shownAccount(prefs, this.providers, this.activeAccount));
    const numbers = sessionOnBar(this.session?.data, prefs);
    const room = this.width ? this.width - BAR_PADDING_W - sessionNumbersWidth(numbers) : Infinity;
    return statusBar({ model, numbers, density: chooseDensity(model, room, prefs.showBars), border: props()?.border, act: this.act }, look());
  }
}
