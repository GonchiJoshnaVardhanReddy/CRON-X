import { useQuery } from '@tanstack/react-query';
import { client } from '../api/client';
import { Laptop, Smartphone, Trash2, Loader2, Monitor } from 'lucide-react';
import { useState } from 'react';

export const Sessions = () => {
    const { data: sessions, isLoading, refetch } = useQuery({ queryKey: ['sessions'], queryFn: client.getSessions });
    const [terminatingId, setTerminatingId] = useState<string | null>(null);

    const handleTerminate = async (id: string) => {
        if (!confirm('Are you sure you want to terminate this session?')) return;
        setTerminatingId(id);
        try {
            await client.terminateSession(id);
            await refetch();
        } finally {
            setTerminatingId(null);
        }
    };

    const getDeviceIcon = (device: string) => {
        if (device.toLowerCase().includes('mobile')) return <Smartphone className="w-5 h-5" />;
        if (device.toLowerCase().includes('windows') || device.toLowerCase().includes('mac')) return <Laptop className="w-5 h-5" />;
        return <Monitor className="w-5 h-5" />;
    };

    if (isLoading) return <div className="text-center py-20 text-secondary-500">Loading active sessions...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-secondary-900 tracking-tight">Active Sessions</h1>
                <p className="text-secondary-500 mt-1">Monitor and manage currently authenticated users.</p>
            </div>

            <div className="glass-panel rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-secondary-50 uppercase font-semibold text-xs text-secondary-500 tracking-wider">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">IP Address</th>
                            <th className="px-6 py-4">Device</th>
                            <th className="px-6 py-4">Started At</th>
                            <th className="px-6 py-4">Last Activity</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100">
                        {sessions?.map((session: any) => (
                            <tr key={session.session_id} className="hover:bg-secondary-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-secondary-900">{session.user_id}</td>
                                <td className="px-6 py-4 font-mono text-secondary-600">{session.ip}</td>
                                <td className="px-6 py-4 text-secondary-700 flex items-center space-x-2">
                                    {getDeviceIcon(session.device)}
                                    <span>{session.device}</span>
                                </td>
                                <td className="px-6 py-4 text-secondary-500">{new Date(session.started_at).toLocaleString()}</td>
                                <td className="px-6 py-4 text-secondary-500">{new Date(session.last_activity).toLocaleString()}</td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => handleTerminate(session.session_id)}
                                        disabled={terminatingId === session.session_id}
                                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                                        title="Terminate Session"
                                    >
                                        {terminatingId === session.session_id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {sessions?.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-secondary-500">
                                    No active sessions found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
