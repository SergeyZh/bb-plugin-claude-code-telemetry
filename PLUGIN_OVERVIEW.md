Inspect Claude usage per observed request and choose a cache lifetime for each
thread. This experimental fork installs alongside BB's built-in Claude Code
provider and uses the same native login and CLI.

## Differences from the built-in provider

Compared with the original provider at
[0212a4a (2026-12-31)](https://github.com/get-bb/bb/tree/0212a4a9a0cb16c53b929a17f5d144020bea96de/plugins/provider-claude-code):

- Usage is reported for observed main-agent requests, with message-ID
  deduplication, instead of only a final turn aggregate. Unobserved usage is
  added as a separately marked aggregate remainder.
- Saved BB events include the request ID, reported model, token counts, source,
  and completeness. Cache writes include separate 5-minute, 1-hour, and unknown
  lifetime counts when the SDK supplies them.
- The new-thread model picker offers Prompt cache TTL: Automatic, 5 minutes,
  or 1 hour, with API cache write prices of 1.25× and 2× the input token price.
  A small frontend content script displays the two price hints on direct hover
  or keyboard focus, independent of native browser title activation.
  The choice is per thread, survives resume and fork, and is also
  available through SDK and CLI.
- A separate Claude Code Telemetry picker entry and settings keep the built-in
  provider available. Existing threads keep their provider; settings are
  separate, while the native Claude login and CLI are shared.

## Limitations

- Not every network request is visible individually. Reports need a stable
  main-agent message ID and complete token/cache counters. Subagents,
  compaction, and other hidden usage may appear only as a combined remainder
  that cannot be reliably split by request or model.
- Reports are buffered until the next request or turn completion. Interruptions
  can leave incomplete counts; usage not observed before the interruption
  cannot be recovered. Older events do not gain missing historical detail.
- There is no statistics window in this plugin. Data is available through BB
  events, SDK, and CLI. Cache Watch is a separate display plugin; its costs are
  API-equivalent estimates, not subscription charges or remaining allowance.
  Missing model attribution can make a full-turn cost unavailable. Its current
  calculation does not yet use the new lifetime breakdown, so a price range
  can remain.
- TTL selection controls the main conversation, not subagents. Claude Code's
  TTL environment overrides can take precedence. Changing the selection
  restarts Claude before the next turn while preserving the conversation.
- Selected TTL and reported TTL do not confirm that a live cache exists.
  Mixed lifetimes, model changes, or prompt-prefix changes can limit reuse.
- Provider cumulative counters restart with a new bridge session; saved BB
  events remain available. Upstream fixes are imported manually, and BB core
  or daemon fixes require updating BB itself.

## Requirements

BB 0.52.1 or newer with Plugin SDK >=0.6.343, the native service runtime,
Claude Code, and a working Claude account or API access. TTL selection requires
Claude Code 2.1.242 or later. Claude usage remains subject to the account's plan
and billing.

Withdrawn approval cards require a BB host with the upstream #7797 runtime,
daemon, server, and projection changes (host-daemon protocol 269 or newer).
Contributed environment variables on health, installation, and command-list
requests require the upstream #7722 host changes (protocol 270 or newer).
The provider retains earlier helper backports and their tests. Build dependencies
are pinned to `@get-bb/plugin` 1.0.0-rc.6, `@get-bb/plugins` 1.0.0-rc.4 and SDK
0.6.348. The host bundle exports the bridge under the names used by SDK 0.6.343
and by the newer upstream runtime.

Image reads include the upstream #8081 provider fix: successful absolute
image-path reads settle once as `imageView`; failed and text-only reads remain
`fileRead`. SDK 0.6.104 already supports these events. Consistent default titles
and Eye icons for unlabelled image views require the matching BB thread-view
update. See [image-read compatibility notes](UPSTREAM.md#image-read-preview-sync-2026-11-25).

## MCP, fork, usage, and context sync

The 2026-12-02 import adds model-scoped usage fallback, Windows skill junctions,
fork-time task restoration boundaries, MCP reauthentication notices, retained
context usage on resume, and MCP elicitation cards. The card uses the fork's
`claude-code-telemetry/mcp-elicitation` namespace and preserves TTL tooltips.

That import used Plugin SDK 0.6.214. Current host requirements are listed above.
MCP sign-in warning grouping requires #8336 and host-daemon protocol >=286.
Keeping the context breakdown during estimates needs #8288's BB thread-view
changes. The provider alone cannot add either host behavior. See the
[full import notes](UPSTREAM.md#mcp-fork-usage-and-context-sync-2026-12-02).

## Update discovery and initialization sync

The 2026-12-09 import reads `autoUpdatesChannel` from user and managed Claude
settings instead of running `claude doctor`. Default-path native installations
use Claude's release server; other installations use npm channel tags. Unknown
release versions produce no update action, and external package-manager installs
remain managed by their installer.

New sessions and turn input wait for the SDK initialization handshake. Failed
launches return the initialization error without accepting input or recording a
new provider identity. Sessions without accepted input remain fresh on rebuild
or same-attachment resume. No new host, SDK, CLI or wire requirement is added;
existing requirements above remain. See the
[import notes](UPSTREAM.md#update-discovery-and-initialization-sync-2026-12-09).

The Ultracode mode button beside the reasoning slider requires BB's #9474
host/UI changes and the `reasoningSlider` experiment, off by default. The
provider emits `Sparkles` in the `icon` and `experimental_icon` fields.
No host-daemon protocol or runtime dependency change is required.


## Native services, cold attachments, and MCP sign-in

Version `0.1.0-telemetry.29+upstream.0212a4a` registers native services, answers
Provider Usage's `list`/`read` hooks and keeps both discoverable V1 RPC aliases.
Cold attachments preserve IDs that never received a prompt without attempting
to load missing history. MCP sign-in warnings require an earlier successful
connection, persisted by server name in the provider data directory. This can
still warn after an intentional sign-out, and same-named servers share history.
The manifest retains the supported `experimental_providers` alias so the
installed CLI can build it. See the [complete import notes](UPSTREAM.md#native-plugin-api-cold-attachments-and-mcp-sign-in-sync-2026-12-30).
