"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
const auth_1 = require("./middleware/auth");
// Load controllers
const authController = __importStar(require("./controllers/authController"));
const scanController = __importStar(require("./controllers/scanController"));
const caseController = __importStar(require("./controllers/caseController"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Security Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: '*', // Allow all origins for dev simplicity, configure securely in production
    credentials: true
}));
app.use(express_1.default.json());
// Rate Limiter to prevent brute force scan loops
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // Limit each IP to 200 requests per window
    message: { message: 'Too many requests from this IP, please try again after 15 minutes' }
});
app.use('/api/', limiter);
// Connect Database
(0, db_1.connectDB)();
// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'HEALTHY',
        databaseMode: db_1.isFallbackDB ? 'JSON-FALLBACK-STORE' : 'MONGODB-CONNECTED',
        timestamp: new Date().toISOString()
    });
});
// Authentication Routes
app.post('/api/auth/signup', authController.signup);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/verify-otp', authController.verifyOTP);
// Protected Scan Routes
app.post('/api/scan/message', auth_1.authenticateToken, scanController.scanMessage);
app.post('/api/scan/url', auth_1.authenticateToken, scanController.scanURL);
app.post('/api/scan/audio', auth_1.authenticateToken, scanController.scanAudio);
app.get('/api/scan/history', auth_1.authenticateToken, scanController.getScanHistory);
// Protected Case Routes
app.get('/api/cases', auth_1.authenticateToken, caseController.getCases);
app.post('/api/cases', auth_1.authenticateToken, caseController.createCase);
app.put('/api/cases/:id', auth_1.authenticateToken, caseController.updateCase);
app.get('/api/cases/:id/report', auth_1.authenticateToken, caseController.generateReport);
// Admin Routes (Mocked for presentation capability)
app.get('/api/admin/users', [auth_1.authenticateToken, auth_1.adminOnly], (req, res) => {
    res.status(200).json([
        { id: '1', name: 'Demo Administrator', email: 'admin@sentinelai.gov', role: 'admin', activeSessions: 1 },
        { id: '2', name: 'Inspector Roy', email: 'roy@sentinelai.gov', role: 'user', activeSessions: 2 },
        { id: '3', name: 'Technical Support', email: 'support@sentinelai.gov', role: 'user', activeSessions: 0 }
    ]);
});
app.get('/api/admin/analytics', [auth_1.authenticateToken, auth_1.adminOnly], (req, res) => {
    res.status(200).json({
        activeThreats: 142,
        totalThreatsBlocked: 5432,
        threatTypesDistribution: {
            digital_arrest: 45,
            vishing: 28,
            phishing: 15,
            banking_fraud: 12
        },
        serverLoad: '12%',
        activeUsersCount: 341,
        databaseStatus: db_1.isFallbackDB ? 'JSON-FALLBACK-STORE' : 'MONGODB-CONNECTED'
    });
});
// AI Chatbot Helper API (Simulation)
app.post('/api/assistant/chat', auth_1.authenticateToken, (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ message: 'Chat message is required' });
    }
    const lowercase = message.toLowerCase();
    let reply = 'I am your Sentinel AI Security Assistant. I can help analyze potential scam messages, phone call recordings, or phishing links. Please upload an item or describe the incident.';
    if (lowercase.includes('arrest') || lowercase.includes('police') || lowercase.includes('cbi') || lowercase.includes('custody')) {
        reply = '⚠️ CRITICAL WARN: The police, CBI, or ED will never place you under "digital arrest" via WhatsApp or Skype. Do not stay on the call. Do not transfer funds. Lock your phone if necessary, and file an immediate complaint at cybercrime.gov.in.';
    }
    else if (lowercase.includes('link') || lowercase.includes('sms') || lowercase.includes('url') || lowercase.includes('bank')) {
        reply = '🔍 Phishing Alert: Fake URL domains mimic bank KYC or postal parcel delivery warnings to steal credit credentials. Paste the URL into our link scanner before inputting any details.';
    }
    else if (lowercase.includes('how to report') || lowercase.includes('file case')) {
        reply = '📁 Sentinel AI lets you log cases in the Case Management tab. Click "Create Case", document details, upload screenshot files, and click "Export PDF Report" to download a clean, structured security dossier for police filings.';
    }
    res.status(200).json({ reply });
});
// Generic Global Error Handler Middleware
app.use((err, req, res, next) => {
    console.error('Express Error:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
});
// Start Server
app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`🚀 SENTINEL AI backend running on port: ${PORT}`);
    console.log(`🔐 Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(`=========================================`);
});
