"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const gemini_1 = require("./services/gemini");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.post('/api/analyze', async (req, res) => {
    const { event } = req.body;
    if (!event) {
        res.status(400).json({ error: 'Event description is required' });
        return;
    }
    try {
        const analysis = await gemini_1.geminiService.analyzeEvent(event);
        if (!analysis) {
            res.status(500).json({ error: 'Failed to analyze event or invalid response from AI' });
            return;
        }
        res.json(analysis);
    }
    catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
app.listen(env_1.env.PORT, () => {
    console.log(`Server running on port ${env_1.env.PORT}`);
    console.log(`Gemini Service configured for model: ${env_1.env.GEMINI_MODEL}`);
});
