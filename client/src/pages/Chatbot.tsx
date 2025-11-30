import { ForensicChat } from '../components/ForensicChat';
import { Bot, Sparkles } from 'lucide-react';

export const Chatbot = () => {
    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-secondary-900 tracking-tight flex items-center">
                    <Bot className="w-8 h-8 mr-3 text-primary-500" /> Antigravity Assistant
                </h1>
                <p className="text-secondary-500 mt-1 flex items-center">
                    <Sparkles className="w-4 h-4 mr-2 text-primary-400" />
                    Ask questions about your security alerts and incidents.
                </p>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
                <div className="lg:col-span-2 h-full">
                    <ForensicChat />
                </div>

                <div className="glass-panel rounded-xl p-6 h-full overflow-y-auto hidden lg:block">
                    <h3 className="text-lg font-bold text-secondary-900 mb-4">Quick Prompts</h3>
                    <div className="space-y-2">
                        {[
                            "Summarize critical alerts from the last 24 hours",
                            "Show recent high severity incidents",
                            "Check user tok_42 activity",
                            "Explain the 'Brute Force' detection logic"
                        ].map((prompt, i) => (
                            <button
                                key={i}
                                onClick={() => { /* TODO: Inject into chat */ }}
                                className="w-full text-left p-3 rounded-lg bg-secondary-50 hover:bg-secondary-100 border border-secondary-100 text-sm text-secondary-700 transition-all"
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>

                    <div className="mt-8">
                        <h3 className="text-lg font-bold text-secondary-900 mb-4">Context</h3>
                        <p className="text-sm text-secondary-500">
                            The AI has access to:
                        </p>
                        <ul className="list-disc list-inside text-sm text-secondary-500 mt-2 space-y-1">
                            <li>Recent Alerts (7 days)</li>
                            <li>Audit Logs</li>
                            <li>Session Data</li>
                            <li>Threat Intelligence Feeds</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};
