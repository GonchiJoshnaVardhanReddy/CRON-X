import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { env } from './config/env';

const app = express();

app.use(cors());
app.use(express.json());

// Mock Audit Log
const auditLog: any[] = [];

app.post('/unblock', (req, res) => {
    const { ip, requested_by, reason, request_id } = req.body;
    const authHeader = req.headers.authorization;

    // Simple Auth Check (Mock)
    if (!authHeader && req.headers['x-service-token'] !== env.SERVICE_TOKEN) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    if (!ip || !requested_by || !reason) {
        res.status(400).json({ error: 'Missing required fields: ip, requested_by, reason' });
        return;
    }

    // Perform Unblock (Mock)
    console.log(`[BLOCKER] Unblocking IP: ${ip} requested by ${requested_by}`);

    const auditEntry = {
        id: uuidv4(),
        action: 'UNBLOCK',
        ip,
        requested_by,
        reason,
        request_id: request_id || null,
        timestamp: new Date().toISOString(),
        status: 'SUCCESS'
    };

    auditLog.push(auditEntry);

    res.json({
        message: 'IP unblocked successfully',
        audit_entry: auditEntry
    });
});

app.get('/audit', (req, res) => {
    res.json(auditLog);
});

app.listen(env.PORT, () => {
    console.log(`Blocker Service running on port ${env.PORT}`);
});
