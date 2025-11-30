import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { geminiService } from './services/gemini';

const app = express();

app.use(cors());
app.use(express.json());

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
        const analysis = await geminiService.analyzeEvent(event);

        if (!analysis) {
            res.status(500).json({ error: 'Failed to analyze event or invalid response from AI' });
            return;
        }

        res.json(analysis);
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
    console.log(`Gemini Service configured for model: ${env.GEMINI_MODEL}`);
});
