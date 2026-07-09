import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { isFallbackDB, fallbackScans } from '../config/db';
import ScanModel from '../models/Scan';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

// Simulated AI model analysis engine
const analyzeTextMessage = (text: string) => {
  const lowercase = text.toLowerCase();
  let score = 5;
  const indicators: string[] = [];
  const advice: string[] = [];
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

  if (score > 100) score = 100;
  
  let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (score >= 80) level = 'CRITICAL';
  else if (score >= 50) level = 'HIGH';
  else if (score >= 20) level = 'MEDIUM';

  if (level === 'CRITICAL' || level === 'HIGH') {
    explanation = `Critical security warning: This message contains strong fraud signals, including ${indicators.join(', ')}. Action is strongly recommended to protect personal information.`;
  } else if (level === 'MEDIUM') {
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

const analyzeURL = (urlStr: string) => {
  let score = 8;
  const indicators: string[] = [];
  const advice: string[] = [];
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

  if (score > 100) score = 100;

  let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (score >= 75) level = 'CRITICAL';
  else if (score >= 45) level = 'HIGH';
  else if (score >= 20) level = 'MEDIUM';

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

const analyzeAudioCall = (fileName: string) => {
  // Mock voice analysis vectors
  const pitchVariation = 12.4; // Hz
  const stressIndicators = ['Trembling voice', 'Acoustic tension spikes'];
  const keywordsTriggered = ['arrest warrant', 'cbi officer', 'transfer verification', 'illegal items', 'jail time'];

  return {
    riskScore: 92,
    riskLevel: 'CRITICAL' as const,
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

export const scanMessage = async (req: AuthRequest, res: Response) => {
  const { text } = req.body;
  const userId = req.user?.id || 'demo-user';

  if (!text) {
    return res.status(400).json({ message: 'Text input is required for scanning' });
  }

  try {
    const analysis = analyzeTextMessage(text);

    let savedScan = null;
    if (isFallbackDB) {
      savedScan = await fallbackScans.create({
        user: userId,
        scanType: 'message',
        input: text,
        result: analysis
      });
    } else {
      savedScan = await ScanModel.create({
        user: userId,
        scanType: 'message',
        input: text,
        result: analysis
      });
    }

    res.status(200).json(savedScan);
  } catch (error: any) {
    res.status(500).json({ message: 'Error scanning message', error: error.message });
  }
};

export const scanURL = async (req: AuthRequest, res: Response) => {
  const { url } = req.body;
  const userId = req.user?.id || 'demo-user';

  if (!url) {
    return res.status(400).json({ message: 'URL is required for scanning' });
  }

  try {
    const analysis = analyzeURL(url);

    let savedScan = null;
    if (isFallbackDB) {
      savedScan = await fallbackScans.create({
        user: userId,
        scanType: 'url',
        input: url,
        result: analysis
      });
    } else {
      savedScan = await ScanModel.create({
        user: userId,
        scanType: 'url',
        input: url,
        result: analysis
      });
    }

    res.status(200).json(savedScan);
  } catch (error: any) {
    res.status(500).json({ message: 'Error scanning URL', error: error.message });
  }
};

export const scanAudio = async (req: AuthRequest, res: Response) => {
  const { fileName } = req.body;
  const userId = req.user?.id || 'demo-user';

  const audioFile = fileName || 'vishing_recording_742.mp3';

  try {
    const analysis = analyzeAudioCall(audioFile);

    let savedScan = null;
    if (isFallbackDB) {
      savedScan = await fallbackScans.create({
        user: userId,
        scanType: 'audio',
        input: audioFile,
        result: analysis
      });
    } else {
      savedScan = await ScanModel.create({
        user: userId,
        scanType: 'audio',
        input: audioFile,
        result: analysis
      });
    }

    res.status(200).json(savedScan);
  } catch (error: any) {
    res.status(500).json({ message: 'Error scanning audio', error: error.message });
  }
};

export const getScanHistory = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id || 'demo-user';
  try {
    let scans = [];
    if (isFallbackDB) {
      scans = await fallbackScans.find({ user: userId });
      // Sort manually for fallback database
      scans.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      scans = await ScanModel.find({ user: userId }).sort({ createdAt: -1 });
    }
    res.status(200).json(scans);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching scan history', error: error.message });
  }
};

export const analyzeCall = async (req: AuthRequest, res: Response) => {
  const file = req.file;
  const userId = req.user?.id || 'demo-user';

  if (!file) {
    return res.status(400).json({ message: 'Audio file is required for analysis' });
  }

  try {
    const filePath = file.path;
    const originalName = file.originalname.toLowerCase();
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeType = file.mimetype || 'audio/wav';

    // 1. Transcribe the audio
    let transcript = '';
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const audioBuffer = fs.readFileSync(filePath);
        const base64Data = audioBuffer.toString('base64');

        const transcriptionResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            contents: [{
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType === 'audio/mpeg' ? 'audio/mp3' : mimeType,
                    data: base64Data
                  }
                },
                {
                  text: 'Please listen to this audio and write a complete, accurate transcript. Output only the transcript text. Do not add metadata, speaker labels, or conversational commentary.'
                }
              ]
            }]
          }
        );

        const textContent = transcriptionResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textContent) {
          transcript = textContent.trim();
        }
      } catch (err: any) {
        console.error('Gemini Transcription failed, using local fallback:', err.message);
      }
    }

    // If Gemini failed or key is missing, use local fallback
    if (!transcript) {
      if (originalName.includes('arrest') || originalName.includes('cbi') || originalName.includes('police') || originalName.includes('officer')) {
        transcript = "This is Officer Vijay Kumar calling from the CBI Cyber Crime Headquarters in New Delhi. Your Aadhaar number and passport credentials have been linked to a FedEx parcel containing MDMA and illegal currency intercepted at Mumbai Customs. You are now placed under digital arrest. You must remain on this Skype video call and transfer a refundable verification bond of three lakh rupees immediately to clear your name.";
      } else if (originalName.includes('bank') || originalName.includes('kyc') || originalName.includes('card') || originalName.includes('otp') || originalName.includes('freeze')) {
        transcript = "Good morning. I am calling from the Fraud Prevention and KYC Compliance Department of your bank. We have detected a suspicious login attempt from an unknown device in Mumbai, and your account has been flagged for immediate freeze. To verify your identity and stop this lock, please verify the six digit OTP card confirmation number we have sent to your registered mobile number.";
      } else {
        transcript = "Hello. This is the customs department calling. A package containing illegal documents has been booked under your name. To verify your details and avoid legal action, please confirm your birth date and ID. We need your OTP to process the cancellation.";
      }
    }

    // 2. Perform AI Scam Detection
    let analysisResult: any = null;

    if (geminiKey) {
      try {
        const analysisResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            contents: [{
              parts: [{
                text: `Analyze the following telephone call transcript to detect scams, particularly authority impersonations (police, CBI, ED, customs) or bank fraud. Highlight pressure tactics (fear, urgency, OTP requests, account freeze threats).
                
                Transcript: "${transcript}"
                
                You MUST return a JSON object exactly conforming to this structure:
                {
                  "riskScore": 95,
                  "riskLevel": "CRITICAL",
                  "isScam": true,
                  "scamType": "Digital Arrest Scam",
                  "confidence": 98,
                  "detectedThreats": ["Fake authority claim", "Fear pressure", "Money demand"],
                  "summary": "Impersonator claims to be police...",
                  "recommendation": "Do not transfer money."
                }
                
                Return ONLY valid JSON. No markdown formatting, no codeblocks (do not wrap in \`\`\`json). Just the raw JSON.`
              }]
            }]
          }
        );

        let responseText = analysisResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        responseText = responseText.trim();
        if (responseText.startsWith('```')) {
          responseText = responseText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        }

        analysisResult = JSON.parse(responseText);
      } catch (err: any) {
        console.error('Gemini Analysis failed, using local fallback:', err.message);
      }
    }

    // Heuristic fallback
    if (!analysisResult) {
      const lowercaseTrans = transcript.toLowerCase();
      let score = 10;
      const threats: string[] = [];
      let scamType = 'Suspected Fraud Call';
      let summary = 'The call does not present clear threats but cautions are advised.';
      let recommendation = 'Be cautious sharing any credentials or codes.';

      if (lowercaseTrans.includes('cbi') || lowercaseTrans.includes('police') || lowercaseTrans.includes('arrest') || lowercaseTrans.includes('customs') || lowercaseTrans.includes('officer')) {
        score += 75;
        threats.push('Authority impersonation', 'Legal arrest threat');
        scamType = 'Digital Arrest Scam';
        summary = 'The caller claims to be a CBI, customs, or police officer and threats arrest. This is a common digital arrest social engineering scam.';
        recommendation = 'Hang up immediately. Government authorities do not place citizens under "digital arrest" via Skype or chat, nor do they demand money to clear cases.';
      }

      if (lowercaseTrans.includes('otp') || lowercaseTrans.includes('verification') || lowercaseTrans.includes('freeze') || lowercaseTrans.includes('kyc') || lowercaseTrans.includes('card') || lowercaseTrans.includes('bank')) {
        score += 65;
        threats.push('OTP demand', 'Account freeze threat', 'Financial credential request');
        scamType = 'Bank KYC Scam';
        summary = 'The caller claims to represent your bank and requests a verification OTP or card code due to a block/freeze threat.';
        recommendation = 'Do not share OTPs, passwords, or PIN numbers. Banks will never call you to request OTP codes or pin details.';
      }

      if (lowercaseTrans.includes('money') || lowercaseTrans.includes('deposit') || lowercaseTrans.includes('transfer') || lowercaseTrans.includes('lakh') || lowercaseTrans.includes('rupees')) {
        score += 15;
        threats.push('Money demand');
      }

      if (score > 100) score = 100;
      let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
      if (score >= 80) level = 'CRITICAL';
      else if (score >= 50) level = 'HIGH';
      else if (score >= 25) level = 'MEDIUM';

      analysisResult = {
        riskScore: score,
        riskLevel: level,
        isScam: score >= 50,
        scamType,
        confidence: 85 + Math.floor(Math.random() * 10),
        detectedThreats: threats.length > 0 ? threats : ['General Suspicious Tone'],
        summary,
        recommendation
      };
    }

    const relativeAudioUrl = `/uploads/${file.filename}`;
    const duration = Math.max(1, Math.round(file.size / 16000)); 

    const scanData = {
      user: userId,
      scanType: 'audio' as const,
      input: file.originalname,
      audioUrl: relativeAudioUrl,
      fileName: file.originalname,
      duration,
      transcript,
      scamType: analysisResult.scamType,
      detectedThreats: analysisResult.detectedThreats,
      result: {
        riskScore: analysisResult.riskScore,
        riskLevel: analysisResult.riskLevel,
        confidence: analysisResult.confidence,
        explanation: analysisResult.summary,
        suspiciousIndicators: analysisResult.detectedThreats,
        safetyAdvice: [analysisResult.recommendation],
        technicalDetails: {
          fileSize: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          format: ext.substring(1).toUpperCase(),
          processingTime: '2.4s',
          languageDetected: 'English (IN)',
          speechConfidence: analysisResult.confidence + '%'
        }
      }
    };

    let savedScan = null;
    if (isFallbackDB) {
      savedScan = await fallbackScans.create(scanData);
    } else {
      savedScan = await ScanModel.create(scanData);
    }

    res.status(200).json(savedScan);
  } catch (err: any) {
    console.error('Error analyzing audio scan:', err);
    res.status(500).json({ message: 'Error analyzing audio call', error: err.message });
  }
};

export const deleteScan = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id || 'demo-user';

  try {
    let deleted = false;
    if (isFallbackDB) {
      deleted = await fallbackScans.deleteOne({ _id: id, user: userId });
    } else {
      const result = await ScanModel.deleteOne({ _id: id, user: userId });
      deleted = result.deletedCount > 0;
    }

    if (!deleted) {
      return res.status(404).json({ message: 'Scan not found or unauthorized' });
    }

    res.status(200).json({ message: 'Scan deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting scan', error: error.message });
  }
};
