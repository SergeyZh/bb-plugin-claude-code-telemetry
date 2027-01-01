# Upstream

Forked from https://github.com/get-bb/bb/tree/916d684ac23d0b0de82c09cfc7553a50287d2188/plugins/provider-claude-code

MIT license, Copyright (c) 2026 Michael Yong. See LICENSE.

This standalone fork registers `claude-code-telemetry`; it never replaces `claude-code`.

Review the [source comparison patches](patches/README.md) for production-only
and full-source diffs against the latest imported upstream revision, including
instructions to reproduce and verify them.

## Versioning

The package version follows
`<upstream-provider-version>-telemetry.<revision>+upstream.<short-sha>`.
The current version is `0.1.0-telemetry.29+upstream.0212a4a`:

- `0.1.0` is the upstream BB provider package version, not the Claude Code CLI
  or Agent SDK version.
- `telemetry.29` is this fork's release revision. Increment it for every release,
  including local fixes and upstream imports, even if upstream stays at `0.1.0`.
- `upstream.0212a4a` identifies the latest fully imported upstream baseline.
  Use the first seven characters of its commit SHA; keep the full SHA and
  import date below and in the comparison-patch generator.

This is valid SemVer. Build metadata after `+` does not affect version ordering;
`telemetry.<revision>` determines the order of fork releases for the same base.
A local fix after this release would be
`0.1.0-telemetry.30+upstream.0212a4a`. A later upstream import would increment the
revision again and replace the SHA with the newly imported baseline.

## Imported upstream fixes

Local release `telemetry.5` adds API cache write price multipliers to the
per-session TTL labels: 1.25× input for 5 minutes and 2× input for 1 hour.
The imported upstream baseline is unchanged.

Local release `telemetry.6` shortens those labels to `5m · ×1.25` and
`1h · ×2`, with the shared hint `API cache writes: × input price.`

Local release `telemetry.7` moves the price explanation to each TTL value's
description, which BB displays as a tooltip on the corresponding button.

Local release `telemetry.8` adds a frontend content script for the two cache
price hints. It renders accessible tooltips on direct hover or keyboard focus,
without depending on native browser title activation. The SDK pin is unchanged.

Local release `telemetry.9` packages the cache price labels and reliable hover
tooltips for commit; the imported upstream baseline remains unchanged.

