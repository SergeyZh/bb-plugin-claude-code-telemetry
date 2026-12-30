import { mountPromptCacheTooltips } from "./src/prompt-cache-tooltips.js";
import { Interactions } from "@get-bb/plugin";
import { definePlugin } from "@get-bb/plugin/app";
import type { JsonValue } from "@get-bb/plugin/ui";
import { z } from "zod";
import { McpElicitationForm } from "./src/components/ui/mcp-elicitation-form.js";

const mcpElicitation = {
  id: "mcp-elicitation",
  input: z.custom<JsonValue>(),
  output: z.custom<JsonValue>(),
};

export default definePlugin({
  inject: [Interactions],
  apply(ctx) {
    ctx.effect(() => mountPromptCacheTooltips(ctx.signal));
    ctx.interactions.render(mcpElicitation, { component: McpElicitationForm });
  },
});
