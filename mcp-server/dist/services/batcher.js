"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.batcher = exports.Batcher = void 0;
const uuid_1 = require("uuid");
const gemini_1 = require("./gemini");
const env_1 = require("../config/env");
class Batcher {
    constructor() {
        this.batch = [];
        this.flushTimer = null;
        this.startFlushTimer();
    }
    addEvent(event) {
        // Normalize
        const normalized = {
            ...event,
            event_id: event.event_id || (0, uuid_1.v4)(),
            timestamp: event.timestamp || new Date().toISOString(),
            action: ['login', 'cursor', 'command', 'keypress'].includes(event.action) ? event.action : 'unknown',
        };
        this.batch.push(normalized);
        if (this.batch.length >= env_1.env.BATCH_SIZE) {
            this.flush();
        }
    }
    startFlushTimer() {
        if (this.flushTimer)
            clearInterval(this.flushTimer);
        this.flushTimer = setInterval(() => {
            if (this.batch.length > 0) {
                this.flush();
            }
        }, env_1.env.BATCH_FLUSH_MS);
    }
    async flush() {
        const currentBatch = [...this.batch];
        this.batch = []; // Clear immediately
        console.log(`Flushing batch of ${currentBatch.length} events...`);
        try {
            // Mock Context Docs for now
            const contextDocs = [{ type: 'alert', summary: 'Previous failed login from IP 1.2.3.4' }];
            const results = await gemini_1.geminiService.analyzeBatch(currentBatch, contextDocs);
            this.processResults(results);
        }
        catch (error) {
            console.error('Failed to process batch:', error);
            // TODO: Push to Redis Dead Letter Queue
        }
    }
    processResults(results) {
        results.forEach(result => {
            if (result.severity !== 'low') {
                console.log(`[ALERT] ${result.severity.toUpperCase()} anomaly detected: ${result.reason}`);
                // TODO: POST to Alerts Service
            }
        });
    }
}
exports.Batcher = Batcher;
exports.batcher = new Batcher();
