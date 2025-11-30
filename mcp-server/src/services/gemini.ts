import axios from 'axios';
import { z } from 'zod';
import { env } from '../config/env';
import { v4 as uuidv4 } from 'uuid';

// Output Schema
const GeminiResultSchema = z.object({
    event_id: z.string(),
    anomaly_score: z.number().min(0).max(1),
    severity: z.enum(['low', 'mid', 'high', 'critical']),
    reason: z.string().max(200),
});

const GeminiResponseSchema = z.object({
    results: z.array(GeminiResultSchema),
});

export type GeminiResult = z.infer<typeof GeminiResultSchema>;

export class GeminiService {

    public async analyzeBatch(events: any[], contextDocs: any[]): Promise<GeminiResult[]> {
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

        const url = `${env.GEMINI_API_URL}/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;

        try {
            const response = await axios.post(url, payload, {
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

        } catch (error) {
            console.error('Gemini Batch Analysis Failed:', error);
            // In a real implementation, we would implement retry logic here or in the caller
            throw error;
        }
    }
}

export const geminiService = new GeminiService();
