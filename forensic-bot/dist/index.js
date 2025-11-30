"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const node_cache_1 = __importDefault(require("node-cache"));
const env_1 = require("./config/env");
const nlu_1 = require("./services/nlu");
const rag_1 = require("./services/rag");
const gemini_1 = require("./services/gemini");
const app = (0, express_1.default)();
const cache = new node_cache_1.default({ stdTTL: 120 }); // 2 minutes cache
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Rate Limiting
const limiter = (0, express_rate_limit_1.default)({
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
    }, {});
    res.json(data);
});
app.get('/health', async (req, res) => {
    let geminiStatus = 'unknown';
    try {
        if (env_1.env.GEMINI_API_URL) {
            geminiStatus = 'configured';
        }
    }
    catch (e) {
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
        const filters = nlu_1.nluService.extractFilters(query);
        // 2. Retrieve Context
        const context = await rag_1.ragService.retrieveContext(filters);
        // 3. Gemini Analysis
        const result = await gemini_1.geminiService.generateResponse(query, context);
        if (!result) {
            res.status(500).json({ error: 'Failed to generate response' });
            return;
        }
        // Cache Result
        cache.set(query, { ...result, raw_context_ids: context.alerts.map(a => a.id) });
        res.json({ ...result, raw_context_ids: context.alerts.map(a => a.id) });
    }
    catch (error) {
        console.error('Query processing failed:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
app.listen(env_1.env.PORT, () => {
    console.log(`ForensicBot running on port ${env_1.env.PORT}`);
});
