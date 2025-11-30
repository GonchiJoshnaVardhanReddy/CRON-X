import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('3000'),
    GEMINI_API_URL: z.string().url(),
    GEMINI_API_KEY: z.string().min(1),
    GEMINI_MODEL: z.string().default('gemini-1.5-flash'),
    SERVICE_TOKEN: z.string().optional(),
    JWT_SECRET: z.string().optional(),
});

export const env = envSchema.parse(process.env);
