# CRON-X

Cyber Response Observation Network - X-Detector

## Overview
CRON-X is a microservices-based system for real-time security anomaly detection and response, powered by AI.

## Services
- **Server**: Main backend API.
- **MCP Server**: Ingestion and Anomaly Detection (Gemini-powered).
- **ForensicBot**: Natural Language Forensics (Gemini-powered).
- **Blocker Service**: Action execution (Unblock/Audit).
- **Client**: React Dashboard.

## Gemini Integration
This system uses AI for anomaly detection and forensic summarization.

### Configuration
Ensure the following environment variables are set in your `.env` or `docker-compose.yml`:
- `GEMINI_API_URL`: URL of the Gemini API.
- `GEMINI_API_KEY`: Your Gemini API Key.
- `GEMINI_MODEL`: Model to use (default: `AI`).

### Cost & Rate Limits
To manage costs and API quotas:
- **Caching**: 
  - MCP Rechecks are cached for **5 minutes**.
  - Forensic Queries are cached for **2 minutes**.
- **Rate Limiting**:
  - MCP Server: **60 requests/minute** per IP.
  - ForensicBot: **10 requests/minute** per IP.
- **Context Limits**:
  - RAG context is limited to **10 documents** per call.

### Health Checks
Services include a `/health` endpoint that checks connectivity to the Gemini API configuration. Failures in Gemini connectivity are treated as **non-fatal** (service remains healthy, but features may degrade).

## Running the System
1.  Configure `.env` files in each service directory.
2.  Run `docker-compose up --build`.
