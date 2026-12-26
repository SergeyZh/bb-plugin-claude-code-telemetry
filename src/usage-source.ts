import type { BbPluginApi } from "@get-bb/plugin-sdk";
import { experimental_BbHttpError } from "./http-error-compat.js";
import { z } from "zod";
import {
  usageMeasurementSchema,
  usagePlanSchema,
  usageWindowKindSchema,
  type UsageMeasurement,
  type UsageSource,
  usageSourceRpcContract,
  usageListMethod,
  usageFetchMethod,
} from "./usage-contract.js";

const locatorSchema = z.tuple([z.string().min(1), z.string().min(1)]);
const metadataSchema = z.object({
  accountKey: z.string().min(1).nullable().catch(null),
  plan: usagePlanSchema.nullable().catch(null),
});
const windowMetadataSchema = z.object({
  kind: usageWindowKindSchema.catch("custom"),
  model: z.string().nullable().catch(null),
});

// The standalone V1 adapter supplies the same dependencies as upstream's
// Hosts/Providers services without requiring the host's service graph.
export interface UsageSourceDependencies {
  hosts: {
    list(): Promise<readonly { id: string; name: string }[]>;
    get(hostId: string): Promise<{ status: string }>;
  };
  providers: {
    list(input: { hostId: string; capability: "usage" }): Promise<readonly { id: string; pluginId: string; displayName: string }[]>;
    usage: BbPluginApi["sdk"]["system"]["usageLimits"];
  };
}

export function createUsageSource({
  hosts,
  providers,
}: {
  readonly hosts: UsageSourceDependencies["hosts"];
  readonly providers: UsageSourceDependencies["providers"];
}): UsageSource {
  const cache = new Map<string, UsageMeasurement>();
  const pending = new Map<
    string,
    { refresh: boolean; promise: Promise<UsageMeasurement> }
  >();
  const load = async (
    resourceId: string,
    refresh: boolean,
  ): Promise<UsageMeasurement> => {
    const [hostId, providerId] = locatorSchema.parse(JSON.parse(resourceId));
    const host = await hosts.get(hostId).catch((error: unknown) => {
      // Preserve the fork's unbranded 404 fallback for older hosts.
      if (
        (error instanceof experimental_BbHttpError && error.status === 404) ||
        (error instanceof Error && "status" in error && error.status === 404)
      )
        throw new Error("Usage resource no longer exists.");
      throw error;
    });
    const previous = cache.get(resourceId);
    const unavailable = (message: string) =>
      usageMeasurementSchema.parse({
        accountKey: previous?.accountKey ?? null,
        observedAt: previous?.observedAt ?? null,
        usage: {
          status: "error",
          accountEmail: null,
          planLabel: null,
          message,
        },
      });
    if (host.status === "disconnected")
      return unavailable("Machine is disconnected.");
    const available = await providers.list({
      hostId,
      capability: "usage",
    });
    if (
      !available.some(
        (provider) =>
          provider.id === providerId &&
          provider.pluginId === "claude-code-telemetry" &&
          provider.id === "claude-code-telemetry",
      )
    )
      throw new Error("Usage resource no longer exists.");
    if (
      !refresh &&
      previous?.usage.status === "ok" &&
      previous.observedAt !== null &&
      Date.now() - previous.observedAt < 60_000
    )
      return previous;
    const promise = (async () => {
      try {
        const result = await providers.usage({
          hostId,
          providerId,
          refresh,
        });
        const usage = result[providerId];
        if (!usage) throw new Error("Provider returned no usage information.");
        const metadata = metadataSchema.parse(usage);
        const value = usageMeasurementSchema.parse({
          accountKey: metadata.accountKey,
          observedAt:
            usage.status === "ok" ? Date.now() : (previous?.observedAt ?? null),
          usage: {
            ...usage,
            accountEmail: usage.accountEmail ?? null,
            planLabel: usage.planLabel ?? null,
            plan: metadata.plan,
            ...(usage.status === "ok"
              ? {
                  windows: usage.windows.map((window, index) => ({
                    ...window,
                    ...windowMetadataSchema.parse(window),
                    id: `${index}:${window.label}`,
                    cost: window.cost ?? null,
                  })),
                }
              : {}),
          },
        });
        cache.set(resourceId, value);
        return value;
      } catch {
        return unavailable("Usage could not be collected from this machine.");
      }
    })();
    return promise;
  };
  const collect = async (
    resourceId: string,
    refresh: boolean,
  ): Promise<UsageMeasurement> => {
    const running = pending.get(resourceId);
    if (running) {
      if (!refresh || running.refresh) return running.promise;
      await running.promise.catch(() => undefined);
      return collect(resourceId, refresh);
    }
    const promise = load(resourceId, refresh).finally(() =>
      pending.delete(resourceId),
    );
    pending.set(resourceId, { refresh, promise });
    return promise;
  };
  return {
    async listResources() {
      const machines = await hosts.list();
      const resources = (
        await Promise.all(
          machines.map(async (host) => {
            const available = await providers.list({
              hostId: host.id,
              capability: "usage",
            });
            return available
              .filter(
                (provider) =>
                  provider.pluginId === "claude-code-telemetry" &&
                  provider.id === "claude-code-telemetry",
              )
              .map((provider) => {
                const id = JSON.stringify([host.id, provider.id]);
                return {
                  id,
                  accountKey: cache.get(id)?.accountKey ?? null,
                  providerId: provider.id,
                  label: provider.displayName,
                  scope: {
                    kind: "host" as const,
                    hostId: host.id,
                    hostName: host.name,
                  },
                };
              });
          }),
        )
      ).flat();
      const ids = new Set(resources.map((resource) => resource.id));
      for (const id of cache.keys()) if (!ids.has(id)) cache.delete(id);
      return { resources };
    },
    getResource: ({ resourceId, refresh }) => collect(resourceId, refresh),
  };
}

// Keep upstream's public RPC aliases available to existing usage consumers.
export function registerUsageSource(bb: BbPluginApi) {
  const lifetime = new AbortController();
  bb.onDispose(() => lifetime.abort());
  const source = createUsageSource({
    hosts: {
      list: () => bb.sdk.hosts.list(),
      get: (hostId) => bb.sdk.hosts.get({ hostId }),
    },
    providers: {
      list: (input) => bb.sdk.providers.list(input),
      usage: (input) => bb.sdk.system.usageLimits({ ...input, signal: lifetime.signal }),
    },
  });
  bb.rpc.register(usageSourceRpcContract, {
    [usageListMethod]: () => source.listResources(),
    [usageFetchMethod]: (input) => source.getResource(input),
  }, {
    experimental_discoverable: true,
    experimental_description:
      "Host-local usage owned by the Claude Code Telemetry provider plugin. Inventory reads metadata only. Independent of display plugins.",
  });
}
