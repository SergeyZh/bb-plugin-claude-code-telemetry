import { experimental_BbHttpError } from "./http-error-compat.js";
import { expect, it, vi } from "vitest";
import {
  createFakePluginHost,
  startPlugin,
} from "@get-bb/plugin/bb-only/testing";
import { createUsageSource } from "./usage-source.js";
import plugin from "../server.js";
import { makeHostResponse } from "@get-bb/plugin/testing";
import {
  usageListMethod,
  usageFetchMethod,
  usageMeasurementSchema,
  usageResourceListSchema,
} from "./usage-contract.js";

it.each([
  new experimental_BbHttpError({
    status: 404,
    code: null,
    message: "Host not found",
    body: null,
  }),
  Object.assign(new Error("Host not found"), { status: 404 }),
])("publishes only its own maintenance providers without a display and only measures the requested resource (%#)", async (missingHostError) => {
  const collect = vi.fn(async () => ({
    "claude-code-telemetry": {
      status: "ok" as const,
      accountEmail: "same@example.com",
      planLabel: "Custom subscription",
      windows: [
        { label: "Tokens this month", usedPercent: 42, resetsAt: null },
      ],
    },
  }));
  let removed = false;
  const { bb, harness } = createFakePluginHost({
    sdk: {
      hosts: {
        list: async () => [
          makeHostResponse({ id: "online", status: "connected" }),
          makeHostResponse({ id: "offline", status: "disconnected" }),
        ],
        get: async ({ hostId }) => {
          if (hostId === "missing") throw missingHostError;
          return makeHostResponse({
            id: hostId,
            status: hostId === "offline" ? "disconnected" : "connected",
          });
        },
      },
      providers: {
        list: async () =>
          removed
            ? []
            : [
                {
                  id: "foreign",
                  displayName: "Foreign",
                  pluginId: "unrelated",
                },
                {
                  id: "claude-code-telemetry",
                  displayName: "Custom",
                  pluginId: "claude-code-telemetry",
                },
                {
                  id: "another",
                  displayName: "Another",
                  pluginId: "unrelated",
                },
              ],
      },
      system: { usageLimits: collect },
    },
  });
  try {
    await startPlugin(plugin, { bb });
    const list = async () =>
      usageResourceListSchema.parse(
        await harness.behavior.callRpc(usageListMethod, {}),
      );
    const read = async (host: string, provider: string, refresh = false) =>
      usageMeasurementSchema.parse(
        await harness.behavior.callRpc(usageFetchMethod, {
          resourceId: JSON.stringify([host, provider]),
          refresh,
        }),
      );
    expect((await list()).resources).toHaveLength(2);
    expect(collect).not.toHaveBeenCalled();
    await expect(read("missing", "foreign")).rejects.toThrow(
      "Usage resource no longer exists.",
    );
    await expect(read("online", "foreign")).rejects.toThrow("no longer exists");
    expect(await read("online", "claude-code-telemetry")).toMatchObject({
      accountKey: null,
      usage: {
        status: "ok",
        plan: null,
        planLabel: "Custom subscription",
        windows: [{ kind: "custom", label: "Tokens this month" }],
      },
    });
    expect(collect).toHaveBeenCalledWith({
      hostId: "online",
      providerId: "claude-code-telemetry",
      refresh: false,
      signal: expect.any(AbortSignal),
    });
    await read("online", "claude-code-telemetry");
    expect(collect).toHaveBeenCalledTimes(1);
    await read("online", "claude-code-telemetry", true);
    expect(collect).toHaveBeenCalledTimes(2);
    expect(collect).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ refresh: true }),
    );
    expect(await read("offline", "claude-code-telemetry")).toMatchObject({
      observedAt: null,
      usage: { status: "error" },
    });
    expect(collect).toHaveBeenCalledTimes(2);
    removed = true;
    expect((await list()).resources).toEqual([]);
    await expect(read("online", "claude-code-telemetry")).rejects.toThrow(
      "no longer exists",
    );
  } finally {
    await harness.lifecycle.dispose();
  }
});

