import * as z from 'zod';

const envSchema = z.object({
  SMTP_HOST: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_SENDER: z.string().optional(),
  SMTP_USER: z.string().optional(),
  ZOHO_TOKEN: z.string().optional(),
  /** Dashboard origin for absolute email asset URLs (e.g. http://localhost:5173). */
  DASHBOARD_ORIGIN: z.string().optional(),
  /** Optional override for the platform logo shown in system emails. */
  BRAND_LOGO_URL: z.string().optional()
});

export const env = envSchema.parse(process.env);
