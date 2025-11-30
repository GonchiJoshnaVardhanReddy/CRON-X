"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.geminiService = exports.GeminiService = void 0;
const axios_1 = __importDefault(require("axios"));
const zod_1 = require("zod");
const env_1 = require("../config/env");
// Output Schema
const GeminiResultSchema = zod_1.z.object({
    event_id: zod_1.z.string(),
    anomaly_score: zod_1.z.number().min(0).max(1),
    severity: zod_1.z.enum(['low', 'mid', 'high', 'critical']),
    reason: zod_1.z.string().max(200),
});
const GeminiResponseSchema = zod_1.z.object({
    results: zod_1.z.array(GeminiResultSchema),
});
class GeminiService {
    async analyzeBatch(events, contextDocs) {
        const systemPrompt = `
      You are a strict JSON-output responder used by the CRON-X system to evaluate batches of security events.
      - Input will include: up to 10 context documents (alerts, recent logs) and a batch of events.
      - Output MUST be valid JSON matching exactly this schema:
        { "results": [ { "event_id": "<uuid>", "anomaly_score": <0-1 float>, "severity": "low|mid|high|critical", "reason": "<short explanation, <200 chars>" } ] }
      - Do NOT include any extra fields, commentary, or markdown.
      - When computing anomaly_score:
        - Add weight for events at odd hours (00:00-04:59), failed login attempts in meta, sudden geo/ASN changes, rapid cursor velocity anomalies.
        - Keep scoring deterministic based on provided evidence only.
      - If you lack context, return anomaly_score = 0.0 and severity = "low" with reason "insufficient context".
    `;
        const payload = {
            contents: [{
                    parts: [{
                            text: `${systemPrompt}\n\nCONTEXT DOCS:\n${JSON.stringify(contextDocs)}\n\nEVENTS TO ANALYZE:\n${JSON.stringify(events)}`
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
                timeout: 30000 // 30s timeout for batch processing
            });
            const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText) {
                throw new Error('Empty response from Gemini');
            }
            const json = JSON.parse(rawText);
            const validated = GeminiResponseSchema.parse(json);
            return validated.results;
        }
        catch (error) {
            console.error('Gemini Batch Analysis Failed:', error);
            // In a real implementation, we would implement retry logic here or in the caller
            throw error;
        }
    }
}
exports.GeminiService = GeminiService;
exports.geminiService = new GeminiService();
