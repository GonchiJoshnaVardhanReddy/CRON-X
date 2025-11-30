import { useState } from 'react';
import { createMockJWT } from '../utils/jwtUtil';
import { Shield, Lock, User, ArrowRight } from 'lucide-react';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate network delay for effect
        setTimeout(() => {
            let role: 'viewer' | 'admin' | 'sec_admin' = 'viewer';
            if (email.includes('admin')) role = 'sec_admin';

            const token = createMockJWT(email, role);
            localStorage.setItem('authToken', token);
            window.location.href = '/dashboard';
        }, 800);
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-critical/10 rounded-full blur-[100px]" />
            </div>

            <div className="glass-panel p-8 rounded-2xl w-full max-w-md shadow-glow relative z-10">
                <div className="flex flex-col items-center mb-8">
                    <div className="p-4 bg-primary-500/10 rounded-2xl mb-4 border border-primary-500/20">
                        <Shield className="w-10 h-10 text-primary-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">CRON-X</h1>
                    <p className="text-gray-400 text-sm mt-1">Cyber Response Observation Network</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Identity</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="cyber-input w-full pl-10"
                                placeholder="admin@demo"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Credentials</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="cyber-input w-full pl-10"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="cyber-button w-full bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/20 flex items-center justify-center group"
                    >
                        {isLoading ? (
                            <span className="animate-pulse">Authenticating...</span>
                        ) : (
                            <>
                                Initialize Session <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 pt-6 border-t border-gray-700/50 text-center">
                    <p className="text-xs text-gray-500">
                        Restricted Access System. All activities monitored.
                    </p>
                </div>
            </div>
        </div>
    );
};
