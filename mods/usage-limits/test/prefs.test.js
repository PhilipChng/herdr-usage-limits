import { test } from "node:test";
import assert from "node:assert/strict";
import { effectivePrefs, inPanel, inPanelWindow, isFolded, isOnBar, isShown, spendOnBar, toggleAllOnBar, toggleFolded, toggleMarkAccount, toggleOnBar, togglePanel, togglePanelWindow, toggleProvider, toggleOtherMachines, toggleShowBars, toggleShowForecast, toggleRunOutOnBar, toggleShowLeft, toggleShowResetTime, toggleSpendOnBar, toggleWindow } from "../lib/prefs.js";

test("layout presets apply until saved prefs exist", () => {
  const props = { hidden: ["codex"], hiddenWindows: ["claude:session"] };
  assert.deepEqual(effectivePrefs(null, props), { hidden: ["codex"], hiddenWindows: ["claude:session"], shownWindows: [], panelHiddenWindows: [], showResetTime: false, showLeft: false, showBars: true, showForecast: true, runOutOnBar: true, otherMachines: false, markAccount: true, sessionOnBar: [], panelHidden: [], folded: [], spendOnBar: {} });
  assert.deepEqual(effectivePrefs({ hidden: [], hiddenWindows: [] }, props), { hidden: [], hiddenWindows: [], shownWindows: [], panelHiddenWindows: [], showResetTime: false, showLeft: false, showBars: true, showForecast: true, runOutOnBar: true, otherMachines: false, markAccount: true, sessionOnBar: [], panelHidden: [], folded: [], spendOnBar: {} });
  assert.deepEqual(effectivePrefs(null, {}), { hidden: [], hiddenWindows: [], shownWindows: [], panelHiddenWindows: [], showResetTime: false, showLeft: false, showBars: true, showForecast: true, runOutOnBar: true, otherMachines: false, markAccount: true, sessionOnBar: [], panelHidden: [], folded: [], spendOnBar: {} });
  assert.deepEqual(effectivePrefs(undefined, undefined), { hidden: [], hiddenWindows: [], shownWindows: [], panelHiddenWindows: [], showResetTime: false, showLeft: false, showBars: true, showForecast: true, runOutOnBar: true, otherMachines: false, markAccount: true, sessionOnBar: [], panelHidden: [], folded: [], spendOnBar: {} });
});

test("anything not listed is shown, including new windows", () => {
  const p = { hidden: ["codex"], hiddenWindows: ["claude:session"] };
  assert.equal(isShown(p, "claude"), true);
  assert.equal(isShown(p, "codex"), false);
  assert.equal(isShown(p, "claude", "session"), false);
  assert.equal(isShown(p, "claude", "weekly_scoped:Opus"), true);
  assert.equal(isShown(p, "codex", "codex:primary"), false, "window of a hidden provider");
});

test("toggles round-trip and don't mutate", () => {
  const p0 = { hidden: [], hiddenWindows: [] };
  const p1 = toggleProvider(p0, "codex");
  assert.deepEqual(p1.hidden, ["codex"]);
  assert.deepEqual(p0.hidden, []);
  assert.deepEqual(toggleProvider(p1, "codex").hidden, []);
  const p2 = toggleWindow(p0, "claude", "weekly_scoped:Fable");
  assert.deepEqual(p2.hiddenWindows, ["claude:weekly_scoped:Fable"]);
  assert.deepEqual(toggleWindow(p2, "claude", "weekly_scoped:Fable").hiddenWindows, []);
});

test("reset time is off by default and a layout can preset it", () => {
  assert.equal(effectivePrefs(null, {}).showResetTime, false);
  assert.equal(effectivePrefs(null, { showResetTime: true }).showResetTime, true);
  assert.equal(effectivePrefs({ hidden: [], hiddenWindows: [] }, { showResetTime: true }).showResetTime, false, "saved prefs win");
});