it("forwards validated provider-owned identity and normalization metadata while tolerating older providers", async () => {
  const { bb, harness } = createFakePluginHost({
    sdk: {
      hosts: {
        list: async () => [
          makeHostResponse({ id: "host", status: "connected" }),
        ],
        get: async ({ hostId }) =>
          makeHostResponse({ id: hostId, status: "connected" }),
      },
      providers: {
        list: async () => [
          {
            id: "claude-code-telemetry",
            displayName: "Custom",
            pluginId: "claude-code-telemetry",
          },
        ],
      },
      system: {
        usageLimits: async () => ({
          "claude-code-telemetry": {
            status: "ok",
            accountKey: "issuer:organization:123",
            accountEmail: "same@example.com",
            planLabel: "max",
            plan: { id: "max", multiplier: 20 },
            windows: [
              {
                label: "168 hour window",
                kind: "weekly",
                model: "fable",
                usedPercent: 50,
                resetsAt: null,
              },
            ],
          },
        }),
      },
    },
  });
  try {
    await startPlugin(plugin, { bb });
    const value = usageMeasurementSchema.parse(
      await harness.behavior.callRpc(usageFetchMethod, {
        resourceId: JSON.stringify(["host", "claude-code-telemetry"]),
        refresh: false,
      }),
    );
    expect(value).toMatchObject({
      accountKey: "issuer:organization:123",
      usage: {
        plan: { id: "max", multiplier: 20 },
        windows: [{ kind: "weekly", model: "fable" }],
      },
    });
    const inventory = usageResourceListSchema.parse(
      await harness.behavior.callRpc(usageListMethod, {}),
    );
    expect(inventory.resources[0]?.accountKey).toBe(value.accountKey);
  } finally {
    await harness.lifecycle.dispose();
  }
});

it("coalesces concurrent reads and makes a forced refresh wait for a fresh collection", async () => {
  let finish: (() => void) | undefined;
  const gate = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const collect = vi.fn(async () => {
    await gate;
    return {
      "claude-code-telemetry": {
        status: "ok" as const,
        accountEmail: null,
        planLabel: null,
        windows: [],
      },
    };
  });
  const { bb, harness } = createFakePluginHost({
    sdk: {
      hosts: {
        list: async () => [
          makeHostResponse({ id: "host", status: "connected" }),
        ],
        get: async ({ hostId }) =>
          makeHostResponse({ id: hostId, status: "connected" }),
      },
      providers: {
        list: async () => [
          {
            id: "claude-code-telemetry",
            displayName: "Custom",
            pluginId: "claude-code-telemetry",
          },
        ],
      },
      system: { usageLimits: collect },
    },
  });
  try {
    await startPlugin(plugin, { bb });
    const read = (refresh: boolean) =>
      harness.behavior.callRpc(usageFetchMethod, {
        resourceId: JSON.stringify(["host", "claude-code-telemetry"]),
        refresh,
      });
    const first = read(false);
    const second = read(false);
    const forced = read(true);
    await vi.waitFor(() => expect(collect).toHaveBeenCalledTimes(1));
    finish!();
    await Promise.all([first, second, forced]);
    expect(collect).toHaveBeenCalledTimes(2);
    expect(collect).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ refresh: true }),
    );
  } finally {
    finish?.();
    await harness.lifecycle.dispose();
  }
});

it("aborts usage collection when the standalone plugin is disposed", async () => {
  let signal: AbortSignal | undefined;
  const { bb, harness } = createFakePluginHost({ sdk: {
    hosts: { get: async () => makeHostResponse({ id: "host", status: "connected" }) },
    providers: { list: async () => [{ id: "claude-code-telemetry", pluginId: "claude-code-telemetry", displayName: "Custom" }] },
    system: { usageLimits: async (input) => {
      signal = input?.signal;
      return { "claude-code-telemetry": { status: "unauthenticated" as const, accountEmail: null, planLabel: null, message: "Sign in" } };
    } },
  } });
  try {
    await startPlugin(plugin, { bb });
    await harness.behavior.callRpc(usageFetchMethod, {
      resourceId: JSON.stringify(["host", "claude-code-telemetry"]), refresh: false,
    });
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal!.aborted).toBe(false);
  } finally { await harness.lifecycle.dispose(); }
  expect(signal!.aborted).toBe(true);
});

it("exposes the typed usage implementation independently of RPC registration", async () => {
  const list = vi.fn(async () => [makeHostResponse({ id: "host", status: "connected" })]);
  const usage = vi.fn(async () => ({}));
  const source = createUsageSource({
    hosts: { list, get: async () => makeHostResponse({ id: "host", status: "connected" }) },
    providers: { list: async () => [{ id: "claude-code-telemetry", pluginId: "claude-code-telemetry", displayName: "Custom" }], usage },
  });
  expect((await source.listResources()).resources).toHaveLength(1);
  expect(usage).not.toHaveBeenCalled();
  expect(list).toHaveBeenCalledTimes(1);
});
