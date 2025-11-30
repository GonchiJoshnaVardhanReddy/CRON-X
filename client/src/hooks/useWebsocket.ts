import { useEffect, useRef, useState } from 'react';

const IS_MOCK = import.meta.env.VITE_MOCK === 'true';
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8002/ws/alerts';

export const useWebsocket = (onMessage: (msg: any) => void) => {
    const ws = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (IS_MOCK) {
            // Simulate WS messages
            const interval = setInterval(() => {
                if (Math.random() > 0.8) {
                    onMessage({
                        type: 'new_alert',
                        payload: {
                            id: `mock_${Date.now()}`,
                            created_at: new Date().toISOString(),
                            ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
                            severity: Math.random() > 0.9 ? 'critical' : 'high',
                            reason: 'Simulated WebSocket Alert',
                            blocked: true
                        }
                    });
                }
            }, 5000);
            setIsConnected(true);
            return () => clearInterval(interval);
        }

        const connect = () => {
            ws.current = new WebSocket(WS_URL);

            ws.current.onopen = () => {
                setIsConnected(true);
                console.log('WS Connected');
            };

            ws.current.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    onMessage(data);
                } catch (e) {
                    console.error('WS Parse Error', e);
                }
            };

            ws.current.onclose = () => {
                setIsConnected(false);
                setTimeout(connect, 3000); // Reconnect
            };
        };

        connect();

        return () => {
            ws.current?.close();
        };
    }, []);

    return { isConnected };
};
