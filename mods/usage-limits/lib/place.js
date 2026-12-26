const WIDTH = 420;
const MAX_HEIGHT = 522;
const EDGE = 6;
const MARGIN = 8;
const SHADOW_ROOM = 20;
const SAME_PRESS_MS = 300;

export const SIDE = { ABOVE: "above", BELOW: "below" };

function sideOf(trigger, viewport) {
  if (!viewport) return SIDE.ABOVE;
  return viewport.height - trigger.y - trigger.height > trigger.y ? SIDE.BELOW : SIDE.ABOVE;
}

export function placeOf(trigger, viewport, zoom) {
  const scale = zoom > 0 ? zoom : 1;
  const side = sideOf(trigger, viewport);
  const triggerEnd = trigger.y + trigger.height;
  const free = (side === SIDE.ABOVE ? trigger.y : viewport.height - triggerEnd) / scale;
  const windowWidth = viewport ? viewport.width / scale : Infinity;
  const right = Math.min((trigger.x + trigger.width) / scale, windowWidth);
  const width = Math.min(WIDTH, windowWidth - 2 * MARGIN);
  const left = Math.max(MARGIN, right - width);
  const rooms = { left: Math.min(SHADOW_ROOM, left), right: Math.max(0, Math.min(SHADOW_ROOM, windowWidth - left - width)) };
  const maxHeight = Math.min(MAX_HEIGHT, free - EDGE - MARGIN);
  const height = EDGE + maxHeight + MARGIN;
  return {
    at: { x: (left - rooms.left) * scale, y: side === SIDE.ABOVE ? trigger.y - height * scale : triggerEnd },
    width: rooms.left + width + rooms.right,
    height,
    card: { side, width, maxHeight, height, ...rooms, edge: EDGE, margin: MARGIN },
  };
}

export const closedByThisPress = (closedAt, pressedAt) => (Number(closedAt) || 0) > pressedAt - SAME_PRESS_MS;
