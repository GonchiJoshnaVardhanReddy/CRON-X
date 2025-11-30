import { QueryFilters } from './nlu';

export class RAGService {
    public async retrieveContext(filters: QueryFilters) {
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

export const ragService = new RAGService();
