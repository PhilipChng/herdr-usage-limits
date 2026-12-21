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
const forecastOf = (w, prefs = livePrefs(), observedAt = NOW) => {
  const report = { status: "ok", plan: null, observedAt, source: "x", windows: [w] };
  const r = cardModel({ claude: { report, lastGood: report, installed: true } }, NOW, [claude], prefs).groups[0].rows[0];
  return [r.detail, r.detailLevel];
};

test("forecast: at its pace so far, a window that runs out before its reset says when, as a warning", () => {
  assert.deepEqual(forecastOf(weekly(50, 2)), ["Runs out in 2d 0h", "warn"]);
});

test("forecast: a window that lasts says how much time is to spare, or on pace when close", () => {
  assert.deepEqual(forecastOf(weekly(20, 3.5)), ["2d 2h to spare", null]);
  assert.deepEqual(forecastOf(weekly(49, 3.5)), ["On pace", null]);
});

test("forecast: more to spare than the time to reset reads as lasting until reset", () => {
  assert.deepEqual(forecastOf(weekly(1, 6)), ["Lasts until reset", null]);
});

test("forecast: nothing too early in the window, untouched, used up, or without a reset or duration", () => {
  assert.deepEqual(forecastOf(weekly(30, 0.3)), ["", null]);
  assert.deepEqual(forecastOf(weekly(0, 3)), ["", null]);
  assert.deepEqual(forecastOf(weekly(100, 3)), ["", null]);
  assert.deepEqual(forecastOf(weekly(30, 3, { resetsAt: null })), ["", null]);
  assert.deepEqual(forecastOf(weekly(30, 3, { durationSec: null })), ["", null]);
});

test("forecast: paced from when the reading was taken, counted down to now", () => {
  assert.deepEqual(forecastOf(weekly(50, 2), livePrefs(), NOW - 10 * 60), ["Runs out in 1d 23h", "warn"]);
  assert.deepEqual(forecastOf(weekly(25, 2)), ["6h 0m to spare", null]);
});

test("forecast: off in the prefs, and the same with percent left", () => {
  assert.deepEqual(forecastOf(weekly(50, 2), OFF), ["", null]);
  assert.deepEqual(forecastOf(weekly(50, 2), livePrefs({ showLeft: true })), ["Runs out in 2d 0h", "warn"]);
});

test("forecast: the folded summary carries the estimate of its window", () => {
  const report = { status: "ok", plan: null, observedAt: NOW, source: "x", windows: [weekly(10, 3.5), weekly(50, 2)] };
  const g = cardModel({ claude: { report, lastGood: report, installed: true } }, NOW, [claude], livePrefs()).groups[0];
  assert.equal(g.summary.detail, "Runs out in 2d 0h");
});

test("forecast: none from a stale reading, a failing fetch's last good one, or a run-out time already past", () => {
  assert.deepEqual(forecastOf(weekly(50, 2), livePrefs(), NOW - 16 * 60), ["", null]);
  const lastGood = { status: "ok", plan: null, observedAt: NOW, source: "x", windows: [weekly(50, 2)] };
  const report = { status: "error", message: "offline", plan: null, observedAt: NOW, source: "x", windows: [] };
  const g = cardModel({ claude: { report, lastGood, installed: true } }, NOW, [claude], livePrefs()).groups[0];
  assert.deepEqual([g.rows[0].detail, g.rows[0].detailLevel], ["", null]);
  assert.deepEqual(forecastOf(weekly(99.9, 2), livePrefs(), NOW - 14 * 60), ["", null]);
});

const barOf = (w, prefs = livePrefs(), observedAt = NOW, status = "ok") => {
  const report = { status, message: null, plan: null, observedAt, source: "x", windows: status === "ok" ? [w] : [] };
  return barModel({ claude: { report, lastGood: { ...report, status: "ok", windows: [w] }, installed: true } }, prefs, NOW, [claude]);
};

test("bar: a window that runs out before its reset carries a short warning", () => {
  assert.equal(barOf(weekly(50, 2)).groups[0].segments[0].runOut, "out 2d");
  assert.equal(barOf(weekly(90, 4.75)).groups[0].segments[0].runOut, "out 12h");
});

test("bar: no warning when it lasts, when switched off, stale, failing, or already past", () => {
  assert.equal(barOf(weekly(20, 3.5)).groups[0].segments[0].runOut, null);
  assert.equal(barOf(weekly(50, 2), livePrefs({ runOutOnBar: false })).groups[0].segments[0].runOut, null);
  assert.equal(barOf(weekly(50, 2), livePrefs(), NOW - 16 * 60).groups[0].segments[0].runOut, null);
  assert.equal(barOf(weekly(50, 2), livePrefs(), NOW, "error").groups[0].segments[0].runOut, null);
  assert.equal(barOf(weekly(99.9, 2), livePrefs(), NOW - 14 * 60).groups[0].segments[0].runOut, null);
});

test("bar: the warning takes room, so a tight bar steps down sooner", () => {
  const warned = barOf(weekly(50, 2));
  const calm = barOf(weekly(50, 2), livePrefs({ runOutOnBar: false }));
  const fitsCalm = [80, 100, 120, 140, 160, 180].find((px) => chooseDensity(calm, px) === 0);
  assert.ok(fitsCalm);
  assert.notEqual(chooseDensity(warned, fitsCalm), 0);
});
