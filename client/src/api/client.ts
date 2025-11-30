import axios from 'axios';
import { mockAlerts, mockSessions, mockAuditLog, mockForensicResponse } from '../mocks/fixtures';

const IS_MOCK = import.meta.env.VITE_MOCK === 'true';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        // Merge Authorization header; cast to satisfy Axios header types
        const headers = { ...(config.headers as any), Authorization: `Bearer ${token}` };
        (config as any).headers = headers;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('authToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const client = {
    getAlerts: async (params?: any) => {
        if (IS_MOCK) {
            console.log('[MOCK] getAlerts', params);
            return { data: mockAlerts, meta: { total: mockAlerts.length, page: 1 } };
        }
        const response = await api.get('/alerts', { params });
        return response.data;
    },

    getAlertDetail: async (id: string) => {
        if (IS_MOCK) return mockAlerts.find(a => a.id === id) || null;
        const response = await api.get(`/alerts/${id}`);
        return response.data;
    },

    getSessions: async () => {
        if (IS_MOCK) return mockSessions;
        const response = await api.get('/sessions');
        return response.data;
    },

    terminateSession: async (id: string) => {
        if (IS_MOCK) return { status: 'success' };
        const response = await api.post(`/sessions/${id}/terminate`);
        return response.data;
    },

    getAuditLog: async (params?: any) => {
        if (IS_MOCK) return { data: mockAuditLog, meta: { total: mockAuditLog.length } };
        const response = await api.get('/audit', { params });
        return response.data;
    },

    queryForensicBot: async (payload: any) => {
        if (IS_MOCK) {
            await new Promise(r => setTimeout(r, 1000)); // Simulate delay
            return mockForensicResponse;
        }
        const response = await axios.post(`${import.meta.env.VITE_FORENSIC_URL}/query`, payload, {
            headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
        });
        return response.data;
    },

    unblockIP: async (payload: any) => {
        if (IS_MOCK) {
            await new Promise(r => setTimeout(r, 1000));
            return { status: 'unblocked', audit: mockAuditLog[0] };
        }
        const response = await axios.post(`${import.meta.env.VITE_BLOCKER_URL}/unblock`, payload, {
            headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
        });
        return response.data;
    },

    recheckIP: async (ip: string) => {
        if (IS_MOCK) return { status: 'queued' };
        const response = await axios.post(`${import.meta.env.VITE_MCP_URL}/recheck`, { ip }, {
            headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
        });
        return response.data;
    },

    checkHealth: async (service: 'forensic' | 'mcp' | 'blocker') => {
        if (IS_MOCK) return true;
        const urlMap = {
            forensic: import.meta.env.VITE_FORENSIC_URL,
            mcp: import.meta.env.VITE_MCP_URL,
            blocker: import.meta.env.VITE_BLOCKER_URL
        };
        try {
            await axios.get(`${urlMap[service]}/health`, { timeout: 2000 });
            return true;
        } catch {
            return false;
        }
    }
};
