"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nluService = exports.NLUService = void 0;
class NLUService {
    extractFilters(query) {
        const filters = {};
        // Extract IP
        const ipMatch = query.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/);
        if (ipMatch)
            filters.ip = ipMatch[0];
        // Extract Time Range (e.g., 7d, 24h, 30m)
        const timeMatch = query.match(/\b(\d+)(d|h|m)\b/);
        if (timeMatch)
            filters.time_range = timeMatch[0];
        // Extract Severity
        if (query.toLowerCase().includes('critical'))
            filters.severity = 'critical';
        else if (query.toLowerCase().includes('high'))
            filters.severity = 'high';
        else if (query.toLowerCase().includes('medium'))
            filters.severity = 'medium';
        else if (query.toLowerCase().includes('low'))
            filters.severity = 'low';
        // Extract User ID (simple heuristic: user_123 or user:123)
        const userMatch = query.match(/\buser[_\:]?(\w+)\b/i);
        if (userMatch)
            filters.user_id = userMatch[1];
        return filters;
    }
}
exports.NLUService = NLUService;
exports.nluService = new NLUService();
