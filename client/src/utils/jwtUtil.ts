import { jwtDecode } from 'jwt-decode';

const SECRET = import.meta.env.VITE_AUTH_JWT_SECRET || 'changeme';

export interface JWTPayload {
    email: string;
    role: 'viewer' | 'admin' | 'sec_admin';
    exp?: number;
}

// NOTE: In a real app, JWT signing MUST happen on the server.
// This is a client-side mock for demonstration purposes only.
export const createMockJWT = (email: string, role: 'viewer' | 'admin' | 'sec_admin'): string => {
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = {
        email,
        role,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24), // 24 hours
    };

    const base64UrlEncode = (obj: any) => {
        return btoa(JSON.stringify(obj))
            .replace(/=/g, '')
            .replace(/\+/g, '-')
            .replace(/\//g, '_');
    };

    const unsignedToken = `${base64UrlEncode(header)}.${base64UrlEncode(payload)}`;
    // Mock signature (not real HS256, just for format)
    const signature = btoa(SECRET).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    return `${unsignedToken}.${signature}`;
};

export const parseJWT = (token: string): JWTPayload | null => {
    try {
        return jwtDecode<JWTPayload>(token);
    } catch (e) {
        return null;
    }
};

export const isAuthenticated = (): boolean => {
    const token = localStorage.getItem('authToken');
    if (!token) return false;
    const decoded = parseJWT(token);
    if (!decoded || !decoded.exp) return false;
    return decoded.exp > Math.floor(Date.now() / 1000);
};

export const getUserRole = (): 'viewer' | 'admin' | 'sec_admin' | null => {
    const token = localStorage.getItem('authToken');
    if (!token) return null;
    const decoded = parseJWT(token);
    return decoded?.role || null;
};
