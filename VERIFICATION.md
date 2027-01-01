# Verification

Verified locally on 2026-11-01 with BB 0.48.1 and Plugin SDK 0.6.104.

- Typecheck: passed.
- Automated suite: 421 passed, 1 opt-in live test skipped.
- Upstream bridge conformance and calibration: passed within the suite.
- Public SDK import scan: passed; no private workspace dependencies.
- Live SDK smoke test: passed separately with Claude Haiku 4.5. It generated
  at least two requests using a fixed printf tool call. The cumulative input,
  output, cache read, and cache write counts exactly matched the final SDK result.
- Server and host artifacts: built successfully.
- Local installation: running as plugin/provider `claude-code-telemetry`.
- Live model discovery: 12 models returned.
- Built-in `provider-claude-code`: still enabled and running from its original
  application bundle directory. No original provider files or settings changed.
- Companion Cache Watch: typecheck and 70 tests passed, including per-request
  metadata, first cache read, Anthropic cost selection, and persistence on reload.
  Built and reloaded only that display plugin.

The live check used the SDK directly without creating a BB thread. A complete
live BB turn and browser interaction have not been exercised with this provider;
protocol, event assembly, registration, and model discovery were checked separately.

The repository is local. No GitHub repository has been created or published.

## Upstream sync, 2026-11-03

Imported the provider changes from upstream commits `9dec2ae`, `cdd1d66`, and
`51d8ddc`. Provider identity and the request telemetry collector are preserved.

- Typecheck: passed with the existing published SDK 0.6.104 dependency.
- Automated suite: 436 passed, 1 opt-in live SDK test skipped.
- Upstream regressions cover real Bash exit codes, description opt-in and
  changes between commands, missing fork sources, and worker memory exhaustion
  without terminating the caller.
- Server and host artifacts: built successfully.
- Built host smoke check: ran the actual `dist/host.js` in a fork worker against
  a temporary transcript; checkpoint fork succeeded, later messages were
  excluded, and stdout remained clean.
- Request telemetry regressions remain in the passing suite.

Upstream's command description field requires a BB host supporting SDK
0.6.117. That SDK version was not yet available on npm during verification;
the BB 0.48.1 / SDK 0.6.104 host ignores the field. Description tests verify
the emitted provider deltas, rather than claiming that the old assembler
preserves the new field. See UPSTREAM.md for the compatibility detail.

The initial sync verification did not reload the installed plugin or use live
Claude requests. The subsequent live check is recorded below.

## Live BB check after reload, 2026-11-03

Reloaded only `claude-code-telemetry` successfully on BB 0.48.1 / SDK 0.6.104.
Used Claude Haiku 4.5 through the installed provider in BB, not the SDK directly.

- Test thread `thr_fex2yxp9jr`: two completed turns. The first ran a fixed
  `printf`; the second recalled the first turn's marker and ran an intentional
  exit-23 command. BB persisted command exit codes 0 and 23 correctly.
- Event history contains four distinct main-agent request IDs and two marked
  aggregate remainders. Each usage report follows its telemetry metadata;
  counts match, request IDs are not duplicated, and report sums match the
  cumulative totals, including cache reads and writes.
- Fork `thr_cvuvpaciyu`: forked at the second turn's checkpoint, created a new
  native Claude session, and completed a live response recalling both the
  original marker and exit code 23 without tools.
- Both provider plugins remain running; telemetry plugin handler error count
  was zero after the check. The original provider was not reloaded.

Prompts, persisted event logs, and the checked summary are saved in the parent
BB thread's storage under `live-provider-check/`. Command-description display
remains unavailable on the old host as documented above.

## Upstream sync, 2026-11-05

Checked the official provider history after `51d8ddc` and imported all three
new provider commits through `6d5597d`:

- `d060de8`: report Max 20x as Ultra and normalize plan metadata.
- `5c5d3e5`: settle background tasks when the Claude SDK stream ends, including
  when an SDK process exits after the foreground turn has completed.
- `6d5597d`: update provider dependencies and their lockfile. Installed versions
  include Claude Agent SDK 0.3.318, MCP SDK 1.32.2, and Zod 4.6.7.

The provider changes from the background-task commit are included. Its core
runtime and daemon changes require updating BB itself. The standalone SDK pin
remains 0.6.104 for compatibility with the installed BB 0.48.1 host.

- Typecheck: passed.
- Automated suite: 438 passed, 1 opt-in live SDK test skipped. This includes
  the upstream SDK-stream termination regression and a Max 20x/Ultra check.
- Request telemetry regressions: passed; collector and its dedicated tests
  are unchanged by the sync.
- Server and host artifacts: built successfully.
- npm install audit: zero reported vulnerabilities.

This sync did not reload the installed plugin or make live Claude requests.

## Cache write lifetime metadata, 2026-11-05

Usage extension events now preserve the SDK's 5-minute and 1-hour write counts
as `cacheWriteBreakdown`, separately from standard BB token counters and TTL.
Missing and inconsistent splits remain explicitly unknown. Final aggregate
remainders subtract lifetime counts only when they can be attributed safely.

- Typecheck: passed.
- Automated suite: 446 passed, 1 opt-in live SDK test skipped.
- Regressions cover mixed write lifetimes, repeated blocks, missing and partial
  splits, inconsistent sums, explicit zero writes, aggregate subtraction,
  turn resets, interruptions, and backward-compatible metadata parsing.
- Metadata survives JSON serialization and the real delta assembler.

The Cache Watch cost calculation has not been changed to consume this field.
No live Claude requests were used, and the installed plugin was not reloaded
for this metadata change.

## Per-session cache TTL selection, 2026-11-05

Every discovered model and selected-only alias now declares the
`promptCacheTtl` select option: `auto`, `5m`, or `1h`. BB's existing model picker
renders it when creating a thread. Canonical session selections are validated
and forwarded as a session-scoped Claude SDK setting; no global plugin setting
or fabricated TTL telemetry is used. Changing the option restarts Claude before
the next turn with the same native conversation. Automatic removes the override.

- Typecheck: passed.
- Automated suite: 459 passed, 1 opt-in live SDK test skipped. Coverage includes
  model and alias declarations, invalid values, default versus omitted turn
  options, SDK launch settings, cold resume, fork, and changes back to Automatic.
- Server and host artifacts: built successfully.
- Reloaded `claude-code-telemetry` successfully on BB 0.48.1 / SDK 0.6.104.
- The live model catalog advertises all three choices for the discovered models.
- Browser check: opened the new-thread composer for this project, selected
  Claude Code Telemetry, and verified the Prompt cache TTL radio group. Selected
  5 minutes, 1 hour, then Automatic and verified each checked state. A screenshot
  is saved in the BB thread's storage at `session-ttl-check/new-thread-picker.jpg`.
  The browser session was closed without submitting a prompt or creating a thread.

No live Claude inference was used for this option change. The installed Claude
Code 2.1.318 supports the setting; it requires Claude Code 2.1.242 or later.

## Upstream sync, 2026-11-09

Imported all three provider changes after `6d5597d`, through `ac2829b`:

- `5538a27`: list native user skills only from the resolved Claude profile.
- `f51e6b0`: obtain account health and subscription limits from Claude Code,
  preserve profile-specific account UUIDs, and resolve relative fork config
  directories against the session working directory.
- `ac2829b`: opt into the host's experimental guided sign-in flow.

The provider identity, per-request usage extension, cache-write lifetime
breakdown, and per-thread prompt cache TTL remain specific to this fork.
The existing Ultra regression now uses Claude Code's reported account format.
The pinned BB SDK 0.6.104 is unchanged; the newer guided sign-in declaration
uses an object spread so it can be passed to supporting hosts with older types.

- Typecheck: passed.
- Automated suite: 462 passed, 1 opt-in live SDK test skipped (31 files passed,
  1 skipped), including account-profile, signed-out, plan-limit, session-fork,
  bridge conformance, request telemetry, and native-root coverage.
- Server and host artifacts: built successfully. BB reported the existing SDK
  pin differs from its SDK 0.6.132; no dependency update was made.
- Both source comparison patches were regenerated against `ac2829b` and
  verified by applying them to disposable upstream copies and checking their
  resulting contents.

No live Claude requests were made and the installed plugin was not reloaded.

## Upstream sync, 2026-11-10

Imported the sole provider change after `ac2829b` through
`0509f46aae61a5b30afac23551b084b0f28b6d4f` (2026-11-09): type-aware
promise linting. Compared all provider files from both exact commit archives;
only the package lint script changed. Upstream package version remains 0.1.0;
this release increments the fork to `0.1.0-telemetry.3+upstream.0509f46`.
The new source checksum was computed with the comparison generator's `digest()`
over every provider file from the target archive.

- Typecheck: passed (`npm run typecheck`, also run by the lint command).
- Type-aware lint: passed using the five upstream rules and locally installed
  Oxlint 1.93.0 / oxlint-tsgolint 7.0.2006. A temporary TypeScript probe with an
  unawaited typed `node:fs/promises` call failed with `no-floating-promises` as
  expected; the probe was removed before the final lint pass.
