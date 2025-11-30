import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('8004'),
    GEMINI_API_URL: z.string().url(),
    GEMINI_API_KEY: z.string().min(1),
    GEMINI_MODEL: z.string().default('gemini-1.5-flash'),
    ALERTS_SERVICE_URL: z.string().url().optional(),
    REDIS_URL: z.string().default('redis://localhost:6379'),
    SERVICE_TOKEN: z.string().optional(),
    BATCH_SIZE: z.coerce.number().default(10),
    BATCH_FLUSH_MS: z.coerce.number().default(5000),
    AUTO_BLOCK: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});

export const env = envSchema.parse(process.env);
