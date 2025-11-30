import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, ExternalLink } from 'lucide-react';
import { client } from '../api/client';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

interface Message {
    id: string;
    role: 'user' | 'bot';
    content: string;
    timestamp: number;
    data?: any; // Structured data from bot
}

export const ForensicChat = ({ contextAlertId }: { contextAlertId?: string }) => {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Load history
        const saved = localStorage.getItem('chat_history');
        if (saved) setMessages(JSON.parse(saved));

        if (contextAlertId) {
            setQuery(`Analyze alert ${contextAlertId} and explain why it was triggered.`);
        }
    }, [contextAlertId]);

    useEffect(() => {
        localStorage.setItem('chat_history', JSON.stringify(messages));
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', content: query, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setQuery('');
        setIsLoading(true);

        try {
            const response = await client.queryForensicBot({ query: userMsg.content, time_range: '24h', max_examples: 3 });

            const botMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'bot',
                content: response.summary,
                timestamp: Date.now(),
                data: response
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (err) {
            const errorMsg: Message = { id: Date.now().toString(), role: 'bot', content: 'Error connecting to Forensic Core.', timestamp: Date.now() };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-surface rounded-xl border border-secondary-200 overflow-hidden shadow-card">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-secondary-500 mt-10">
                        <Bot className="w-12 h-12 mx-auto mb-3 opacity-60 text-primary-500" />
                        <p>Forensic AI ready. Ask about IPs, alerts, or patterns.</p>
                    </div>
                )}

                {messages.map((msg) => (
                    <div key={msg.id} className={clsx("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                        <div className={clsx(
                            "max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed",
                            msg.role === 'user' ? "bg-primary-500 text-white rounded-tr-none" : "bg-secondary-50 border border-secondary-100 text-secondary-800 rounded-tl-none"
                        )}>
                            <div className="flex items-center space-x-2 mb-1 opacity-50 text-xs">
                                {msg.role === 'bot' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>

                            {/* Structured Data Display */}
                            {msg.data && (
                                <div className="mt-3 pt-3 border-top border-t border-secondary-100 space-y-3">
                                    {/* Severity Counts */}
                                    {msg.data.counts_by_severity && (
                                        <div className="flex space-x-2">
                                            {Object.entries(msg.data.counts_by_severity).map(([sev, count]: any) => (
                                                count > 0 && (
                                                    <span key={sev} className={clsx(
                                                        "text-xs px-2 py-1 rounded-full capitalize font-mono",
                                                        sev === 'critical' ? "bg-red-50 text-red-600" :
                                                            sev === 'high' ? "bg-orange-50 text-orange-600" :
                                                                "bg-blue-50 text-blue-600"
                                                    )}>
                                                        {sev}: {count}
                                                    </span>
                                                )
                                            ))}
                                        </div>
                                    )}

                                    {/* Examples */}
                                    {msg.data.examples?.length > 0 && (
                                        <div className="space-y-1">
                                            <p className="text-xs font-semibold text-secondary-500 uppercase">Related Alerts</p>
                                            {msg.data.examples.map((ex: any, i: number) => (
                                                <Link key={i} to={`/alerts/${ex.alert_id}`} className="block p-2 bg-secondary-50 rounded hover:bg-secondary-100 transition-colors text-xs flex justify-between items-center group">
                                                    <span className="font-mono text-secondary-700">{ex.ip}</span>
                                                    <span className="text-secondary-400 group-hover:text-primary-500 flex items-center">
                                                        View <ExternalLink className="w-3 h-3 ml-1" />
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-secondary-50 rounded-2xl rounded-tl-none p-4 border border-secondary-100">
                            <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                        </div>
                    </div>
                )}
                <div ref={scrollRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-secondary-100 bg-secondary-50/60">
                <div className="relative">
                    <input
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Ask about alerts, users, or anomalies..."
                        className="w-full bg-white border border-secondary-200 rounded-xl pl-4 pr-12 py-3 text-secondary-900 placeholder-secondary-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!query.trim() || isLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50 disabled:hover:bg-primary-500 transition-colors flex items-center space-x-2 text-sm font-medium"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </form>
        </div>
    );
};
