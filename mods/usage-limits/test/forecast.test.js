import { test } from "node:test";
import assert from "node:assert/strict";
import { barModel, cardModel, chooseDensity } from "../lib/view.js";
import { effectivePrefs as livePrefs } from "../lib/prefs.js";
import claude from "../providers/claude.js";

const DAY = 86400;
const WEEK = 7 * DAY;
const NOW = Date.UTC(2026, 11, 1, 9, 0, 0) / 1000;
const OFF = livePrefs({ showForecast: false });
const weekly = (percent, passedDays, o = {}) => ({ id: "wk", short: "wk", long: "Weekly", percent, durationSec: WEEK, resetsAt: NOW + WEEK - passedDays * DAY, ...o });
const FIVE_H = 5 * 3600;
const fiveHour = (percent, passedHours) => ({ id: "5h", short: "5h", long: "5-hour", percent, durationSec: FIVE_H, resetsAt: NOW + FIVE_H - passedHours * 3600 });
const rowOf = (w, prefs = livePrefs(), observedAt = NOW) => {
  const report = { status: "ok", plan: null, observedAt, source: "x", windows: [w] };
  return cardModel({ claude: { report, lastGood: report, installed: true } }, NOW, [claude], prefs).groups[0].rows[0];
};
const timeOf = (r) => [r.left, r.leftIcon, r.leftLevel];
const detailOf = (r) => [r.detail, r.detailIcon];
const RESETS_ONLY = ["", null];

test("panel: a window that runs out before its reset shows the run-out time, amber, and the reset under the bar", () => {
  const r = rowOf(weekly(50, 2));
  assert.deepEqual(timeOf(r), ["2d 0h", "runs-out", "warn"]);
  assert.deepEqual(detailOf(r), ["resets in 5d 0h", "resets"]);
});

test("panel: under an hour to run out turns the time red", () => {
  const r = rowOf(fiveHour(95, 3));
  assert.deepEqual(timeOf(r), ["9m", "runs-out", "hot"]);
  assert.deepEqual(detailOf(r), ["resets in 2h 0m", "resets"]);
});

test("panel: a window that lasts shows its reset time, grey, and how much is to spare under the bar", () => {
  assert.deepEqual(timeOf(rowOf(weekly(20, 3.5))), ["3d 12h", "resets", null]);
  assert.deepEqual(detailOf(rowOf(weekly(20, 3.5))), ["2d 2h to spare", null]);
  assert.deepEqual(detailOf(rowOf(weekly(49, 3.5))), ["On pace", null]);
  assert.deepEqual(detailOf(rowOf(weekly(1, 6))), ["Lasts until reset", null]);
});

test("panel: too early, untouched, used up or without a duration: the reset time and nothing under it", () => {
  for (const w of [weekly(30, 0.3), weekly(0, 3), weekly(100, 3), weekly(30, 3, { durationSec: null })]) {
    assert.equal(rowOf(w).leftIcon, "resets");
    assert.deepEqual(detailOf(rowOf(w)), RESETS_ONLY);
  }
  const noReset = rowOf(weekly(30, 3, { resetsAt: null }));
  assert.deepEqual([...timeOf(noReset), ...detailOf(noReset)], ["", null, null, "", null]);
});

test("panel: paced from when the reading was taken, counted down to now", () => {
  assert.deepEqual(timeOf(rowOf(weekly(50, 2), livePrefs(), NOW - 10 * 60)), ["1d 23h", "runs-out", "warn"]);
  assert.deepEqual(detailOf(rowOf(weekly(25, 2))), ["6h 0m to spare", null]);
});

test("panel: estimate off shows only the reset; percent left changes nothing", () => {
  assert.deepEqual([...timeOf(rowOf(weekly(50, 2), OFF)), ...detailOf(rowOf(weekly(50, 2), OFF))], ["5d 0h", "resets", null, "", null]);
  assert.deepEqual(timeOf(rowOf(weekly(50, 2), livePrefs({ showLeft: true }))), ["2d 0h", "runs-out", "warn"]);
});

