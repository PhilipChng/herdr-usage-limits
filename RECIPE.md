# Usage limits

Your Claude Code and Codex subscription limits in the Herdr status bar, always
in view: every limit window each one reports (5-hour, weekly, per-model weekly
such as Fable), with a bar, a pace tick, the percent used and, when it gets
tight, the time to reset. OpenCode and Pi, which have no limits, show the tokens
they spent today and over 7 days. Click it for the details and to choose what shows
on the bar and in the window. The only credentials it reads are the OpenCode Go
key and, when there is none, OpenCode's own sign-in.

![Usage limits](preview.png)

## What you see

- A block at the right end of the status bar (28px high, `chrome` background,
  1px `border` top line, text 12px `muted`), sized by weight next to
  `workspace-status`.
- One group per provider, Claude first, then Codex, 16px apart, no dividers.
  A group: the program icon (`icons/claude.svg`,
  `icons/codex.svg`, 13px), then one segment per window:
  - a dim label (11px): `5h`, `wk`, `Fable`, …;
  - a 30×4px bar, track `border`, fill = percent used;
  - a 1×8px `foreground` tick at 75% opacity = how much of the window's time
    has passed (pace);
  - the percent in its color.
- With several Claude accounts (`claudeAccounts`), each is a group of its own,
  in that order, in place of the one Claude group. The first looks as above;
  the others add their short name right after the icon: the name without a
  leading "Claude", trimmed and lowercased (`Claude Work` → `work`), 11px
  `foreground` semibold, 4px from the icon. The account the focused terminal's
  Claude Code runs on gets a 6px round `accent` dot before its icon, unless
  "Mark the account this session uses" is unticked. No
  background around the group. One account or none: no name, no dot.
- Antigravity (agy) comes right after Codex, when installed: Herdr's
  `icons/antigravity.svg`, multicoloured, so drawn as an image like Claude's,
  then `5h` and `wk` for Gemini. Its `others` windows (`others 5h`,
  `others wk`: Claude and GPT run inside Antigravity, on its quota) are off
  the bar by default, always in the window (`5-hour · others`,
  `Weekly · others`), and a settings box puts them on the bar.
- OpenCode and Pi come after Codex, when they are on the bar: the icon
  (`icons/opencode.svg`, `icons/pi.svg`), a dim `today` and the number
  (`today 240k`). No bar, tick or percent.
- Colors by percent: under 70 gray, 70–89 `ansi3` (amber), 90+ `ansi1` (red), the
  same on the bar and in the window. Amber and red also color the text and add
  one time after the percent, 5px
  apart: a 10px `icons/resets.svg` (a circular arrow) and the time to reset,
  both `dim` (`92% ↻ 38m`). A window that runs out before its reset (see the
  run-out estimate below) shows the run-out time instead, whatever its color:
  a 10px `icons/runs-out.svg` (an hourglass) and the time, both in the warn
  color, or the hot color under an hour (`40% ⌛ 1d 12h`). With "Always show
  time to reset" ticked, calm windows add their time too. At the briefest
  density only amber and red windows and those that run out keep their time,
  a run-out time as its largest unit (`⌛ 12h`).
- With "Show percent left" ticked, every limit shows what's left instead, on
  the bar and in the window: the percent is `100 − used` (never below 0), the
  bar fill drains with it, and the tick sits at the share of the window's time
  still to go, so a bar shorter than its tick is running out too fast. Colors,
  the time and the tightest window still follow the percent used:
  92% used reads `8% ↻ 38m`, the 8% in red. The tick's hint speaks the same way
  (`Tick: 34% of the time is left. You have 26% left, so you're on pace.`).
- The pointer over the limits does nothing: no window, highlight or tooltip. A
  click opens the window above the bar, its right edge on the limits' right
  edge; a second click, a click outside and Esc close it, and the click that
  closes it doesn't open it again.
- The window: 420px wide, at most 522px high, lower and narrower when Herdr's
  window is small, below the bar when the bar is at the top. Its head stays put:
  the gauge icon and `Limits`, "updated N min ago" (the oldest of the fresh
  readings shown), ↻ and ⚙. The list under it scrolls.
- Under the head, per provider, a header (icon, name, plan as a small badge) and a
  rounded block of rows, 30px each with a 1px line between: a window's long
  name, a 110px bar with the tick, the percent and, in a 60px right-aligned
  column, the same one time as on the bar, with its icon and color (`↻ 2h 40m`
  gray, or `⌛ 1d 4h` amber). Resting on a row shows what its tick means, in its own numbers (`Tick: 66% of the time
  has passed. You've used 74%, so you're on pace.`). By default it shows
  everything, whatever is hidden from the bar.
- The block stays whatever happens; what there is to say is a row in it. Failing:
  the reason in red, then, if there was a good reading, its age and the same
  rows dimmed. Loading: `loading…`. A reading older than 15 minutes is dimmed and
  "updated N min ago" is at the right of its header.
- A click on a provider's header folds it to one line: icon, name, plan, then
  on the rows' columns the dim long name of its tightest window (highest
  percent, ties to the sooner reset, a passed reset only if it's the only one),
  a short bar with the tick, the percent and the time left. Folded and failing:
  the reason in red where the window's name goes, the reading dimmed. A chevron
  sits right after the name and plan: always on a folded line, else only under
  the pointer. Everything starts open.
- OpenCode and Pi have the same header and one row, `Tokens`, with `240k today ·
  1.9M in 7 days` at the right. They never fold. Installed but unused for 7 days:
  not shown, on the bar or in the window.
