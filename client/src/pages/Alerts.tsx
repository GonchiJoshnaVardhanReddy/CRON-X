import { useQuery } from '@tanstack/react-query';
import { client } from '../api/client';
import { AlertsTable } from '../components/AlertsTable';
import { UnblockModal } from '../components/UnblockModal';
import { useState } from 'react';
import { getUserRole } from '../utils/jwtUtil';
import { Filter, Download, Search } from 'lucide-react';

export const Alerts = () => {
    const [selectedIP, setSelectedIP] = useState<string | null>(null);
    const [severityFilter, setSeverityFilter] = useState('');
    const [search, setSearch] = useState('');

    const { data, isLoading } = useQuery({ queryKey: ['alerts'], queryFn: () => client.getAlerts() });
    const role = getUserRole();
    const isAdmin = role === 'admin' || role === 'sec_admin';

    const filteredAlerts = data?.data?.filter((alert: any) => {
        if (severityFilter && alert.severity !== severityFilter) return false;
        if (search && !alert.ip.includes(search)) return false;
        return true;
    }) || [];

    const handleExport = () => {
        const csvContent = "data:text/csv;charset=utf-8,"
            + "ID,Time,IP,Severity,Reason,Blocked\n"
            + filteredAlerts.map((row: any) => `${row.id},${row.created_at},${row.ip},${row.severity},"${row.reason}",${row.blocked}`).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "alerts_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) return <div className="text-secondary-500">Loading alerts...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-secondary-900 tracking-tight">All Alerts</h1>
                    <p className="text-secondary-500 mt-1">Investigate and respond to detected anomalies.</p>
                </div>

                <div className="flex space-x-3">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                        <input
                            type="text"
                            placeholder="Search IP..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="bg-white border border-secondary-200 rounded-lg pl-10 pr-4 py-2 text-sm text-secondary-900 placeholder-secondary-400 focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>

                    {/* Severity Filter */}
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                        <select
                            value={severityFilter}
                            onChange={e => setSeverityFilter(e.target.value)}
                            className="bg-white border border-secondary-200 rounded-lg pl-10 pr-8 py-2 text-sm text-secondary-900 focus:ring-2 focus:ring-primary-500 outline-none appearance-none"
                        >
                            <option value="">All Severities</option>
                            <option value="critical">Critical</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                        </select>
                    </div>

                    <button
                        onClick={handleExport}
                        className="btn-secondary flex items-center"
                    >
                        <Download className="w-4 h-4 mr-2" /> Export
                    </button>
                </div>
            </div>

            <AlertsTable
                alerts={filteredAlerts}
                onUnblock={(ip) => setSelectedIP(ip)}
                isAdmin={isAdmin}
            />

            {selectedIP && (
                <UnblockModal
                    isOpen={!!selectedIP}
                    onClose={() => setSelectedIP(null)}
                    ip={selectedIP}
                    isAdmin={isAdmin}
                />
            )}
        </div>
    );
};
