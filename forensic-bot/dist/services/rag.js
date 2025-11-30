"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ragService = exports.RAGService = void 0;
class RAGService {
    async retrieveContext(filters) {
        // Mock Alerts
        const alerts = [
            { id: 'alert-1', created_at: new Date().toISOString(), ip: filters.ip || '192.168.1.10', severity: 'high', reason: 'Multiple failed logins' },
            { id: 'alert-2', created_at: new Date(Date.now() - 3600000).toISOString(), ip: filters.ip || '192.168.1.10', severity: 'medium', reason: 'Port scan detected' },
        ];
        // Mock Logs
        const logs = [
            { timestamp: new Date().toISOString(), message: `Failed password for root from ${filters.ip || '192.168.1.10'}` },
            { timestamp: new Date(Date.now() - 1000).toISOString(), message: `Connection closed by ${filters.ip || '192.168.1.10'}` },
        ];
        return { alerts, logs };
    }
}
exports.RAGService = RAGService;
exports.ragService = new RAGService();