test("toggleShowResetTime round-trips and doesn't mutate", () => {
  const p0 = { hidden: ["codex"], hiddenWindows: [], showResetTime: false };
  const p1 = toggleShowResetTime(p0);
  assert.equal(p1.showResetTime, true);
  assert.equal(p0.showResetTime, false);
  assert.deepEqual(p1.hidden, ["codex"]);
  assert.equal(toggleShowResetTime(p1).showResetTime, false);
});

test("percent left is off by default and a layout can preset it", () => {
  assert.equal(effectivePrefs(null, {}).showLeft, false);
  assert.equal(effectivePrefs(null, { showLeft: true }).showLeft, true);
  assert.equal(effectivePrefs(null, { showLeft: "yes" }).showLeft, false);
  assert.equal(effectivePrefs({ hidden: [] }, { showLeft: true }).showLeft, false, "saved prefs win");
});

test("toggleShowLeft round-trips, doesn't mutate, and other toggles keep it", () => {
  const p0 = effectivePrefs({ hidden: ["codex"] }, null);
  const p1 = toggleShowLeft(p0);
  assert.equal(p1.showLeft, true);
  assert.equal(p0.showLeft, false);
  assert.deepEqual(p1.hidden, ["codex"]);
  assert.equal(toggleShowLeft(p1).showLeft, false);
  for (const q of [toggleProvider(p1, "codex"), toggleWindow(p1, "claude", "session"), toggleShowResetTime(p1), toggleShowBars(p1), togglePanel(p1, "pi"), toggleFolded(p1, "claude")]) {
    assert.equal(q.showLeft, true);
  }
});

test("hiding a provider or window keeps the reset time choice", () => {
  const p = { hidden: [], hiddenWindows: [], showResetTime: true };
  assert.equal(toggleProvider(p, "codex").showResetTime, true);
  assert.equal(toggleWindow(p, "claude", "session").showResetTime, true);
});

test("session numbers stay off the bar until ticked, and a layout can preset them", () => {
  assert.equal(isOnBar(effectivePrefs(null, {}), "context"), false);
  assert.equal(isOnBar(effectivePrefs(null, { sessionOnBar: ["calls"] }), "calls"), true);
});

test("toggleOnBar round-trips and doesn't mutate", () => {
  const p0 = effectivePrefs(null, {});
  const p1 = toggleOnBar(p0, "calls");
  assert.equal(isOnBar(p1, "calls"), true);
  assert.equal(isOnBar(p0, "calls"), false);
  assert.equal(isOnBar(toggleOnBar(p1, "calls"), "calls"), false);
});

test("every toggle keeps the other choices", () => {
  const p = { hidden: ["codex"], hiddenWindows: ["a:b"], showResetTime: true, sessionOnBar: ["calls"] };
  for (const q of [toggleProvider(p, "x"), toggleWindow(p, "x", "y"), toggleShowResetTime(p)]) assert.deepEqual(q.sessionOnBar, ["calls"]);
  assert.equal(toggleOnBar(p, "context").showResetTime, true);
});

test("bars show until switched off, and old saved prefs keep them", () => {
  assert.equal(effectivePrefs({ hidden: [], hiddenWindows: [] }, null).showBars, true);
  assert.equal(effectivePrefs({ showBars: false }, null).showBars, false);
});

test("toggleShowBars flips only that choice", () => {
  const p = effectivePrefs({ hidden: ["codex"] }, null);
  const off = toggleShowBars(p);
  assert.deepEqual(off, { ...p, showBars: false });
  assert.equal(toggleShowBars(off).showBars, true);
});

