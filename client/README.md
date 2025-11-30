# CRON-X Dashboard

A professional, production-ready security dashboard for the CRON-X anomaly detection platform.

## Features

- **Mission Control Dashboard**: Real-time threat feed, system health status, and threat volume visualization.
- **Forensic AI Chatbot**: Interactive chat with `ForensicBot` for deep threat analysis and pattern recognition.
- **Security Alerts**: Comprehensive alert management with severity filtering, CSV export, and instant unblock actions.
- **Session Management**: Monitor and terminate active user sessions across the platform.
- **Audit Logging**: Immutable trail of all security actions and system events.
- **Mock Mode**: Fully functional offline mode with simulated data and WebSocket events.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS (Custom Cyber-Security Theme)
- **State**: React Query, Context API
- **Visualization**: Recharts
- **Icons**: Lucide React

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```

3.  **Mock Mode**:
    To run without backend services, ensure your `.env` has:
    ```env
    VITE_MOCK=true
    ```

## Credentials (Mock/Demo)

- **Admin**: `admin@demo` (Access to Unblock, Terminate)
- **Viewer**: `viewer@demo` (Read-only access)
 (Password: any)
