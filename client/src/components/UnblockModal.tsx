import { useState } from 'react';
import { X, Lock, Loader2 } from 'lucide-react';
import { client } from '../api/client';

interface UnblockModalProps {
    isOpen: boolean;
    onClose: () => void;
    ip: string;
    isAdmin: boolean;
}

export const UnblockModal = ({ isOpen, onClose, ip, isAdmin }: UnblockModalProps) => {
    const [reason, setReason] = useState('');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!reason) return;
        if (isAdmin && code !== import.meta.env.VITE_DEMO_2FA) {
            setError('Invalid 2FA Code');
            return;
        }

        setLoading(true);
        try {
            await client.unblockIP({ ip, reason, requested_by: 'current_user' });
            onClose();
        } catch (e) {
            setError('Failed to unblock');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-surface border border-secondary-200 rounded-2xl w-full max-w-md shadow-card">
                <div className="p-6 border-b border-secondary-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-secondary-900 flex items-center">
                        <Lock className="w-5 h-5 mr-2 text-red-500" /> Unblock IP
                    </h3>
                    <button onClick={onClose}><X className="w-5 h-5 text-secondary-400" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm text-secondary-500 mb-1">IP Address</label>
                        <input type="text" value={ip} disabled className="w-full bg-secondary-50 border border-secondary-200 rounded-lg p-2 text-secondary-700" />
                    </div>
                    <div>
                        <label className="block text-sm text-secondary-500 mb-1">Reason</label>
                        <textarea
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            className="w-full bg-white border border-secondary-200 rounded-lg p-2 text-secondary-900 h-24"
                            placeholder="Why unblock?"
                        />
                    </div>
                    {isAdmin && (
                        <div>
                            <label className="block text-sm text-secondary-500 mb-1">2FA Code (Demo: {import.meta.env.VITE_DEMO_2FA})</label>
                            <input
                                type="text"
                                value={code}
                                onChange={e => setCode(e.target.value)}
                                className="w-full bg-white border border-secondary-200 rounded-lg p-2 text-secondary-900"
                            />
                        </div>
                    )}
                    {error && <p className="text-red-600 text-sm">{error}</p>}
                </div>
                <div className="p-6 border-t border-secondary-100 flex justify-end space-x-3 bg-secondary-50/60 rounded-b-2xl">
                    <button onClick={onClose} className="px-4 py-2 text-secondary-500 text-sm font-medium">Cancel</button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center text-sm font-medium disabled:opacity-70"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                        Confirm Unblock
                    </button>
                </div>
            </div>
        </div>
    );
};
