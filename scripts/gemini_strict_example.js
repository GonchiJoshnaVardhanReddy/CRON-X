const axios = require('axios');
const Ajv = require('ajv');

const schema = {
    type: 'object',
    properties: {
        results: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    event_id: { type: 'string' },
                    anomaly_score: { type: 'number', minimum: 0, maximum: 1 },
                    severity: { type: 'string', enum: ['low', 'mid', 'high', 'critical'] },
                    reason: { type: 'string' }
                },
                required: ['event_id', 'anomaly_score', 'severity', 'reason']
            }
        }
    },
    required: ['results']
};

async function callGemini() {
    try {
        // Ensure environment variables are set
        if (!process.env.GEMINI_API_URL || !process.env.GEMINI_API_KEY) {
            throw new Error('Missing GEMINI_API_URL or GEMINI_API_KEY');
        }

        const resp = await axios.post(process.env.GEMINI_API_URL, {
            model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
            input: {
                system: 'You are a strict JSON outputting anomaly detection system.',
                documents: [], // Add context documents here
                prompt: 'Analyze the following events...'
            }
        }, {
            headers: { Authorization: `Bearer ${process.env.GEMINI_API_KEY}` }
        });

        const ajv = new Ajv();
        const validate = ajv.compile(schema);

        if (!validate(resp.data)) {
            console.error('Invalid JSON output from Gemini:', validate.errors);
            // Handle invalid output (e.g., retry, fallback, log)
        } else {
            console.log('Valid Gemini Response:', resp.data);
        }
    } catch (error) {
        console.error('Gemini API call failed:', error.message);
    }
}

// To run this script:
// 1. npm install axios ajv
// 2. Set GEMINI_API_URL and GEMINI_API_KEY env vars
// 3. node gemini_strict_example.js
module.exports = { callGemini };
