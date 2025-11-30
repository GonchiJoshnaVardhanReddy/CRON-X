"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const node_cache_1 = __importDefault(require("node-cache"));
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("./config/env");
const batcher_1 = require("./services/batcher");
const gemini_1 = require("./services/gemini");
const app = (0, express_1.default)();
const cache = new node_cache_1.default({ stdTTL: 300 }); // 5 minutes cache
// Rate Limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: 60, // limit each IP to 60 requests per minute
});
app.use(limiter);
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Debug Endpoint
app.get('/debug/cache', (req, res) => {
    // In a real app, protect this with admin check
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
        // Non-fatal connectivity check (just checking if we can resolve the host)
        // In a real scenario, we might try a lightweight API call if quota allows
        if (env_1.env.GEMINI_API_URL) {
            geminiStatus = 'configured';
        }
    }
    catch (e) {
        geminiStatus = 'error';
    }
    res.json({
        status: 'ok',
        service: 'mcp-server',
        gemini: geminiStatus,
        timestamp: new Date().toISOString()
    });
});
app.post('/events', (req, res) => {
    const body = req.body;
    if (Array.isArray(body)) {
        body.forEach(e => batcher_1.batcher.addEvent(e));
    }
    else {
        batcher_1.batcher.addEvent(body);
    }
    res.status(202).json({ status: 'accepted' });
});
app.post('/recheck', async (req, res) => {
    const { ip, sample_event } = req.body;
    const authHeader = req.headers.authorization;
    // Simple Auth Check (Mock)
    if (!authHeader && req.headers['x-service-token'] !== env_1.env.SERVICE_TOKEN) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    if (!ip) {
        res.status(400).json({ error: 'IP is required' });
        return;
    }
    // Check Cache
    const cacheKey = `recheck:${ip}`;
    const cached = cache.get(cacheKey);
    if (cached) {
        res.json({ ...cached, cached: true });
        return;
    }
    try {
        // Mock Context Retrieval
        const contextDocs = [{ type: 'alert', summary: `Manual recheck for ${ip}` }];
        // Construct a single-event batch for analysis
        const event = sample_event || {
            event_id: 'manual-recheck',
            timestamp: new Date().toISOString(),
            action: 'manual_check',
            source_ip: ip
        };
        const results = await gemini_1.geminiService.analyzeBatch([event], contextDocs);
        // Check for auto-block suggestion
        const analysis = results[0];
        const suggest_auto_block = analysis && ['high', 'critical'].includes(analysis.severity);
        const responseData = { analysis, suggest_auto_block };
        // Store in Cache
        cache.set(cacheKey, responseData);
        // Log Correlation
        const responseHash = crypto_1.default.createHash('sha256').update(JSON.stringify(responseData)).digest('hex');
        console.log(`[GEMINI] Recheck for ${ip} completed. Hash: ${responseHash}`);
        res.json(responseData);
    }
    catch (error) {
        console.error('Recheck failed:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
app.listen(env_1.env.PORT, () => {
    console.log(`MCP Server running on port ${env_1.env.PORT}`);
});
