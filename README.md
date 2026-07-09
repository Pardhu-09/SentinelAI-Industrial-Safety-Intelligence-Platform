# SentinelAI

![Build](https://img.shields.io/badge/status-prototype-blue) ![React](https://img.shields.io/badge/React-19.2.7-61DAFB?logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript) ![Express](https://img.shields.io/badge/Express-4.19.2-000000?logo=express) ![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb) ![Tailwind](https://img.shields.io/badge/Tailwind-4.x-06B6D4?logo=tailwindcss)

SentinelAI is a full-stack security intelligence platform that combines a modern web dashboard, authenticated API services, geospatial threat visualization, AI-assisted assessment flows, and case management for digital safety investigations.

> The current repository implementation is a working safety/security intelligence prototype with message and audio scanning, digital-arrest analysis, threat-map visualization, case dossiers, and an AI assistant experience.

---

## 1. Overview

Industrial safety and digital safety both depend on early detection, clear context, and fast response. SentinelAI addresses that need by bringing together:

- real-time risk assessment of messages, URLs, and audio calls,
- a human-friendly dashboard for monitoring threats and active cases,
- AI-assisted analysis of suspicious scenarios,
- structured dossiers for investigation and reporting.

The platform is designed to reduce reaction time and help teams identify suspicious behavior before it escalates into a larger incident.

---

## 2. Key Features

### AI Risk Intelligence
- Rule-based fraud and scam risk scoring for messages, URLs, and audio transcripts.
- Confidence scoring and severity levels (LOW, MEDIUM, HIGH, CRITICAL).
- Structured explanations and recommended actions.

### Knowledge Graph Engine
- Case records include relationship links between callers, digital touchpoints, and evidence.
- Threat investigations can be represented as graph-style node/edge structures.
- Connections are stored as part of the case model for visual investigation workflows.

### Computer Vision
- The repository includes audio upload and recording workflows for call analysis.
- The backend supports audio transcription and threat analysis using Gemini APIs when configured.
- The UI provides playback and review for recorded or uploaded audio evidence.

### Geospatial Dashboard
- Global threat map visualization with severity-based markers.
- Threat location data is served by the backend and rendered in the frontend.
- The dashboard includes live-style counters and map-based filtering.

### Permit Intelligence
- The project currently implements case and evidence workflows rather than formal permit issuance.
- Investigation records and reports are created in a structured format suitable for incident review and follow-up.

### RAG Safety Assistant
- The assistant supports chat-style analysis of messages, URLs, and attached files.
- Conversation history is stored and resumed by chat ID.
- The backend uses heuristics and optional Gemini-based LLM responses.

### Emergency System
- Alerts and investigation workflows are exposed through case management and threat dashboards.
- Reports can be generated from case records for incident documentation.
- High-risk findings are surfaced prominently in the UI.

---

## 3. Architecture

The application follows a layered flow:

```text
Frontend (React + Vite + Tailwind)
        ↓
Backend API (Express + TypeScript)
        ↓
Database (MongoDB or JSON fallback)
        ↓
AI Analysis Layer (heuristics + optional Gemini API)
        ↓
Case / Report / Threat Intelligence Services
```

### Request Flow
```text
User → UI Page → Authenticated API Route → Controller → Model/Store → Response → Dashboard/Report
```

---

## 4. Tech Stack

### Frontend
- Framework: React 19.2.7
- Build tool: Vite 8.1.1
- UI: Tailwind CSS 4.3.2, Framer Motion 12.42.2
- State management: Zustand 5.0.14
- Charts/maps: Recharts 3.9.2, Leaflet 1.9.4, react-leaflet 5.0.0
- Routing: React Router DOM 7.18.1

### Backend
- Language: TypeScript 5.4.5
- Runtime: Node.js via Express 4.19.2
- Auth: JWT + bcryptjs
- Security: Helmet, CORS, rate limiting
- File uploads: Multer

### Database
- Primary: MongoDB (via Mongoose 8.3.1)
- Fallback: JSON file-based store under backend/data
- Models: users, scans, cases, digital arrest cases, AI chats

### AI
- Rule-based heuristics engine for message/URL/audio analysis
- Optional Gemini API integration for transcription and LLM-based assessment
- No dedicated ML training pipeline or model files are present in this repository

### DevOps / Deployment
- Current repository includes no Dockerfile or deployment manifest
- Development is run locally with Vite and ts-node-dev

---

## 5. Folder Structure

```text
sentinel-ai/
├── backend/
│   ├── data/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── server.ts
│   ├── uploads/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── README.md
└── backend/.env.example
```

### Important folders
- backend/src/controllers: API handlers for auth, scan, case, assistant, threat, and digital arrest flows.
- backend/src/models: Mongoose schemas for users, scans, cases, and chat sessions.
- backend/src/middleware: authentication and upload handling.
- frontend/src/pages: main product pages like Dashboard, Scan, Assistant, Cases, Settings, Admin.
- frontend/src/services: frontend API service wrappers for threat map data.

---

## 6. Installation Guide

### Prerequisites
- Node.js 18+
- npm
- MongoDB (optional; the backend falls back to JSON files if unavailable)

### 1) Clone the repository
```bash
git clone <repo-url>
cd "SENTINEL AI"
```

### 2) Install frontend dependencies
```bash
cd frontend
npm install
```

### 3) Install backend dependencies
```bash
cd ../backend
npm install
```

### 4) Environment setup
Copy the example env file:
```bash
cp .env.example .env
```

### 5) Database setup
- If MongoDB is available, set MONGODB_URI in backend/.env.
- If not, the backend will automatically fall back to local JSON files stored in backend/data.

### 6) Run development servers
Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd frontend
npm run dev
```

### 7) Production build
```bash
cd frontend
npm run build
```

```bash
cd backend
npm run build
```

---

## 7. Environment Variables

### Frontend
No frontend environment variables are currently required by the implementation. The UI uses hard-coded API endpoints for local development.

### Backend
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sentinel-ai
JWT_SECRET=supersecretcyberkeysentinelai2026
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

> Keep secrets out of source control. Use a real JWT secret and API key in production.

---

## 8. API Documentation

| Endpoint | Method | Description | Auth |
|---|---|---|---|
| /health | GET | Health check and DB mode status | No |
| /api/auth/signup | POST | Register a new user | No |
| /api/auth/login | POST | Authenticate user and return JWT | No |
| /api/auth/verify-otp | POST | Validate demo OTP (123456) | No |
| /api/scan/message | POST | Analyze text messages for scam/risk indicators | Yes |
| /api/scan/url | POST | Analyze suspicious URLs | Yes |
| /api/scan/audio | POST | Analyze uploaded/audio-scan metadata | Yes |
| /api/ai/analyze-call | POST | Analyze uploaded audio call recordings | Yes |
| /api/digital-arrest/analyze | POST | Analyze digital-arrest or vishing-style transcripts/audio | Yes |
| /api/assistant/chat | POST | Chat-style security assistant | Yes |
| /api/ai/security-assistant | POST | Assistant with optional file attachment | Yes |
| /api/cases | GET/POST | Retrieve or create investigation cases | Yes |
| /api/cases/:id/report | GET | Generate a structured investigation report | Yes |
| /api/threats/map | GET | Return threats for map visualization | Yes |
| /api/admin/users | GET | Demo admin view of users | Yes + admin |
| /api/admin/analytics | GET | Demo admin analytics summary | Yes + admin |

### Example: Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}'
```

### Example: Scan a message
```bash
curl -X POST http://localhost:5000/api/scan/message \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"text":"You are under digital arrest. Transfer money now."}'
```

---

## 9. Database Documentation

### Collections / Models
| Model | Purpose |
|---|---|
| User | Authentication and role-based access |
| Scan | Scan history for message, URL, and audio analysis |
| Case | Investigation dossier and evidence timeline |
| DigitalArrestCase | Structured digital-arrest analysis with graph nodes/edges |
| AIChat | Assistant conversation history |

### Graph / Relationship Data
- Case records include `connections` with source/target/relationship fields.
- Digital arrest cases include `graphNodes` and `graphEdges` for threat graph representations.
- This supports a lightweight knowledge-graph-style investigation experience.

### Fallback Storage
- If MongoDB is unavailable, the backend writes JSON data into backend/data.
- The fallback store supports basic CRUD operations for demo use.

---

## 10. AI Pipeline

### Input
- Message text
- URL string
- Audio file or transcript
- Optional uploaded document or file attachment

### Processing
- Normalize and inspect for scam indicators
- Apply risk heuristics for authority impersonation, urgency, financial pressure, and suspicious domains
- Optionally call Gemini for transcription and assessment

### Models / Engines
- Heuristics engine implemented in backend controllers
- Optional Google Gemini API integration for richer analysis

### Prediction / Output
- Risk score and severity level
- Confidence and explanation
- Suspicious indicators and safe-action guidance
- Case report and assistant responses

### Workflow
```text
User Input → Controller Logic → Heuristics / Gemini Analysis → Structured JSON Result → UI Dashboard / Case Report
```

---

## 11. Screenshots

- Dashboard Screenshot: Coming soon
- Risk Map Screenshot: Coming soon
- AI Assistant Screenshot: Coming soon
- Analytics Screenshot: Coming soon

---

## 12. Security Features

- JWT-based authentication for protected routes
- Role-based access control for admin routes
- Password hashing with bcryptjs
- Security middleware: Helmet, CORS, rate limiting
- Input validation and file-upload handling in the backend

---

## 13. Deployment

### Current state
- No Dockerfile or deployment manifest is present in the repository.
- The app is intended to run locally for development and can be deployed manually to a VM, VPS, or cloud container service.

### Recommended production steps
1. Build frontend and backend.
2. Set real environment variables.
3. Use a managed MongoDB instance or a hosted equivalent.
4. Serve the frontend build through a web server or CDN.
5. Run the backend behind a reverse proxy and TLS termination.

### Docker
Docker support is not currently included in this repo. A container setup can be added in a future iteration.

---

## 14. Future Enhancements

- Digital Twin simulation layer for operations and facility safety scenarios
- Drone-based visual monitoring and anomaly detection
- Advanced predictive models for risk forecasting
- Edge AI deployment for on-site analysis
- Expanded graph-based knowledge mapping for incidents

---

## 15. Contributors

- Project Lead: SentinelAI Team
- Stack: Frontend, backend, API, and AI workflow implementation are all contained in this repository

---#   S e n t i n e l A I - I n d u s t r i a l - S a f e t y - I n t e l l i g e n c e - P l a t f o r m  
 