Synced the provider changes through
[`8b23232`](https://github.com/get-bb/bb/commit/8b232325543ae66d4374a71ee4d05838ad5cd793)
on 2026-11-10, preserving this fork's identity and request telemetry:

- [`9dec2ae`](https://github.com/get-bb/bb/commit/9dec2aefb8852514942ffafc16a2316ae304de6e):
  stream transcript reads and writes when forking long sessions.
- [`cdd1d66`](https://github.com/get-bb/bb/commit/cdd1d666aaf6ad744a9788065154b41d27f914c0):
  fork sessions in a worker so an out-of-memory failure stays isolated.
- [`51d8ddc`](https://github.com/get-bb/bb/commit/51d8ddc75aa0ae68d8a87844fbf8938eeb2bf47d):
  emit Bash descriptions and preserve real command exit codes.
- [`d060de8`](https://github.com/get-bb/bb/commit/d060de8e30f3310417054a74510a774dd2909e2b):
  report Claude's Max 20x plan as Ultra and normalize plan metadata.
- [`5c5d3e5`](https://github.com/get-bb/bb/commit/5c5d3e52120e3b04c004e25bf03c8430ba851436):
  settle background tasks when the Claude SDK stream ends. This imports the
  provider changes; daemon and runtime changes belong to BB itself.
- [`6d5597d`](https://github.com/get-bb/bb/commit/6d5597d2851d4cef6d2fa22301d828daa6fbf319):
  update the Claude Agent SDK, MCP SDK, Zod, and relevant development
  dependencies. Standalone build tooling and the host-compatible BB SDK pin
  remain specific to this fork.

The description field was introduced with BB Plugin SDK 0.6.117, which was not
yet published to npm during the 2026-11-03 sync. This fork keeps its SDK 0.6.104
dependency to match the installed BB host and emits the upstream field on the
wire. Description regressions
therefore assert the outgoing deltas directly; the older SDK assembler drops
the field. Displaying descriptions requires a BB host that supports SDK
0.6.117's command description field. Exit codes and fork fixes work with the
existing host.

## Imported on 2026-11-09

- [`5538a27`](https://github.com/get-bb/bb/commit/5538a27bccb4): stop declaring
  the default home skill root alongside the roots resolved from
  `CLAUDE_CONFIG_DIR`, so BB lists only skills Claude Code can load.
- [`f51e6b0`](https://github.com/get-bb/bb/commit/f51e6b01420e9396e44575b09f8d78f3ba07f762):
  query Claude Code for its active account and plan limits instead of reading
  credentials or calling the OAuth usage endpoint directly. Health no longer
  marks refreshable tokens as expired. Account UUID lookup follows the selected
  profile, and fork resolves a relative `CLAUDE_CONFIG_DIR` against the session
  working directory. Keeps the fork's Ultra plan regression test using the
  account format returned by Claude Code.
- [`ac2829b`](https://github.com/get-bb/bb/commit/ac2829b9a66004c32d2f4b04e01b9176222b2af1):
  opt into BB's experimental guided sign-in flow. The flag is passed through
  with an object spread because the pinned SDK 0.6.104 predates it; older BB
  hosts ignore it. Display requires a BB host with the new setup experiment.

The Agent SDK dependency already supports the account and usage probes; no
package upgrades are needed. Probes start short-lived Claude Code processes
without sending a model prompt and close them after reading the result.

## Imported on 2026-11-10

- [`0509f46`](https://github.com/get-bb/bb/commit/0509f46aae61a5b30afac23551b084b0f28b6d4f)
  (2026-11-09): add type-aware promise linting. Comparing every provider file
  from the exact old and target archives confirms the only provider change is
  its `lint:type-aware` package script; no runtime changes or new tests occur.

The standalone command uses a local `.oxlintrc.type-aware.json` with all five
upstream rules: floating promises, misused promises, awaiting non-promises,
returns within error-handling scopes, and meaningless void operators. Monorepo
ignore paths are omitted. Oxlint and oxlint-tsgolint are development dependencies
instead of inherited workspace tooling. The command runs typecheck first to
preserve upstream's task dependency without Turbo or generated workspace types.
The lockfile resolves Oxlint 1.93.0 and oxlint-tsgolint 7.0.2006 within upstream's
requested ranges. Development linting requires Node 22.12 or newer on Node 22.

No new BB host, wire protocol, runtime dependency, or Plugin SDK requirement is
introduced. The standalone SDK remains pinned to 0.6.104; existing Bash
description and guided sign-in host limitations above still apply. Provider
identity, request telemetry, cache-write lifetime breakdown, per-thread TTL,
and regression coverage are preserved.

## Steer and pooled model sync, 2026-11-10

Imported both provider commits after `0509f46`, oldest first:

- [`bb8c2af`](https://github.com/get-bb/bb/commit/bb8c2afd784949990e24ce18bcf8b81478464f6a)
  (2026-11-10), "Keep a Claude Code turn open until the SDK has run every steer pushed into it (#7321)":
  track accepted prompt UUIDs and wait for queued steers before completing the
  BB turn. Older CLIs without consumption reports retain the previous completion
  behavior. Includes all three upstream bridge regressions.
- [`8b23232`](https://github.com/get-bb/bb/commit/8b232325543ae66d4374a71ee4d05838ad5cd793)
  (2026-11-10), "List pooled accounts' Claude models in the Claude Code picker (#7401)":
  use request environment variables for discovery, memoize per environment,
  and prefer the paginated account catalog while retaining available CLI aliases
  and descriptions. Includes upstream bridge, memo, and HTTP catalog regressions.

All provider files from the exact baseline, intermediate, and target archives
were compared. Applying the two ordered provider patches reproduces every file
in the target provider archive. Upstream package version remains `0.1.0`.

No new BB SDK or wire protocol is required: the pinned SDK 0.6.104 already
exports `modelListParamsSchema` with `envVars`. Runtime dependencies and the
standalone SDK pin are unchanged. Pooled catalog discovery requires Account
Pooler's new `/claude/v1/models` route and contributed `BB_CLAUDE_MODELS_URL`,
as implemented in upstream `8b23232`; those external plugin changes are not
part of this standalone provider. Without the URL/token, or on HTTP 404 from an
older pool, discovery keeps the CLI catalog. Other HTTP failures and empty
catalogs fail discovery rather than publishing a partial list. Steer tracking
uses CLI replay/result consumption reports when available and falls back to
legacy completion behavior when `user_message_uuids` is absent.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection, standalone packaging, and extra regression coverage are preserved.
Existing Bash-description and guided sign-in host limitations still apply.

## Task-notification steer sync, 2026-11-11

Synced all provider changes after `8b23232` through
[`4983aef`](https://github.com/get-bb/bb/commit/4983aef4b62468a719cbe1ccf344c26aeea883b8)
(2026-11-11), "Hold a steered Claude Code turn open through task-notification results (#7396)".
Non-human results no longer clear pending prompt bookkeeping. Once the CLI
has reported prompt consumption, a task-notification result keeps the BB turn
open until the queued steer runs. Older CLIs that never report consumption
retain legacy completion behavior. The upstream bridge regression is included.

Exact baseline and target archives differ only in the delta translator and
that bridge test; both provider changes are fully imported. Upstream package
version remains `0.1.0`; the fork revision increments once from 9 to 10.
The target source checksum covers every provider file using the comparison
generator's `digest()`.

No new host, SDK, wire protocol, or runtime dependency is required. The SDK
pin remains 0.6.104, and existing Bash-description, guided sign-in, and pooled
catalog compatibility limitations above still apply. The upstream limitation
where a failed turn with a pending steer can later finish as completed remains
unfixed by this change.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and fork regression tests
are preserved. No live requests, plugin reload, or push were performed.

## Session, permission, MCP probe, and skill sync, 2026-11-17

Imported all four provider commits after `4983aef` through
[`9a261b5`](https://github.com/get-bb/bb/commit/9a261b58e9e59f73701ff9f32ec90672901ce550),
oldest first (all dated 2026-11-16):

- [`399434f`](https://github.com/get-bb/bb/commit/399434ffe7c0c4b2c3fa48725086c4e1eb83d51a),
  "Claude Code: adopt a session id only after system/init announces the session (#7430)":
  gate bridge identity adoption, context probes, and SDK session ID capture on
  `system/init`, preserving the saved session after a startup failure.
- [`29c6888`](https://github.com/get-bb/bb/commit/29c688876af3f7a0ece75e509c0e02af3990a932),
  "Claude Code: never auto-deny a tool call with an empty message (#7424)":
  trim the hook reason and fall back to the policy message when it is blank.
  Existing transcripts containing empty error results are not repaired.
- [`583b443`](https://github.com/get-bb/bb/commit/583b44356b0576ce0ca5cbaf0842cdde573f627b),
  "Stop Claude metadata probes from connecting to user MCP servers (#7447)":
  restrict initialization/account/usage and context probes to explicit MCP
  servers, retaining the dynamic BB bridge for context accounting. When an
  enterprise `managed-mcp.json` exists, omit strict configuration because the
  CLI rejects that combination; enterprise policy retains MCP selection.
- [`9a261b5`](https://github.com/get-bb/bb/commit/9a261b58e9e59f73701ff9f32ec90672901ce550),
  "Claude Code: keep a mid-sentence skill's name when it is hoisted to a command (#7642)":
  keep an embedded or trailing skill name in the sentence while hoisting its
  slash command; a leading skill token is still removed.

Compared every provider file across the exact baseline, intermediate, and
target archives. Each ordered change matches its commit's provider file list;
all upstream regressions are included, with provider IDs adapted to this fork.
The target package version is `0.1.0`; this release increments the fork revision
once from 10 to 11. The full imported SHA is
`9a261b58e9e59f73701ff9f32ec90672901ce550`; the generator checksum covers every
provider file from its exact archive.

No new BB host, Plugin SDK, wire protocol, CLI upgrade, or runtime dependency
is required. The installed Agent SDK 0.3.318 already supports `strictMcpConfig`.
The BB SDK remains pinned to 0.6.104. Existing Bash-description, guided sign-in,
and pooled catalog requirements above still apply. MCP isolation deliberately
excludes user MCP tools from isolated context usage except under managed policy.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and fork regressions are
preserved. No live requests, plugin reload, automation creation, or push occurred.

## Account, unanswered interaction, withdrawal, text, and environment sync, 2026-11-19

Imported all five provider commits after `9a261b5`, oldest first, through
[`d9bcc98`](https://github.com/get-bb/bb/commit/d9bcc98cac2b924e4c667e435d721a602e63e4c4):

- [`a55b383`](https://github.com/get-bb/bb/commit/a55b383aeb92756b0a025db186ad5ac05c7ce68d)
  (2026-11-18), "Fix stale Claude plan badges after a Max-to-Pro downgrade (#7776)":
  prefer recognized Pro/Max organization metadata from the matching selected
  profile over stale first-party SDK plan metadata; preserve unknown plans,
  mismatched accounts, and the fork's Ultra regression.
- [`bc674ed`](https://github.com/get-bb/bb/commit/bc674ed48df7dda66ae80da60b147a9e77eb770f)
  (2026-11-18), "Never report a failure as the user's answer to an agent (#7723)":
  emit a provider warning and a precise non-user-answer denial for unshowable
  questions, runtime errors, unreadable resolutions, and unmappable answers.
  Policy auto-denials and stopped-turn teardown retain their existing behavior.
- [`6b779c8`](https://github.com/get-bb/bb/commit/6b779c869ba8b39b394faeabfb1473ba8cb34b6d)
  (2026-11-18), "Close approval cards the agent withdraws (#7797)":
  send `notifications/cancelled` when Claude aborts a permission/question request
  or its session closes, is replaced, or ends its stream. Includes the upstream
  permission and user-question withdrawal regressions.
- [`343b5e8`](https://github.com/get-bb/bb/commit/343b5e8321dbae2bf25b4928321fbef3954611c6)
  (2026-11-18), "Never cut text mid-emoji before agents or notifications (#7796)":
  use surrogate-safe cuts for command metadata and fallback question headers.
  The broader provider-boundary JSON serialization fix belongs to BB itself.
- [`d9bcc98`](https://github.com/get-bb/bb/commit/d9bcc98cac2b924e4c667e435d721a602e63e4c4)
  (2026-11-19), "Build every provider CLI's environment with one builder (#7722)":
  use one environment builder for sessions, catalogs, and maintenance, pass
  contributed environment through command discovery and its memoization key,
  and resolve skill configuration from the thread environment. Usage still
  receives the machine environment from the upstream host, rather than pooled
  routing credentials. Health also reads its profile from its explicit probe
  environment, correcting an upstream leftover `process.env` read.

Every provider file from all six exact archives was compared; the changed file
sets match each commit's provider file list. GitHub confirms baseline ancestry
and the complete provider history. Patches were applied in order without
replacing fork files. The target upstream package version is `0.1.0`; this
release increments the fork revision once from 11 to
`0.1.0-telemetry.12+upstream.d9bcc98`. The full imported baseline is
`d9bcc98cac2b924e4c667e435d721a602e63e4c4`. Its 97 provider files have generator
`digest()` SHA-256 `1b851551c3f0ca79affdbe919b1c19a64db7635361472921a188cd5b27130822`.

### SDK and host compatibility

The new upstream APIs require SDK 0.6.159 (unanswered interaction helpers),
0.6.161 (request cancellation and UTF-16 slicing), and 0.6.163 (CLI environment
builder and environment-aware maintenance helpers). On this import date npm
returned 404 for 0.6.163 and reported 0.6.157 as latest. The standalone SDK pin
remains 0.6.104; no dependency is silently repinned. Small helper backports from
the exact target live in `src/bridge/sdk-compat.ts`,
`src/bridge/maintenance-compat.ts`, and `src/utf16.ts`. They use existing public
SDK process primitives, environment filtering, version parsing, and types.
Optional `envVars` validation is added to sessionless request schemas while
accepting older requests without the field. No private workspace dependency
is introduced. The existing spawn helper already defaults `windowsHide` to
true, so removing the redundant option preserves its behavior.

Closing withdrawn approval cards requires the upstream #7797 runtime, daemon,
server, and projection changes: host-daemon protocol 269 or newer. This import
emits the cancellation notification; it does not update BB core. An older host
can still leave those cards pending. Forwarding contributed environment on
health, installation, and command-list requests requires upstream #7722 host
support (protocol 270 or newer). Older hosts remain accepted and fall back to
the bridge environment for absent request variables. Safe provider-boundary
JSON serialization from #7796 also requires its BB runtime update. The local
provider's surrogate-safe cuts do not depend on that update. Existing Bash
command-description, guided sign-in, and pooled catalog requirements above
still apply. No new Claude CLI or Agent SDK dependency is required.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and extra regressions are
preserved. No live requests, plugin reload, automation creation, push, or worker
agents were used.

## Blocking notice and HTTP error sync, 2026-11-21

Imported both provider commits after `d9bcc98`, oldest first, through
[`bce7015`](https://github.com/get-bb/bb/commit/bce7015f188b8b150a65abb9c3e9d31cb756f4d1):

- [`4d2cbc7`](https://github.com/get-bb/bb/commit/4d2cbc79d69e60b896b5a940b618e843283b1a57)
  (2026-11-20), "Render blocking Claude SDK notices as turn errors (#7896)":
  validate blocking informational notices, show their reason as a provider
  error, and fail the trailing result without duplicating the error or losing
  token accounting. Hook-block outcomes get their specific reason. A later
  accepted prompt resets the block; stale notices are suppressed and malformed
  or nonblocking notices remain diagnostics. All upstream regressions are kept.
- [`bce7015`](https://github.com/get-bb/bb/commit/bce7015f188b8b150a65abb9c3e9d31cb756f4d1)
  (2026-11-20), "Send plugin failures to the plugin's own log (#7875)":
  recognize branded `experimental_BbHttpError` host-not-found responses in
  usage discovery. The plugin's standalone adaptation retains its earlier
  unbranded `Error.status === 404` fallback for older hosts.

GitHub confirms baseline ancestry and the complete ordered provider history.
Every provider file from the exact baseline, intermediate, and target archives
was compared. Only the four notice files and two usage-source files changed;
ordered patches were adapted without replacing fork files. The target package
version remains `0.1.0`; the fork revision increments once from 12 to
`0.1.0-telemetry.13+upstream.bce7015`. The full baseline is
`bce7015f188b8b150a65abb9c3e9d31cb756f4d1`. Its 98 provider files have generator
`digest()` SHA-256 `a9009c7c22c072e6ecee32cd3b136ca8302477e0e06514d8395bd1033592869a`.

### SDK and host compatibility

The notice translation uses existing delta APIs and needs no new host, SDK,
Claude CLI, or Agent SDK dependency. The HTTP error API was introduced in
Plugin SDK 0.6.167; this fork keeps its 0.6.104 pin and backports the exact small
`BbHttpError` class from the target's `packages/sdk/src/http-error.ts` into
`src/http-error-compat.ts`, exporting the experimental alias locally. Its
`Symbol.for("@bb/sdk/http-error")` brand and `Symbol.hasInstance` recognize
errors from newer host SDK copies. The explicit legacy 404 fallback preserves
older-host behavior; unlike upstream's strict branded-only check, unbranded
`Error` instances carrying status 404 remain accepted. Tests cover both paths
and cross-copy branding. No dependency or minimum host requirement changed.

The broader #7875 failure logging and CLI envelopes are BB core changes,
not standalone provider code. Plugin-attributed failure logs require its
server/runtime update; forwarding host-worker stdout/stderr and exit reasons
also requires its matching daemon protocol 273 or newer. This import does not
provide those host behaviors on older BB installations. Existing withdrawal,
environment forwarding, JSON serialization, Bash-description, guided sign-in,
and pooled catalog limitations documented above remain in effect.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and extra regression tests
are preserved. No live requests, plugin reload, automation creation, push,
or additional worker agents were used.

## Per-session writable folder sync, 2026-11-22

Imported the only provider commit after `bce7015` through
[`796cdcc`](https://github.com/get-bb/bb/commit/796cdcc0f4bf8a55e23664035c54e8db6fe9d272)
(2026-11-22), "Decide agent writable folders per session; grant each thread only its own storage (#7994)".
Only existing directories are passed as Claude `additionalDirectories`
(`--add-dir`). Every supplied write root, including nonexistent lock-file
paths, remains in sandbox `filesystem.allowWrite`. Passing file roots through
`--add-dir` can prevent their sandbox write grant from taking effect.
The upstream bridge regressions now use real temporary directories and cover
start, resume, and permission updates; all fork regressions are retained.

GitHub confirms ancestry and exactly one newer provider commit through the
target. Comparing all 98 provider files from the exact baseline and target
archives finds only `session-options.ts` and `bridge.test.ts` changed. Both
patches were applied without replacing fork files. The target package version
is `0.1.0`; the fork revision increases once from 13 to
`0.1.0-telemetry.14+upstream.796cdcc`. The full imported baseline is
`796cdcc0f4bf8a55e23664035c54e8db6fe9d272`; the generator's source checksum is
`560ac0f1f9b7f455aabce8a17e2c83a2af36149e5c94a27b8f9e1087db87f124`.

### SDK and host compatibility

The provider filtering uses existing Node and Agent SDK APIs. No new Plugin
SDK, Claude CLI, Agent SDK, or dependency is required; the SDK stays pinned to
0.6.104. The upstream repository bumps SDK metadata to 0.6.179, but neither
changed provider file imports a new SDK API. The wire key
`providerOptions.additionalWorkspaceWriteRoots` is unchanged and already
accepted by this fork on session start, resume, turn start, and steer.

Per-session root calculation, granting only the thread's own storage, and
adding worktree `packed-refs`/lock roots require the matching BB server,
runtime, host-workspace, and daemon changes in #7994 (host-daemon protocol
>=277). An older host continues to supply its older root list; this provider
alone cannot isolate thread storage or add missing host roots. On macOS,
nonexistent lock-file grants are supported; upstream reports that Linux
sandboxes discard nonexistent writable paths, so the linked-worktree ref
cleanup fix remains limited there. The host implementation is outside this
standalone provider import. Existing compatibility limitations above remain.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and extra regression tests
are preserved. No live requests, reload, automation creation, worker agents,
or push were performed.

## Project and environment writable folder sync, 2026-11-24

Imported the only provider commit after `796cdcc` through
[`891ceb1`](https://github.com/get-bb/bb/commit/891ceb1bbfb28c36dd1fb51fbdaab800581c44d8)
(2026-11-23), "Add project folders and environment folders to the agent's writable workspace (#8007)".
When a workspace write root is removed, the provider rebuilds the resident
Claude session before its next turn, resuming the conversation with only the
remaining roots. Adding roots retains the live permission update behavior.
The upstream removal regression and its two existing test adjustments are
included alongside all fork tests.

GitHub confirms baseline ancestry and exactly one newer provider commit through
the target. Comparing all 98 provider files from both exact archives finds only
`bridge.ts` and `bridge.test.ts` changed. Both patches were applied to the fork
without replacing files. The target package version remains `0.1.0`; this
release increments the fork revision once from 14 to
`0.1.0-telemetry.15+upstream.891ceb1`. The full imported baseline is
`891ceb1bbfb28c36dd1fb51fbdaab800581c44d8`; its generator `digest()` checksum is
`bafa97c3a9b74f774cd7fa27a8f2769eb7f586ff425a7a245e949fdf4539c822`.

### SDK and host compatibility

Neither changed provider file uses a new SDK API. Plugin SDK 0.6.104, the
Claude Agent SDK dependency, and standalone packaging remain unchanged.
The provider continues consuming the existing
`providerOptions.additionalWorkspaceWriteRoots` field on turn start and steer.
Project folder management, environment-provider `additionalPaths`, and merging
those folders before each turn require the matching #8007 BB server, runtime,
host-workspace, and daemon changes (host-daemon protocol 278). The upstream
Plugin SDK 0.6.187 adds the environment-provider API; it is not required by this
agent provider's removal handling. Older hosts can still use that handling
when they supply a reduced root list, but this plugin alone cannot expose
project folder management or collect environment folders. Existing host and
Linux sandbox limitations documented above remain in effect.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and extra regressions are
preserved. No live requests, reload, automation creation, worker agents, or
push were performed.

## Image-read preview sync, 2026-11-25

Imported the only provider commit after `891ceb1` through
[`12eedb7`](https://github.com/get-bb/bb/commit/12eedb7562bd172fd69f86e25a28c1b6e456776d)
(2026-11-24), "Show image previews for ACP and Claude Code image reads (#8081)".
An absolute image-path `Read` is opened only after its result arrives and
settles once. Successful results containing an image block become `imageView`
without a presentation label; text-only results and failed reads remain
`fileRead`. Supported suffixes are png, jpg, jpeg, gif, webp, and bmp, ignoring
case. The four upstream result regressions are included unchanged.

GitHub confirms baseline ancestry and the complete provider history through
the target. Comparing every file from both exact archives finds only
`src/delta-translation.ts`, its tool-call test, and `src/schemas.ts` changed.
The import adapts the first import hunk around the fork's request telemetry;
no fork file is replaced. Upstream package version remains `0.1.0`; the fork
revision increments once from 15 to
`0.1.0-telemetry.16+upstream.12eedb7`. The full imported baseline is
`12eedb7562bd172fd69f86e25a28c1b6e456776d`. Its 98 provider files have generator
`digest()` SHA-256
`b92d107d2604374271a87e877fed73cf060d9158402796b0d9040236854cbce7`.

### SDK and host compatibility

The pinned SDK 0.6.104 already supports `imageView` and the existing delta
APIs. No new SDK API, Claude CLI, Agent SDK, or dependency is required. The
upstream SDK bump to 0.6.197 ships ACP-kit changes, outside this provider.
The provider emits a single unlabelled image view using existing APIs; matching
#8081 BB thread-view changes are required for consistent default titles and
Eye icons on older unlabelled image rows. This standalone import cannot update
that host rendering. ACP, Codex, and thread-view source changes remain outside
this package. Existing host compatibility limitations above still apply.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and extra regressions are
preserved. No live requests, reload, automation creation, worker agents, or
push were performed.

## Individual background task stop sync, 2026-11-26

Imported the only provider commit after `12eedb7` through
[`f7c4bde`](https://github.com/get-bb/bb/commit/f7c4bde6d0fd60dae653bb5323535c3b749bfced)
(2026-11-25), "Stop a single background command from the thread banner, CLI and SDK (#8158)".
Unsettled background tasks now advertise `stoppable: true`; settled tasks omit
that capability. The new `thread/backgroundTask/stop` request calls the resident
Claude session's `query.stopTask(familyId)` without interrupting or closing the
turn. Missing or closing sessions return a bridge error. Normal Claude task
notifications continue to settle tasks, including the existing stopped status.

GitHub history pinned to default-branch HEAD
`b0ddaad731565d7e4de68d824120d802fc78f7d5` confirms exactly this provider commit
in the interval, and compare confirms baseline ancestry. Comparing every file
from both exact provider archives finds only six changed files: the bridge,
commands, SDK session, task translator, and bridge/task translation tests.
All patches were applied to the fork without replacing files. Both upstream
regressions are included; capability assertions inspect outgoing deltas because
the pinned SDK's test assembler drops the new field. Additional regressions
cover a missing session and the backported request schema's required nonempty
references and passthrough fields.

The target upstream package version is `0.1.0`; the fork revision increases
once from 16 to `0.1.0-telemetry.17+upstream.f7c4bde`. The full imported baseline
is `f7c4bde6d0fd60dae653bb5323535c3b749bfced`. Its 98 provider files have generator
`digest()` SHA-256
`f80d8ce74b25e55dbf885d7841ef158110215c3e7bee907217424cb453df6d4c`.

### SDK and host compatibility

Upstream Plugin SDK 0.6.203 exports the new stop-request schema and capability
field. This fork deliberately retains SDK 0.6.104 and backports the exact small
passthrough request schema locally in `src/bridge/commands.ts`. The capability
is emitted directly on the wire through the existing delta sender. The installed
Claude Agent SDK 0.3.318 already supports `query.stopTask`; no dependency or CLI
upgrade is introduced by this provider patch.

Stopping tasks from the banner, CLI, or public SDK requires the matching #8158
BB runtime, server, daemon, API, and UI changes, with host-daemon protocol 285
or newer. Older hosts do not expose the stop path and may discard `stoppable`;
this standalone plugin cannot add those host features. Upstream timeline,
dangling-task reconciliation, and Codex changes are outside this package.
Existing compatibility limitations above remain in effect.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL selection and tooltips, standalone packaging, and extra regressions are
preserved. No live requests, plugin reload, automation creation, worker agents,
or push were performed.

## MCP, fork, usage, and context sync, 2026-12-02

Imported all six provider commits after `f7c4bde`, oldest first, through
[`4dcced5`](https://github.com/get-bb/bb/commit/4dcced5e6fdaf64ad5aa792c5131b120bae0dca0):

- [`789f214`](https://github.com/get-bb/bb/commit/789f21409cbeef613bb3026e0bced6f6b4d14d0e)
  (2026-11-30), "Preserve Claude model usage when canonical limits are unavailable (#8307)":
  validate alternate model-scoped usage when canonical limits contain no model
  windows, preserving canonical precedence and malformed-row tolerance.
- [`ce4dbb8`](https://github.com/get-bb/bb/commit/ce4dbb8747ca8fddc8beded17ccbbb087b7f213b)
  (2026-11-30), "Claude Code: link injected skills with junctions on Windows (#7662)":
  use directory junctions at both injected-skill link sites, avoiding Windows
  symlink privileges; Node ignores the link type on other platforms.
- [`a50ee95`](https://github.com/get-bb/bb/commit/a50ee951f0413f8a02c7ca5fa9028c860e7e6dc1)
  (2026-12-01), "Keep forked Claude sessions from restoring the source session's scheduled tasks (#8289)":
  stream the saved transcript's fork boundary and retain
  `CLAUDE_CODE_RESUME_SOURCE_ALIVE` across resume and environment rebuilds.
  The fork's own later scheduled tasks remain eligible for restoration.
- [`946ba18`](https://github.com/get-bb/bb/commit/946ba1822a7a4022b9d0246469bd632a5a1d6196)
  (2026-12-01), "Show a notice when an MCP server needs sign-in again (#8336)":
  warn once per server needing authentication, ignore claude.ai servers, clear
  deduplication on connection, and check pending servers once after the turn.
- [`5be1d10`](https://github.com/get-bb/bb/commit/5be1d1053597b819de307e317d26bb8da0ba781d)
  (2026-12-01), "Keep the context breakdown and ring during a running turn (#8288)":
  preserve context usage on resume and resident-session replacement, avoid an
  unknown-usage delta from stale probes, and clear request size on compaction.
- [`4dcced5`](https://github.com/get-bb/bb/commit/4dcced5e6fdaf64ad5aa792c5131b120bae0dca0)
  (2026-12-01), "Show Claude Code MCP elicitations with Codex's MCP form card (#8287)":
  forward SDK elicitation callbacks into form, URL, or unsupported-schema cards;
  validate typed answers, withdraw cancelled cards, and warn on failed answers.
  The standalone payload kind is `claude-code-telemetry/mcp-elicitation`.

The initial checkout was clean at dispatched HEAD
`1664b0af67d2616acd367d0b8898d3e81b62e4b0`, with the expected imported baseline.
GitHub history pinned to the target contains exactly these six provider commits;
compare confirms the old baseline is its ancestor. Every provider file from
all seven exact archives was compared, and each changed-file set matches the
corresponding GitHub commit. Ordered patches were adapted around fork imports,
the existing app entry, skill documentation, and standalone configuration;
no existing fork file was replaced wholesale. All provider regressions are
included alongside the fork's extra coverage.

The upstream package remains `0.1.0`. The fork revision increments once from
17 to `0.1.0-telemetry.18+upstream.4dcced5`. The full imported baseline is
`4dcced5e6fdaf64ad5aa792c5131b120bae0dca0`; its 103 provider files have generator
`digest()` SHA-256
`b5540ef3821e3de35f9107d6d2294f924de62a931917bd64e851d752fc826263`.
The runtime comparison now includes production TSX, including the app and card.

### SDK, host, and standalone packaging

Plugin SDK 0.6.214 is published and deliberately replaces the old 0.6.104 pin.
The manifest's `bbPluginSdk` floor is now `>=0.6.214`, matching upstream's
elicitation requirement. No `bb plugin types` repinning was performed. Claude
Agent SDK 0.3.318 already supplies all required APIs and the fork-boundary
behavior; its dependency range is unchanged. The fork-boundary variable is an
undocumented Claude CLI behavior, as in upstream; the short-lived context probe
is still outside that scheduled-task regression's scope.

The MCP form and its transitive UI sources are vendored from the exact target's
registry JSON into `src/components/` and `src/lib/`, with MIT attribution.
Non-portal Radix packages are runtime dependencies; React, host-shimmed utilities,
and test/type packages are development dependencies. No `@bb/*` workspace
package or monorepo alias is required. `app.tsx` registers both the MCP card and
existing TTL tooltip content script. The pure Zod elicitation helper module and
its 36 SDK regressions are copied from the exact target into local compatibility
files. The card imports its parser/validator locally because the installed
BB 0.50.1 build shim (SDK 0.6.157) lacks those two frontend exports. Backend
normalization uses public SDK 0.6.214 exports. This build adaptation does not
lower the declared minimum host SDK or claim old-host runtime compatibility.
Earlier helper backports and their tests remain in place.

The installed host is below the new SDK floor and was neither upgraded nor
reloaded. A compatible updated host is required to install/run this release.
MCP sign-in warning metadata/grouping requires #8336's runtime, projection,
thread-view, and host-daemon protocol >=286. Retaining context breakdowns across
estimates and the CLI's measured-total display require #8288's BB thread-view
and CLI changes. The provider-side context fixes are fully imported, but this
standalone package cannot supply those host/UI changes. MCP cards require
#8287's SDK/app support; that commit introduces no additional daemon wire change.
Earlier host requirements documented above remain historical constraints.

The lockfile also updates `@hono/node-server`, `cross-spawn`, and `ws` within
existing dependency ranges after npm reported three transitive advisories;
`npm audit` then reports zero vulnerabilities. Provider identity, request
telemetry, cache-write lifetime breakdown, per-thread TTL and tooltips,
standalone packaging, and extra regression coverage are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.

## Events, usage, pool headers, and dependency sync, 2026-12-05

Imported all seven provider commits after `4dcced5`, oldest first, through
[`90e46f7`](https://github.com/get-bb/bb/commit/90e46f784fa524e2f5215c8c865bbf67521e81c6):

- [`5274a6c`](https://github.com/get-bb/bb/commit/5274a6c2b65c4db560e7bb742b9129b72f327f74)
  (2026-12-03), "Classify Claude Code session_title_changed and dev_intent system events as noise (#8520)":
  Classify `session_title_changed` and `dev_intent` as noise, retaining their diagnostic metadata without unhandled-event rows. Includes visibility and translation regressions.
- [`a8786f5`](https://github.com/get-bb/bb/commit/a8786f510d5b2c335729fe82ca0bc1b18005bb68)
  (2026-12-04), "Stop test helpers leaking temp dirs into tmpdir() (#7882)":
  Run plugin tests inside a temporary-directory sandbox, restoring temp/Git environment and removing leaked worker storage at teardown.
- [`5908328`](https://github.com/get-bb/bb/commit/5908328e9c6181152b6991542ee2310d1d5d8713)
  (2026-12-04), "Report Claude logins without plan usage as an error, not signed out (#8693)":
  Keep signed-out usage unauthenticated, but report a useful error for authenticated API, cloud and setup-token logins without plan limits. Includes all three new account regressions and the skill note.
- [`4f4b790`](https://github.com/get-bb/bb/commit/4f4b79007d891f943276709458cd1b3654898d64)
  (2026-12-04), "Send the Account Pooler token in its own header from Claude Code on remote machines (#8748)":
  Forward `ANTHROPIC_CUSTOM_HEADERS` on the provider model-catalog fetch, including the dedicated pool-token header. Includes the HTTP regression.
- [`ccbc3ae`](https://github.com/get-bb/bb/commit/ccbc3ae96030aca8414fcd53ca87baf0b5e1bbfe)
  (2026-12-05), "Bump better-auth, hono, cron-parser, the Claude Agent SDK and typebox within their majors (#8817)":
  Update Claude Agent SDK to ^0.3.337, cron-parser to ^5.10.7 and the exact hono development pin to 4.13.23.
- [`bf0a422`](https://github.com/get-bb/bb/commit/bf0a422594d226fe53db73226c4a24aee48046a0)
  (2026-12-05), "Bump frontend and tiptap v3 dependencies within their majors (#8820)":
  The provider change is @types/react ^19.3.3, which this fork already declared; no additional edit is needed.
- [`90e46f7`](https://github.com/get-bb/bb/commit/90e46f784fa524e2f5215c8c865bbf67521e81c6)
  (2026-12-05), "Upgrade @anthropic-ai/sdk to 1.x in the Claude Code provider (#8834)":
  Update the type-only Anthropic SDK development dependency to ^1.17.0 and add its required fields to SDK message fixtures.

The initial checkout was clean at dispatched HEAD
`c6dc562eb8a82813ca6eef487453e476fe645812`, with the expected baseline.
GitHub history pinned to the target confirms precisely these seven commits;
compare confirms baseline ancestry. Every provider file from all eight exact
archives was compared, and each ordered changed-file set matches GitHub.
Patches were adapted around the fork's account tests, standalone config,
skill name and package dependencies without replacing fork files wholesale.
The target package version remains `0.1.0`; revision increases once from 18 to
`0.1.0-telemetry.19+upstream.90e46f7`. The full imported baseline is
`90e46f784fa524e2f5215c8c865bbf67521e81c6`; its 103 provider files have generator
`digest()` SHA-256
`7c3e596c9ad8619baab2f436bbd92d1e47b009e282be6f04623716022e58c37e`.

### SDK, host, and standalone packaging

Plugin SDK 0.6.226 introduces the Vitest global setup subpath, but npm returned
404 for that exact version on this import date. The exact upstream helper is
vendored with MIT attribution in `scripts/vitest-global-setup.ts`; the provider
config points to that local file. All ten upstream helper regressions and the
undisposed-host fixture are included, adapting SDK imports and paths and using
Node's built-in TypeScript stripping instead of the monorepo's tsx loader.
The sandbox handles storage leaked by the existing SDK testing harness too;
this does not backport the SDK's lazy fake-host allocation optimization.
The public-import allowlist adds only the public SDK testing entrypoint for
that fixture. The runtime SDK pin and declared host SDK floor stay 0.6.214;
no `bb plugin types` repinning or new wire requirement is introduced.

Agent SDK 0.3.337 changes initialization delivery for external MCP servers,
but this provider supplies only in-process SDK servers, retains array hooks,
explicit sandbox Bash auto-allow, and only awaits `setPermissionMode`'s result.
No new CLI minimum is introduced by this import. Older CLI live behavior was
not exercised. The SDK's auto-mode classifier failures can now end with
`is_error: true`; interrupted user prompts can be replayed. Anthropic SDK 1.17.0
is used only through Agent SDK type declarations; neither provider source nor
Agent SDK runtime modules import it. Runtime telemetry logic is unchanged.

Remote pool authentication needs the matching #8748 Account Pooler update to
contribute `ANTHROPIC_CUSTOM_HEADERS=x-bb-account-pool-token: <token>` and clear
it during nested-pool isolation. This standalone provider forwards supplied
headers but cannot generate that external plugin's routing credentials.
The usage and noise fixes require no new host API. Existing SDK-floor, MCP
notice, context UI, and other host limitations above still apply.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.

## Tooling, formatting, and test cleanup sync, 2026-12-06

Imported all five provider commits after `90e46f7`, oldest first, through
[`b007ffd`](https://github.com/get-bb/bb/commit/b007ffd1864ca7d877c79addbd0f910a79862e44):

- [`7d9715a`](https://github.com/get-bb/bb/commit/7d9715a9b0f6c5d9b9d49f7608e2c11ff81bd569)
  (2026-12-05), "Bump oxlint-tsgolint to 7.0.2009 with targeted no-meaningless-void-operator disables (#8838)":
  retain the intentionally unused MCP prompt binding with the exact targeted
  lint explanation; raise the standalone oxlint-tsgolint minimum to 7.0.2009.
- [`942e512`](https://github.com/get-bb/bb/commit/942e5129314fd5ec33eaba7f318919fc4a06ccb1)
  (2026-12-05), "Bump oxfmt to 0.81 and reformat (#8842)":
  import the skill instruction indentation and skill-link conditional layout.
  The standalone package has no oxfmt dependency to upgrade.
- [`d14447c`](https://github.com/get-bb/bb/commit/d14447c92055727a2997eb1c973ce7ca1a1c9e6e)
  (2026-12-05), "Upgrade vitest to 5.1 (#8863)":
  upgrade Vitest to ^5.1.2 and declare its Vite ^8.4.1 peer explicitly for
  standalone installation. No removed sequential APIs occur in this fork.
- [`fc1ae5b`](https://github.com/get-bb/bb/commit/fc1ae5b3dc55ba582002feec8c7495faa3be47cc)
  (2026-12-05), "Upgrade better-sqlite3 to 13 and @types/better-sqlite3 to 9 across the workspace (#8868)":
  upgrade the development/test database to 13.0.3 and its types to ^9.6.0.
- [`b007ffd`](https://github.com/get-bb/bb/commit/b007ffd1864ca7d877c79addbd0f910a79862e44)
  (2026-12-06), "Delete about 2,700 low-signal tests picked by a Haiku swarm (#8910)":
  remove the upstream-selected presentation, context-hint and default-setting
  tests (19 executed cases). Fork-specific coverage and all remaining upstream
  regressions are retained; no production behavior is removed.

The initial checkout was clean at dispatched HEAD
`7fd62def04287e66a5af280d14e527ddd50cd100`, with the expected imported baseline.
GitHub history pinned to the target confirms precisely these five commits;
compare confirms baseline ancestry. Every provider file from all six exact
archives was compared, and each ordered changed-file set matches the paginated
GitHub commit file list. Patches were applied in order without replacing fork
files wholesale. The upstream package remains `0.1.0`; revision increases once
from 19 to `0.1.0-telemetry.20+upstream.b007ffd`. The full imported baseline is
`b007ffd1864ca7d877c79addbd0f910a79862e44`; its 102 provider files have generator
`digest()` SHA-256
`4ee7f6182a78eea74352cdabe89e8e114fee546e37735d7a4fbbbd70596cda73`.

### SDK, host, and standalone packaging

No new runtime dependency, BB host API, Plugin SDK API, wire protocol or Claude
CLI minimum is introduced. Plugin SDK pin and host floor remain 0.6.214.
The pinned SDK's optional @types/better-sqlite3 peer still declares ^7.6.12,
so npm install warns when resolving 9.6.0. Upstream confirms 9.6.0's declaration
file is byte-identical to 7.6.13; only package metadata and minimum TypeScript
5.6 changed. This fork's TypeScript satisfies that minimum. The SDK's upstream
peer widening is packaging metadata, not a required new API; no SDK repinning
was performed. Existing host/UI and external Account Pooler limitations remain.
SQLite 13.0.3 is a development/test dependency with packaged N-API prebuilds;
this standalone import does not replace the host's runtime database.
The vendored Vitest sandbox helper and all its regressions remain in place.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.

## HTTP MCP and session lookup sync, 2026-12-08

Imported both provider commits after `b007ffd`, oldest first, through
[`e2445b0`](https://github.com/get-bb/bb/commit/e2445b06cf7e37a233c074d3c9abfc65d5497684):

- [`77d3425`](https://github.com/get-bb/bb/commit/77d3425401123b3b965945c35916c76faabd3e3e)
  (2026-12-06), "Let a plugin add HTTP MCP servers to agent sessions, and hand the MCP gateway to Claude Code, Codex and ACP agents (#8914)":
  advertise HTTP MCP support, validate and forward contributed server URLs and
  headers alongside the internal tool server, reserve `bb-bridge`, and rebuild
  resident sessions when contributions change. Contributed tools are not added
  to the internal tool auto-allow list. Includes all three upstream regressions
  and the session-params formatting change.
- [`e2445b0`](https://github.com/get-bb/bb/commit/e2445b06cf7e37a233c074d3c9abfc65d5497684)
  (2026-12-08), "Do per-file disk work 16 at a time in skill listing, plugin hashing, installs and process checks (#9047)":
  probe saved Claude session project folders with concurrency 16, retaining
  listing-order precedence and early stopping. Includes the 60-folder fork
  regression with empty transcript copies.

The initial checkout was clean at dispatched HEAD
`55c1ee9fa2d8637a430a3fd9776ec387d6333161`, with the expected imported baseline.
GitHub history pinned to the target confirms exactly these two provider commits;
compare confirms baseline ancestry. Every provider file from all three exact
archives was compared, and both ordered patches were applied without replacing
fork files wholesale. Upstream package version remains `0.1.0`; revision increases
once from 20 to `0.1.0-telemetry.21+upstream.e2445b0`. The full imported baseline
is `e2445b06cf7e37a233c074d3c9abfc65d5497684`; its 104 provider files have generator
`digest()` SHA-256
`35d093a4a99383777513af766b14ddc92c80524f9da8a0680bf9fb8383974ec0`.

### SDK and host compatibility

npm returns 404 for Plugin SDK 0.6.236, which exports `bridgeMcpServerSchema`
and `BridgeMcpServer`. The exact passthrough schema/type is backported in
`src/bridge/mcp-server-compat.ts`. Canonical start/resume/fork request schemas
are extended to validate contributions; the session conversion uses that parsed
request type. Additional regressions cover all three methods, omitted fields,
malformed servers and future-field passthrough. Plugin SDK pin and package host
floor remain 0.6.214, with no `bb plugin types` repinning. The existing initialize
capability type accepts the new HTTP advertisement. Agent SDK 0.3.337 supports
HTTP MCP configs already; no runtime dependency or CLI minimum is added.

Receiving contributions requires #8914's BB server, runtime, bridge adapter,
and host-daemon protocol >=293. The updated MCP gateway additionally requires
host SDK >=0.6.236 and an enabled connection; its route and per-thread token are
supplied by that external plugin. Older hosts supply no contributions, retaining
existing provider behavior. The provider changes are fully imported; this
standalone package cannot supply the host routing or gateway. #9047's SDK
0.6.243 skill-index performance improvements and other monorepo optimizations
are outside this provider and do not require repinning its SDK. Session lookup
uses the exact local upstream helper and introduces no new host requirement.
Existing host/UI and Account Pooler limitations remain in effect.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.

## Update discovery and initialization sync, 2026-12-09

Imported both provider commits after `e2445b0`, oldest first, through
[`01e9f92`](https://github.com/get-bb/bb/commit/01e9f924e9b7fa8edca5895c4226a3774193caad):

- [`d81d7fb`](https://github.com/get-bb/bb/commit/d81d7fb9d62c8cd609034ab99ffe35d3394372be)
  (2026-12-08), "Read Claude's update channel from settings instead of running claude doctor (#9081)":
  read `autoUpdatesChannel` from user settings, managed settings and sorted
  managed drop-ins, with later valid values taking precedence and `latest`
  as default. Default-path native installs use Claude's release server; other
  installs use npm channel tags. Unknown versions report no update, and the
  update action is limited to npm-global and recognized native installs.
  Includes all installation and channel regressions, retaining local
  maintenance-helper imports.
- [`01e9f92`](https://github.com/get-bb/bb/commit/01e9f924e9b7fa8edca5895c4226a3774193caad)
  (2026-12-08), "Wait for Claude initialization before accepting a thread start or its input (#9114)":
  await SDK initialization before confirming a fresh session or pushing input.
  Failed launches close without publishing a new identity or accepting input,
  and errors retain stderr context. Track whether input has been accepted so
  rebuilds and same-attachment resumes use `sessionId` until a resumable
  conversation exists. Includes the refused-launch regression and all upstream
  adjustments to bridge tests, with the standalone provider ID.

The initial checkout was clean at dispatched HEAD
`5ddaea89d964ee198d30706f4188d5e8a0db13e1`, and its imported baseline matched
`e2445b06cf7e37a233c074d3c9abfc65d5497684`. GitHub history pinned to the target
confirms exactly these two provider commits; compare confirms the baseline is
the merge base. Every provider file from all three exact archives was compared.
The ordered changed-file sets match the complete GitHub commit file lists;
patches were applied in order without replacing fork files wholesale.
The target package remains `0.1.0`; revision increases once from 21 to
`0.1.0-telemetry.22+upstream.01e9f92`. The full imported baseline is
`01e9f924e9b7fa8edca5895c4226a3774193caad`; its 104 provider files have generator
`digest()` SHA-256
`57cc3fd550ceb7a481764f0f6189cd1d9d651179a49e9cb0ccb0e0c17935b800`.

### SDK and host compatibility

Neither commit introduces a new BB host API, Plugin SDK API, wire protocol,
runtime dependency or Claude CLI minimum. Agent SDK 0.3.337 already provides
`Query.initializationResult()`. Plugin SDK pin and package floor remain
0.6.214; dependencies and lockfile resolutions are unchanged. Thread start now
includes the process initialization handshake; live startup timing was not
measured here. Existing host/UI and external Account Pooler requirements remain.

The target's two changes outside the provider are test infrastructure only:
a controlled query gains `initializationResult`, and the recording replay child
answers initialization before user input. This fork's scripted conformance and
calibration queries already expose initialization mocks, and its tests do not
use that SDK recording replay child or the monorepo permission-change fixture.
No SDK repinning or helper backport is needed for this import. Older external
recording replay harnesses must adopt #9114's initialization ordering before
replaying this provider; this is a test-tooling limitation, not a host runtime
requirement.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.


## Folder wording and sandbox transition sync, 2026-12-10

Imported both provider commits after `01e9f92`, oldest first, through
[`0ee4c59`](https://github.com/get-bb/bb/commit/0ee4c596cc8c8a280d62a44acc13c7938c1148b1):

- [`101aad0`](https://github.com/get-bb/bb/commit/101aad051b58e770b9022b6ccc827355e7c9037d)
  (2026-12-09), "Stop calling an agent's folder a "workspace" in UI, CLI and docs (#9152)":
  use folder terminology in sandbox denial messages and environment terminology
  in the provider skill. Existing API fields and identifiers remain unchanged.
- [`0ee4c59`](https://github.com/get-bb/bb/commit/0ee4c596cc8c8a280d62a44acc13c7938c1148b1)
  (2026-12-09), "Restart Claude instead of disabling its sandbox when bb's sandbox turns off (#9147)":
  omit the sandbox flag when BB no longer owns it instead of explicitly disabling
  Claude's sandbox. Restart before the next turn when leaving BB's sandbox,
  preserving session context and user/project/local sandbox settings. Turning
  BB's sandbox on still applies live. Active-turn steers keep the current
  process until the next turn. Include all upstream regression adjustments.

The initial checkout was clean at dispatched HEAD
`8abb5b719c5df121537c66a1cec32a56a06cf858`, with the expected imported baseline
`01e9f924e9b7fa8edca5895c4226a3774193caad`. Target-pinned GitHub provider
history confirms exactly the two dispatched commits, and compare confirms
baseline ancestry. Every provider file from all three exact archives was
compared; the two ordered patches applied cleanly, adapting only the skill path.
The target package remains `0.1.0`; revision increases once from 22 to
`0.1.0-telemetry.23+upstream.0ee4c59`. The full imported baseline is
`0ee4c596cc8c8a280d62a44acc13c7938c1148b1`; its 104 provider files have generator
`digest()` SHA-256
`2c08dcc9931bbe2bde0ceb79854e4493e7f52281d1c3f4b2e27e355ce3d1b8ec`.

### SDK and host compatibility

Neither commit requires a new host API, Plugin SDK, wire protocol, Claude CLI
minimum or runtime dependency. The existing permission-settings and deferred
restart paths support the change; Agent SDK 0.3.337 and Plugin SDK 0.6.214 stay
unchanged. No external host changes need backporting for these provider changes.
Existing host/UI and Account Pooler limitations above remain in effect.
The upstream `failIfUnavailable: false` policy is unchanged: sandbox startup
failure can still fall back on hosts without sandbox support. This import does
not claim to change that policy or validate real CLI sandbox behavior.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.


## State notification and reasoning icon sync, 2026-12-12

Imported both provider commits after `0ee4c59`, oldest first, through
[`ccdc571`](https://github.com/get-bb/bb/commit/ccdc571a67a302cd0970356078cff4542526b744):

- [`38eb1da`](https://github.com/get-bb/bb/commit/38eb1daf1f22cbd65944f01ea0512b8993ec64d2)
  (2026-12-11), "Classify Claude Code and Codex state notifications as noise (#9280)":
  recognize `permission_check_status` and `vcs_state_changed` system events as
  noise instead of recording unhandled events. `code_change_published` remains
  unknown because its PR URL is a real coverage gap. All six upstream regression
  cases are imported; Codex changes belong to its separate provider.
- [`ccdc571`](https://github.com/get-bb/bb/commit/ccdc571a67a302cd0970356078cff4542526b744)
  (2026-12-12), "Experiment: adjust reasoning with a stepped slider (#9474)":
  declare `experimental_icon: "Sparkles"` for Ultracode so supported hosts can
  show it as a separate mode beside the experimental reasoning slider.

The initial checkout was clean at dispatched HEAD
`9a18097ba1a0b178019ee174ac093b55e3c9cc06`, and the imported baseline matched
`0ee4c596cc8c8a280d62a44acc13c7938c1148b1`. Target-pinned GitHub history
confirms exactly these two provider commits; compare confirms the baseline is
the merge base. Every provider file from all three exact archives was compared.
Only the three notification source/test files and `server.ts` changed; both
ordered patches applied without conflicts or replacing fork files wholesale.
The target package remains `0.1.0`; revision increases once from 23 to
`0.1.0-telemetry.24+upstream.ccdc571`. The full imported baseline is
`ccdc571a67a302cd0970356078cff4542526b744`; its 104 provider files have generator
`digest()` SHA-256
`e4b9c70fcd38f6857bdea36cbeabf935b5f42f9d579e6cb2f725e840454c186c`.

### SDK and host compatibility

The Ultracode mode button beside the reasoning slider requires BB's #9474
host/UI changes and the `reasoningSlider` experiment, off by default. The
provider emits the existing `experimental_icon` field with `Sparkles`; SDK
0.6.214 accepts it, while older hosts ignore it for reasoning levels. SDK
0.6.268 documents the new interpretation but is not a provider dependency.
No host-daemon protocol or runtime dependency change is required.

The noise classification requires no new host API, SDK, wire protocol, Claude
CLI minimum or runtime dependency. Plugin SDK pin and package host floor remain
0.6.214, and Agent SDK remains 0.3.337. No dependencies were repinned. The slider
and mode toggle are host features; this standalone provider fully imports its
metadata change without claiming to supply the host UI. Existing host/UI and
external Account Pooler limitations above remain in effect.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.


## Sandbox SDK contract sync, 2026-12-23

Imported all provider changes through
[`63d0c6f`](https://github.com/get-bb/bb/commit/63d0c6fa7882fbbe84488a30f655aa4546f8dabd)
(2026-12-22), "Fix Claude Code and Tasks fork checks with newer SDK and ProseMirror types (#10316)".
Sandbox options now satisfy both `Options["sandbox"]` and `Settings["sandbox"]`;
the sandbox builder returns that shared session contract. Runtime permissions
are unchanged. The Tasks editor changes belong to a separate plugin.

The checkout was clean at dispatched HEAD
`aefa8dde01afb656d9c77316c10aaedecfd857c8`, with imported baseline
`ccdc571a67a302cd0970356078cff4542526b744`. Target-pinned provider history
contains exactly the dispatched commit; GitHub compare confirms baseline
ancestry. Comparing all files in both exact archives confirms only the two
provider type annotations changed, with no new upstream tests. Both changes
were applied without replacing fork files wholesale. The upstream version
remains `0.1.0`; revision increases once from 24 to
`0.1.0-telemetry.25+upstream.63d0c6f`. The full imported baseline is
`63d0c6fa7882fbbe84488a30f655aa4546f8dabd`; its 104 provider files have generator
`digest()` SHA-256
`6e70d95fad9d50061db743309d69fece8cd2a20d2ec10a326aca34ea63482604`.

No new host API, Plugin SDK, wire protocol, Claude CLI minimum or runtime
dependency is required. Agent SDK 0.3.337 and Plugin SDK 0.6.214 remain unchanged;
the intersection accommodates SDK launch/live-update contract differences
without dependency repinning. Existing host/UI and external Account Pooler
requirements remain in effect. The unrelated Tasks/ProseMirror changes are not
a provider dependency.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging, and all fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents, or push were performed.


## Typed usage service and skill sync, 2026-12-26

Adapted both provider commits after `63d0c6f`, oldest first, through
[`7159c57`](https://github.com/get-bb/bb/commit/7159c572170259022409ab3dd72088110c416ef4):

- [`2e124c1`](https://github.com/get-bb/bb/commit/2e124c1a247f6030701690a2e3ecfffb4e3f4389)
  (2026-12-25), "[plugin-next] Add @get-bb/plugin: plugins that provide and use typed services (#10427)":
  separate the typed usage implementation from registration, inject its host and
  provider dependencies, preserve usage aliases, and cancel usage collection
  when the plugin is disposed. Include upstream's daemon native-roots regression.
- [`7159c57`](https://github.com/get-bb/bb/commit/7159c572170259022409ab3dd72088110c416ef4)
  (2026-12-26), "Rewrite skills around clear triggers, short entrypoints and references (#10439)":
  import the skill's settings table and task sections, retaining standalone
  identity, TTL/tooltips, request telemetry, cache lifetime and account notes.

The initial checkout was clean at dispatched HEAD
`2a244c064ee3bacfeda7b1d35ec6f13ac839344f` with the expected imported baseline.
Target-pinned GitHub history and ancestry were checked. Every provider file from
all three exact archives was compared, including the original source checksum.
The first commit changes ten provider files; the second changes only the skill.
Upstream remains `0.1.0`; revision increases once from 25 to
`0.1.0-telemetry.26+upstream.7159c57`. The full target is
`7159c572170259022409ab3dd72088110c416ef4`; its 104 provider files have generator
`digest()` SHA-256
`3ef2ddf9a1b39906622bc5fa62a42504ded745b6a3c8d5a49824410ffdc61f78`.

### Compatibility adaptation and limits

Two approaches were inspected. Direct migration/local vendoring would require
`@get-bb/plugin` 1.0.0-rc.0, SDK 0.6.330 and #10427's matching service-graph
runtime. npm currently serves only a placeholder `@get-bb/plugin` 0.0.0 without
exports; the release candidate and SDK 0.6.330 return 404. The package's core
and host entries import private SDK graph types/contracts, so copying the
package alone cannot make it work on the installed BB 0.52.0 host.

This fork deliberately adapts the provider to the public V1 API instead.
`createUsageSource` has typed dependencies and a typed implementation; its
adapter maps Hosts.get(id), Providers.usage and disposal to existing SDK calls.
Both discoverable `provider-usage.v1.*` RPC aliases and their validated schemas
remain unchanged. The fork's legacy unbranded 404 fallback is retained. The
server retains V1 settings/provider registration (settings already apply live),
the host retains `resolveNativeRoots`, and the app retains the MCP renderer and
TTL content script. Upstream's changed test entrypoints are adapted to the V1
harness; its existing behavioral coverage and the new host regression remain.
No runtime code in the Claude bridge changes in either upstream commit.

This imports provider behavior through the target with a V1 compatibility
adaptation, not the new service-graph architecture. This package does not
publish graph services or participate in graph dependency scheduling/restarts;
consumers must continue using the existing RPC aliases. Graph-only consumers
require a future native migration plus #10427 host support. The monorepo's
host-wide typed services are outside this standalone package. SDK pin and host
floor remain 0.6.214, Agent SDK remains 0.3.337, and no dependency is repinned.
Existing host/UI and external Account Pooler limitations remain in effect.

Provider identity, telemetry, cache-write lifetimes, per-thread TTL/tooltips,
standalone packaging and fork regression tests are preserved. No live Claude
requests, plugin reload, host update, automation creation, worker agents or
push were performed.


## Native plugin API, cold attachments, and MCP sign-in sync, 2026-12-30

Imported all nine provider changes after `7159c57`, oldest first, through
[`dcb8290`](https://github.com/get-bb/bb/commit/dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9):

- [`bc86255`](https://github.com/get-bb/bb/commit/bc862557ef913f1545900763de0d9d9cea38cc85) (2026-12-28),
  "[plugin-next] Move bb's plugins to the imports of @get-bb/plugin (#10526)":
  Move bridge imports to the public plugin package and plain helper names. The native server, host and app entries now replace the previous V1-only adaptation; native roots and usage are services.
- [`80cc97f`](https://github.com/get-bb/bb/commit/80cc97fa148783a7c9c1002bf30d38f8daf6350f) (2026-12-28),
  "Honor prompt history on cold Claude bridge attachments (#10534)":
  Honor providerThreadPrompted on cold attachments: explicitly unprompted IDs without a transcript use sessionId; ordinary/fork transcripts and previously prompted IDs resume. Include all upstream bridge and transcript regressions.
- [`4bc72c4`](https://github.com/get-bb/bb/commit/4bc72c44d0f2b20f8dc0061dfa94e67558c287f3) (2026-12-29),
  "[plugin-next] Provider Usage and Provider Retry ask plugins through their own contract (#10550)":
  Answer the optional Provider Usage list/read hooks using its published shared schemas, retaining both discoverable provider-usage.v1.* aliases and all fork coverage, including disposal cancellation and legacy unbranded 404 errors.
- [`cab9907`](https://github.com/get-bb/bb/commit/cab99076905bdb025b90b63735a9d5fefe89081d) (2026-12-29),
  "[plugin-next] Put bb's UI parts in one stable import (#10561)":
  Use the public root export for sliceUtf16Head. The two provider call sites need no new UI services.
- [`01503c9`](https://github.com/get-bb/bb/commit/01503c907c4cdc085ffb7eb540ff26cca9e8f537) (2026-12-29),
  "[plugin-next] Plain names in the new plugin API (#10566)":
  Use native icon and guidedSignIn fields, export providerBridge, and migrate native-host tests. Keep the supported bb.experimental_providers manifest alias for standalone build CLI compatibility, as detailed below.
- [`56d7f26`](https://github.com/get-bb/bb/commit/56d7f268d9f8ef0c23d4511fdf3882478ebf5810) (2026-12-29),
  "[plugin-next] Test helpers for the new plugin API (#10567)":
  Use the published new API testing entrypoints, including bb-only/testing helpers where upstream does; retain all fork-specific tests.
- [`6c09085`](https://github.com/get-bb/bb/commit/6c09085568a88d82900d133e1920384bc7f335db) (2026-12-29),
  "Let a stop end an ACP thread that is still being set up (#10602)":
  Enable turnSetupOptions and assert stop/nothing-after-result in the canonical Claude conformance suite. The provider needs no ACP runtime changes; the published SDK 0.6.348 harness includes this rule.
- [`5d301dc`](https://github.com/get-bb/bb/commit/5d301dc0e1fd0c85a1916e48741cb2fd59fb7f30) (2026-12-29),
  "Show the MCP sign-in notice only when a sign-in ended (#10676)":
  Persist previously connected MCP server names in the provider data directory; only those servers produce needs-auth warnings. Include all changed upstream sign-in regressions and the new history helper.
- [`dcb8290`](https://github.com/get-bb/bb/commit/dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9) (2026-12-30),
  "[plugin-next] Get bb's own functions from its services (#10706)":
  Adopt upstream's host SDK floor >=0.6.354. This provider imports none of the newly moved Device/Navigate/ThreadsView UI functions; no such host UI implementation is vendored.

The checkout was clean at dispatched HEAD
`751da4a9350e57dca4eeda4e440da85541d82d22`, with the expected imported baseline
`7159c572170259022409ab3dd72088110c416ef4`. GitHub history pinned to the target
matches the nine dispatched commits; compare confirms the baseline is the merge
base. Every provider file from all ten exact archives was compared, and each
ordered changed-file set matches its complete commit file list. Upstream remains
`0.1.0`; revision increases once from 26 to
`0.1.0-telemetry.27+upstream.dcb8290`. The full imported target is
`dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9`. Its 105 provider files have generator
`digest()` SHA-256
`a8bb24c45108cf55e5c484b54ecccb0a504b62560f2edb3d5179298278ac8a2f`.

### SDK, packaging, and host compatibility

This release completes the native service migration previously adapted to V1.
Native services use the fork's `claude-code-telemetry` namespace. Usage hooks
are optional, so the provider runs without Provider Usage. Existing discoverable
RPC aliases keep older usage consumers working; injected service clients retain
cancellation when the plugin is disposed. The app registers the MCP renderer
through Interactions and starts the fork's TTL tooltip content effect through
its lifecycle signal and cleanup. Provider identity, settings, per-request
telemetry, cache-write lifetimes, per-thread TTL and tooltips are preserved.

Build dependencies deliberately advance to the published `@get-bb/plugin`
1.0.0-rc.6, `@get-bb/plugins` 1.0.0-rc.4 and Plugin SDK 0.6.348, pinned exactly
in the manifest and lockfile. npm returns 404 for the target stack's
`@get-bb/plugin` 1.0.0-rc.11 and SDK 0.6.354. The published packages already
export every provider API used here, including UsageSources, plain provider
names, test entrypoints and the new conformance rule; the complete suite and
standalone build verify that compatibility. No private workspace dependency,
SDK graph vendoring, `bb plugin types` repinning or signing setting change occurs.
Agent SDK remains 0.3.337; no new Claude CLI requirement is introduced.

The original import used the target's host SDK floor of 0.6.354, the new bridge
export, and the renamed provider declaration fields. It built on BB 0.52.0 using
`bb.experimental_providers`, which the upstream manifest parser also accepts.
See the compatibility fix below for the current runtime requirements.
Earlier helper/schema backports and their tests remain; no host runtime is
backported. Existing external Account Pooler and host/UI requirements remain.

MCP connection history is scoped to the provider plugin data directory and
keyed by server name. A sign-in that already ended before any connection was
observed stays quiet; an intentional sign-out may still warn, and same-named
servers across projects share history. Failed history writes do not break a
turn. No new wire protocol, setting or Agent SDK dependency is needed for this
provider behavior. The ACP and Codex fixes in the shared commits remain in
their separate providers.

No live Claude requests, plugin reload, host update, automation creation,
additional worker agents or push were performed.

## BB 0.52.1 compatibility, 2026-12-31

The [BB 0.52.1 release](https://github.com/get-bb/bb/releases/tag/desktop-v0.52.1)
ships host SDK 0.6.343. The fork had inherited the 0.6.354 floor from #10706,
which moved UI helpers this provider does not import. Lowering the floor alone
allowed server registration, but model discovery failed because the 0.52.1
launcher resolves the `experimental_providerBridge` export. The host now exports
the same bridge under both names. The provider declaration supplies both forms of
the guided sign-in and Ultracode icon fields, and settings retain the upstream
`live` flag so changes can take effect without restarting the plugin.

The fork now declares BB >=0.52.1 and host SDK >=0.6.343. The newer build and test
dependencies remain in use for the bundled bridge code and test helpers. The
usage hooks apply when the host exposes the matching Provider Usage service.
BB 0.52.1's Provider Usage integration uses the existing V1 RPC aliases.
The upstream baseline stays at `dcb8290`. See [verification](VERIFICATION.md#bb-0521-compatibility-2026-12-31).

## Failure guard and task restart sync, 2027-01-01

Imported all provider changes after `dcb8290` through
[`0212a4a`](https://github.com/get-bb/bb/commit/0212a4a9a0cb16c53b929a17f5d144020bea96de)
(2026-12-31), "Claude Code: let new tool calls and task restarts through the failure guard (#10781)".
A fresh top-level tool call can open a turn after failure, forwarding its tool ID
so a subsequent task can register. A settled task can restart with a different
tool ID. Late text, draining child calls, unforwarded child tasks and same-ID
replays remain suppressed. Both upstream task regressions are included.
Idle timeout, error classification and protocol behavior are unchanged.

The initial checkout was clean at dispatched HEAD
`d3842cfe896e6dff970021b99b333eb082f37385`, with imported baseline
`dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9`. Target-pinned GitHub history
confirms exactly the dispatched provider commit; compare confirms baseline
ancestry. Every provider file from both exact archives was compared, and the
baseline checksum was verified. Only the delta translator, task translator and
task tests changed. All three patches applied without conflicts, preserving
fork modifications. Upstream remains `0.1.0`; revision increases once from 28
to `0.1.0-telemetry.29+upstream.0212a4a`. The full imported baseline is
`0212a4a9a0cb16c53b929a17f5d144020bea96de`; its 105 provider files have generator
`digest()` SHA-256
`03d3ce4be3cbfa951fcd5d99f18726c6b127ed59807f7980283d93634d16df81`.

No new host API, Plugin SDK, wire protocol, Claude CLI minimum or runtime
dependency is required. Dependencies and the BB >=0.52.1 / host SDK >=0.6.343
requirements remain unchanged. The BB 0.52.1 bridge export and provider field
aliases remain intact. Existing host/UI and external Account Pooler limitations
still apply; this import does not provide external host changes.

Provider identity, request telemetry, cache-write lifetime breakdown, per-thread
TTL and tooltips, standalone packaging and all fork regressions are preserved.
No live Claude requests, plugin reload, host update, automation creation,
worker agents or push were performed.
