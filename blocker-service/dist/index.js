"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const uuid_1 = require("uuid");
const env_1 = require("./config/env");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Mock Audit Log
const auditLog = [];
app.post('/unblock', (req, res) => {
    const { ip, requested_by, reason, request_id } = req.body;
    const authHeader = req.headers.authorization;
    // Simple Auth Check (Mock)
    if (!authHeader && req.headers['x-service-token'] !== env_1.env.SERVICE_TOKEN) {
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
        id: (0, uuid_1.v4)(),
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
app.listen(env_1.env.PORT, () => {
    console.log(`Blocker Service running on port ${env_1.env.PORT}`);
});
