import { v4 as uuidv4 } from 'uuid';
import { geminiService, GeminiResult } from './gemini';
import { env } from '../config/env';

interface Event {
    event_id: string;
    timestamp: string;
    action: string;
    [key: string]: any;
}

export class Batcher {
    private batch: Event[] = [];
    private flushTimer: NodeJS.Timeout | null = null;

    constructor() {
        this.startFlushTimer();
    }

    public addEvent(event: any) {
        // Normalize
        const normalized: Event = {
            ...event,
            event_id: event.event_id || uuidv4(),
            timestamp: event.timestamp || new Date().toISOString(),
            action: ['login', 'cursor', 'command', 'keypress'].includes(event.action) ? event.action : 'unknown',
        };

        this.batch.push(normalized);

        if (this.batch.length >= env.BATCH_SIZE) {
            this.flush();
        }
    }

    private startFlushTimer() {
        if (this.flushTimer) clearInterval(this.flushTimer);
        this.flushTimer = setInterval(() => {
            if (this.batch.length > 0) {
                this.flush();
            }
        }, env.BATCH_FLUSH_MS);
    }

    private async flush() {
        const currentBatch = [...this.batch];
        this.batch = []; // Clear immediately

        console.log(`Flushing batch of ${currentBatch.length} events...`);

        try {
            // Mock Context Docs for now
            const contextDocs = [{ type: 'alert', summary: 'Previous failed login from IP 1.2.3.4' }];

            const results = await geminiService.analyzeBatch(currentBatch, contextDocs);

            this.processResults(results);

        } catch (error) {
            console.error('Failed to process batch:', error);
            // TODO: Push to Redis Dead Letter Queue
        }
    }

    private processResults(results: GeminiResult[]) {
        results.forEach(result => {
            if (result.severity !== 'low') {
                console.log(`[ALERT] ${result.severity.toUpperCase()} anomaly detected: ${result.reason}`);
                // TODO: POST to Alerts Service
            }
        });
    }
}

export const batcher = new Batcher();
