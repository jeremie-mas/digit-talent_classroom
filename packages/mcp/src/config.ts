import { z } from 'zod';

const ZConfig = z.object({
  DIGIT_TALENT_API_URL: z.url().default('https://api.digit-talent.com'),
  DIGIT_TALENT_API_KEY: z.string().min(1),
  DIGIT_TALENT_USER_AGENT: z.string().min(1).default('digit-talent-mcp/0.0.9')
});

export type McpServerConfig = z.infer<typeof ZConfig>;

export function getConfig(env: NodeJS.ProcessEnv = process.env): McpServerConfig {
  return ZConfig.parse(env);
}
