import { test } from "node:test";
import assert from "node:assert/strict";
import { closedByThisPress, placeOf } from "../lib/place.js";

const TRIGGER = { x: 700, y: 772, width: 288, height: 28 };
const VIEWPORT = { width: 1000, height: 800 };

test("place: the card is 420 wide, its right edge on the limits' and its bottom 6 over the bar", () => {
  const p = placeOf(TRIGGER, VIEWPORT, 1);
  assert.deepEqual([p.card.side, p.card.width, p.card.maxHeight], ["above", 420, 522]);
  assert.equal(p.at.x + p.card.left + p.card.width, 988);
  assert.equal(p.at.y + p.height, 772);
  assert.equal(p.card.right, 12, "the shadow's room stops at the window's edge");
});

test("place: zoom scales the card, not the trigger", () => {
  const p = placeOf(TRIGGER, VIEWPORT, 1.25);
  assert.equal(Math.round(p.at.x + (p.card.left + p.card.width) * 1.25), 988);
  assert.equal(p.at.y + p.height * 1.25, 772);
});

test("place: a low window gets a shorter card that stays inside it", () => {
  const p = placeOf({ ...TRIGGER, y: 272 }, { width: 1000, height: 300 }, 1);
  assert.deepEqual([p.card.maxHeight, p.at.y], [258, 0]);
});

test("place: a narrow window gets a narrower card with its margins", () => {
  const p = placeOf({ x: 100, y: 772, width: 288, height: 28 }, { width: 400, height: 800 }, 1);
  assert.deepEqual([p.card.width, p.at.x + p.card.left], [384, 8]);
});

test("place: a bar at the top opens it below", () => {
  const p = placeOf({ ...TRIGGER, y: 0 }, VIEWPORT, 1);
  assert.deepEqual([p.card.side, p.at.y], ["below", 28]);
});

test("place: no known viewport or zoom still gives a card over the bar", () => {
  const p = placeOf(TRIGGER, null, NaN);
  assert.deepEqual([p.card.side, p.card.width, p.at.y + p.height], ["above", 420, 772]);
});

test("closedByThisPress: closed just before or after the press, however long it is held", () => {
  assert.equal(closedByThisPress(1000, 1005), true);
  assert.equal(closedByThisPress(1010, 1005), true);
  assert.equal(closedByThisPress(1000, 2000), false);
  assert.equal(closedByThisPress(null, 2000), false);
});
