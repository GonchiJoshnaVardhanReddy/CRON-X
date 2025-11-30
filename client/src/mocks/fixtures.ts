export const mockAlerts = [
    { id: '1', created_at: new Date().toISOString(), ip: '192.168.1.50', user_id: 'user_123', severity: 'critical', reason: 'Brute force attempt detected (50+ failed logins)', blocked: true, status: 'active' },
    { id: '2', created_at: new Date(Date.now() - 3600000).toISOString(), ip: '10.0.0.5', user_id: 'system', severity: 'high', reason: 'Malware signature matched: Trojan.Win32', blocked: true, status: 'active' },
    { id: '3', created_at: new Date(Date.now() - 7200000).toISOString(), ip: '172.16.0.20', user_id: 'admin', severity: 'medium', reason: 'Port scan detected', blocked: false, status: 'resolved' },
    { id: '4', created_at: new Date(Date.now() - 86400000).toISOString(), ip: '192.168.1.100', user_id: 'guest', severity: 'low', reason: 'Unusual login time', blocked: false, status: 'resolved' },
];

export const mockSessions = [
    { session_id: 'sess_abc123', user_id: 'admin', ip: '192.168.1.5', started_at: new Date().toISOString(), last_activity: new Date().toISOString(), device: 'Chrome / Windows' },
    { session_id: 'sess_xyz789', user_id: 'viewer', ip: '10.0.0.2', started_at: new Date(Date.now() - 3600000).toISOString(), last_activity: new Date(Date.now() - 1800000).toISOString(), device: 'Firefox / Linux' },
];

export const mockAuditLog = [
    { id: 'audit_1', timestamp: new Date().toISOString(), ip: '192.168.1.50', action: 'BLOCK', requested_by: 'system', method: 'AUTO', result: 'SUCCESS', correlation_id: 'corr_1', alert_id: '1' },
    { id: 'audit_2', timestamp: new Date(Date.now() - 3600000).toISOString(), ip: '10.0.0.5', action: 'BLOCK', requested_by: 'admin', method: 'MANUAL', result: 'SUCCESS', correlation_id: 'corr_2', alert_id: '2' },
];

export const mockForensicResponse = {
    summary: "The IP 192.168.1.50 has shown a pattern of aggressive authentication failures consistent with a brute-force attack. Activity spiked at 14:00 UTC.",
    counts_by_severity: { critical: 1, high: 0, mid: 2, low: 5 },
    top_ips: [{ ip: "192.168.1.50", count: 58 }],
    examples: [
        { alert_id: "1", created_at: new Date().toISOString(), ip: "192.168.1.50", severity: "critical", reason: "Brute force" }
    ],
    drill_links: [{ label: "View all auth failures", query_params: "?reason=brute" }]
};
