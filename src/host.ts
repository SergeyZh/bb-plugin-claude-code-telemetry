import os from "node:os";
import { definePlugin } from "@get-bb/plugin/host";
import { ClaudeNativeRoots, resolveClaudeNativeRoots } from "./native-roots.js";

// BB 0.52.1 resolves the bridge by its earlier export name.
export {
  providerBridge,
  providerBridge as experimental_providerBridge,
} from "./bridge/bridge.js";

export default definePlugin({
  provides: [ClaudeNativeRoots],
  apply(ctx) {
    ctx.provide(ClaudeNativeRoots, {
      resolveNativeRoots: (input) =>
        resolveClaudeNativeRoots({
          cwd: input.cwd,
          homeDir: os.homedir(),
          env: process.env,
        }),
    });
  },
});
