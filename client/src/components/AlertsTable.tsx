import { Shield, Unlock, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

interface Alert {
    id: string;
    created_at: string;
    ip: string;
    severity: string;
    reason: string;
    blocked: boolean;
}

interface AlertsTableProps {
    alerts: Alert[];
    onUnblock: (ip: string) => void;
    isAdmin: boolean;
}

export const AlertsTable = ({ alerts, onUnblock, isAdmin }: AlertsTableProps) => {
    return (
        <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
                <thead className="bg-secondary-50 uppercase font-semibold text-xs text-secondary-500 tracking-wider">
                    <tr>
                        <th className="px-6 py-4">Severity</th>
                        <th className="px-6 py-4">Time</th>
                        <th className="px-6 py-4">IP Address</th>
                        <th className="px-6 py-4">Reason</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                    {alerts.map((alert) => (
                        <tr key={alert.id} className="hover:bg-secondary-50 transition-colors group">
                            <td className="px-6 py-4">
                                <span className={clsx(
                                    "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide",
                                    alert.severity === 'critical' ? 'bg-red-50 text-red-600' :
                                        alert.severity === 'high' ? 'bg-orange-50 text-orange-600' :
                                            'bg-blue-50 text-blue-600'
                                )}>
                                    {alert.severity}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-secondary-500 font-mono text-xs">
                                {new Date(alert.created_at).toLocaleTimeString()}
                            </td>
                            <td className="px-6 py-4 font-mono text-secondary-700 group-hover:text-primary-500 transition-colors">
                                {alert.ip}
                            </td>
                            <td className="px-6 py-4 text-secondary-700 max-w-xs truncate" title={alert.reason}>
                                {alert.reason}
                            </td>
                            <td className="px-6 py-4">
                                {alert.blocked ? (
                                    <span className="inline-flex items-center text-red-600 bg-red-50 px-2 py-1 rounded-full text-xs font-medium">
                                        <Shield className="w-3 h-3 mr-1.5" /> Blocked
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center text-secondary-500 bg-secondary-50 px-2 py-1 rounded-full text-xs font-medium">
                                        Observed
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link
                                        to={`/alerts/${alert.id}`}
                                        className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-secondary-50 rounded-lg transition-colors"
                                        title="View Details"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </Link>
                                    {isAdmin && alert.blocked && (
                                        <button
                                            onClick={() => onUnblock(alert.ip)}
                                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                            title="Unblock IP"
                                        >
                                            <Unlock className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