test("old prefs: nothing folded, everything in the panel, no spend choice", () => {
  const p = effectivePrefs({ hidden: ["codex"], hiddenWindows: ["claude:session"] }, undefined);
  assert.deepEqual([p.panelHidden, p.folded, p.spendOnBar], [[], [], {}]);
  assert.equal(inPanel(p, "codex"), true, "hidden still means the bar only");
  assert.equal(inPanel(p, "session"), true);
  assert.equal(isFolded(p, "claude"), false);
  assert.equal(isShown(p, "codex"), false);
});
test("panel, fold and spend choices flip and keep the rest", () => {
  let p = effectivePrefs({ hidden: ["codex"], showResetTime: true }, undefined);
  p = togglePanel(p, "claude"); p = togglePanel(p, "session"); p = toggleFolded(p, "codex");
  assert.equal(inPanel(p, "claude"), false);
  assert.equal(inPanel(p, "session"), false);
  assert.equal(isFolded(p, "codex"), true);
  assert.deepEqual([p.hidden, p.showResetTime], [["codex"], true]);
  assert.equal(inPanel(togglePanel(p, "claude"), "claude"), true);
});
test("spend on the bar: default until chosen, then the choice wins", () => {
  const p = effectivePrefs(null, undefined);
  assert.equal(spendOnBar(p, "opencode", false), false);
  assert.equal(spendOnBar(p, "opencode", true), true);
  const on = toggleSpendOnBar(p, "opencode", false);
  assert.equal(spendOnBar(on, "opencode", false), true);
  assert.equal(spendOnBar(toggleSpendOnBar(on, "opencode", true), "opencode", true), false);
});
test("every existing toggle keeps the new keys", () => {
  const p = toggleFolded(togglePanel(effectivePrefs(null, undefined), "pi"), "claude");
  for (const q of [toggleProvider(p, "codex"), toggleWindow(p, "claude", "session"), toggleShowResetTime(p), toggleShowBars(p), toggleOnBar(p, "calls")]) {
    assert.deepEqual([q.panelHidden, q.folded], [["pi"], ["claude"]]);
  }
});

test("toggleAllOnBar: any of the rows on the bar takes them all off, none puts them all on, others stay", () => {
  const rows = ["context", "calls"];
  const p = { ...effectivePrefs(null, undefined), sessionOnBar: ["other", "calls"] };
  const off = toggleAllOnBar(p, rows);
  assert.deepEqual(off.sessionOnBar, ["other"]);
  assert.deepEqual(toggleAllOnBar(off, rows).sessionOnBar, ["other", "context", "calls"]);
});

const OFF_BAR = true;

test("a window off the bar by default: shown only once ticked, untouched by the opt-out list", () => {
  const p = effectivePrefs(null, undefined);
  assert.equal(isShown(p, "agy", "3p-5h", OFF_BAR), false);
  assert.equal(isShown(p, "agy", "gemini-5h"), true);
  const on = toggleWindow(p, "agy", "3p-5h", OFF_BAR);
  assert.deepEqual([on.shownWindows, on.hiddenWindows], [["agy:3p-5h"], []]);
  assert.equal(isShown(on, "agy", "3p-5h", OFF_BAR), true);
  assert.equal(isShown(toggleProvider(on, "agy"), "agy", "3p-5h", OFF_BAR), false, "a hidden provider hides it too");
  const off = toggleWindow(on, "agy", "3p-5h", OFF_BAR);
  assert.deepEqual([off.shownWindows, isShown(off, "agy", "3p-5h", OFF_BAR)], [[], false]);
  assert.deepEqual(p.shownWindows, [], "no mutation");
  assert.equal(isShown({ hidden: [], hiddenWindows: ["agy:3p-5h"] }, "agy", "3p-5h", OFF_BAR), false, "hiddenWindows doesn't switch it on");
});

test("old saved prefs and presets read as before: no window ticked on, and the opt-out list still works", () => {
  const old = { hidden: [], hiddenWindows: ["claude:session"], showResetTime: true };
  const p = effectivePrefs(old, undefined);
  assert.deepEqual(p.shownWindows, []);
  assert.deepEqual([isShown(p, "claude", "session"), isShown(p, "claude", "weekly_all"), isShown(p, "agy", "3p-weekly", OFF_BAR)], [false, true, false]);
  assert.deepEqual(effectivePrefs(null, { shownWindows: ["agy:3p-5h"] }).shownWindows, ["agy:3p-5h"], "a layout can preset it");
  assert.deepEqual(toggleWindow(p, "claude", "session").hiddenWindows, [], "a window on the bar by default toggles in the opt-out list");
});

