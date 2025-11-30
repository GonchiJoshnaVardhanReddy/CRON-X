import { useState } from 'react';
import { MessageSquare, X, Shield, ChevronUp } from 'lucide-react';
import { ForensicChat } from './ForensicChat';
import { UnblockModal } from './UnblockModal';
import clsx from 'clsx';
import { getUserRole } from '../utils/jwtUtil';

export const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'chat' | 'unblock'>('chat');
    const [showUnblockModal, setShowUnblockModal] = useState(false);
    const role = getUserRole();
    const isAdmin = role === 'admin' || role === 'sec_admin';

    return (
        <>
            <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-4">
                {/* Widget Window */}
                {isOpen && (
                    <div className="w-[400px] h-[500px] glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-200">
                        {/* Header */}
                        <div className="bg-gray-900/80 p-4 border-b border-gray-700 flex justify-between items-center backdrop-blur">
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => setActiveTab('chat')}
                                    className={clsx("text-sm font-bold transition-colors", activeTab === 'chat' ? "text-primary-500" : "text-gray-400 hover:text-white")}
                                >
                                    Forensic AI
                                </button>
                                <button
                                    onClick={() => setActiveTab('unblock')}
                                    className={clsx("text-sm font-bold transition-colors", activeTab === 'unblock' ? "text-primary-500" : "text-gray-400 hover:text-white")}
                                >
                                    Quick Unblock
                                </button>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-hidden bg-gray-900/90">
                            {activeTab === 'chat' ? (
                                <div className="h-full p-2">
                                    <ForensicChat />
                                </div>
                            ) : (
                                <div className="p-6 space-y-6">
                                    <div className="text-center">
                                        <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-700">
                                            <Shield className="w-6 h-6 text-red-500" />
                                        </div>
                                        <h3 className="text-lg font-bold text-white">Emergency Unblock</h3>
                                        <p className="text-sm text-gray-400 mt-2">
                                            Rapidly unblock an IP address. This action will be logged and audited.
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setShowUnblockModal(true)}
                                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-lg shadow-red-900/20 transition-all"
                                    >
                                        Open Unblock Form
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Toggle Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={clsx(
                        "p-4 rounded-full shadow-glow transition-all duration-300 hover:scale-105 active:scale-95",
                        isOpen ? "bg-gray-800 text-gray-400" : "bg-primary-600 text-white"
                    )}
                >
                    {isOpen ? <ChevronUp className="w-6 h-6 rotate-180" /> : <MessageSquare className="w-6 h-6" />}
                </button>
            </div>

            {/* Unblock Modal (Portal) */}
            <UnblockModal
                isOpen={showUnblockModal}
                onClose={() => setShowUnblockModal(false)}
                ip="" // Empty for manual entry
                isAdmin={isAdmin}
            />
        </>
    );
};
