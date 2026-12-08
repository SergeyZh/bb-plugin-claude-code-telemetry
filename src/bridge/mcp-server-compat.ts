// Backported from get-bb/bb 77d3425 (MIT); Plugin SDK 0.6.214 predates HTTP MCP contributions.
import { z } from "zod";

export const bridgeMcpServerSchema = z
  .object({
    type: z.literal("http"),
    name: z.string().min(1),
    url: z.string().min(1),
    headers: z.record(z.string(), z.string()),
  })
  .passthrough();
export type BridgeMcpServer = z.infer<typeof bridgeMcpServerSchema>;