- Automated suite: 462 passed, 1 opt-in live SDK test skipped (31 files passed,
  1 skipped). Existing conformance, telemetry, cache-lifetime and TTL coverage
  remains in the suite; this import changes no runtime or test files.
- Server and host artifacts: built successfully. BB reported the existing SDK
  0.6.104 pin differs from its SDK 0.6.132; the pin was preserved.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verified patch application and every resulting file.
- `git diff --check`: passed.
- npm dependency audit: zero reported vulnerabilities. Only development lint
  dependencies were added; no runtime dependencies changed.

No new host or SDK requirement is introduced. Existing Bash-description and
guided sign-in host limitations remain documented in UPSTREAM.md. The lint
command runs typecheck first, replacing upstream's Turbo dependency, and uses a
local configuration instead of the monorepo root. Lint tooling requires Node
22.12 or newer on Node 22; verification used Node 24.17.0.

No live Claude requests were made, and the installed plugin was not reloaded.

## Steer and pooled model sync, 2026-11-10

Imported all provider changes after `0509f46` through
`8b232325543ae66d4374a71ee4d05838ad5cd793`, in commit order:
`bb8c2af` (keep queued steers in their accepted BB turn), then `8b23232`
(discover pooled account models with the request's environment). Both commits
are dated 2026-11-10. Exact archives were compared at baseline, intermediate,
and target; applying the ordered provider patches to the exact old provider
reproduced every target provider file. The generator's `digest()` over all
provider files in the exact target archive produced the pinned source checksum.

Upstream package version remains `0.1.0`; the fork revision increases once to
`0.1.0-telemetry.4+upstream.8b23232`. Both root lockfile versions agree.
Upstream's new bridge tests use this fork's `claude-code-telemetry` identity.
Existing telemetry, cache-write lifetime, TTL, and standalone packaging code
and regression coverage are retained.

- `npm run typecheck`: passed.
- `npm test`: 470 passed, 1 opt-in live SDK test skipped (32 files passed,
  1 skipped). Includes three steer-completion regressions, per-environment
  model discovery/memoization, paginated HTTP catalogs, effort mapping, alias
  retention, HTTP 404 fallback, and failures for empty catalogs and HTTP 503.
  Existing bridge conformance, request telemetry, cache-lifetime, and TTL tests
  remain in the passing suite.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server and host artifacts. The existing SDK
  0.6.104 pin differs from this BB's SDK 0.6.132; the pin was preserved.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verified application and every resulting file.
- `git diff --check`: passed.

No new host protocol or SDK dependency is needed. SDK 0.6.104 already exports
`modelListParamsSchema` including `envVars`, and the installed Agent SDK types
support the imported code. The pooled catalog needs the external Account Pooler
route `/claude/v1/models` and `BB_CLAUDE_MODELS_URL` from upstream `8b23232`.
This integration imports the provider portion only. Missing URL/token and older
pools returning HTTP 404 retain CLI discovery. Steer tracking requires CLI
consumption reports for the new behavior; older CLIs without
`user_message_uuids` keep legacy turn completion. Existing Bash-description
and guided sign-in host limitations remain documented in UPSTREAM.md.

No live Claude requests were made, and the installed plugin was not reloaded.
No changes were pushed.

## Cache TTL price labels, 2026-11-10

Release `0.1.0-telemetry.5+upstream.8b23232` adds API cache write price
multipliers directly to the existing TTL labels: `5 minutes (write: 1.25× input)`
and `1 hour (write: 2× input)`. The option description identifies the input
token price as the reference. TTL values, defaults, and behavior are unchanged.
The multipliers and supported 5-minute/1-hour lifetimes were checked against
[Anthropic's prompt caching documentation](https://platform.claude.com/docs/en/build-with-claude/prompt-caching#pricing).

- `npm run typecheck`: passed.
- `npm test`: 470 passed, 1 opt-in live SDK test skipped.
- `npm run build`: passed for server and host artifacts; existing SDK pin retained.
- Installed source confirmed as this checkout, then only
  `claude-code-telemetry` reloaded. `bb plugin list --json` reports the new
  version, enabled, running, and zero handler errors.
- Comparison patches regenerated; generator `--check` and `git diff --check`
  passed.

No live Claude requests or browser UI checks were made for this label change.

## Compact cache TTL labels, 2026-11-10

Release `0.1.0-telemetry.6+upstream.8b23232` shortens the labels to
`5m · ×1.25` and `1h · ×2`, and the shared description to
`API cache writes: × input price.` This is a text-only change.

- Typecheck and server/host build: passed; existing SDK pin retained.
- Installed source confirmed as this checkout, then only
  `claude-code-telemetry` reloaded. Plugin inventory confirms the new version,
  enabled, running, and zero handler errors.
- Comparison patches regenerated; generator `--check` and `git diff --check`
  passed.

The earlier passing 470-test suite was not rerun for this text-only revision.
No live Claude requests or browser UI checks were made.

## Cache TTL button tooltips, 2026-11-10

Release `0.1.0-telemetry.7+upstream.8b23232` moves the price explanation from
the select option's shared description to each explicit TTL value's description:
`API cache writes: 1.25× input price.` and `API cache writes: 2× input price.`
The compact labels remain unchanged. BB's model picker source uses each item's
description for the button's native `title` tooltip; the shared select description
is not rendered there.

- Typecheck and server/host build: passed; existing SDK pin retained.
- Installed source confirmed as this checkout, then only
  `claude-code-telemetry` reloaded. Plugin inventory confirms the new version,
  enabled, running, and zero handler errors.
- Comparison patches regenerated; generator `--check` and `git diff --check`
  passed.

The earlier passing 470-test suite was not rerun for this text-only revision.
Tooltip wiring was checked in BB's local source, without a live browser check
or a Claude request.

## Cache tooltip hover activation, 2026-11-10

Release `0.1.0-telemetry.8+upstream.8b23232` replaces native browser tooltip
activation for the two explicit TTL price buttons with a small frontend content
script. Before the change, live DOM inspection and pointer events confirmed
that direct entry into `1h` reached the correct button with the correct title.
This alone did not validate native tooltip appearance; the reported difference
between direct entry and entry from `5m` is handled by removing that dependency.

The script listens for pointer entry and keyboard focus, displays an accessible
tooltip after 300 ms, suppresses the active native title to avoid duplicates,
and restores attributes when the hint closes. It only targets these two price
buttons in the Prompt cache TTL group. Escape, exit, scroll, resize, window blur,
menu removal, and plugin disposal clear pending/visible hints and restore the
original attributes. Positioning stays inside the viewport, with the hint above
the button when space allows. The frontend uses the existing SDK 0.6.104
content-script API; no SDK repin or runtime dependency was added. JSDOM 26.1.0
is a development dependency for DOM behavior/lifecycle regression coverage.

- Typecheck and type-aware lint: passed.
- `npm test`: 484 passed, 1 opt-in live SDK test skipped. Fourteen new DOM
  regressions cover direct entry with no previous hover, adjacent entry,
  pending-hint cancellation, repeated entry, child elements, focus/Escape,
  menu removal, abort/remount cleanup, scope, and viewport changes.
- Server, host, and new frontend artifacts built successfully. Installed source
  confirmed as this checkout, then only `claude-code-telemetry` reloaded.
  Plugin inventory reports the new version, enabled, running, zero handler
  errors, and a compatible frontend bundle using only `pluginSdkApp`.
- Live BB desktop browser check: actual pointer movement directly down into
  `1h` displayed the hour-price tooltip without visiting `5m`; captured and
  visually inspected the result. Moving horizontally from `5m` to `1h`
  correctly replaced the price hint. Leaving above and reentering `1h`
  again displayed the correct hint. No model prompt was sent or thread started.
- Both comparison patches regenerated; the production comparison now includes
  the new `app.ts` entry. Generator `--check` and `git diff --check`: passed.

## Release version, 2026-11-11

Raised the package version to `0.1.0-telemetry.9+upstream.8b23232` for the cache
price labels and reliable hover tooltips. Both root lockfile versions and the
README/versioning documentation agree. The upstream baseline is unchanged.

- `npm run build`: passed for server, host, and frontend artifacts.
- Asserted that the package, both lockfile versions, and all three artifact
  metadata versions equal the release version.
- Comparison patches regenerated; generator `--check` and `git diff --check`:
  passed.

No runtime code changed after the preceding successful typecheck, lint,
484-test suite, and live hover checks, so those checks were not repeated.
The installed plugin was not reloaded for this version-only step.

## Task-notification steer sync, 2026-11-11

Imported all provider changes after `8b232325543ae66d4374a71ee4d05838ad5cd793`
through `4983aef4b62468a719cbe1ccf344c26aeea883b8` (2026-11-11),
"Hold a steered Claude Code turn open through task-notification results (#7396)".
The baseline is an ancestor of the target. Compared every provider file in
both exact archives: only `src/delta-translation.ts` and the bridge regression
file changed. Their upstream patches were applied without replacing fork files.
The source checksum uses the generator's `digest()` over all target provider
files. Upstream package version is `0.1.0`; the fork revision increases once
from 9 to `0.1.0-telemetry.10+upstream.4983aef`.

- The new upstream regression failed before the runtime fix, reproducing the
  premature turn completion, and passes in the full suite after the fix.
- `npm run typecheck`: passed.
- `npm test`: 485 passed, 1 opt-in live SDK test skipped (33 files passed,
  1 skipped). Includes the imported task-notification regression and retained
  bridge, telemetry, cache-lifetime, TTL, and tooltip coverage.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend artifacts on BB 0.49.0.
  The existing SDK 0.6.104 pin differs from the host SDK 0.6.132; it is retained.
- Package version, both root lockfile versions, and all three artifact
  `pluginVersion` fields agree; artifact provider identity is unchanged.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies application and every resulting file.
- `git diff --check`: passed.

No new host, SDK, wire protocol, or runtime dependency is required. The new
behavior depends on CLI prompt-consumption reports; CLIs that never report
`user_message_uuids` retain legacy completion behavior. Existing host limitations
for Bash descriptions and guided sign-in and external pooled catalog requirements
remain as documented in UPSTREAM.md. Upstream's separate failed-turn-with-pending-
steer limitation remains: such a turn can later finish as completed.

No live Claude requests were made. The installed plugin was not reloaded,
no automation was created, and no changes were pushed.

## Session, permission, MCP probe, and skill sync, 2026-11-17

Imported `399434f`, `29c6888`, `583b443`, and `9a261b5`, oldest first, through
`9a261b58e9e59f73701ff9f32ec90672901ce550`. Initial checkout was clean at the
pinned `9abaf58c3badd95337c8733d30bc11aeedbb87a1`, with the expected imported
baseline `4983aef4b62468a719cbe1ccf344c26aeea883b8`. GitHub confirms baseline
ancestry and the complete ordered provider history through the target.

Every provider file from all five exact archives was compared; each change
matches the corresponding commit's provider file list. Patches were applied
in order with the test provider ID adapted to `claude-code-telemetry`, without
replacing fork files. Upstream package version remains `0.1.0`; the release is
`0.1.0-telemetry.11+upstream.9a261b5`. The source checksum uses the comparison
generator's `digest()` over every target provider file.

- `npm run typecheck`: passed.
- `npm test`: 491 passed, 1 opt-in live SDK test skipped (34 files passed,
  1 skipped). Includes startup-failure identity, empty hook-denial reason,
  three MCP isolation/managed-policy cases, and embedded/trailing skill
  regressions. Existing telemetry, cache-lifetime, TTL, tooltip, and bridge
  coverage is retained.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend artifacts on BB 0.49.0.
  The existing SDK 0.6.104 pin differs from the host SDK 0.6.132; it is retained.
- Package version, both root lockfile versions, and all three artifact
  `pluginVersion` fields agree; artifact plugin identity is unchanged.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies patch application and every resulting file.
- `git diff --check`: passed.

No new host, SDK, wire protocol, CLI upgrade, or dependency is required.
Agent SDK 0.3.318 supports strict MCP configuration. Enterprise managed MCP
configuration retains policy-selected servers, since the CLI rejects combining
it with strict MCP configuration. Existing host and pooled catalog limitations
remain documented in UPSTREAM.md. This change prevents new empty denial
messages but does not repair previously damaged transcripts.

No live Claude requests were made. The installed plugin was not reloaded,
no automation was created, and no changes were pushed.

## Account, unanswered interaction, withdrawal, text, and environment sync, 2026-11-19

Imported `a55b383`, `bc674ed`, `6b779c8`, `343b5e8`, and `d9bcc98`, oldest
first, through `d9bcc98cac2b924e4c667e435d721a602e63e4c4`. Before editing, the
checkout was clean at the dispatched HEAD
`da6d3c6ef4bcd7a599f452e200468903c1fd54e1`, and `UPSTREAM_COMMIT` matched
`9a261b58e9e59f73701ff9f32ec90672901ce550`. GitHub confirmed ancestry and the
complete ordered provider history. Every provider file from all six exact
archives was compared; changed file sets match each commit's provider file
list. All ordered provider patches applied without replacing fork files.

The target package version remains `0.1.0`; the release increments the fork
revision once to `0.1.0-telemetry.12+upstream.d9bcc98`. The pinned checksum is
the generator's `digest()` over all 97 provider files from the exact target
archive. README and plugin overview baseline links are updated.

- `npm run typecheck`: passed.
- `npm test`: 511 passed, 1 opt-in live SDK test skipped (35 files passed,
  1 skipped). The upstream account downgrade, failure-denial, withdrawal,
  and environment-aware command memoization regressions are included.
  Additional standalone coverage checks inherited/contributed env filtering,
  Windows case-insensitive overrides (simulated), optional sessionless env
  validation, actual child-process env and PATH/version probes, profile/email
  attribution and Ultra preservation, warning deltas for failed questions,
  and emoji boundaries in command metadata and fallback question headers.
  Existing bridge conformance, telemetry, cache-lifetime, TTL, tooltip, and
  public SDK import coverage remains in the passing suite.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend artifacts on BB 0.49.0.
  Build reports SDK pin 0.6.104 versus host SDK 0.6.132; the pin is retained.
- Package version, both root lockfile versions, and all three artifact
  `pluginVersion` fields agree. Every artifact retains plugin identity
  `claude-code-telemetry`.
- Both source comparison patches regenerated against the exact target archive;
  generator `--check` verifies application and every resulting file.
- `git diff --check`: passed.

SDK 0.6.163 is not published to npm on this import date (version lookup returns
404; latest is 0.6.157). Instead of repinning to unavailable or host-incompatible
SDK APIs, the required small upstream helpers are backported with existing
public SDK process primitives. The profile read in health also follows its
explicit env rather than the upstream leftover `process.env`. No runtime or
development dependencies changed.

Provider-side import is complete. Host-side approval withdrawal needs upstream
#7797 runtime/daemon/server/projection support (host-daemon protocol >=269).
Contributed env on sessionless health/installation/command discovery needs
upstream #7722 host support (protocol >=270). Older requests are accepted;
older hosts cannot supply those new host-side behaviors. Upstream #7796's
provider-boundary JSON serialization also requires its BB runtime update.
The local safe cuts work independently. Existing Bash-description, guided
sign-in, and pooled catalog requirements remain documented in UPSTREAM.md.
No live Windows console validation was performed; only its environment merge
branch was simulated in automated tests.

No live Claude requests were made. The installed plugin was not reloaded,
no automation or worker agent was created, and no changes were pushed.

The staged diff check additionally caught a trailing blank line in each of two
new helper files (untracked files were absent from the earlier working-tree
diff check). The initial integration commit had already been created because
the shell sequence did not stop on that check's failure. Both blank lines were
removed, patches regenerated, and the staged diff and patch checks rerun before
a separate correction commit, without amending history or bumping the release
again. This correction changes only whitespace and these verification notes;
the passing runtime checks above remain applicable.

## Blocking notice and HTTP error sync, 2026-11-21

Before editing, the checkout was clean at dispatched HEAD
`359f1244cea52284b968fe88648e0629b7fe7b30`, and `UPSTREAM_COMMIT` matched
`d9bcc98cac2b924e4c667e435d721a602e63e4c4`. GitHub confirms ancestry and exactly
the dispatched two provider commits through the target. Compared every
provider file from all three exact archives and applied `4d2cbc7` followed by
`bce7015`, adapting the HTTP error import to the standalone compatibility file.
No fork files were replaced wholesale. The target upstream package version is
`0.1.0`; the release increments once to
`0.1.0-telemetry.13+upstream.bce7015`. Baseline links, full imported SHA, and
source checksum over all 98 target provider files are updated.

- `npm run typecheck`: passed.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm test`: 523 passed, 1 opt-in live SDK test skipped (37 files passed,
  1 skipped). Includes the unchanged upstream blocking-notice regressions,
  branded and legacy missing-host usage paths, cross-copy HTTP error branding,
  error metadata, and retained bridge, telemetry, cache-lifetime, TTL, tooltip,
  SDK compatibility, and public SDK import coverage.
- `npm run build`: passed for server, host, and frontend artifacts. Build
  reports SDK pin 0.6.104 versus the installed host's SDK 0.6.157; the pin is
  deliberately retained. No dependencies were changed or repinned.
- Package version, both root lockfile versions, and all three artifact
  `pluginVersion` fields agree. Artifact plugin IDs remain
  `claude-code-telemetry`.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies application and every resulting file.
- Working-tree and staged `git diff --check`: passed.

The exact target HTTP error class is backported with its global symbol brand
rather than requiring SDK 0.6.167. Newer hosts' branded errors are recognized;
older hosts retain the prior unbranded `Error.status === 404` fallback. This
compatibility deviation from upstream's strict check is deliberate and tested.
The blocking-notice fix uses existing host delta APIs. Broader #7875 failure
logs and CLI envelopes require the BB core update; host-worker log forwarding
also requires matching daemon protocol >=273. Those core changes are outside
this provider import. Existing host limitations remain in UPSTREAM.md.

No live Claude requests, live host-log validation, plugin reload, automation
creation, additional worker agents, or push occurred. The opt-in live SDK test
was not enabled. The local integration commit uses per-command disabled
signing, without changing persistent Git settings.

## Per-session writable folder sync, 2026-11-22

Before editing, the checkout was clean at dispatched HEAD
`1c9429cbaee549653717673e331be1077db8d3e4`, and `UPSTREAM_COMMIT` matched
`bce7015f188b8b150a65abb9c3e9d31cb756f4d1`. GitHub history pinned to the
resolved default-branch HEAD contains exactly the dispatched provider commit
through `796cdcc0f4bf8a55e23664035c54e8db6fe9d272`; the compare API confirms
baseline ancestry. Comparing all 98 provider files from both exact archives
finds only the session-options implementation and bridge tests changed.
Both provider changes are imported, retaining the fork additions. The target
package version is `0.1.0`; the fork revision increases once from 13 to
`0.1.0-telemetry.14+upstream.796cdcc`. Baseline links, import notes, and the
source checksum using the generator's `digest()` are updated.

Initial typecheck, tests, and lint failed because ambiguous upstream test hunks
placed temporary-directory setup and cleanup in neighboring fork tests.
Those hunks were moved to the matching start/resume root tests, and all checks
below were rerun successfully after that correction.

- `npm run typecheck`: passed.
- `npm test`: 523 passed, 1 opt-in live SDK test skipped (37 files passed,
  1 skipped). Includes all updated upstream bridge regressions using existing
  temporary directories, the nonexistent lock-file root exclusion from
  `additionalDirectories` while retained in sandbox `allowWrite`, and existing
  start/resume/permission-update coverage. Fork telemetry, cache-lifetime,
  TTL, tooltips, bridge conformance, and SDK compatibility tests are retained.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend artifacts. The build
  reports the existing SDK pin 0.6.104 versus host SDK 0.6.157; no dependencies
  were repinned. The change uses no new SDK APIs.
- Package version and both root lockfile versions agree. All three generated
  artifact metadata files have that version and ID `claude-code-telemetry`.
- Both comparison patches regenerated against the exact target provider
  archive; generator `--check` verifies application and every resulting file.
- Working-tree and staged `git diff --check`: passed.

The provider-side target is fully imported. BB core's per-thread storage
isolation, per-session write roots, and linked-worktree packed-ref grants
require the matching #7994 server/runtime/host-workspace/daemon update
(host-daemon protocol >=277). Older hosts keep supplying their old roots.
The existing provider wire key is unchanged. Upstream SDK metadata 0.6.179
is not a new requirement for these two provider files. Linux sandboxes discard
nonexistent write paths, so upstream's lock-file ref-cleanup fix remains
limited there; macOS supports these file grants. Existing host limitations
remain documented in UPSTREAM.md.

No live Claude requests, sandbox validation on macOS or Linux, plugin reload,
automation creation, worker agents, or push occurred. The live SDK test was
not enabled. The local integration commit uses per-command disabled signing,
without changing persistent Git settings.

## Project and environment writable folder sync, 2026-11-24

Imported the complete provider change after `796cdcc` through
`891ceb1bbfb28c36dd1fb51fbdaab800581c44d8` (#8007). GitHub history contains
exactly one provider commit in this interval, and compare confirms baseline
ancestry. All 98 provider files from the exact baseline and target archives
were compared: only `bridge.ts` and `bridge.test.ts` changed. The ordered patch
was applied to the fork, preserving its telemetry and other additions.
The target upstream version is `0.1.0`; the fork revision increases once from
14 to `0.1.0-telemetry.15+upstream.891ceb1`. The exact source checksum,
baseline links, and import notes are updated.

- `npm run typecheck`: passed.
- `npm test`: 524 passed, 1 opt-in live SDK test skipped (37 files passed,
  1 skipped). Includes the upstream writable-folder removal regression and
  adjusted context-probe and additive permission-update assertions. Existing
  fork telemetry, cache lifetime, TTL, tooltips, conformance, and compatibility
  coverage remains in the suite.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend artifacts using
  BB 0.50.1. The existing SDK-pin warning reports plugin SDK 0.6.104 versus
  host SDK 0.6.157. No dependencies were repinned.
- Package version and both root lockfile versions agree. All three generated
  artifact metadata files contain that version and `claude-code-telemetry` ID.
- Both comparison patches regenerated against the exact target provider
  archive. Generator `--check` verifies patch freshness, application, and every
  resulting file; working-tree and staged `git diff --check` passed.

The provider-side target is fully imported. Removing a workspace write root
marks the resident session for reconstruction before the next turn; adding
roots retains live permission updates. No new SDK API, Claude CLI, or Agent
SDK dependency is required. Project folder management, environment-provider
`additionalPaths`, and merging those roots before each turn require the
matching #8007 BB core changes and host-daemon protocol 278. Upstream SDK
0.6.187's environment-provider API is not an agent-provider requirement.
Older hosts must supply a reduced root list to trigger removal handling;
this standalone plugin cannot add the BB folder-management features itself.
Existing host and Linux sandbox limitations remain in UPSTREAM.md.

No live Claude requests, live sandbox checks, plugin reload, automation
creation, additional worker agents, or push occurred. The live SDK test was
not enabled. The integration commit uses per-command disabled signing without
changing persistent Git settings.

## Image-read preview sync, 2026-11-25

Before editing, the checkout was clean at dispatched HEAD
`477cdd34e048ee91ad8194609f8ab56ee0f46f9d`, and `UPSTREAM_COMMIT` matched
`891ceb1bbfb28c36dd1fb51fbdaab800581c44d8`. GitHub confirms baseline ancestry
and exactly one provider commit through target
`12eedb7562bd172fd69f86e25a28c1b6e456776d` (#8081). The history query was pinned
to default-branch HEAD `fb045a046653cc127656ca3c7243d44ae4c94f3f`.
Comparing all 98 provider files from both exact archives finds only the delta
translator, its tool-call test, and schemas changed. The first import hunk was
adapted around the fork's request telemetry import; no fork file was replaced.
The target upstream package version remains `0.1.0`; the fork revision increases
once from 15 to `0.1.0-telemetry.16+upstream.12eedb7`. Both root lockfile versions,
baseline links, and the generator's exact source checksum are updated.

- `npm run typecheck`: passed with the pinned SDK 0.6.104.
- `npm test`: 528 passed, 1 opt-in live SDK test skipped (37 files passed,
  1 skipped). Includes all four upstream image-read regressions: image-only,
  mixed image/text, text at an image path, and a failed image read. Each asserts
  deferred opening and exactly one start/completion pair; image views have no
  presentation label. Existing fork telemetry, cache lifetime, TTL, tooltips,
  conformance, and compatibility tests remain in the passing suite.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend on BB 0.50.1. The build
  warns that the plugin pins SDK 0.6.104 while the host uses SDK 0.6.157; no
  dependency was repinned. All three artifact metadata files retain the correct
  provider identity and agree with the package and lockfile version.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application, and every resulting file.
- Working-tree and staged `git diff --check`: passed.

The complete provider-side change uses existing `imageView` and delta APIs;
upstream SDK 0.6.197 ships ACP-kit changes and is not required here. Successful
absolute image-path reads with an image content block settle once as an
unlabelled `imageView`. Failed and text-only reads remain `fileRead`. No pending
image row is shown while the tool runs. Consistent default titles and Eye icons
for unlabelled image views require the matching #8081 BB thread-view update;
this standalone plugin cannot supply that host rendering update. ACP and Codex
changes are outside this package. Existing host limitations remain documented
in UPSTREAM.md.

No live Claude requests, live preview rendering checks, plugin reload,
automation creation, additional worker agents, or push occurred. The opt-in
live SDK test was not enabled. The local integration commit uses per-command
disabled signing without changing persistent Git settings.

## Individual background task stop sync, 2026-11-26

Before editing, the checkout was clean at dispatched HEAD
`2f36e487c82f197823b0aa60c7fcedb43ee0ae30`, and `UPSTREAM_COMMIT` matched
`12eedb7562bd172fd69f86e25a28c1b6e456776d`. GitHub history pinned to resolved
default-branch HEAD `b0ddaad731565d7e4de68d824120d802fc78f7d5` confirms exactly
one provider commit through `f7c4bde6d0fd60dae653bb5323535c3b749bfced` (#8158).
Compare confirms baseline ancestry. All 98 provider files from both exact
archives were compared, identifying six changed files. The exact archive patch
applied to the fork without replacing files; the new request schema was adapted
for the retained SDK pin, and capability assertions inspect raw outgoing deltas.
The target package version remains `0.1.0`; the release increments once from
16 to `0.1.0-telemetry.17+upstream.f7c4bde`. Both root lockfile versions, baseline
links, full imported SHA, and generator source checksum are updated.

The first typecheck exposed the pinned SDK test-event type's missing
`stoppable` property. The upstream capability assertions were moved to raw
outgoing deltas, which also avoids the old assembler silently dropping the
field. All final checks below passed after that adaptation.

- `npm run typecheck`: passed with pinned Plugin SDK 0.6.104.
- `npm test`: 531 passed, 1 opt-in live SDK test skipped (37 files passed,
  1 skipped). Includes both upstream regressions for individual task stopping
  and unsettled-only capability advertisement, plus missing-session rejection
  and local schema validation. Existing telemetry, cache-lifetime, TTL,
  tooltip, conformance, and compatibility coverage remains in the suite.
- `npm run lint:type-aware`: passed, including its typecheck prerequisite.
- `npm run build`: passed for server, host, and frontend. The existing warning
  reports plugin SDK 0.6.104 versus host SDK 0.6.157; no dependencies were
  repinned. All three artifact metadata versions and identities agree with
  the package and both root lockfile versions.
- Both comparison patches regenerated against the exact target provider
  archive; generator `--check` verifies freshness, application, and every
  resulting file. Working-tree and staged `git diff --check` passed.

The complete provider-side target is imported. The exact new request schema
is backported locally; `stoppable` is emitted on the existing delta wire path.
Claude Agent SDK 0.3.318 already supports `query.stopTask`. The matching #8158
BB core changes and host-daemon protocol >=285 are required for the banner,
CLI, public SDK, and runtime stop routing. Older hosts cannot acquire those
features from this plugin alone and may drop the capability field. Timeline,
dangling-task reconciliation, and Codex changes remain outside this package.
Existing host limitations are documented in UPSTREAM.md.

No live Claude requests, live stop-path validation, plugin reload, automation
creation, additional worker agents, or push occurred. The opt-in live SDK test
was not enabled. The integration commit uses per-command disabled signing
without changing persistent Git settings.

## MCP, fork, usage, and context sync, 2026-12-02

Before editing, the checkout was clean at dispatched HEAD
`1664b0af67d2616acd367d0b8898d3e81b62e4b0`, and `UPSTREAM_COMMIT` matched
`f7c4bde6d0fd60dae653bb5323535c3b749bfced`. GitHub history pinned to target
`4dcced5e6fdaf64ad5aa792c5131b120bae0dca0` confirms the six dispatched provider
commits in order; compare confirms baseline ancestry. Every provider file from
all seven exact archives was compared, with changed-file sets matching GitHub.
All six provider changes and their regressions are imported. The release bumps
once from revision 17 to `0.1.0-telemetry.18+upstream.4dcced5`, using target
package version `0.1.0`. Both root lockfile versions, baseline links, and exact
source checksum are updated (103 target files; see UPSTREAM.md).

The first full suite passed 548 tests but failed the public-import allowlist,
which needed the newly declared React/Radix/test packages. After extending only
those public package patterns, all tests passed. The first build failed because
the installed SDK 0.6.157 frontend shim lacks the two SDK 0.6.214 MCP validation
exports. The exact upstream pure helper module is now bundled locally for the
card, with all 36 upstream SDK regression tests. The backend still uses public
SDK 0.6.214 helpers. No check was skipped to work around either failure.

Final automated checks:

- `npm run typecheck`: passed with the deliberate SDK 0.6.214 pin.
- `npm test`: 585 passed, 1 opt-in live SDK test skipped (41 files passed,
  1 skipped). Includes model usage fallback; fork boundary parsing, resume,
  source isolation and env rebuilds; MCP reauthentication notices; stale-probe,
  resume and compaction context regressions; six real-SDK/fake-CLI elicitation
  tests; the React form's validation and typed submission; and 36 upstream
  helper tests. Fork telemetry, cache-write lifetimes, TTL/tooltips, bridge
  conformance, public SDK import, and all prior coverage remain in the suite.
- `npm run lint:type-aware`: passed, including typecheck.
- `npm run build`: passed for server, host, and frontend on BB 0.50.1. It warns
  about package SDK 0.6.214 versus build-host SDK 0.6.157; no automatic SDK
  repinning occurred. Generated metadata truthfully records build SDK 0.6.157.
  All three artifacts retain provider ID `claude-code-telemetry` and the new
  version, matching package.json and both root lockfile versions.
- `npm audit`: zero vulnerabilities after updating three transitive packages
  within existing ranges (`@hono/node-server`, `cross-spawn`, and `ws`).
- Both comparison patches regenerated against the exact target archive.
  Runtime comparison now selects production TSX as well as TS. Generator
  `--check` verifies freshness, patch application, and every resulting file.
- Working-tree and staged `git diff --check`: passed.

Host compatibility is deliberately changed: this release declares and pins
SDK 0.6.214, matching upstream's elicitation minimum. The currently installed
BB 0.50.1 / SDK 0.6.157 is below that floor; successful local compilation is not
runtime certification on that host. Installing/running requires a compatible
host update. MCP sign-in warning metadata/grouping requires #8336 and
host-daemon protocol >=286. Retaining context breakdowns during estimates and
the CLI's measured-total display require #8288's thread-view/CLI changes.
MCP cards require #8287 app/SDK support, without an additional daemon wire
change. Those BB core changes are outside the standalone import. The existing
Agent SDK range is unchanged. The undocumented fork-boundary environment
variable follows upstream; live scheduled-task timing and the short-lived
context probe's task behavior were not exercised here.

No live Claude requests, live browser/card rendering, Windows junction check,
plugin reload, host update, automation creation, worker agents, or push occurred.
The opt-in live test remained disabled. The local integration commit uses
per-command disabled signing without changing persistent Git settings.

## Events, usage, pool headers, and dependency sync, 2026-12-05

Before editing, the checkout was clean at dispatched HEAD
`c6dc562eb8a82813ca6eef487453e476fe645812`, and `UPSTREAM_COMMIT` matched
`4dcced5e6fdaf64ad5aa792c5131b120bae0dca0`. GitHub history pinned to target
`90e46f784fa524e2f5215c8c865bbf67521e81c6` confirms all seven dispatched
provider commits in order; compare confirms baseline ancestry. Every provider
file from all eight exact archives was compared, and each changed-file set
matches its commit's provider file list. All provider changes are imported;
@types/react ^19.3.3 was already present. The target package version is 0.1.0;
revision increases once from 18 to `0.1.0-telemetry.19+upstream.90e46f7`.
Both root lockfile versions, baseline links and the exact source checksum
are updated (103 target files; see UPSTREAM.md).

The first full suite passed 598 tests and failed two newly introduced checks:
the public-import scanner needed the public SDK testing entrypoint for the
new fixture, and that fixture exposed a missing better-sqlite3 native binding.
After adding that exact allowlist entry and running
`npm rebuild better-sqlite3 --ignore-scripts=false`, the full suite passed.
No test or assertion was skipped to bypass either failure.

Final automated checks:

- `npm run typecheck`: passed with deliberate Plugin SDK 0.6.214 pin.
- `npm test`: 600 passed, 1 opt-in live SDK test skipped (42 files passed,
  1 skipped). Includes noise classification/translation, signed-out and
  authenticated-without-usage accounts, remote pool custom headers, upgraded
  SDK fixtures, all ten vendored sandbox helper tests, and all fork coverage.
  The helper's nested real-Vitest fixture proves undisposed fake-host storage
  remains without setup and is removed with setup. Test temp env and the
  sandbox's empty global Git config are restored at teardown.
- `npm run lint:type-aware`: passed, including typecheck.
- `npm run build`: passed for server, host and frontend on BB 0.51.0. The
  informational warning reports plugin SDK 0.6.214 versus build-host SDK
  0.6.216; no automatic dependency repinning occurred. All three artifact
  metadata files retain ID `claude-code-telemetry` and the new version,
  matching package.json and both root lockfile versions.
- `npm install`: resolved Agent SDK 0.3.337, Anthropic SDK 1.17.0, cron-parser
  5.10.7 and hono 4.13.23; its audit reports zero vulnerabilities.
- Both comparison patches regenerated against the exact target archive.
  Generator `--check` verifies freshness, application and every resulting file.
- Working-tree and staged `git diff --check`: passed.

npm returned 404 for Plugin SDK 0.6.226, which adds the new Vitest global
setup entrypoint. The exact upstream helper is vendored locally with its
regressions and fixture; runtime SDK pin and host floor remain 0.6.214.
The pinned SDK's fake-host lazy allocation optimization is not backported;
the sandbox still removes its leaked storage. Agent SDK 0.3.337 requires no
new provider host API; the provider uses in-process MCP servers, array hooks,
explicit sandbox Bash auto-allow and awaits permission updates without using
the changed return value. Anthropic SDK 1.17.0 is a development type dependency;
provider source and Agent SDK runtime modules do not import it. Older CLI
live behavior and Agent SDK's changed auto-mode failure/replay behavior were
not separately exercised. Existing BB host/UI limitations remain documented.

Remote Account Pooler authentication also requires #8748's matching external
plugin update to contribute the dedicated custom header and isolate it in
nested pools. The provider-side catalog forwarding is fully imported and
covered by a local HTTP server regression. This standalone plugin cannot
supply Account Pooler routing credentials or its server behavior.

No live Claude requests, live remote pool session, live browser/card checks,
plugin reload, host update, automation creation, worker agents, or push occurred.
The opt-in live SDK test remained disabled. The local integration commit uses
per-command disabled signing without changing persistent Git settings.

## Tooling, formatting, and test cleanup sync, 2026-12-06

Before editing, the checkout was clean at dispatched HEAD
`7fd62def04287e66a5af280d14e527ddd50cd100`, and `UPSTREAM_COMMIT` matched
`90e46f784fa524e2f5215c8c865bbf67521e81c6`. GitHub history pinned to target
`b007ffd1864ca7d877c79addbd0f910a79862e44` confirms all five dispatched provider
commits in order; compare confirms the old baseline is the merge base.
Every provider file from all six exact archives was compared, and each ordered
changed-file set matches the paginated GitHub commit file list. All provider
changes are imported, with standalone dependency and skill-path adaptations.
Changed production/test files match the target, apart from the preserved fork
provider identity in server tests. Upstream package version remains 0.1.0;
revision increases once from 19 to `0.1.0-telemetry.20+upstream.b007ffd`.
Both root lockfile versions, baseline links, import notes and exact source
checksum are updated (102 target files; see UPSTREAM.md).

The first suite ran 581 passing tests but failed because patch application
left the upstream-deleted context-hint test file empty. The empty file was
removed as upstream intended, then the complete suite was rerun successfully.
No test was skipped to bypass the failure. The 19-case reduction from the
previous release is exactly upstream's selected presentation, context-hint and
settings test cleanup; all extra fork regressions remain.

Final automated checks:

- `npm run typecheck`: passed with the deliberate Plugin SDK 0.6.214 pin.
- `npm test`: 581 passed, 1 opt-in live SDK test skipped (41 files passed,
  1 skipped) on Vitest 5.1.2. Includes fork telemetry, cache-write lifetimes,
  TTL/tooltips, bridge conformance/calibration, elicitation, public SDK import
  checks and all ten vendored temp sandbox helper regressions. The nested
  real-Vitest undisposed-host fixture also passed on the updated tooling.
- `npm run lint:type-aware`: passed, including typecheck and oxlint-tsgolint
  7.0.2009's stricter meaningless-void rule with the targeted upstream comment.
- `npm run build`: passed for server, host and frontend on BB 0.51.0. Its
  informational warning reports plugin SDK 0.6.214 versus build-host SDK
  0.6.216; no dependency repinning occurred. All three artifact metadata files
  retain ID `claude-code-telemetry` and the new version, matching package.json
  and both root lockfile versions.
- `npm install`: resolved Vitest 5.1.2, explicit Vite 8.4.1, better-sqlite3
  13.0.3, @types/better-sqlite3 9.6.0 and oxlint-tsgolint 7.0.2009; audit reports
  zero vulnerabilities. The lockfile updates their development tooling trees.
  npm warned about SDK 0.6.214's old optional SQLite types peer range;
  `npm ci --dry-run --ignore-scripts` passed without a peer-resolution failure.
- A fresh Node process opened and queried an in-memory better-sqlite3 database
  successfully, reporting SQLite 3.53.4; no native rebuild was needed.
- Both comparison patches regenerated against the exact target archive.
  Generator `--check` verifies freshness, application and every resulting file.
- Working-tree and staged `git diff --check`: passed.

No new host, SDK, wire protocol, runtime dependency or Claude CLI requirement
is introduced. Plugin SDK pin and floor remain 0.6.214. The pinned SDK's SQLite
types optional peer metadata predates upstream's widening to include ^9.6.0;
upstream reports byte-identical type declarations, and local typecheck and
SDK fake-host database tests pass with the new types. This packaging warning
does not justify an unrelated SDK upgrade. The database upgrade affects local
development/testing only, not the BB host's runtime database. Existing host/UI
and Account Pooler compatibility requirements in UPSTREAM.md remain in effect.
No older-host runtime compatibility or live behavior was newly certified.

No live Claude requests, live browser/card checks, Windows native checks,
plugin reload, host update, automation creation, worker agents, or push occurred.
The opt-in live test remained disabled. The local integration commit uses
per-command disabled signing without changing persistent Git settings.

## HTTP MCP and session lookup sync, 2026-12-08

Before editing, the checkout was clean at dispatched HEAD
`55c1ee9fa2d8637a430a3fd9776ec387d6333161`, and the imported baseline matched
`b007ffd1864ca7d877c79addbd0f910a79862e44`. GitHub provider history pinned to
`e2445b06cf7e37a233c074d3c9abfc65d5497684` confirms exactly the two dispatched
commits, oldest first; compare confirms the baseline is the merge base.
Every provider file from baseline, intermediate and target archives was compared.
Both ordered provider patches applied cleanly, followed by deliberate standalone
SDK compatibility adaptations. All upstream regressions are included.
The target package remains 0.1.0; revision increases once from 20 to
`0.1.0-telemetry.21+upstream.e2445b0`. Both root lockfile versions, baseline
links and the 104-file exact target checksum are updated (see UPSTREAM.md).

Final automated checks:

- `npm run typecheck`: passed. Initial import failed on missing SDK exports
  and an unknown canonical MCP field; exact schema/type backports and parsed
  request typing resolved these failures without upgrading dependencies.
- `npm test`: 588 passed, 1 opt-in live SDK test skipped (43 files passed,
  1 skipped) on Vitest 5.1.2. The initial suite before adding compatibility
  regressions also passed (585 tests). Includes upstream HTTP server mapping,
  reserved-name handling, resident-session reuse/rebuild, and 60-project fork
  regressions. Three additional cases validate start/resume/fork contribution
  schemas with omitted fields, invalid inputs and future-field passthrough.
  Existing telemetry, cache lifetime, TTL/tooltips, elicitation, conformance,
  calibration, public-import and temporary sandbox coverage remains intact.
- `npm run lint:type-aware`: passed, including typecheck.
- `npm run build`: passed for server, host and frontend. The informational
  warning reports pinned SDK 0.6.214 versus build-host SDK 0.6.216; no
  `bb plugin types` repinning occurred.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application and resulting contents.
- Working-tree and staged `git diff --check`: passed.

npm returns 404 for SDK 0.6.236. Its exact HTTP MCP passthrough schema/type is
backported locally; canonical request parsing validates the new field instead
of leaving it as unknown SDK passthrough data. Runtime SDK pin and package host
floor remain 0.6.214. No dependencies or lockfile resolutions changed apart from
the two root version entries. Agent SDK 0.3.337 already supports HTTP servers.
New contributions require #8914 BB server/runtime and daemon protocol >=293;
the external updated MCP gateway requires host SDK >=0.6.236 and supplies its
own per-thread token. Older hosts retain operation without contributions.
#9047's external skill-index SDK bump to 0.6.243 is not a provider dependency.
All provider changes are imported; external host/gateway and other monorepo
changes remain outside this standalone package. Existing compatibility limits
in UPSTREAM.md still apply.

No live Claude requests, live HTTP MCP gateway session, Windows native checks,
plugin reload, host update, automation creation, worker agents, or push occurred.
The live test stayed opt-in and disabled. The local integration commit uses
per-command disabled signing without changing persistent Git settings.

## Update discovery and initialization sync, 2026-12-09

Before editing, the checkout was clean at dispatched HEAD
`5ddaea89d964ee198d30706f4188d5e8a0db13e1`, and the imported baseline matched
`e2445b06cf7e37a233c074d3c9abfc65d5497684`. GitHub provider history pinned to
`01e9f924e9b7fa8edca5895c4226a3774193caad` confirms exactly the two dispatched
commits, oldest first; compare confirms the baseline is the merge base.
Every provider file from baseline, intermediate and target archives was compared;
the changed-file sets match both complete GitHub commit file lists. Both ordered
patches applied cleanly with local maintenance imports and provider ID adapted.
All upstream provider regressions and existing fork coverage are retained.
The target package remains `0.1.0`; revision increases once from 21 to
`0.1.0-telemetry.22+upstream.01e9f92`. Both root lockfile versions and baseline
links are updated. The generator checksum covers all 104 target provider files
from the exact archive (see UPSTREAM.md).

Final automated checks:

- `npm run typecheck`: passed.
- `npm test`: 596 passed, 1 opt-in live SDK test skipped (43 files passed,
  1 skipped) on Vitest 5.1.2. Includes update discovery without `claude doctor`,
  native release channel/error handling, npm formats, settings precedence,
  refused initialization with retry, and fresh-session rebuild handling.
  Existing telemetry, cache-write lifetimes, TTL/tooltips, elicitation,
  conformance/calibration, public-import and temporary sandbox coverage passed.
- `npm run lint:type-aware`: passed, including typecheck.
- `npm run build`: passed for server, host and frontend on BB 0.51.0. The
  informational warning reports pinned SDK 0.6.214 versus build-host SDK
  0.6.216; no `bb plugin types` repinning occurred. All three artifact metadata
  files retain `claude-code-telemetry` and the new package version.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application and resulting contents.
- Working-tree and staged `git diff --check`: passed.

No new host, SDK, wire, dependency or CLI requirement is introduced. Existing
Agent SDK 0.3.337 supports the initialization handshake. Plugin SDK pin and
package host floor remain 0.6.214; only the two root lockfile version entries
changed. The upstream monorepo's permission-change mock and recording replay
child changes are test tooling, not runtime dependencies. The local scripted
conformance/calibration queries already have initialization mocks and do not
use that recording replay child. External older recording replay harnesses
need #9114's initialization ordering; no new compatibility is claimed for them.
Existing host/UI and Account Pooler limitations in UPSTREAM.md remain in effect.

No live Claude requests, live update discovery, startup latency measurements,
live browser checks, Windows native checks, plugin reload, host update,
automation creation, worker agents, or push occurred. The live test remained
opt-in and disabled. The local integration commit uses per-command disabled
signing without changing persistent Git settings.


## Folder wording and sandbox transition sync, 2026-12-10

Before editing, the checkout was clean at dispatched HEAD
`8abb5b719c5df121537c66a1cec32a56a06cf858`, and the imported baseline matched
`01e9f924e9b7fa8edca5895c4226a3774193caad`. Target-pinned GitHub provider
history confirms exactly the two dispatched commits, oldest first; compare
confirms the baseline is the merge base. Every provider file from baseline,
intermediate and target archives was compared. Changed-file sets match the
provider patches inspected from GitHub. Both patches applied in order without
replacing fork files; only the provider skill path needed adaptation.
All upstream regression adjustments and existing fork coverage are retained.
The target package remains `0.1.0`; revision increases once from 22 to
`0.1.0-telemetry.23+upstream.0ee4c59`. Both root lockfile versions and baseline
links are updated. The generator checksum covers all 104 target provider files
from the exact archive (see UPSTREAM.md).

Final automated checks:

- `npm run typecheck`: passed.
- `npm test`: 596 passed, 1 opt-in live SDK test skipped (43 files passed,
  1 skipped) on Vitest 5.1.2. Upstream regressions cover folder denial text,
  Plan approvals after sandbox changes, Full Access round trips for turn/start
  and turn/steer, enabling the sandbox live, and a deferred restart when
  disabling it. Assertions verify preserved context and absence of an explicit
  sandbox disable in live settings and restarted query options.
  Existing telemetry, cache-write lifetimes, TTL/tooltips, conformance,
  calibration, public-import and temporary sandbox coverage passed.
- `npm run lint:type-aware`: passed, including typecheck.
- `npm run build`: passed for server, host and frontend on BB 0.51.0. The
  informational warning reports pinned SDK 0.6.214 versus build-host SDK
  0.6.216; no `bb plugin types` repinning occurred. All three artifact metadata
  files retain `claude-code-telemetry` and the new package version.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application and resulting contents.
- Working-tree and staged `git diff --check`: passed.

No new host, SDK, wire, dependency or CLI requirement is introduced. Existing
permission-settings and deferred session restart paths support this import.
Agent SDK 0.3.337, Plugin SDK pin and package host floor 0.6.214 are unchanged;
only the two root lockfile version entries changed. External host changes do
not need backporting. Existing host/UI and Account Pooler limitations in
UPSTREAM.md remain in effect. The upstream `failIfUnavailable: false` policy
is retained; real sandbox availability and behavior were not validated here.

No live Claude requests, live sandbox checks, browser checks, Windows native
checks, plugin reload, host update, automation creation, worker agents, or push
occurred. The live test remained opt-in and disabled. The local integration
commit uses per-command disabled signing without changing persistent Git settings.


## State notification and reasoning icon sync, 2026-12-12

Before editing, the checkout was clean at dispatched HEAD
`9a18097ba1a0b178019ee174ac093b55e3c9cc06`, and the imported baseline matched
`0ee4c596cc8c8a280d62a44acc13c7938c1148b1`. GitHub history pinned to target
`ccdc571a67a302cd0970356078cff4542526b744` confirms exactly the two dispatched
provider commits, oldest first; compare confirms the baseline is the merge
base. Every provider file from all three exact archives was compared, and the
old source checksum was independently verified. The ordered changed-file sets
match the inspected GitHub provider patches. Both patches applied without
conflicts or replacing fork files wholesale. All six upstream regression cases
and existing fork coverage are retained.

The target package remains `0.1.0`; revision increases once from 23 to
`0.1.0-telemetry.24+upstream.ccdc571`. Both root lockfile versions and baseline
links are updated. The generator checksum covers all 104 target provider files
from the exact archive (see UPSTREAM.md).

Final automated checks:

- `npm run typecheck`: passed.
- `npm test`: 602 passed, 1 opt-in live SDK test skipped (43 files passed,
  1 skipped) on Vitest 5.1.2. The new tests cover checking/done permission
  status, VCS state notifications, and the deliberate unknown classification
  for `code_change_published`. Existing telemetry, cache-write lifetimes,
  TTL/tooltips, conformance, calibration, public-import and temporary sandbox
  coverage passed.
- `npm run build`: passed for server, host and frontend on BB 0.51.0. The
  informational warning reports pinned SDK 0.6.214 versus build-host SDK
  0.6.216; no `bb plugin types` repinning occurred. All three artifact metadata
  files retain `claude-code-telemetry` and the new package version.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application and resulting contents.
- Working-tree and staged `git diff --check`: passed.

Plugin SDK 0.6.214 already declares `experimental_icon` on option descriptors;
no dependency or host floor is changed. SDK 0.6.268 documents its interpretation
as a separate reasoning mode button. Displaying that Ultracode button requires
BB's #9474 host/UI changes and the `reasoningSlider` experiment (off by default).
Older hosts ignore this icon for reasoning levels. The provider cannot supply
the host slider or toggle behavior. No new host-daemon protocol, Claude CLI
minimum or runtime dependency is introduced. Agent SDK remains 0.3.337, Plugin
SDK pin and package host floor remain 0.6.214; only the two root lockfile version
entries changed. Noise classification requires no new host API. Existing
host/UI and external Account Pooler limitations in UPSTREAM.md remain in effect.

No live Claude requests, live slider/browser checks, Windows native checks,
plugin reload, host update, automation creation, worker agents, or push occurred.
The live test remained opt-in and disabled. The local integration commit uses
per-command disabled signing without changing persistent Git settings.


## Sandbox SDK contract sync, 2026-12-23

Integrated the complete provider change through `63d0c6fa7882fbbe84488a30f655aa4546f8dabd`
as `0.1.0-telemetry.25+upstream.63d0c6f`. Initial checkout cleanliness, dispatched
HEAD and imported baseline were verified before editing. Target-pinned history,
ancestry, both exact archives and the original source checksum were checked.
Only two type annotations changed upstream; no new provider tests were added.
Both root lockfile versions and baseline links are synchronized.

- `npm run typecheck`: passed with Agent SDK 0.3.337 and Plugin SDK 0.6.214.
- `npm test`: 602 passed, 1 opt-in live SDK test skipped; 43 files passed,
  1 skipped. Existing sandbox, telemetry, cache lifetime, TTL/tooltips,
  conformance and calibration regressions remain intact.
- `npm run build`: passed for server, frontend and host on BB 0.52.0.
  The informational SDK mismatch warning reports pinned 0.6.214 versus build
  host 0.6.255; no dependency repinning was performed.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application and resulting contents.
- Working-tree and staged `git diff --check`: passed.

This is a type-only compatibility fix; no new host/SDK dependency or runtime
permission behavior is introduced. Existing host/UI and external Account Pooler
limitations in UPSTREAM.md remain. No live requests, browser checks, plugin
reload, host update, automation creation, worker agents or push were performed.
The local integration commit uses per-command disabled signing without changing
persistent Git settings.


## Typed usage service and skill sync, 2026-12-26

Adapted provider changes through `7159c572170259022409ab3dd72088110c416ef4`
as `0.1.0-telemetry.26+upstream.7159c57`. The checkout was clean at dispatched
HEAD `2a244c064ee3bacfeda7b1d35ec6f13ac839344f` and imported baseline matched
`63d0c6fa7882fbbe84488a30f655aa4546f8dabd` before editing. Target-pinned history
and ancestry, all three exact provider archives and the old source checksum
were checked. Both root lockfile versions and baseline links are synchronized.

Both integration approaches were examined. Vendoring the new package would
also require private SDK graph APIs and matching BB runtime changes. The
standalone V1 adaptation retains provider behavior using the installed host;
it does not expose graph services or graph dependency lifecycle management.
See UPSTREAM.md for the explicit compatibility mapping and graph-consumer
limitation. The package's existing SDK pin and host floor remain 0.6.214;
no dependency or persistent Git setting was changed.

Final automated checks:

- `npm run typecheck`: passed. Initial type errors in the new test fixture and
  redundant upstream defaults were resolved with narrow dependency contracts
  and explicit null fallbacks compatible with the pinned SDK.
- `npm test`: 605 passed, 1 opt-in live SDK test skipped; 43 files passed,
  1 skipped. Includes upstream's daemon native-roots regression, existing MCP
  form and usage regressions, typed factory coverage and usage cancellation
  on plugin disposal. All fork telemetry, cache lifetime, TTL/tooltips,
  conformance, calibration and public-import checks passed.
- `npm run build`: passed for server, app and host on BB 0.52.0. Informational
  warning reports pinned SDK 0.6.214 versus build-host SDK 0.6.255. All three
  artifact metadata files retain `claude-code-telemetry` and the new version.
- Both comparison patches regenerated against the exact target archive;
  generator `--check` verifies freshness, application and resulting contents.
- Working-tree and staged `git diff --check`: passed.

These are automated checks, not a live runtime compatibility certification.
No live Claude requests, browser checks, plugin reload, host update, automation
creation, worker agents or push occurred. Existing host/UI and external Account
Pooler limitations remain. The local integration commit uses per-command
unsigned commit flags, without changing persistent signing settings.

## Native services, cold attachments, and MCP sign-in sync, 2026-12-30

Imported all nine provider commits through
`dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9` as
`0.1.0-telemetry.27+upstream.dcb8290`. The initial checkout was clean at
`751da4a9350e57dca4eeda4e440da85541d82d22`, with the dispatched imported
baseline `7159c572170259022409ab3dd72088110c416ef4`. Target-pinned GitHub history
matches the ordered dispatch list and compare confirms baseline ancestry.
Every provider file from all ten exact archives was compared; the ordered
changed-file sets match every commit's provider file list. The target's 105
files have generator `digest()` SHA-256
`a8bb24c45108cf55e5c484b54ecccb0a504b62560f2edb3d5179298278ac8a2f`.
The target package remains `0.1.0`; the fork revision increases once from 26.
Both root lockfile version entries match the package version.

Automated verification:

- `npm run typecheck`: passed. Initial failures exposed method-context types
  unsuitable for one-argument hooks, an outdated local helper import, and
  overbroad service dependency types for the fork's direct unit tests. The
  usage implementation retains its narrow typed dependency contract and
  one-argument callable interface, backed by the shared published schemas.
- `npm test`: 610 passed, 1 opt-in live SDK test skipped; 43 files passed,
  1 skipped. Includes all upstream cold-attachment/transcript, MCP sign-in,
  native-root, Provider Usage hook and conformance regressions. The canonical
  suite passes `stop/nothing-after-result` with changed turn setup options.
  All fork telemetry, cache-write lifetime, TTL/tooltip, legacy branded and
  unbranded 404, disposal cancellation, calibration, MCP elicitation and
  standalone test-isolation coverage remains. The initial full run had only
  a public-import allowlist failure (609 other tests passed); the allowlist now
  names the new published entrypoints explicitly. No behavior test was removed
  or disabled to pass this import.
- `npm run build`: passed with BB 0.52.0; server, app and host bundles and
  metadata were generated. Initial build rejected `bb.providers` in the old
  CLI manifest parser. Retaining `bb.experimental_providers`, explicitly
  supported by upstream as an alias, fixes standalone packaging. The build
  prints the expected SDK mismatch: pinned 0.6.348 versus host SDK 0.6.255.
  `bb plugin types` was not run and signing settings were not changed.
- `python3 scripts/update-upstream-patches.py --upstream-dir
  /tmp/claude-sync-dcb8290/dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9` and the
  same command with `--check`: passed after all source/documentation edits.
  Both generated patches apply to disposable exact upstream copies and
  reproduce their expected source snapshots.
- `git diff --check`: passed.

Dependencies deliberately migrate to published `@get-bb/plugin` 1.0.0-rc.6,
`@get-bb/plugins` 1.0.0-rc.4 and Plugin SDK 0.6.348. npm returns 404 for the
exact target stack's plugin rc.11 and SDK 0.6.354. The published dependencies
already contain every API this provider uses, including native services,
UsageSources, plain provider names and the new conformance rule; full automated
coverage and all three bundles pass with them. No private workspace dependency
or unpublished package is required to build. Agent SDK stays at 0.3.337.
`npm install --ignore-scripts` updated dependencies and the lockfile; it reported
3 audit findings (1 low, 2 high). No unrelated audit fixes were applied.

The declared host floor advances to >=0.6.354, exactly as upstream requires.
Running needs the matching native service graph/runtime and API updates; the
current BB 0.52.0 / host SDK 0.6.255 cannot run this release. Native entrypoints
now replace the previous V1-only adaptation. Usage publishes the optional
Provider Usage hooks and both discoverable V1 RPC aliases; app lifecycle effects
preserve TTL tooltip cleanup and MCP rendering. Existing helper/schema backports
and their regression tests remain. No host runtime is vendored. See the latest
UPSTREAM.md section for external host/UI and MCP-history limitations.

No live Claude request, live UI/host compatibility check, plugin reload, host
update, automation creation, worker agent or push was performed. The live test
remained opt-in and disabled. A successful build on the old CLI is not a claim
that the native plugin can run on that host.

## BB 0.52.1 compatibility, 2026-12-31

Verified `0.1.0-telemetry.28+upstream.dcb8290` on BB 0.52.1 / host SDK 0.6.343.

- `npm run typecheck`, `npm test` (611 passed, 1 opt-in live SDK test skipped),
  and `npm run build` passed. The build reports the published dependency
  SDK 0.6.348 and stamps all three artifacts with the build host SDK 0.6.343.
  The built host bundle exports the same bridge under both names.
- Reloaded the installed plugin from this checkout. BB reports it enabled and
  running, with a frontend bundle and zero handler errors.
- Live model discovery returned 18 models. All advertised the `promptCacheTtl`
  choices `auto`, `5m`, and `1h`. The `provider-usage.v1.listResources` RPC
  returned five resources for this provider.
- Regenerated and checked both comparison patches against the pinned upstream
  source. `git diff --check` passed.

Live verification covered reload, bridge launch, model discovery and the usage
inventory. It did not send a Claude prompt or exercise the browser UI.

## Failure guard and task restart sync, 2027-01-01

Imported the single dispatched provider commit through
`0212a4a9a0cb16c53b929a17f5d144020bea96de` as
`0.1.0-telemetry.29+upstream.0212a4a`. The checkout was initially clean at
`d3842cfe896e6dff970021b99b333eb082f37385`, with the expected imported baseline
`dcb82902aad58d661ef9a30e8b95ad5ef2c7c8c9`. GitHub history pinned to the target
and baseline ancestry were checked. All provider files from both exact archives
were compared; only the three dispatched source/test files changed. The old
checksum matched, and the target's 105 files have generator `digest()` SHA-256
`03d3ce4be3cbfa951fcd5d99f18726c6b127ed59807f7980283d93634d16df81`.
The target package version is `0.1.0`; revision increases once from 28 to 29.
Both root lockfile version entries match package.json.

Automated verification:

- `npm run typecheck`: passed.
- `npm test`: 613 passed, 1 opt-in live SDK test skipped; 43 files passed,
  1 skipped. Includes both new upstream failure-guard/task-restart regressions
  and all existing fork coverage. No tests were removed or disabled.
- `npm run build`: passed; server, app and host bundles generated on BB's
  host SDK 0.6.343. The informational warning reports the unchanged dependency
  SDK pin 0.6.348. No dependency repinning was performed.
- Both comparison patches regenerated against the exact target provider
  directory extracted during this run. Generator `--check` passed, verifying
  freshness, patch application and resulting source contents.
- `git diff --check` and staged `git diff --cached --check`: passed.

The change uses existing translation state and delta APIs, requiring no new
host, SDK, CLI or protocol support. BB >=0.52.1 and host SDK >=0.6.343 remain
the declared minimums. Bridge export aliases, provider field aliases, native
registration, usage hooks and standalone packaging remain intact. Existing
host/UI and external Account Pooler limitations still apply.

These are automated checks. No live Claude request, live model discovery,
browser check, plugin reload, host update, automation creation, worker agent
or push was performed. The live test remained opt-in and disabled. This run
does not re-certify live behavior covered by the previous compatibility check.
The integration commit uses per-command unsigned flags without changing
persistent signing settings.
