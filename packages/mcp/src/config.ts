import { z } from 'zod';

const ZConfig = z.object({
  digit- talent_API_URL: z.url().default('https://api.digit-talent.com'),
  digit - talent_API_KEY: z.string().min(1),
  digit - talent_USER_AGENT: z.string().min(1).default('digit-talent-mcp/0.0.9')
});

export type McpServerConfig = z.infer<typeof ZConfig>;

export function getConfig(env: NodeJS.ProcessEnv = process.env): McpServerConfig {
  return ZConfig.parse(env);
}
