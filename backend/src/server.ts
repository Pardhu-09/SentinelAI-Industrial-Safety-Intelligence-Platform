import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { connectDB, isFallbackDB } from './config/db';
import { authenticateToken, adminOnly } from './middleware/auth';
import uploadMiddleware from './middleware/upload';

// Load controllers
import * as authController from './controllers/authController';
import * as scanController from './controllers/scanController';
import * as caseController from './controllers/caseController';
import * as digitalArrestController from './controllers/digitalArrestController';
import * as assistantController from './controllers/assistantController';
import * as threatController from './controllers/threatController';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: '*', // Allow all origins for dev simplicity, configure securely in production
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rate Limiter to prevent brute force scan loops
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per window
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' }
});
app.use('/api/', limiter);

// Connect Database
connectDB();

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'HEALTHY',
    databaseMode: isFallbackDB ? 'JSON-FALLBACK-STORE' : 'MONGODB-CONNECTED',
    timestamp: new Date().toISOString()
  });
});

// Authentication Routes
app.post('/api/auth/signup', authController.signup);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/verify-otp', authController.verifyOTP);

// Protected Scan Routes
app.post('/api/scan/message', authenticateToken as any, scanController.scanMessage as any);
app.post('/api/scan/url', authenticateToken as any, scanController.scanURL as any);
app.post('/api/scan/audio', authenticateToken as any, scanController.scanAudio as any);
app.post('/api/ai/analyze-call', authenticateToken as any, uploadMiddleware.single('audio'), scanController.analyzeCall as any);
app.delete('/api/scan/:id', authenticateToken as any, scanController.deleteScan as any);
app.get('/api/scan/history', authenticateToken as any, scanController.getScanHistory as any);

// Protected Digital Arrest Routes
app.post('/api/digital-arrest/analyze', authenticateToken as any, uploadMiddleware.single('audio'), digitalArrestController.analyzeDigitalArrest as any);
app.get('/api/digital-arrest/history', authenticateToken as any, digitalArrestController.getCaseHistory as any);
app.delete('/api/digital-arrest/history/:id', authenticateToken as any, digitalArrestController.deleteCase as any);
app.post('/api/report/generate', authenticateToken as any, digitalArrestController.generateReport as any);

// Protected Security Assistant Routes
app.post('/api/ai/security-assistant', authenticateToken as any, uploadMiddleware.single('file'), assistantController.chatWithCoordinator as any);
app.get('/api/assistant/history', authenticateToken as any, assistantController.getChatHistory as any);
app.get('/api/assistant/history/:id', authenticateToken as any, assistantController.getChatDetails as any);
app.delete('/api/assistant/history/:id', authenticateToken as any, assistantController.deleteChat as any);

// Protected Threat Map Routes
app.get('/api/threats/map', authenticateToken as any, threatController.getMapThreats as any);
app.get('/api/threat-map', authenticateToken as any, threatController.getThreatMap as any);

// Protected Case Routes
app.get('/api/cases', authenticateToken as any, caseController.getCases as any);
app.post('/api/cases', authenticateToken as any, caseController.createCase as any);
app.put('/api/cases/:id', authenticateToken as any, caseController.updateCase as any);
app.get('/api/cases/:id/report', authenticateToken as any, caseController.generateReport as any);

// Admin Routes (Mocked for presentation capability)
app.get('/api/admin/users', [authenticateToken, adminOnly] as any, (req: any, res: express.Response) => {
  res.status(200).json([
    { id: '1', name: 'Demo Administrator', email: 'admin@sentinelai.gov', role: 'admin', activeSessions: 1 },
    { id: '2', name: 'Inspector Roy', email: 'roy@sentinelai.gov', role: 'user', activeSessions: 2 },
    { id: '3', name: 'Technical Support', email: 'support@sentinelai.gov', role: 'user', activeSessions: 0 }
  ]);
});

app.get('/api/admin/analytics', [authenticateToken, adminOnly] as any, (req: any, res: express.Response) => {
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
    databaseStatus: isFallbackDB ? 'JSON-FALLBACK-STORE' : 'MONGODB-CONNECTED'
  });
});

// AI Chatbot Helper API (Simulation)
app.post('/api/assistant/chat', authenticateToken as any, (req: any, res: express.Response) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ message: 'Chat message is required' });
  }

  const lowercase = message.toLowerCase();
  let reply = 'I am your Sentinel AI Security Assistant. I can help analyze potential scam messages, phone call recordings, or phishing links. Please upload an item or describe the incident.';

  if (lowercase.includes('arrest') || lowercase.includes('police') || lowercase.includes('cbi') || lowercase.includes('custody')) {
    reply = '⚠️ CRITICAL WARN: The police, CBI, or ED will never place you under "digital arrest" via WhatsApp or Skype. Do not stay on the call. Do not transfer funds. Lock your phone if necessary, and file an immediate complaint at cybercrime.gov.in.';
  } else if (lowercase.includes('link') || lowercase.includes('sms') || lowercase.includes('url') || lowercase.includes('bank')) {
    reply = '🔍 Phishing Alert: Fake URL domains mimic bank KYC or postal parcel delivery warnings to steal credit credentials. Paste the URL into our link scanner before inputting any details.';
  } else if (lowercase.includes('how to report') || lowercase.includes('file case')) {
    reply = '📁 Sentinel AI lets you log cases in the Case Management tab. Click "Create Case", document details, upload screenshot files, and click "Export PDF Report" to download a clean, structured security dossier for police filings.';
  }

  res.status(200).json({ reply });
});

// Generic Global Error Handler Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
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
