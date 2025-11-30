import axios from 'axios';
import { z } from 'zod';
import { env } from '../config/env';

const ForensicResponseSchema = z.object({
    summary: z.string().max(300),
    counts_by_severity: z.object({
        critical: z.number(),
        high: z.number(),
        mid: z.number(),
        low: z.number(),
    }),
    top_ips: z.array(z.object({
        ip: z.string(),
        count: z.number(),
    })),
    examples: z.array(z.object({
        alert_id: z.string(),
        created_at: z.string(),
        ip: z.string(),
        severity: z.string(),
        reason: z.string(),
    })).max(5),
    drill_links: z.array(z.object({
        label: z.string(),
        query_params: z.string(),
    })),
});

export type ForensicResponse = z.infer<typeof ForensicResponseSchema>;

export class GeminiService {
    public async generateResponse(query: string, context: any): Promise<ForensicResponse | null> {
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

        const url = `${env.GEMINI_API_URL}/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;

        try {
            const response = await axios.post(url, payload, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 15000
            });

            const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText) throw new Error('Empty Gemini response');

            const json = JSON.parse(rawText);
            return ForensicResponseSchema.parse(json);

        } catch (error) {
            console.error('Gemini Forensic Analysis Failed:', error);
            return null;
        }
    }
}

export const geminiService = new GeminiService();
