"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    PORT: zod_1.z.string().default('8004'),
    GEMINI_API_URL: zod_1.z.string().url(),
    GEMINI_API_KEY: zod_1.z.string().min(1),
    GEMINI_MODEL: zod_1.z.string().default('gemini-1.5-flash'),
    ALERTS_SERVICE_URL: zod_1.z.string().url().optional(),
    REDIS_URL: zod_1.z.string().default('redis://localhost:6379'),
    SERVICE_TOKEN: zod_1.z.string().optional(),
    BATCH_SIZE: zod_1.z.coerce.number().default(10),
    BATCH_FLUSH_MS: zod_1.z.coerce.number().default(5000),
    AUTO_BLOCK: zod_1.z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});
exports.env = envSchema.parse(process.env);
