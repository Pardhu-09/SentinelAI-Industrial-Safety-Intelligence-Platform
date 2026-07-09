"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getScanHistory = exports.scanAudio = exports.scanURL = exports.scanMessage = void 0;
const db_1 = require("../config/db");
const Scan_1 = __importDefault(require("../models/Scan"));
// Simulated AI model analysis engine
const analyzeTextMessage = (text) => {
    const lowercase = text.toLowerCase();
    let score = 5;
    const indicators = [];
    const advice = [];
    let explanation = 'No significant indicators of fraud or security risk detected.';
    if (lowercase.includes('arrest') || lowercase.includes('police') || lowercase.includes('cbi') || lowercase.includes('enforcement') || lowercase.includes('customs')) {
        score += 45;
        indicators.push('Authority impersonation / Threat of legal action');
        advice.push('Government agencies never make arrests or demand verification via instant messages or phone calls.');
    }
    if (lowercase.includes('win') || lowercase.includes('lottery') || lowercase.includes('gift') || lowercase.includes('prize') || lowercase.includes('selected')) {
        score += 25;
        indicators.push('Unsolicited financial gain incentive (Lottery/Prize scam)');
        advice.push('Do not transfer money or provide registration credentials to claim prizes.');
    }
    if (lowercase.includes('bank') || lowercase.includes('otp') || lowercase.includes('block') || lowercase.includes('kyc') || lowercase.includes('update')) {
        score += 30;
        indicators.push('Credential phishing attempts targeting finance details');
        advice.push('Banks never ask for OTP codes, password details, or card PIN codes over chat.');
    }
    if (lowercase.includes('hurry') || lowercase.includes('urgent') || lowercase.includes('immediate') || lowercase.includes('24 hours') || lowercase.includes('now')) {
        score += 15;
        indicators.push('High pressure tactics attempting to force rushed actions');
        advice.push('Take your time. Scammers rely on panic to bypass rational judgment.');
    }
    if (score > 100)
        score = 100;
    let level = 'LOW';
    if (score >= 80)
        level = 'CRITICAL';
    else if (score >= 50)
        level = 'HIGH';
    else if (score >= 20)
        level = 'MEDIUM';
    if (level === 'CRITICAL' || level === 'HIGH') {
        explanation = `Critical security warning: This message contains strong fraud signals, including ${indicators.join(', ')}. Action is strongly recommended to protect personal information.`;
    }
    else if (level === 'MEDIUM') {
        explanation = 'Caution: This message exhibits slight indicators of social engineering. Do not reply or share personal links.';
    }
    return {
        riskScore: score,
        riskLevel: level,
        confidence: 90 + Math.floor(Math.random() * 9),
        explanation,
        suspiciousIndicators: indicators.length > 0 ? indicators : ['None'],
        safetyAdvice: advice.length > 0 ? advice : ['Safe to browse or respond with caution.']
    };
};
const analyzeURL = (urlStr) => {
    let score = 8;
    const indicators = [];
    const advice = [];
    let explanation = 'This web address is clean and shows regular domain validation protocols.';
    const url = urlStr.toLowerCase();
    if (!url.startsWith('https://')) {
        score += 20;
        indicators.push('Insecure connection protocol (HTTP instead of HTTPS)');
        advice.push('Never fill out banking credentials or passwords on pages that lack secure lock symbols (HTTPS).');
    }
    if (url.includes('cbi-verification') || url.includes('police-arrest') || url.includes('court-notice') || url.includes('kyc-update-bank')) {
        score += 65;
        indicators.push('Deceptive impersonation in domain subdomain names');
        advice.push('Double-check domain endings. Official government sites use .gov.in, .nic.in, or localized country domain headers.');
    }
    if (url.includes('bit.ly') || url.includes('tinyurl.com') || url.includes('t.co') || url.includes('shorturl')) {
        score += 15;
        indicators.push('URL shortener hiding actual destination endpoint');
        advice.push('Use link expansion checkers to inspect the final landing URL before opening shorteners.');
    }
    if (score > 100)
        score = 100;
    let level = 'LOW';
    if (score >= 75)
        level = 'CRITICAL';
    else if (score >= 45)
        level = 'HIGH';
    else if (score >= 20)
        level = 'MEDIUM';
    if (level === 'CRITICAL' || level === 'HIGH') {
        explanation = `High Security Alert: This URL matches signatures of credential harvest pages targeting identity/scams. Do NOT log in.`;
    }
    return {
        riskScore: score,
        riskLevel: level,
        confidence: 95,
        explanation,
        suspiciousIndicators: indicators.length > 0 ? indicators : ['No immediate concerns found'],
        safetyAdvice: advice.length > 0 ? advice : ['Ensure domain name matches company branding exactly.']
    };
};
const analyzeAudioCall = (fileName) => {
    // Mock voice analysis vectors
    const pitchVariation = 12.4; // Hz
    const stressIndicators = ['Trembling voice', 'Acoustic tension spikes'];
    const keywordsTriggered = ['arrest warrant', 'cbi officer', 'transfer verification', 'illegal items', 'jail time'];
    return {
        riskScore: 92,
        riskLevel: 'CRITICAL',
        confidence: 94,
        explanation: 'Speech signature matches synthesized deepfake voice models and pressure script patterns (authority impersonation & financial coercion).',
        suspiciousIndicators: [
            'Synthetic vocal artifacts / robotic pitch spacing',
            'High-pressure vocabulary threatening imminent digital arrest',
            'Non-standard background noise (artificial command center hum)'
        ],
        safetyAdvice: [
            'Hang up immediately.',
            'Official police agencies will never contact you via WhatsApp, Skype, or audio/video call to declare digital arrests.',
            'Report the caller ID to local cyber police portals.'
        ],
        technicalDetails: {
            melBands: 128,
            fftSize: 2048,
            hopLength: 512,
            stressScore: 88,
            pitchVariation,
            keywords: keywordsTriggered,
            spectrogramData: Array.from({ length: 40 }, () => Math.floor(Math.random() * 100)) // Used for fake charts on frontend
        }
    };
};
const scanMessage = async (req, res) => {
    const { text } = req.body;
    const userId = req.user?.id || 'demo-user';
    if (!text) {
        return res.status(400).json({ message: 'Text input is required for scanning' });
    }
    try {
        const analysis = analyzeTextMessage(text);
        let savedScan = null;
        if (db_1.isFallbackDB) {
            savedScan = await db_1.fallbackScans.create({
                user: userId,
                scanType: 'message',
                input: text,
                result: analysis
            });
        }
        else {
            savedScan = await Scan_1.default.create({
                user: userId,
                scanType: 'message',
                input: text,
                result: analysis
            });
        }
        res.status(200).json(savedScan);
    }
    catch (error) {
        res.status(500).json({ message: 'Error scanning message', error: error.message });
    }
};
exports.scanMessage = scanMessage;
const scanURL = async (req, res) => {
    const { url } = req.body;
    const userId = req.user?.id || 'demo-user';
    if (!url) {
        return res.status(400).json({ message: 'URL is required for scanning' });
    }
    try {
        const analysis = analyzeURL(url);
        let savedScan = null;
        if (db_1.isFallbackDB) {
            savedScan = await db_1.fallbackScans.create({
                user: userId,
                scanType: 'url',
                input: url,
                result: analysis
            });
        }
        else {
            savedScan = await Scan_1.default.create({
                user: userId,
                scanType: 'url',
                input: url,
                result: analysis
            });
        }
        res.status(200).json(savedScan);
    }
    catch (error) {
        res.status(500).json({ message: 'Error scanning URL', error: error.message });
    }
};
exports.scanURL = scanURL;
const scanAudio = async (req, res) => {
    const { fileName } = req.body;
    const userId = req.user?.id || 'demo-user';
    const audioFile = fileName || 'vishing_recording_742.mp3';
    try {
        const analysis = analyzeAudioCall(audioFile);
        let savedScan = null;
        if (db_1.isFallbackDB) {
            savedScan = await db_1.fallbackScans.create({
                user: userId,
                scanType: 'audio',
                input: audioFile,
                result: analysis
            });
        }
        else {
            savedScan = await Scan_1.default.create({
                user: userId,
                scanType: 'audio',
                input: audioFile,
                result: analysis
            });
        }
        res.status(200).json(savedScan);
    }
    catch (error) {
        res.status(500).json({ message: 'Error scanning audio', error: error.message });
    }
};
exports.scanAudio = scanAudio;
const getScanHistory = async (req, res) => {
    const userId = req.user?.id || 'demo-user';
    try {
        let scans = [];
        if (db_1.isFallbackDB) {
            scans = await db_1.fallbackScans.find({ user: userId });
        }
        else {
            scans = await Scan_1.default.find({ user: userId }).sort({ createdAt: -1 });
        }
        res.status(200).json(scans);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching scan history', error: error.message });
    }
};
exports.getScanHistory = getScanHistory;