test("panel: the folded summary's time is its window's run-out time", () => {
  const report = { status: "ok", plan: null, observedAt: NOW, source: "x", windows: [weekly(10, 3.5), weekly(50, 2)] };
  const g = cardModel({ claude: { report, lastGood: report, installed: true } }, NOW, [claude], livePrefs()).groups[0];
  assert.deepEqual(timeOf(g.summary), ["2d 0h", "runs-out", "warn"]);
});

test("panel: a stale reading, a failing fetch's last good one, or a run-out time already past show only the reset", () => {
  assert.deepEqual(timeOf(rowOf(weekly(50, 2), livePrefs(), NOW - 16 * 60)), ["5d 0h", "resets", null]);
  const lastGood = { status: "ok", plan: null, observedAt: NOW, source: "x", windows: [weekly(50, 2)] };
  const report = { status: "error", message: "offline", plan: null, observedAt: NOW, source: "x", windows: [] };
  const g = cardModel({ claude: { report, lastGood, installed: true } }, NOW, [claude], livePrefs()).groups[0];
  assert.deepEqual([g.rows[0].leftIcon, ...detailOf(g.rows[0])], ["resets", "", null]);
  assert.equal(rowOf(weekly(99.9, 2), livePrefs(), NOW - 14 * 60).leftIcon, "resets");
});

const barOf = (w, prefs = livePrefs(), observedAt = NOW, status = "ok") => {
  const report = { status, message: null, plan: null, observedAt, source: "x", windows: status === "ok" ? [w] : [] };
  return barModel({ claude: { report, lastGood: { ...report, status: "ok", windows: [w] }, installed: true } }, prefs, NOW, [claude]);
};
const segOf = (...a) => barOf(...a).groups[0].segments[0];
const segTime = (s) => [s.time?.icon ?? null, s.time?.text ?? null, s.time?.brief ?? null, s.time?.level ?? null, s.timeShown, s.timeBrief];

test("bar: a window that runs out shows its run-out time even when its level is calm, briefly as its largest unit", () => {
  assert.deepEqual(segTime(segOf(weekly(50, 2))), ["runs-out", "2d 0h", "2d", "warn", true, true]);
  assert.deepEqual(segTime(segOf(weekly(90, 4.75))), ["runs-out", "12h 40m", "12h", "warn", true, true]);
  assert.deepEqual(segTime(segOf(fiveHour(95, 3))), ["runs-out", "9m", "9m", "hot", true, true]);
});

test("bar: a calm window that lasts keeps its reset time hidden unless asked; a warn one shows it, grey", () => {
  assert.deepEqual(segTime(segOf(weekly(20, 3.5))), ["resets", "3d 12h", "3d 12h", null, false, false]);
  assert.deepEqual(segTime(segOf(weekly(20, 3.5), livePrefs({ showResetTime: true }))), ["resets", "3d 12h", "3d 12h", null, true, false]);
  assert.deepEqual(segTime(segOf(weekly(80, 6.5))), ["resets", "12h 0m", "12h 0m", null, true, true]);
});

test("bar: switched off, stale, failing, or already past: back to the reset time", () => {
  for (const s of [segOf(weekly(50, 2), livePrefs({ runOutOnBar: false })), segOf(weekly(50, 2), livePrefs(), NOW - 16 * 60), segOf(weekly(50, 2), livePrefs(), NOW, "error"), segOf(weekly(99.9, 2), livePrefs(), NOW - 14 * 60)]) {
    assert.equal(s.time.icon, "resets");
  }
});

test("bar: a shown time takes room, so a tight bar steps down sooner", () => {
  const warned = barOf(weekly(50, 2));
  const calm = barOf(weekly(50, 2), livePrefs({ runOutOnBar: false }));
  const fitsCalm = [80, 100, 120, 140, 160, 180].find((px) => chooseDensity(calm, px) === 0);
  assert.ok(fitsCalm);
  assert.notEqual(chooseDensity(warned, fitsCalm), 0);
});
