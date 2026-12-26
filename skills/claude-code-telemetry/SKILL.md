---
name: claude-code-telemetry
description: "Configures and troubleshoots standalone Claude Code Telemetry threads in bb: approvals, sandbox, subagents, Fast mode, login, and slash commands."
---

# Claude Code Telemetry provider

```sh
bb plugin config claude-code-telemetry
bb plugin config claude-code-telemetry set <key> <value>
```

Settings apply to every Claude Code thread. Don't change one, or restart an
unrelated thread, just to answer a question.

## Prompt cache lifetime

Cache lifetime is a per-thread model option, not a global plugin setting.
In the new-thread model picker, choose Prompt cache TTL:
Automatic (`auto`, the default), 5 minutes (`5m`), or 1 hour (`1h`). Labels show
API cache write prices relative to the input token price: 1.25× for 5 minutes,
2× for 1 hour. Hover or focus either explicit TTL button for the price hint;
the plugin renders these tooltips independently of native browser titles.
Cache reads are billed separately. CLI:
`bb thread spawn --provider claude-code-telemetry --option promptCacheTtl=1h --prompt "Task"`.
SDK callers use `sessionOptions: { promptCacheTtl: "1h" }`. Existing threads can
use `bb thread options <id> --set promptCacheTtl=5m`; changes restart Claude
before the next turn while preserving the conversation. Resume and fork keep
the selected option. Automatic removes this plugin's session override and
respects Claude Code's settings/defaults. This controls the main conversation;
subagents retain their separate policy. Requires Claude Code 2.1.242 or later.
TTL environment overrides retain Claude Code's documented precedence. The
selection does not fabricate observed TTL or write-lifetime telemetry.

## Settings

| Key                          | Default | What it does                                                                                                                | Applies                            |
| ---------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `sandboxEnabled`             | `true`  | Runs Bash in bb's sandbox in Accept Edits and Approve for me. `false` uses Claude Code's own approvals and sandbox settings | on: next turn; off: restart        |
| `fullAccessApprovalsEnabled` | `false` | Shows Claude Code's own prompts in Full Access                                                                              | next turn                          |
| `subagentsDisabled`          | `false` | Removes the native Agent, Task, and ListAgents tools                                                                        | restart; blocked at once           |
| `disable1MContext`           | `false` | Sets `CLAUDE_CODE_DISABLE_1M_CONTEXT=1`                                                                                     | restart                            |
| `chromeEnabled`              | `false` | Starts with `--chrome`. The machine needs the extension and a claude.ai login                                               | restart                            |
| `artifactsEnabled`           | `false` | Gives threads the `Artifact`, `ArtifactComments`, and `ArtifactData` tools                                                  | restart                            |
| `commandDescriptionsEnabled` | `false` | Titles Bash rows with Claude's description instead of the command                                                           | next message; old rows keep theirs |

"Restart" means bb restarts that thread's Claude process before its next turn
and keeps the conversation.

### Notes

- **Full Access** approves every request by default, so unattended threads never
  wait. With `fullAccessApprovalsEnabled`, `permissions.ask` rules, PreToolUse
  hooks that answer `ask`, and built-in safety checks (such as `rm` on a
  possibly empty variable) ask again. When bb runs as root, Full Access always
  approves, because Claude Code refuses `bypassPermissions` there.
- **Full Access** uses Claude Code's own sandbox settings, so switching a
  running thread to it also restarts Claude.
- **Artifacts** let Claude publish private pages to claude.ai without asking.
  The account's plan and organization policy still decide whether the tools
  load. When the setting is off, bb leaves an inherited `CLAUDE_CODE_ARTIFACT`
  alone.

## Fast mode

Pick Fast in the model picker, or pass `--service-tier fast` to
`bb thread spawn` or `bb thread tell` (from the next turn; `default` turns it
off). It works on supported Opus models with eligible access, is billed at
premium rates, and needs usage credits on a subscription. It doesn't change the
user's Claude defaults.

## Sign in without a browser

bb passes only `BB_CLAUDE_CODE_EXECUTABLE` and `CLAUDE_CODE_OAUTH_TOKEN` to the
CLI. For a machine with no interactive login, the user makes a token with
`claude setup-token`. That token can't read plan usage, so Provider usage shows
an error for that machine instead of limits.

## Slash commands

Claude Code's own commands, including bundled skills such as `/simplify` and
`/code-review`, appear in the composer's `/` menu, `bb project commands`, and
`bb thread commands`. Each thread refreshes them when a turn starts.

Left out on purpose: commands for settings bb manages (`/model`, `/config`,
`/fast`), terminal-only commands (`/doctor`), and bb's own skills. With **No
project** selected, only global commands appear.

## Answer an MCP server's request

It shows as a `claude-code-telemetry/mcp-elicitation` card that names the server.

```sh
bb thread interactions list <thread>
bb thread interactions respond <interactionId> <thread> --value '<json>'
```

- Form: `{"action":"accept","content":{...}}`, checked before it reaches the
  server.
- URL: `{"action":"accept"}`, after opening it.
- Otherwise: `{"action":"decline"}`, the only choice for a schema bb can't show.

Stopping the turn answers `cancel`.

## Also true

- Plans, message editing, and compaction use the core `bb thread` commands.
- Claude Code accepts model IDs that aren't listed. Check that they work on the
  machine that runs the thread.
- Context breakdowns come from a separate fork of the saved conversation. They
  never reach, delay, or restart the live session.

## Request telemetry and account probes

This standalone provider has id `claude-code-telemetry`. The built-in
`claude-code` provider is independent. Select Claude Code Telemetry for new
threads; do not migrate or restart existing Claude Code threads.

Usage is emitted once per main-agent message ID after its last observed block,
when the next request arrives or the turn settles. Each standard usage event
is preceded by `thread/extensionState/updated` with kind
`claude-code-telemetry/usage`. Its payload records messageId, model, counts,
source (`request` or `aggregate-remainder`), and incomplete. An aggregate
remainder can include subagents or requests not exposed by the SDK. It is not
an individual request. A process interruption flushes the last observed
request with incomplete=true. Requests without a stable message ID or complete
cache counters are represented only by the final aggregate remainder.

New usage metadata includes `cacheWriteBreakdown` with `fiveMinuteTokens`,
`oneHourTokens`, and `unknownTokens`. These are observed write-token counts,
not inferred from `promptCacheTtlMs`. Unreported lifetime fields are null;
unknown write tokens remain separate. An unknown total write count makes the
whole breakdown null. Older events can omit the field. For aggregate remainders,
lifetime counts are subtracted only when the observed requests make that
subtraction unambiguous. Consumers must read this field from event history;
the current extension state contains only the latest report. Existing Cache
Watch versions ignore the field and continue displaying their cost range.

Provider health and subscription usage are queried from Claude Code itself,
using its active profile (including `CLAUDE_CONFIG_DIR`). These checks start
short-lived Claude Code processes without sending a model prompt; they do not
read login tokens or call the OAuth usage endpoint directly. An unusable login
reports `unauthenticated`, rather than checking token expiry independently.
Native user skills also follow the selected Claude config directory.
