import axios from 'axios';
import { z } from 'zod';
import { env } from '../config/env';

// Schema for the expected Gemini output
const AnomalyAnalysisSchema = z.object({
    is_anomaly: z.boolean(),
    severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    confidence: z.number().min(0).max(1),
    reasoning: z.array(z.string()),
    recommended_actions: z.array(z.string()),
});

export type AnomalyAnalysis = z.infer<typeof AnomalyAnalysisSchema>;

interface LogEntry {
    id: string;
    timestamp: string;
    source: string;
    message: string;
}

export class GeminiService {
    private static readonly MAX_RETRIES = 3;

    /**
     * Mock retrieval of relevant logs/alerts.
     * In a real system, this would query ElasticSearch or Postgres.
     */
    private async retrieveContext(query: string): Promise<LogEntry[]> {
        // Mock data
        return [
            { id: '1', timestamp: new Date().toISOString(), source: 'firewall', message: 'Blocked inbound connection from 192.168.1.50' },
            { id: '2', timestamp: new Date().toISOString(), source: 'auth', message: 'Failed login attempt for user admin' },
            { id: '3', timestamp: new Date().toISOString(), source: 'system', message: 'CPU usage spiked to 95%' },
        ];
    }

    /**
     * Analyze an event using Gemini with RAG and strict JSON validation.
     */
    public async analyzeEvent(eventDescription: string): Promise<AnomalyAnalysis | null> {
        try {
            const context = await this.retrieveContext(eventDescription);
            const contextString = context.map(c => `[${c.timestamp}] ${c.source}: ${c.message}`).join('\n');

            const systemPrompt = `
        You are an advanced cybersecurity analyst AI (CRON-X).
        Your task is to analyze the following event and provided context logs to determine if it represents a security anomaly.
        
        CONTEXT LOGS:
        ${contextString}

        EVENT TO ANALYZE:
        ${eventDescription}

        INSTRUCTIONS:
        1. Analyze the event in the context of the logs.
        2. Determine if it is an anomaly.
        3. Assign a severity level.
        4. Provide reasoning and recommended actions.
        5. YOU MUST RETURN STRICT JSON ONLY. NO MARKDOWN. NO EXPLANATIONS OUTSIDE JSON.
        
        OUTPUT SCHEMA:
        {
          "is_anomaly": boolean,
          "severity": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
          "confidence": number (0.0 to 1.0),
          "reasoning": string[],
          "recommended_actions": string[]
        }
      `;

            // Construct the request payload for Gemini API
            // Note: This structure depends on the specific Gemini API version/endpoint. 
            // Using the standard generateContent structure for v1beta.
            const payload = {
                contents: [{
                    parts: [{ text: systemPrompt }]
                }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            };

            const url = `${env.GEMINI_API_URL}/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;

            const response = await axios.post(url, payload, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 10000 // 10s timeout
            });

            const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!rawText) {
                console.error('Gemini returned empty response');
                return null;
            }

            // Parse and Validate JSON
            try {
                const json = JSON.parse(rawText);
                const validated = AnomalyAnalysisSchema.parse(json);
                return validated;
            } catch (parseError) {
                console.error('Failed to parse or validate Gemini output:', parseError);
                console.error('Raw output:', rawText);
                return null;
            }

        } catch (error) {
            console.error('Error calling Gemini service:', error);
            return null;
        }
    }
}

export const geminiService = new GeminiService();
