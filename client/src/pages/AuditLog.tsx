import { useQuery } from '@tanstack/react-query';
import { client } from '../api/client';
import { User, Search } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

export const AuditLog = () => {
    const [filter, setFilter] = useState('');
    const { data: audit, isLoading } = useQuery({ queryKey: ['audit'], queryFn: () => client.getAuditLog() });

    const filteredLogs = audit?.data?.filter((log: any) =>
        log.ip.includes(filter) || log.action.toLowerCase().includes(filter.toLowerCase())
    );

    if (isLoading) return <div className="text-center py-20 text-secondary-500">Loading audit trail...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-secondary-900 tracking-tight">Audit Log</h1>
                    <p className="text-secondary-500 mt-1">Immutable record of all security actions and system events.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                    <input
                        type="text"
                        placeholder="Filter logs..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="bg-white border border-secondary-200 rounded-lg pl-10 pr-4 py-2 text-sm text-secondary-900 placeholder-secondary-400 focus:ring-2 focus:ring-primary-500 outline-none w-64"
                    />
                </div>
            </div>

            <div className="glass-panel rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-secondary-50 uppercase font-semibold text-xs text-secondary-500 tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Timestamp</th>
                            <th className="px-6 py-4">Action</th>
                            <th className="px-6 py-4">Subject IP</th>
                            <th className="px-6 py-4">Actor</th>
                            <th className="px-6 py-4">Method</th>
                            <th className="px-6 py-4">Result</th>
                            <th className="px-6 py-4 text-right">Details</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100">
                        {filteredLogs?.map((log: any) => (
                            <tr key={log.id} className="hover:bg-secondary-50 transition-colors">
                                <td className="px-6 py-4 text-secondary-500 font-mono text-xs">
                                    {new Date(log.timestamp).toLocaleString()}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={clsx(
                                        "px-2 py-1 rounded-full text-xs font-bold uppercase",
                                        log.action === 'BLOCK' ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                                    )}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4 font-mono text-secondary-700">{log.ip}</td>
                                <td className="px-6 py-4 text-secondary-500 flex items-center">
                                    <User className="w-3 h-3 mr-1" /> {log.requested_by}
                                </td>
                                <td className="px-6 py-4 text-secondary-500">{log.method}</td>
                                <td className="px-6 py-4">
                                    <span className="text-green-600 font-mono text-xs">SUCCESS</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="text-primary-500 hover:text-primary-600 text-xs font-medium">
                                        View JSON
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