- The first block is "This session", for the agent in the focused terminal: the
  folder or title beside it, then calls (the person's messages), compactions and
  the last one's size, and the context at the right (a bar and percent if the
  window is known, else tokens). For OpenCode, Pi and Antigravity the second
  line starts with the agent and its model (`OpenCode · demo-model · 4 calls ·
  1 compaction`, `Pi · demo-model · 2 calls`). Nothing else focused, no block.
- Several Claude accounts: each has its own section and plan badge; the one the
  focused session runs on adds, after the badge, a 6px `accent` dot and
  `this session` (11px `accent`), 4px apart, unless "Mark the account this
  session uses" is unticked. Each is its own row in the settings.
- With "Show run-out estimate" ticked (on by default), a window row's time is
  the run-out time when the window runs out before its reset, at its average
  pace since it opened (used percent over time since reset minus duration),
  paced from the reading's `observedAt` and counted down to now. Nothing else
  is added: no line under the row. The time stays the reset in the first 5% of
  a window, at 0% or 100% used, without a reset or duration, once the run-out
  time has passed, and while the provider's report isn't ok or is stale (its
  last good reading is shown, but its pace is out of date). A folded line
  shows its tightest window's time, run-out or reset.
- Bar: with "Run-out warning on the bar" ticked (on by default), a limit
  that runs out before its reset, by the same estimate and under the same
  conditions as the window's, shows its run-out time as its one time (above);
  unticked, the bar's time is always the reset. The time and its icon count
  in the width when the density is chosen, as much as ` · 38m` did.
- A limit whose Window box is unticked leaves the window, rows and folded line
  alike; the folded line is then the tightest of the limits left. It stays on
  the bar unless its bar box is unticked too.
- Bar boxes are about the bar, Window boxes about the window; a provider on
  neither isn't fetched, and ticking it again fetches it at once. The session
  isn't read while its block is out of the window and none of its numbers is on
  the bar; ticking one of those again reads it at once. Session
  numbers join the bar when ticked (`ctx` with a bar and `24%` when the
  window is known, a calls icon and `32`, a compactions icon and `2`), off by
  default.
  OpenCode and Pi are off the bar by default, unless no provider with limits
  has a reading with a window (its current one or its last good one); that
  default is worked out live, waits until every fetched limits provider has
  answered once, and an explicit click always wins.
- ⚙ swaps the window, in place, to settings: a head with ←, `Settings` and the
  column names `Bar` and `Window`; a row per provider with the two boxes. A
  provider with windows opens on a click to a row per limit with both boxes (one
  open at a time; a box is dead while the provider's own box above it is
  unticked); for
  OpenCode and Pi the Bar box is "today's tokens on the bar". "This session" is
  the last row: its Bar box takes all its numbers off the bar, or puts them all
  on, and it opens to one row per number. A second block: "Always show time to
  reset" (off by default), "Show percent left" (off by default), "Show run-out
  estimate" (on by default), "Run-out warning on the bar" (on by default), "Show
  bars" (on by default, off leaves numbers only), "Read agents on other machines"
  (off by default) and, with two Claude accounts or more, "Mark the account this
  session uses" (on by default; off, no dot or "this session", and the session
  isn't read for it). ← swaps back, and the
  window opens on limits again next time. ↻ has a 30 s cooldown.

## How it behaves

- Not tied to agent status (working, blocked, done, idle): limits are
  per account, not per agent.
- Fetches each provider on the bar or in the window at start and every 5 minutes; redraws every
  minute so countdowns and pace move. A provider with `slowPlan: { args,
  everyS }` (Antigravity) gets `args` added only on start, on Refresh and when
  its last plan ask is `everyS` old (`asksSlowPlan` in `fetch-state.js`); the
  ask is stamped when the report is ok (so all-held or failed asks wait the
  hour too, not every 5 minutes). Only a fetch that didn't ask carries the
  previous ok report's plan forward, so the badge doesn't flicker; an ok ask
  with no plan clears it. Any other outcome (error, unavailable such as signed
  out, a crashed helper, the CLI gone) clears the stamp, so the next fetch asks
  again and never reuses a plan from before it, which may be another account's.
  Refresh pressed while that provider's fetch is running is kept
  (`forcedNext`) and runs, with the ask, as soon as it finishes.
- A provider whose CLI isn't installed is left out of the bar, greyed in the
  settings, and re-checked hourly. OpenCode counts as installed when the
  `opencode` CLI is on PATH; Pi when `~/.pi/agent/sessions` exists. One that is
  installed but fails (offline, not signed in, CLI changed) stays with a dim `!`
  and keeps its last good reading, dimmed, with its age in the window. Before the
  first reading: `…`. OpenCode or Pi installed but unused for 7 days is greyed in
  the settings with "no use in 7 days".
- Readings older than 15 minutes are dimmed (55% opacity).
- A window whose reset time has passed shows `—` until the next reading: never
  a guessed 0%.
- Narrow window: bars go first, then labels; percents and providers stay.
- Everything hidden: a small gauge icon remains, and a click on it opens the
  window as usual. With nothing for the window (no CLI installed, or the session
  and every provider taken out of it), it opens on settings.
- Only the bar asks and reads. The window is a second instance of the same View
  and shows what the bar left in shared state; ↻, a tick or a Codex choice is
  written there too, and the bar acts on it.
