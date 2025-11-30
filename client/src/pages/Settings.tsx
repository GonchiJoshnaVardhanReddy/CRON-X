import { Shield, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { createMockJWT } from '../utils/jwtUtil';

export const Settings = () => {
    const [copied, setCopied] = useState('');

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(''), 2000);
    };

    const generateToken = (role: 'viewer' | 'admin' | 'sec_admin') => {
        const token = createMockJWT(`demo_${role}@cronx.io`, role);
        copyToClipboard(token, `token_${role}`);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">System Configuration</h1>
                <p className="text-gray-400 mt-1">Manage environment settings and developer tools.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Environment Variables */}
                <div className="glass-panel rounded-xl p-6">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center">
                        <Shield className="w-5 h-5 mr-2 text-primary-500" /> Environment
                    </h2>
                    <div className="space-y-4">
                        {[
                            { label: 'API Base URL', value: import.meta.env.VITE_API_BASE },
                            { label: 'Forensic Service', value: import.meta.env.VITE_FORENSIC_URL },
                            { label: 'Blocker Service', value: import.meta.env.VITE_BLOCKER_URL },
                            { label: 'MCP Server', value: import.meta.env.VITE_MCP_URL },
                            { label: 'WebSocket URL', value: import.meta.env.VITE_WS_URL },
                            { label: 'Mock Mode', value: import.meta.env.VITE_MOCK },
                        ].map((env) => (
                            <div key={env.label}>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{env.label}</label>
                                <div className="bg-gray-900/50 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 truncate">
                                    {env.value || 'Not Configured'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Developer Tools */}
                <div className="space-y-8">
                    <div className="glass-panel rounded-xl p-6">
                        <h2 className="text-lg font-bold text-white mb-4">Developer Tools</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Demo 2FA Code</label>
                                <div className="flex space-x-2">
                                    <input
                                        type="text"
                                        readOnly
                                        value={import.meta.env.VITE_DEMO_2FA}
                                        className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white font-mono"
                                    />
                                    <button
                                        onClick={() => copyToClipboard(import.meta.env.VITE_DEMO_2FA, '2fa')}
                                        className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-2 rounded border border-gray-700"
                                    >
                                        {copied === '2fa' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-gray-700/50">
                                <label className="block text-sm text-gray-400 mb-2">Generate Demo Tokens</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['viewer', 'admin', 'sec_admin'].map((role) => (
                                        <button
                                            key={role}
                                            onClick={() => generateToken(role as any)}
                                            className="bg-primary-600/10 hover:bg-primary-600/20 border border-primary-600/30 text-primary-400 px-3 py-2 rounded text-xs font-bold uppercase transition-colors flex justify-center items-center"
                                        >
                                            {copied === `token_${role}` ? <Check className="w-3 h-3 mr-1" /> : role}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel rounded-xl p-6 border-l-4 border-l-yellow-500">
                        <h3 className="text-white font-bold mb-2">Mock Mode Instructions</h3>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            To toggle Mock Mode, update <code>VITE_MOCK=true</code> in your <code>.env</code> file and restart the dev server.
                            Mock mode uses local fixtures and does not require backend services to be running.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