test("every toggle keeps the windows ticked on", () => {
  const p = toggleWindow(effectivePrefs(null, undefined), "agy", "3p-5h", OFF_BAR);
  for (const q of [toggleProvider(p, "codex"), toggleWindow(p, "claude", "session"), toggleShowResetTime(p), toggleShowBars(p), toggleOnBar(p, "calls"), togglePanel(p, "pi"), toggleFolded(p, "claude"), toggleSpendOnBar(p, "pi", false)]) {
    assert.deepEqual(q.shownWindows, ["agy:3p-5h"]);
  }
});

test("otherMachines: off unless saved on, and toggles", () => {
  assert.equal(effectivePrefs(null, null).otherMachines, false);
  assert.equal(effectivePrefs({ otherMachines: "yes" }, null).otherMachines, false);
  const on = toggleOtherMachines(effectivePrefs(null, null));
  assert.equal(on.otherMachines, true);
  assert.equal(toggleOtherMachines(on).otherMachines, false);
});

test("panel windows: every window in the panel until untucked there, and a layout can preset it", () => {
  assert.equal(inPanelWindow(effectivePrefs(), "claude", "weekly_scoped:Fable"), true);
  const preset = effectivePrefs(null, { panelHiddenWindows: ["claude:weekly_scoped:Fable"] });
  assert.equal(inPanelWindow(preset, "claude", "weekly_scoped:Fable"), false);
  assert.equal(inPanelWindow(preset, "claude", "weekly_all"), true);
  assert.equal(inPanelWindow(preset, "claude-work", "weekly_scoped:Fable"), true);
});

test("togglePanelWindow round-trips, doesn't mutate, and leaves the bar choice alone", () => {
  const p = effectivePrefs();
  const off = togglePanelWindow(p, "claude", "weekly_scoped:Fable");
  assert.deepEqual(off.panelHiddenWindows, ["claude:weekly_scoped:Fable"]);
  assert.deepEqual(off.hiddenWindows, []);
  assert.equal(isShown(off, "claude", "weekly_scoped:Fable"), true);
  assert.deepEqual(p.panelHiddenWindows, []);
  assert.deepEqual(togglePanelWindow(off, "claude", "weekly_scoped:Fable").panelHiddenWindows, []);
  assert.deepEqual(toggleWindow(off, "claude", "weekly_all").panelHiddenWindows, ["claude:weekly_scoped:Fable"]);
});

test("markAccount: on unless saved off, toggles, and other toggles keep it", () => {
  assert.equal(effectivePrefs().markAccount, true);
  assert.equal(effectivePrefs({ markAccount: false }).markAccount, false);
  const off = toggleMarkAccount(effectivePrefs());
  assert.equal(off.markAccount, false);
  assert.equal(toggleMarkAccount(off).markAccount, true);
  assert.equal(toggleShowBars(off).markAccount, false);
  assert.equal(togglePanel(off, "session").markAccount, false);
});

test("showForecast: on unless saved off, toggles, and other toggles keep it", () => {
  assert.equal(effectivePrefs().showForecast, true);
  assert.equal(effectivePrefs({ showForecast: false }).showForecast, false);
  const off = toggleShowForecast(effectivePrefs());
  assert.equal(off.showForecast, false);
  assert.equal(toggleShowForecast(off).showForecast, true);
  assert.equal(toggleShowBars(off).showForecast, false);
});

test("runOutOnBar: on unless saved off, toggles, and other toggles keep it", () => {
  assert.equal(effectivePrefs().runOutOnBar, true);
  const off = toggleRunOutOnBar(effectivePrefs());
  assert.equal(off.runOutOnBar, false);
  assert.equal(toggleRunOutOnBar(off).runOutOnBar, true);
  assert.equal(toggleShowForecast(off).runOutOnBar, false);
});
