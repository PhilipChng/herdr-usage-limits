const WARN = 70;
const HOT = 90;
const PACE_MARGIN_POINTS = 10;

export function timeLeft(sec) {
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return "<1m";
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function tokens(n) {
  if (n < 1000) return String(n);
  if (n < 999500) return `${Math.round(n / 1000)}k`;
  return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
}

export function level(percent) {
  if (percent >= HOT) return "hot";
  if (percent >= WARN) return "warn";
  return "ok";
}

function verdict(percent, clock) {
  if (percent > clock + PACE_MARGIN_POINTS) return "ahead";
  if (percent < clock - PACE_MARGIN_POINTS) return "under";
  return "on pace";
}

export function pace(w, now) {
  if (w.resetsAt == null || !w.durationSec) return null;
  const elapsed = Math.min(1, Math.max(0, 1 - (w.resetsAt - now) / w.durationSec));
  return { elapsed, verdict: verdict(w.percent, elapsed * 100) };
}

const FORECAST_MIN_ELAPSED = 0.05;
const ON_PACE_POINTS = 3;

function runOut(w, asOf) {
  if (w.resetsAt == null || !w.durationSec || asOf == null) return null;
  const untilReset = w.resetsAt - asOf;
  if (untilReset <= 0 || untilReset > w.durationSec) return null;
  const elapsed = w.durationSec - untilReset;
  if (elapsed < w.durationSec * FORECAST_MIN_ELAPSED || w.percent <= 0 || w.percent >= 100) return null;
  return { at: asOf + ((100 - w.percent) * elapsed) / w.percent, reserve: (elapsed / w.durationSec) * 100 - w.percent };
}

export function forecast(w, asOf, now) {
  const r = runOut(w, asOf);
  if (!r) return null;
  if (r.at < w.resetsAt) return r.at > now ? { kind: "out", sec: Math.round(r.at - now) } : null;
  if (r.reserve < ON_PACE_POINTS) return { kind: "pace" };
  const spare = Math.round((r.reserve / 100) * w.durationSec);
  return spare < w.resetsAt - now ? { kind: "spare", sec: spare } : { kind: "lasts" };
}

const HOT_RUN_OUT_S = 3600;

export function nextTime(w, now, f) {
  if (f?.kind === "out") return { icon: "runs-out", text: timeLeft(f.sec), brief: timeLeft(f.sec).split(" ")[0], level: f.sec < HOT_RUN_OUT_S ? "hot" : "warn" };
  if (w.resetsAt == null) return null;
  const text = timeLeft(w.resetsAt - now);
  return { icon: "resets", text, brief: text, level: null };
}

export function ago(epoch, now) {
  const s = Math.max(0, now - epoch);
  if (s < 90) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}
