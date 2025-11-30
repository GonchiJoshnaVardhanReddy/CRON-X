"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.geminiService = exports.GeminiService = void 0;
const axios_1 = __importDefault(require("axios"));
const zod_1 = require("zod");
const env_1 = require("../config/env");
const ForensicResponseSchema = zod_1.z.object({
    summary: zod_1.z.string().max(300),
    counts_by_severity: zod_1.z.object({
        critical: zod_1.z.number(),
        high: zod_1.z.number(),
        mid: zod_1.z.number(),
        low: zod_1.z.number(),
    }),
    top_ips: zod_1.z.array(zod_1.z.object({
        ip: zod_1.z.string(),
        count: zod_1.z.number(),
    })),
    examples: zod_1.z.array(zod_1.z.object({
        alert_id: zod_1.z.string(),
        created_at: zod_1.z.string(),
        ip: zod_1.z.string(),
        severity: zod_1.z.string(),
        reason: zod_1.z.string(),
    })).max(5),
    drill_links: zod_1.z.array(zod_1.z.object({
        label: zod_1.z.string(),
        query_params: zod_1.z.string(),
    })),
});
class GeminiService {
    async generateResponse(query, context) {
        const systemPrompt = `
      You are a specialized cybersecurity forensic assistant.
      Your task is to answer the user's query based ONLY on the provided context documents (alerts and logs).
      
      INSTRUCTIONS:
      1. Analyze the provided context documents.
      2. Summarize the findings in one paragraph (< 300 chars).
      3. Calculate counts by severity.
      4. Identify top IPs.
      5. Provide up to 5 examples.
      6. Suggest drill-down links.
      7. DO NOT HALLUCINATE. If no data matches, return empty counts/examples and a summary stating no data found.
      8. OUTPUT MUST BE STRICT JSON matching the schema.
      
      OUTPUT SCHEMA:
      {
        "summary": "string",
        "counts_by_severity": { "critical": int, "high": int, "mid": int, "low": int },
        "top_ips": [{ "ip": "string", "count": int }],
        "examples": [{ "alert_id": "string", "created_at": "string", "ip": "string", "severity": "string", "reason": "string" }],
        "drill_links": [{ "label": "string", "query_params": "string" }]
      }
    `;
        const payload = {
            contents: [{
                    parts: [{
                            text: `${systemPrompt}\n\nUSER QUERY: ${query}\n\nCONTEXT:\n${JSON.stringify(context)}`
                        }]
                }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        };
        const url = `${env_1.env.GEMINI_API_URL}/${env_1.env.GEMINI_MODEL}:generateContent?key=${env_1.env.GEMINI_API_KEY}`;
        try {
            const response = await axios_1.default.post(url, payload, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 15000
            });
            const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText)
                throw new Error('Empty Gemini response');
            const json = JSON.parse(rawText);
            return ForensicResponseSchema.parse(json);
        }
        catch (error) {
            console.error('Gemini Forensic Analysis Failed:', error);
            return null;
        }
    }
}
exports.GeminiService = GeminiService;
exports.geminiService = new GeminiService();
