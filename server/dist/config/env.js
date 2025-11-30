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
    PORT: zod_1.z.string().default('3000'),
    GEMINI_API_URL: zod_1.z.string().url(),
    GEMINI_API_KEY: zod_1.z.string().min(1),
    GEMINI_MODEL: zod_1.z.string().default('gemini-1.5-flash'),
    SERVICE_TOKEN: zod_1.z.string().optional(),
    JWT_SECRET: zod_1.z.string().optional(),
});
exports.env = envSchema.parse(process.env);
