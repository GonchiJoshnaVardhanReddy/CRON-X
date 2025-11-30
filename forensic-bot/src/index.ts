import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import NodeCache from 'node-cache';
import { env } from './config/env';
import { nluService } from './services/nlu';
import { ragService } from './services/rag';
import { geminiService } from './services/gemini';

const app = express();
const cache = new NodeCache({ stdTTL: 120 }); // 2 minutes cache

app.use(cors());
app.use(express.json());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit each IP to 10 requests per windowMs
});
app.use(limiter);

// Debug Endpoint
app.get('/debug/cache', (req, res) => {
    const keys = cache.keys();
    const data = keys.reduce((acc, key) => {
        acc[key] = cache.get(key);
        return acc;
    }, {} as any);
    res.json(data);
});

app.get('/health', async (req, res) => {
    let geminiStatus = 'unknown';
    try {
        if (env.GEMINI_API_URL) {
            geminiStatus = 'configured';
        }
    } catch (e) {
        geminiStatus = 'error';
    }

    res.json({
        status: 'ok',
        service: 'forensic-bot',
        gemini: geminiStatus,
        timestamp: new Date().toISOString()
    });
});

app.post('/query', async (req, res) => {
    const { query } = req.body;

    if (!query) {
        res.status(400).json({ error: 'Query is required' });
        return;
    }

    // Check Cache
    const cached = cache.get(query);
    if (cached) {
        res.json(cached);
        return;
    }

    try {
        // 1. NLU Extraction
        const filters = nluService.extractFilters(query);

        // 2. Retrieve Context
        const context = await ragService.retrieveContext(filters);

        // 3. Gemini Analysis
        const result = await geminiService.generateResponse(query, context);

        if (!result) {
            res.status(500).json({ error: 'Failed to generate response' });
            return;
        }

        // Cache Result
        cache.set(query, { ...result, raw_context_ids: context.alerts.map(a => a.id) });

        res.json({ ...result, raw_context_ids: context.alerts.map(a => a.id) });

    } catch (error) {
        console.error('Query processing failed:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(env.PORT, () => {
    console.log(`ForensicBot running on port ${env.PORT}`);
});
