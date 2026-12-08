import { describe, expect, it } from "vitest";
import { decodeClaudeCodeJsonRpcRequest } from "../commands.js";

const sessionParams = {
  threadId: "thread-mcp",
  cwd: "/tmp/worktree",
  providerThreadId: "native-mcp",
  sourceProviderThreadId: "source-mcp",
  instructionMode: "append",
  options: {
    permissionMode: "accept-edits",
    permissionScope: "workspace",
    approvalReviewer: "user",
    permissionEscalation: "ask",
  },
};
const server = {
  type: "http",
  name: "docs",
  url: "https://docs.example/mcp",
  headers: { "x-test-token": "test-token" },
  futureField: true,
};

// The pinned SDK treats mcpServers as unknown passthrough data; validate it locally.
describe("HTTP MCP request compatibility", () => {
  it.each(["thread/start", "thread/resume", "thread/fork"])(
    "validates %s contributions while accepting hosts that omit them",
    (method) => {
      const decode = (params: Record<string, unknown>) =>
        decodeClaudeCodeJsonRpcRequest({ jsonrpc: "2.0", id: 1, method, params });
      expect(decode(sessionParams).kind).toBe("request");
      const result = decode({ ...sessionParams, mcpServers: [server] });
      expect(result.kind).toBe("request");
      if (result.kind === "request") {
        expect(result.request.params).toMatchObject({ mcpServers: [server] });
      }
      for (const invalid of [
        { ...server, type: "stdio" },
        { ...server, name: "" },
        { ...server, url: "" },
        { ...server, headers: { authorization: 42 } },
      ]) {
        expect(decode({ ...sessionParams, mcpServers: [invalid] }).kind).toBe(
          "invalid_params",
        );
      }
    },
  );
});
