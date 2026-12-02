import { McpElicitationForm } from "./src/components/ui/mcp-elicitation-form.js";
import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { mountPromptCacheTooltips } from "./src/prompt-cache-tooltips.js";

export default definePluginApp((app) => {
  app.slots.pendingInteraction({
    id: "mcp-elicitation",
    component: McpElicitationForm,
  });
  app.contentScripts.register({
    id: "prompt-cache-tooltips",
    mount: ({ signal }) => mountPromptCacheTooltips(signal),
  });
});