- Choices are opt-out lists, so a new window (another model limit) or a CLI
  installed later shows up by itself. The one exception: a window its provider
  marks `offBarByDefault` (agy's `3p-*`, third-party models) is opt-in for the
  bar, in `shownWindows`; the window always shows it. Folds and bar/window choices are stored
  and survive a restart; only explicit clicks are stored.

## Built from

- Layout: clone `main` (`herdr-app do layout.clone '{"name":"main","as":"my-main"}'`)
  and replace the `status` block with a row:

  ```json
  { "id": "status-row", "type": "row", "size": { "px": 28 }, "resizable": false, "children": [
    { "id": "status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "workspace-status" } },
    { "id": "usage-limits", "type": "block", "size": { "weight": 2.2 }, "min": 130,
      "content": { "mod": "usage-limits" } } ] }
  ```

  Optional presets in `content.props`: `{ "hidden": ["codex"],
  "hiddenWindows": ["claude:session"], "shownWindows": ["agy:3p-5h"], "showResetTime": true,
  "sessionOnBar": ["context", "calls", "compactions"], "panelHidden": ["session"],
  "panelHiddenWindows": ["claude:weekly_scoped:Fable"], "markAccount": false,
  "folded": ["claude"], "spendOnBar": { "opencode": true } }` (used until the person
  changes anything in the settings). `hidden` and `hiddenWindows` mean "hidden from
  the bar"; `shownWindows` lists the windows marked off the bar by default that
  were ticked onto it (`hiddenWindows` doesn't apply to those, and a hidden
  provider hides them too); `panelHidden` lists providers, and `"session"`, left out of the window;
  `panelHiddenWindows` lists windows (`provider:window`) left out of the window;
  `markAccount: false` drops the mark on the account the focused session runs on;
  `folded` lists folded providers; `spendOnBar` holds an explicit bar choice per
  spend provider. Every key is optional, so older prefs and presets read as before.
  `claudeAccounts: [{ configDir, name?, id? }]` is read once at start and is not a
  pref: each entry with a `configDir` becomes a Claude provider
  (`lib/accounts.js`, `providersFor` in `providers/index.js`). The first usable
  one keeps `claude` / `Claude`, the others `claude-<folder suffix>` /
  `Claude <Suffix>` (no suffix: their place), unless given; an id that isn't
  `[a-z0-9-]+`, is taken, or a `configDir` starting with `-` drops or replaces
  it. Nothing usable: today's list, unchanged. The View keeps that list and
  passes it to every model, the settings and the helpers; `PROVIDERS` stays the
  default list.
- `mods/usage-limits/`:
  - `main.js`: the View, the one class, drawn as the bar or, with `props.view:
    "window"`, as the window. The bar's instance keeps the state (focused
    terminal, session read, fetches in flight), the window's only what is open in
    it. It calls the host: `shared`/`setShared` (`usage-limits.state`,
    `usage-limits.prefs`, `usage-limits.refresh`, `usage-limits.session`: the
    session block for the window, `usage-limits.closed`: when the window closed),
    `cx.timer.every(60 s)` (10 s in the window), `focused()`, `theme()`,
    `settings()`. At most 12 methods, enforced by eslint.
  - `actions.js`: what clicks do: `barActions` (open or close the window),
    `windowActions` (fold, toggles, refresh, choose or drop a Codex session).
    Toggles read the prefs at click time, not the ones the window was drawn
    with, so two clicks before a redraw both count.
  - `ui/`: drawing only, from data, actions and the look: `bar.js` (the status
    bar), `card.js` (a provider's header, block and folded line), `panel.js` (the
    limits side of the window, the session block and picker), `settings.js`,
    `kit.js` (the window's frame, blocks, rows, bars, icons). No `herdr` import.
  - `io/`: `sh.js` runs a helper with `sh`, and on Windows, where Git puts
    `git` on PATH but not its `sh`, with the `sh.exe` next to `git
    --exec-path`, kept for later calls; a timeout is not retried.
    `helpers.js` runs a provider's helper (spend helpers with a 15 s deadline,
    as `pi-spend.sh` has none of its own) and `session.sh` (15 s; a timeout is
    "no session").
  - `providers/claude.js`, `providers/codex.js`, `providers/opencode.js`,
    `providers/pi.js`: `{ id, name, icon, helper, parse(text, now) → Report }`;
    OpenCode and Pi add `kind: "spend"`, and their report has no windows and
    carries `spend: { today, week }`; it goes through the same state path, so
    "not installed", "failing with a last good reading" and "stale" work as for
    limits. `providers/index.js` lists them
    in order. A new provider is one more file there plus its helper.
    `providers/agy.js`: Antigravity, from `agy -p /usage`'s JSON;
    each `command.data.groups[].buckets[]` is a window, used = 1 −
    `remaining_fraction`, reset from `reset_time` (ISO 8601).
    `gemini-5h` / `gemini-weekly` → `5h` `5-hour` / `wk` `Weekly`; `3p-5h` /
    `3p-weekly` → `others 5h` `5-hour · others` / `others wk` `Weekly ·
    others`, marked `offBarByDefault`, as any `3p-*` is. In that order; an
    unknown bucket comes after, by id, named from it (`beta-5h` → `beta 5h`,
    `5-hour · beta`), and one without a number is left out. Plan from the first
    line whose `result._meta.antigravity.tier` is an object (the helper's
    `session/resume` or `session/load` reply; `"Google AI Pro"` → `"Pro"`), or
    `null` when missing; tier id `free-tier` → `"Free"` whatever the name, and
    a name ending "for Individuals" → `"Free"` only when there is no id;
    `slowPlan: { args: ["tier"], everyS: 3600 }`. `{"problem"}` from the helper: `old-version` →
    unavailable, "Needs agy 1.1.11 or newer"; `signed-out` → unavailable, "Sign
    in to agy to see its limits"; `unreachable` → error, "agy couldn't reach
    Antigravity". A `status` other than `SUCCESS` is an error.
  - `icons/`: the mod's own (`gauge`, `refresh`, `gear`, `back`,
    `chevron-down`, `chevron-right`, `session`); the agents' icons come from Herdr's.
  - `lib/`: pure, tested with `node --test`: `report.js` (shapes below),
    `format.js` (time, colors, pace), `prefs.js` (opt-out lists, flags, panel,
    folds, spend on the bar), `session.js` (session line and block),
    `session-agents.js` (the agents "This session" reads, by Herdr's
    `status.app`: the helper's mode, a name for the ones whose line shows the
    model, `offersPicker` for Codex, `tracksAccount` for Claude Code, which is
    read without numbers and gets the config dirs; a new agent is one row there
    and one mode in `session.sh`), `session-binding.js` (an explicit Codex choice), `state.js` (next provider
    state), `fetch-state.js` (what a helper's exit means, whether a fetch
    asks the slow plan, the plan kept between asks), `settings.js` (the
    settings rows), `view.js` (segments, window and bar models, tightest
    window, the spend default, what is fetched, density), `look.js` (colors,
    sizes and fonts), `place.js` (where the window goes, and whether a press is
    the one that closed it), `mod.js`.
  - The look is one object from `lib/look.js`: Herdr's `theme()` and fonts, and,
    over them, key by key, whatever another mod publishes in
    `shared("patchbay.ui")` (`color`, `size`, `font`), skipped when its `dark`
    isn't the current one. Nothing of Patchbay's is imported or required.
  - Layers, enforced by eslint: `lib/` and `providers/` import neither the
    host nor `ui/`; `ui/` doesn't import `herdr`, `io/` or `actions.js`; `io/`
    and `actions.js` don't draw.
  - `helpers/claude-usage.sh`: runs `claude -p --safe-mode
    --no-session-persistence --input-format stream-json --output-format
    stream-json --verbose`, sends `{"type":"control_request",…,"request":
    {"subtype":"get_usage","skip_behaviors":true}}`, prints the
    `control_response` line (`rate_limits.limits[]`: `kind` `session` /
    `weekly_all` / `weekly_scoped` + `scope.model.display_name`, `percent`
    0–100, `resets_at` ISO 8601), kills the CLI. `--safe-mode` keeps hooks,
    MCP servers and customizations out of that run; it sends no prompt and
    starts no turn. With a config dir as its argument (one account of
    several; `~` and `~/` are your home, a trailing `/` dropped, one starting
    with `-` refused) it runs the CLI with `CLAUDE_CONFIG_DIR` set to it, or
    unset for `~/.claude`.
  - `helpers/codex-limits.sh`: runs `codex app-server`, JSON-RPC
    `initialize` / `initialized` / `account/rateLimits/read`, prints the
    `"id":2` line (`primary`/`secondary`: `usedPercent`, `windowDurationMins`,
    `resetsAt` epoch s), kills it. Falls back to the newest `rate_limits`
    event in `~/.codex/sessions` (14 days).
  - Both helpers: exit 0 with one JSON line, 127 when the CLI isn't found,
    1 on any other failure; ~15 s timeout. `HERDR_USAGE_CLAUDE_BIN` /
    `HERDR_USAGE_CODEX_BIN` override the binaries.
  - `helpers/opencode-spend.sh`: runs `opencode stats --days 0 --json` and
    `--days 7 --json` at once, stdin closed, and prints
    `{"today":…,"week":…}` with both replies whole, each cut from its first line
    starting with `{` (a notice printed before the JSON goes). Tokens = `input +
    output + reasoning + cache.read + cache.write`; `input` and `output` must be
    numbers, `reasoning` and `cache` may be missing (0), and a field of another
    type makes it a failure ("No stats from OpenCode"), never 0. `--days 7` is
    today and the six days before (opencode 2.2.5). Exit 127 when `opencode`
    isn't on PATH, 1 when a call fails, prints no JSON object or isn't done in
    10 s (TERM, then KILL). `HERDR_USAGE_OPENCODE_BIN` overrides the binary.
  - `helpers/pi-spend.sh`: prints `<ISO timestamp> <totalTokens>` per assistant
    reply in Pi's session files written in the last 8 days; `providers/pi.js`
    adds them up by local day (today, and today with the six days before).
    The reply's `usage` counts only when it is one of the message's own fields,
    never one inside a tool call's arguments. Never runs `pi`. Exit 127 when
    `~/.pi/agent/sessions` doesn't exist, 1 when that folder can't be read; a
    folder or file inside it that can't be read is left out and the rest
    counted. It has no deadline of its own: `io/helpers.js` runs every spend
    helper with a 15 s `exec` timeout.
  - `helpers/agy-limits.sh`: in a temporary folder, stdin closed, one 25 s
    deadline for all of it (under `exec`'s 30 s): `agy --version`, below 1.1.11
    or unreadable → `{"problem":"old-version"}`; `agy models`, the sign-in
    check, failing with "sign in" → `signed-out`, otherwise → `unreachable`;
    then `agy -p /usage --output-format json`, its JSON line printed as is. A
    hung agy is killed. 127 when agy isn't installed: `agy` (or
    `HERDR_USAGE_AGY_BIN`) not on PATH and no `~/.local/bin/agy`. With `tier`
    as its argument, after a `SUCCESS` on 1.5.0+, `agy acp`: `initialize`,
    `session/list`, then the least recently updated conversation no process
    holds open (`helpers/agy-held-open.sh`, the same `lsof` lookup as
    `session.sh`, for any process; no `brain` or no `lsof` → none), opened with
    `session/resume` (`session/load` if that errors) in its own `cwd` from
    `session/list` (taken as JSON text, only with no escapes but `\\`; else
    `$HOME`), and `session/close`d; only that reply line is printed. No such
    conversation → no tier line. Oldest by `updatedAt` in UTC
    (`YYYY-MM-DDTHH:MM:SS[.f]Z`, to the second, `LC_ALL=C sort`), then by id;
    any other form or none goes last (`awk/agy-sessions.awk`). The oldest one
    is taken because it is the one least likely to be reopened while the
    helper holds it, and the same one each time while the list is unchanged.
  - `helpers/agy-held-open.sh <brain> [pid]`: the conversation ids that
    `pid` (or any process) holds open, as `brain/<id>` or as
    `presence/<id>.lock` in the folder next to `brain` (`lsof +d` on both; no
    `presence` → `brain` alone), each id once; exit 1 without `lsof`.
  - `helpers/awk/`: the awk programs the helpers run (`agy-sessions.awk`:
    `updatedAt id` per `session/list` entry; `acp-reply.awk`: the line whose
    top-level `id` is the one asked, with `ok` only a `result`); `json-field.awk` (a
    number after a key, whether a key is one of a Pi message's own fields, and
    a line's own top-level string or number, the first occurrence at depth 0)
    is shared by `pi-spend.sh` and `session.sh`.
  - `helpers/opencode-db.sh session|spend|go-key|sign-in`: reads `opencode.db` read-only
    through whichever storage adapters its tables call for. `go-key` prints the
    `opencode-go` credential OpenCode 2 has selected (the active one, else the
    newest, as OpenCode picks it) when it is a key, and nothing otherwise;
    `helpers/opencode-go.sh` reads it after the env key and
    `HERDR_USAGE_OPENCODE_GO_AUTH`, and before `auth.json`. `sign-in` prints
    `<key or OAuth access token>|<orgID>` for the `opencode` credential OpenCode
    has selected, only when its server is OpenCode's Console (the retired
    `console.opencode.ai` included) and an OAuth token has more than 5 minutes
    left (`expires` 0 means none, as in OpenCode's `Credential.expiring`); the
    helper uses it only when no Go key was found. The mod never refreshes it:
    OpenCode's `opencode api experimental.usage.limits` would, but every call
    marks the folder it runs in as an active project in OpenCode's list.
  - `helpers/session.sh claude|codex|opencode|pi|agy <pid>`: one line of numbers,
    `tokens=N calls=N`, plus `compactions=N` (Claude, OpenCode), `window=N`
    (Codex), `model=<id>` (OpenCode, Pi, Antigravity; only if it matches
    `[A-Za-z0-9._:/-]+`). Exit 0 with it, 1 when no session is certain; Codex:
    2 with JSON choices (session IDs and titles) when one must be picked, and
    after a pick the mod passes the thread ID and the process identity as
    third and fourth arguments. Claude's files: `CLAUDE_CONFIG_DIR`, else
    `%USERPROFILE%\.claude` when it exists, else `~/.claude`; with config dirs
    after the pid (`claudeAccounts`), the first that holds
    `sessions/<pid>.json`, and the first line is `account=<its place, from 1>`,
    printed also when the session has no numbers yet (exit 1).
    OpenCode: top-level `session_v2` rows and `session_message` rows of
    `opencode.db`, through `sqlite3 -readonly`; context = the newest reply's
    `input + output + reasoning + cache.read + cache.write`. Pi:
    `~/.pi/agent/sessions/--<cwd with each /, \ and : as ->--/<start>_<id>.jsonl`
    (`/home/demo/a:b` is `--home-demo-a-b--`); context = the last reply's
    `input + cacheRead + cacheWrite`, its `usage` and `model` taken only from
    the message's own fields, never from a tool call's arguments.
    Antigravity: the one conversation the agy process holds open
    (`helpers/agy-held-open.sh`), its
    `brain/<uuid>/.system_generated/logs/transcript.jsonl`; context = the
    last `PLANNER_RESPONSE`'s `input_tokens + cache_read_tokens`, calls =
    `USER_INPUT` steps from `USER_EXPLICIT`, the model from that reply, each
    only a step's own top-level field.
  - Env overrides: `HERDR_USAGE_PI_HOME` (instead of `~/.pi`),
    `HERDR_USAGE_AGY_HOME` (instead of `~/.gemini/antigravity-cli`),
    `HERDR_USAGE_OPENCODE_DB` (instead of
    `${XDG_DATA_HOME:-~/.local/share}/opencode/opencode.db`),
    `HERDR_USAGE_SQLITE_BIN` (instead of `sqlite3`). Tests replace what is
    looked up about the process: `HERDR_USAGE_PROC_CWD`,
    `HERDR_USAGE_PROC_START` (epoch s) and `HERDR_USAGE_PROC_PEERS` (agents of
    that name in that folder, itself included), `HERDR_USAGE_PROC_OPEN_DIRS`
    (what `lsof` lists open in agy's `brain` and `presence`, one path a line).
- Approach for Claude's `get_usage`: credit to
  [jmalicki/herdr-mod-ai-usage](https://github.com/jmalicki/herdr-mod-ai-usage) (MIT).

## Shapes

- Window: `{ id, short, long, percent (0–100), resetsAt (epoch s | null),
  durationSec (s | null) }`, plus `offBarByDefault: true` on a window that is
  opt-in for the bar (only when set, so other windows keep their shape).
- Report: `{ status: "ok" | "unavailable" | "error", message, plan,
  observedAt (epoch s), source, windows }`. A spend provider's ok report has
  no windows and carries `spend: { today, week }` (token counts; week is the
  last 7 days, today included). An error report may carry `fallback`, an
  older dated reading (Codex's session log); it becomes `lastGood` only when
  nothing fresher is known.
- ProviderState: `{ report: Report | null, lastGood: Report | null,
  installed: true | false | null }`, plus `planAskedAt` (epoch s | null) for a
  provider with `slowPlan`; `report` is null when the CLI isn't
  installed (`installed: false`) or before the first answer.
- Session: `{ app, tokens, window | null, calls, compactions | null,
  last: { trigger, pre, post } | null }`, `app` the helper's mode, plus
  `model: string | null` for OpenCode, Pi and Antigravity, whose block names
  the agent and its model. `compactions`
  is null where the agent's log isn't known to record them, which is not 0.
- Claude account provider: Claude's provider plus `configDir`, `args:
  [configDir]` (passed to its helper) and, from the second account, `tag` (the
  short name on the bar). Bar and window groups carry `tag` and `active: true`
  only when they have them, so a list without accounts gives the same models.
- Prefs: as in the presets above, plus `showBars` (each limit has its bar
  when there's room; off, numbers only) and `shownWindows`. Limits are opt-out
  lists, so anything new shows by itself, except windows marked
  `offBarByDefault`, opt-in like session numbers on the bar. `showResetTime`:
  every window shows its time to reset, not only amber and red ones.
  `showForecast` (on unless saved `false`): window rows show the run-out estimate.
  `runOutOnBar` (on unless saved `false`): the bar warns of a limit running out.
  `showLeft`: limits show the percent left, with the fill and tick turned
  around to match; levels and the tightest window still use the percent used.

## Code

- No comments in code: a name, a constant, a small function, an assert
  message or a test says it; reasons that are about the platform live here.
- JavaScript is functions; the one class is the View Herdr requires.
- `npm test` runs the mod's tests, then the quality gate in `test/quality/`:
  eslint (size and complexity limits, no classes or `this` outside the View,
  the layers), jscpd (no copied code), shellcheck (POSIX `sh`), no comments
  in JS, shell, Python, SQL or awk, file sizes. `npm install` first.
- `npm run install-mod` (`tools/install-mod.mjs`) mirrors the mod without
  `test/` into Herdr's home (`HERDR_APP_HOME`, else `~/.config/herdr-app`),
  runs `herdr-app check` on it, and switches the window's layout away and
  back to reload it.
- CI runs the same `npm test` (`.github/workflows/tests.yml`) on Linux and
  macOS, one workflow each (`linux.yml`, `macos.yml`, so each has its README
  badge), for every pull request and every push to `main`; a pull request
  merges only when both pass.
- `mods/usage-limits/test/main.test.js` runs the real `main.js` over host
  stand-ins and compares what it draws and does, click by click, with
  `test/fixtures/main-snapshot.json`; `UPDATE_SNAPSHOT=1` rewrites it after a
  change meant to show. `view-before.json` is `cardModel`/`barModel` of the
  scenarios in `_view-scenarios.js` from the code before spend providers, and
  `view-before-extra.json` from the code at `19fda91`: the guard that a Claude
  + Codex user sees no change.

## What it runs and reads

- Runs `sh`, your `claude` CLI and your `codex` CLI, each briefly, every
  5 minutes. They use their own sign-ins and talk to Anthropic / OpenAI; this
  mod makes no network requests itself.
- Runs `opencode stats --days 0 --json` and `--days 7 --json` every 5 minutes.
  Their reply holds counts, costs, model and tool names, no message text; it
  reaches the mod whole, and the mod uses the token numbers only.
- Runs `hc`, `ps` and `lsof` to find the agent in the focused terminal, its
  folder and start time, Codex's open session file and the conversation
  folder or lock file agy holds open. `ps` also lists the
  processes, names and arguments, to count the copies of an agent in a folder;
  that stays on the machine.
- Reads no token or credential file other than the OpenCode Go key and, without
  one, OpenCode's sign-in. Reads `~/.codex/sessions/**/*.jsonl`
  only as a fallback.
- Reads the focused session: Claude's and Codex's logs, OpenCode's database
  through `sqlite3`, read-only, Pi's session files and Antigravity's
  `transcript.jsonl`; Pi's files of the last
  8 days for its tokens. All of them hold the conversation. Only numbers
  (counts and times) and a model id leave `session.sh` and `pi-spend.sh`,
  except Codex's session picker, which passes session IDs and titles (never
  message text);
  `opencode stats`' reply reaches the mod whole (counts, costs, model and tool
  names, dates; no message text), and the mod uses its token numbers. Never
  runs `pi`.
- Antigravity: `agy-limits.sh` runs `agy models`, `agy -p /usage` (a read-only
  slash command agy answers itself: 0 tokens, no conversation) and, on agy 1.5+,
  on start, on Refresh and hourly, `agy acp` (`initialize` / `session/list` /
  `session/resume` of an idle saved conversation / `session/close`: 0 turns,
  no conversation created, its `.db` and `brain/<id>` unchanged) for the plan
  tier. `session/list`'s titles and the `session/load` fallback's replayed
  history stay in the helper's temporary folder. Only percentages, reset times
  and the plan name are used. `--log-file` keeps agy from adding a log of its own each time.
- Sends no prompt and starts no turn: no model usage.
- Changes no Claude Code, Codex, OpenCode or Pi settings.

## Watch out

- `get_usage` is an internal Claude Code interface (verified on 2.1.317). If an
  update changes it, Claude shows `!` with the error instead of numbers.
- When Claude Code's own request for the numbers is refused (HTTP 429 from
  `/api/oauth/usage`, seen on 2.1.351), it still answers `get_usage` with
  `subtype: "success"`, from the copy it kept after its last request that
  worked, and nothing in the reply's status says so.
  `rate_limits.seven_day_breakdown.as_of` is when those numbers were read, so
  the report's `observedAt` is that time (never later than now; now when the
  field is missing): an old reading says "updated N min ago" and dims as
  stale, instead of "updated just now".
- `svg()` and `image()` don't follow a symlink out of Herdr's home: icons of a
  symlinked mod draw blank, with no error in `herdr-app status`. Install by
  copying (`npm run install-mod`).
- The window is `openOverlay({ kind: "popup", frame: "none" })`. Its size is fixed
  when it opens and its shadow is cut at its edge, so it is made as high as the
  window can get, with 20px at the sides, and the card inside grows from the
  bottom. The empty room counts as outside: `ul-outside-*` closes on a click.
- A click outside a popup closes it on mouse down and still reaches what is under
  it, so a click on the limits would close the window and open it again: the
  window writes the time in its `close()`, and a press within 300 ms of it
  opens nothing (`closedByThisPress`). When two clicks come before a frame, the
  shell hasn't closed the first window yet: the bar closes it itself.
- The session must be the focused terminal's, never a guess by folder (two
  agents can share one). `hc get <terminal>` gives `foreground.pid`. Claude:
  `~/.claude/sessions/<pid>.json` has the `sessionId`. Codex: a child
  `app-server` of that pid holds the `rollout-*.jsonl` open (`lsof`).
- Antigravity: Herdr names it `antigravity`, `foreground.pid` is `agy`
  itself, and it holds its conversation open (switching on `/new` and
  `/resume`): on macOS both `brain/<uuid>` and `presence/<uuid>.lock`, on Linux
  only the lock file (both seen on 1.5.30). Exactly one such id is read; none,
  or two (a subagent's conversation can't be told apart), gives no session,
  never the newest folder. One with no transcript yet is none, not another's.
  `lsof` exits 1 here with the right listing: its output is used, not its
  status. No checkpoint or compaction step was seen in real transcripts, so
  compactions are left out rather than shown as 0; its log has no window.
- OpenCode and Pi hold no session file open, and Herdr doesn't say which
  session a terminal shows, so the tie is the process's folder
  (`/proc/<pid>/cwd`, else `lsof`) and start time (`ps -o etime=`), never the
  folder alone: two agents can share one. Pi: the session that started with
  the process (the file name's timestamp within 2 s of the process start) is
  shown only if no other session in that folder was written after it; a
  resumed session only when it is the single candidate and started before the
  process; several Pi processes in one folder are told apart by start time or
  not at all. OpenCode: exactly one top-level session of that folder updated
  since the process started, and one terminal client in that folder (no
  `opencode serve` is one, the background `opencode serve --service`
  included); else nothing.
- What that does, with one copy of the agent in the folder: `/new` takes the
  block away. OpenCode's stays away until the agent is restarted (two sessions
  updated since it started), as after any other writer in that folder. Pi's is
  away while another session in the folder was written after the one this Pi
  started with, and comes back once that one is the last written again: after
  another Pi wrote there, at this Pi's next reply; after `/new`, whose session
  is that other one, not before Pi restarts. The limit: with several Pi in
  one folder, a terminal whose Pi did `/new` keeps showing that terminal's
  previous session, because nothing on disk tells "this Pi did `/new`" from
  "another Pi wrote". Known risk left: an OpenCode client that has sent
  nothing yet can be shown a session another short-lived writer made in that
  folder (a client that came and went, `opencode run`, the desktop or web
  app), until its own first message makes two candidates.
- `lsof -Fn` writes a byte it won't print as `\xNN` (every non-ASCII byte
  under the C locale) and a backslash as `\\`: `session.sh` runs it under
  `LC_ALL=C` and undoes those two, so a Cyrillic folder is found; any other
  escape (a control character in the name) gives no session.
- Pi sessions are trees: after `/tree` the last reply in the file can be on
  another branch than the one on screen. Not handled.
- Pi is "installed" when `~/.pi/agent/sessions` exists, not when `pi` is on
  PATH: `pi` can be a shell function (a lazy nvm one) that `sh` can't see.
  OpenCode is installed when the `opencode` CLI is on PATH.
- OpenCode records a finished compaction as a `compaction` row in
  `session_message`; it is counted. Right after one, OpenCode has no token
  count until the next reply, and the block isn't shown in that gap. Pi's
  compactions aren't counted: none could be made to happen (the session was too
  small). Pi's source writes a `{"type":"compaction"}` line, and the helper
  drops the context after one until the next reply; that is unobserved.
- Pi's context is the last reply's input and cached tokens; Pi's own footer
  also counts the reply's output, so it reads slightly higher.
- `opencode stats` and `sqlite3` can hang: run them with stdin closed and a
  deadline.
- Folding: the card is anchored at the bottom and grows upward, so a fold moves
  the clicked header down by the height of its rows. A folded group takes no
  more room than its line.
- A Claude turn with a server tool sums `usage` over all its requests, which
  doubles the context: read the last entry of `usage.iterations`.
- Claude's `last-prompt` marker repeats within a turn (65 for 19 messages): count
  `user` lines instead, leaving out tool results, meta, compact summaries and
  subagents. Its log has no context window; Codex's `token_count` does.
- Claude's resets land a fraction of a second before the minute
  (`13:59:59.6`): round to the minute, or the window says 13:59.
- `sh missing.sh` exits 127 too; a test for "CLI not found" must also check
  the helper itself ran.
- Keep the CLI's input there until the reply and kill the CLI after it; a
  `sleep` holding a pipe makes every call last the sleep. Not through a FIFO:
  on Windows (Git sh) a native `claude.exe` never answers through `mkfifo`, and
  a FIFO reaches `codex` empty. Claude reads the request from a regular file
  (it answers a control request read before end of input, and `$!` stays the
  CLI's own pid in every `sh`, so the kill reaches it). Codex reads from a
  pipe held open until the answer is out (at most 15 s): `app-server` quits at
  end of input without answering, and once it has answered, end of input lets
  it exit by itself (2 s grace). The writer holds none of the helper's output,
  so it can't keep a caller waiting.
- Deadlines are a clock, not a count of rounds: Git Bash forks slowly, and 75
  rounds of 0.2 s ran to 20 s there.
- On Windows, Git sh's `$HOME` can be a network drive while Claude Code keeps
  its files under `%USERPROFILE%`: that wins when it has a `.claude` folder.
- Codex not installed is 127 even if old session logs exist, which would look
  like a reading. A logged snapshot is never a live reading: the provider is
  failing, and the snapshot is a dated candidate for "last good" only.
- Codex's session (`codex-session.py`): embedded servers live in the TUI
  itself, older versions used a child server, so both are looked up; the
  SQLite row of a thread can lag behind its rollout file; a last line still
  being written is skipped; some legacy logs emit `context_compacted` for the
  same record as `compacted`; top-level sources such as `cli` and `vscode`
  are plain strings, not JSON.
- `pi-spend.sh`: `find "$dir/"` with the trailing `/` enters the folder when
  it is a symlink; `find`'s own status is not used (one folder it can't enter
  would lose them all); only readable files reach `awk`, which stops at the
  first it can't open. ISO timestamps in UTC sort as text.
- Session files hold the conversation, JSON-escaped, so `\"role\"` in a text
  can't match the `"role"` a helper looks for.
- OpenCode's spend prefers the database to the CLI: a desktop app's PATH may
  not find an NVM-installed `opencode`. The temp views exist only in that
  read-only connection, and one transaction reads both stores from one
  snapshot. Spending counts paid compaction requests and subagents, unlike the
  session's context. `--days 7` is today and the six days before (its
  `range.from` on 2.2.5 is local midnight six days back).
- Herdr starts programs with your login environment; the CLIs must be on
  that PATH (or use the env overrides).
- Herdr doesn't hot-reload a mod folder that is a symlink; switch layouts
  away and back after editing (`npm run install-mod` does).
- macOS and Linux only (`sh`). Local machine only. One Codex account; Claude
  can have several through `claudeAccounts`.
- On macOS Claude Code names its keychain entry after `CLAUDE_CONFIG_DIR` when
  it is set, so setting it to the default `~/.claude` looks for a sign-in that
  isn't there: that account is asked with the variable unset.
- A running Claude Code keeps `sessions/<pid>.json` in its own config dir only,
  so the dir that has it is the account the session runs on. To mark it with
  two accounts or more, the session is read even when its block is out of the
  window and none of its numbers is on the bar (each minute, on a focus change,
  on opening the window after 10 s); then only for Claude Code, never running the helper
  for another agent.
- Signed out, `agy -p` opens Google's sign-in page in the browser (seen on
  1.5.17, also with no terminal, `CI` or `NO_BROWSER`): never send `/usage`
  before `agy models`, which fails at once without opening anything.
- Before 1.1.11 `agy -p /usage` is an ordinary prompt and spends quota: never
  send it to an agy whose version wasn't checked.
- The tier is only in the reply to opening a session (`_meta.antigravity.tier`);
  `initialize` has `tier: true`, a capability flag, and `agy usage --json`,
  `agy models` and `session/list` have none. `session/new` saves an empty
  "(untitled)" conversation (~420 KB, `conversations/<id>.db` and `brain/<id>/`)
  every time, `session/close` or not: never send it. `session/resume` of an
  existing one changes neither (checked on 1.5.26); of an unknown id it errors
  with no tier. An agy holds its conversation's `brain/<id>` or
  `presence/<id>.lock` open: never resume that one. Each View fetches on its
  own start and Refresh, so with several bars at once their helpers can resume the same oldest conversation together
  (each only reads it; two at once not checked).
- `--print-timeout` doesn't bound agy's wait for a sign-in: the helper's own
  deadline does.
- Checked on agy 1.5.17 with the Starter plan, which has weekly buckets only;
  `gemini-5h` and `3p-5h` are from the bilipp fork.
- agy installs to `~/.local/bin`, which a login PATH Herdr starts with may
  not hold: that path counts as installed too.
- Labels are English.

## Done when

- `npm test` in the repo passes (parsers on recorded replies, helpers with a
  fake CLI, formatting, prefs, bar model).
- `herdr-app check ~/.config/herdr-app/mods/usage-limits` passes.
- `sh helpers/claude-usage.sh` prints a `control_response` line in ~1–2 s and
  leaves no `claude` process behind; `sh helpers/codex-limits.sh` prints an
  `"id":2` line in ~1–2 s.
- `sh helpers/opencode-spend.sh` and `sh helpers/pi-spend.sh` print within a
  few seconds; `sh helpers/session.sh opencode|pi|agy <pid>` gives the same context
  as the agent's own screen (Pi's footer a little higher, see above), and as
  many calls as the messages you sent in that session: count them yourself,
  none of them shows the number.
- The bar shows the same numbers as Claude Code's `/usage` and Codex's
  `/status`.
- A click on the limits opens the window above the bar; a second click, a click
  outside and Esc close it. The pointer alone does nothing.
- Its session block matches the focused terminal, and changes with focus.
- ⚙ swaps it to settings; unticking Codex removes it from the bar and it
  stays removed after restarting Herdr. The same for its Window box and the
  window, and for a fold.
- A click on a header folds and unfolds it, and the window stays open.
- In light and dark, and with nothing in `shared("patchbay.ui")`, the window is
  readable and follows the theme.
- The window open, nothing is fetched twice.
