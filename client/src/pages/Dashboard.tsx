import { useQuery } from '@tanstack/react-query';
import { client } from '../api/client';
import { Activity, RefreshCw, Play, Mail, Ban, Zap, CheckCircle, XCircle, Globe, User } from 'lucide-react';
import { useWebsocket } from '../hooks/useWebsocket';
import { useState } from 'react';
import clsx from 'clsx';

export const Dashboard = () => {
    const [liveAlerts, setLiveAlerts] = useState<any[]>([]);
    const [selectedAlert, setSelectedAlert] = useState<any>(null);

    useWebsocket((msg) => {
        if (msg.type === 'new_alert') {
            setLiveAlerts(prev => [msg.payload, ...prev].slice(0, 3));
            if (!selectedAlert) setSelectedAlert(msg.payload);
        }
    });

    const { data: alerts } = useQuery({ queryKey: ['alerts'], queryFn: () => client.getAlerts() });

    // Mock initial data if empty
    const displayAlerts = liveAlerts.length > 0 ? liveAlerts : (alerts?.data?.slice(0, 3) || []);
    const activeAlert = selectedAlert || displayAlerts[0];

    return (
        <div className="space-y-6">
            {/* Top Actions */}
            <div className="flex justify-between items-center">
                <div className="flex space-x-3">
                    <button className="btn-primary flex items-center bg-blue-600 hover:bg-blue-700">
                        <Mail className="w-4 h-4 mr-2" /> Configure Email Alerts
                    </button>
                    <button className="btn-primary flex items-center bg-orange-500 hover:bg-orange-600">
                        <Ban className="w-4 h-4 mr-2" /> Override False Positive
                    </button>
                </div>
                <button className="btn-primary flex items-center bg-purple-600 hover:bg-purple-700">
                    <Zap className="w-4 h-4 mr-2" /> Trigger Alert
                </button>
            </div>

            {/* Live Alerts Cards */}
            <div>
                <h3 className="text-secondary-500 font-bold text-xs uppercase tracking-wider mb-3">Live Alerts</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {displayAlerts.map((alert: any, i: number) => (
                        <div
                            key={alert.id || i}
                            onClick={() => setSelectedAlert(alert)}
                            className={clsx(
                                "card-panel p-4 cursor-pointer transition-all border-l-4",
                                activeAlert?.id === alert.id ? "ring-2 ring-primary-500" : "hover:shadow-md",
                                alert.severity === 'critical' ? "border-l-red-500 bg-red-50" :
                                    alert.severity === 'high' ? "border-l-orange-500 bg-orange-50" :
                                        "border-l-blue-500 bg-blue-50"
                            )}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={clsx(
                                    "px-2 py-0.5 rounded text-xs font-bold uppercase text-white",
                                    alert.severity === 'critical' ? "bg-red-500" :
                                        alert.severity === 'high' ? "bg-orange-500" :
                                            "bg-blue-500"
                                )}>
                                    {alert.severity}
                                </span>
                                <span className="text-secondary-400 text-xs flex items-center">
                                    <Activity className="w-3 h-3 mr-1" /> {new Date(alert.created_at).toLocaleTimeString()}
                                </span>
                            </div>
                            <h4 className="font-bold text-secondary-900 text-sm truncate">{alert.reason}</h4>
                            <div className="flex justify-between items-end mt-3">
                                <span className="text-xs text-secondary-500">Score: {Math.floor(Math.random() * 40) + 60}%</span>
                                <span className="text-xs font-mono text-secondary-400">{alert.ip}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Alert Detail */}
                <div className="lg:col-span-2 space-y-6">
                    {activeAlert ? (
                        <div className="card-panel p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <div className="flex items-center space-x-3 mb-2">
                                        <h2 className="text-2xl font-bold text-secondary-900">ALERT_{activeAlert.id?.substring(0, 6).toUpperCase()}</h2>
                                        <span className={clsx("px-2 py-1 rounded text-xs font-bold uppercase bg-red-100 text-red-600")}>
                                            {activeAlert.severity}
                                        </span>
                                        <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-secondary-100 text-secondary-600">
                                            Open
                                        </span>
                                    </div>
                                    <p className="text-secondary-500">{activeAlert.reason}</p>
                                </div>
                                <div className="flex space-x-2">
                                    <button className="btn-primary flex items-center">
                                        <CheckCircle className="w-4 h-4 mr-2" /> Acknowledge
                                    </button>
                                    <button className="btn-secondary flex items-center">
                                        <XCircle className="w-4 h-4 mr-2" /> Override
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-4 py-6 border-t border-b border-secondary-100">
                                <div>
                                    <p className="text-xs font-bold text-secondary-400 uppercase">Anomaly Score</p>
                                    <p className="text-2xl font-bold text-blue-600 mt-1">66%</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-secondary-400 uppercase">Suggested Action</p>
                                    <p className="text-lg font-bold text-secondary-900 mt-1">Block IP</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-secondary-400 uppercase">Confidence</p>
                                    <p className="text-lg font-bold text-secondary-900 mt-1">High</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-secondary-400 uppercase">TTL</p>
                                    <p className="text-lg font-bold text-secondary-900 mt-1">30m</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="card-panel p-12 text-center text-secondary-400">
                            Select an alert to view details.
                        </div>
                    )}

                    {/* Session Replay Placeholder */}
                    <div className="card-panel p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-secondary-900">Session Replay</h3>
                            <div className="flex space-x-2 text-secondary-400">
                                <Play className="w-4 h-4" />
                                <RefreshCw className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="h-32 bg-secondary-50 rounded border border-secondary-200 flex items-center justify-center">
                            <div className="flex space-x-1">
                                {Array.from({ length: 20 }).map((_, i) => (
                                    <div key={i} className="w-3 h-12 bg-secondary-200 rounded-sm" style={{ height: Math.random() * 40 + 10 + 'px' }} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Context Panels */}
                <div className="space-y-6">
                    {/* User Context */}
                    <div className="card-panel p-6">
                        <h3 className="text-xs font-bold text-secondary-400 uppercase mb-4">User Context</h3>
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                <User className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-secondary-900">tok_17</p>
                                <p className="text-xs text-secondary-500">Last seen: Just now</p>
                            </div>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-secondary-500">Role</span>
                                <span className="font-medium text-secondary-900">Admin</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-secondary-500">Department</span>
                                <span className="font-medium text-secondary-900">Engineering</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-secondary-100">
                                <span className="text-secondary-500">Risk Score</span>
                                <span className="font-bold text-orange-500">Medium</span>
                            </div>
                        </div>
                    </div>

                    {/* Network Context */}
                    <div className="card-panel p-6">
                        <h3 className="text-xs font-bold text-secondary-400 uppercase mb-4">Network Context</h3>
                        <div className="flex items-center space-x-2 mb-4">
                            <Globe className="w-4 h-4 text-secondary-400" />
                            <span className="font-mono font-bold text-secondary-900">{activeAlert?.ip || '203.0.80.36'}</span>
                        </div>
                        <div className="h-32 bg-secondary-50 rounded border border-secondary-200 flex items-center justify-center text-xs text-secondary-400">
                            [Map Thumbnail Placeholder]
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};