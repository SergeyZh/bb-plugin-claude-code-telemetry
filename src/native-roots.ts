import path from "node:path";
import { defineService, method } from "@get-bb/plugin";
import type { ProviderDeclaration } from "@get-bb/plugin/server";
import {
  filterResolvedNativeRoots,
  nativeRootsResolveInputSchema,
  nativeRootsResolveOutputSchema,
  resolveClaudePluginRoots,
  type ClaudePluginRootsArgs,
  type VendorPluginRoots,
} from "@get-bb/plugin/host";

export const ClaudeNativeRoots = defineService("claude-code-telemetry/native-roots", {
  resolveNativeRoots: method({
    input: nativeRootsResolveInputSchema,
    output: nativeRootsResolveOutputSchema,
    alias: "resolveNativeRoots",
  }),
}, { on: "host" });

export const CLAUDE_NATIVE_ROOTS_DECLARATION: Pick<
  ProviderDeclaration,
  | "nativeSkillRoots"
  | "nativeCommandRoots"
  | "resolvesNativeRoots"
> = {
  nativeSkillRoots: {
    project: [
      {
        path: ".claude/skills",
        ancestors: true,
        skipIfManifest: ".claude-plugin/plugin.json",
      },
    ],
  },
  nativeCommandRoots: {
    project: [".claude/commands"],
  },
  resolvesNativeRoots: true,
};

const CLAUDE_PLUGIN_MANIFEST_MARKER = ".claude-plugin/plugin.json";

type ClaudeResolvedRoot = VendorPluginRoots["skills"][number];

export async function resolveClaudeNativeRoots(
  args: ClaudePluginRootsArgs,
): Promise<VendorPluginRoots> {
  const plugins = await resolveClaudePluginRoots(args);
  const userSkillsRoot: ClaudeResolvedRoot = {
    path: path.join(plugins.claudeDir, "skills"),
    origin: "user",
    shape: "skills",
    skipIfManifest: CLAUDE_PLUGIN_MANIFEST_MARKER,
  };
  const userCommandsRoot: ClaudeResolvedRoot = {
    path: path.join(plugins.claudeDir, "commands"),
    origin: "user",
    shape: "commands",
  };

  return filterResolvedNativeRoots(
    {
      skills: [
        userSkillsRoot,
        ...plugins.skills.filter((root) => root.path !== userSkillsRoot.path),
      ],
      commands: [
        userCommandsRoot,
        ...plugins.commands.filter(
          (root) => root.path !== userCommandsRoot.path,
        ),
      ],
    },
    { warn: console.warn },
  ).answer;
}
