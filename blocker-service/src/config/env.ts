import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('8006'),
    SERVICE_TOKEN: z.string().optional(),
});

export const env = envSchema.parse(process.env);
