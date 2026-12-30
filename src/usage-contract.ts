import { z } from "zod";
import { defineService, method } from "@get-bb/plugin";
import { UsageSources } from "@get-bb/plugins/provider-usage";
export {
  usageMeasurementSchema,
  usagePlanSchema,
  usageWindowKindSchema,
  type UsageMeasurement,
} from "@get-bb/plugins/provider-usage";

const { list, read } = UsageSources.members;
export const usageResourceListSchema = list.output;
export const usageListInputSchema = list.input;
export const usageFetchInputSchema = read.input;
export const usageListMethod = "provider-usage.v1.listResources";
export const usageFetchMethod = "provider-usage.v1.getResource";
export const UsageSource = defineService("claude-code-telemetry/usage", {
  listResources: method({
    input: list.input,
    output: list.output,
    description: "Cheap complete inventory of resources owned by this source. Reads local metadata only; never refreshes quota or contacts providers. IDs are stable and source-local. Resource order is display order. Shared label preserves empty groups. Resources may disappear between list and fetch.",
    alias: { method: usageListMethod, discoverable: true },
  }),
  getResource: method({
    input: read.input,
    output: read.output,
    description: "Returns actual usage for exactly one listed resource, even when refresh is false. False permits cached observations; true requests a fresh attempt. Never collects other resources as a side effect. A removed resource fails the RPC; consumers relist. Per-account authentication and collection failures are usage states. observedAt is the last successful measurement time.",
    alias: { method: usageFetchMethod, discoverable: true },
  }),
});
export interface UsageSource {
  listResources(): Promise<z.infer<typeof list.output>>;
  getResource(input: z.infer<typeof read.input>): Promise<z.infer<typeof read.output>>;
}
