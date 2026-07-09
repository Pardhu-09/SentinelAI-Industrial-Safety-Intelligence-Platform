import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { isFallbackDB, fallbackCases } from '../config/db';
import CaseModel from '../models/Case';

// Helper to seed initial demo cases for new users/empty states
const getDemoCases = (userId: string) => {
  return [
    {
      user: userId,
      title: 'Digital Arrest Threat - Alleged CBI Officer',
      description: 'The subject received a high-pressure Skype video call from an individual impersonating a CBI Inspector claiming that a FedEx parcel in the subject\'s name contained MDMA and passport credentials. Subject was told to stay online in "digital custody".',
      status: 'INVESTIGATING' as const,
      riskScore: 95,
      threatType: 'digital_arrest' as const,
      evidence: ['skype_recording_cbi_inspect.mp4', 'screenshot_fake_arrest_warrant.png'],
      timeline: [
        {
          timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
          title: 'Threat Call Initiated',
          description: 'Caller spoofed Delhi police numbers and demanded subject transfer to a private video channel.',
          tag: 'ALERT'
        },
        {
          timestamp: new Date(Date.now() - 3600000 * 2.5).toISOString(),
          title: 'Fake Arrest Warrant Sent',
          description: 'A fake document with government headers was sent via WhatsApp to cause panic.',
          tag: 'EVIDENCE'
        },
        {
          timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
          title: 'Demanded Security deposit',
          description: 'Requested Rs. 3,50.000 for clearing verification check. Subject hung up and ran scanner.',
          tag: 'INFO'
        }
      ],
      callerDetails: {
        name: 'Inspector Vijay Kumar (Spoofed)',
        phone: '+91 98765 43210',
        location: 'Delhi NCR Region',
        allegedAuthority: 'CBI'
      },
      connections: [
        { source: 'Caller Account', target: 'Skype Link', relationship: 'Initiated' },
        { source: 'Skype Link', target: 'Victim IP', relationship: 'Targeted' },
        { source: 'Delhi NCR Router', target: 'Caller Account', relationship: 'Hosted' }
      ]
    },
    {
      user: userId,
      title: 'Phishing Attempt - Bank KYC Update link',
      description: 'SMS notification warning that user bank account would be blocked within 24 hours if KYC update was not verified at a given short-link.',
      status: 'RESOLVED' as const,
      riskScore: 78,
      threatType: 'phishing' as const,
      evidence: ['sms_screenshot_004.jpg'],
      timeline: [
        {
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          title: 'SMS Scam Delivered',
          description: 'Received SMS text message containing short URL links.',
          tag: 'ALERT'
        },
        {
          timestamp: new Date(Date.now() - 86400000 + 10 * 60 * 1000).toISOString(),
          title: 'Domain Checked',
          description: 'Scanned via URL scanner. Flags domain as high-risk phishing registry. Host flagged and blacklisted.',
          tag: 'ACTION'
        }
      ],
      callerDetails: {
        name: 'Unknown Spammer',
        phone: 'AD-HDFCBD',
        location: 'Server hosted in Bucharest, RO',
        allegedAuthority: 'Bank'
      },
      connections: [
        { source: 'AD-HDFCBD SMS', target: 'Phishing domain', relationship: 'Promoted' },
        { source: 'Bucharest Host', target: 'Phishing domain', relationship: 'Hosted' }
      ]
    }
  ];
};

export const getCases = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id || 'demo-user';

  try {
    let cases = [];
    if (isFallbackDB) {
      cases = await fallbackCases.find({ user: userId });
      if (cases.length === 0) {
        // Seed default demo cases
        const demos = getDemoCases(userId);
        for (const d of demos) {
          const created = await fallbackCases.create(d);
          cases.push(created);
        }
      }
    } else {
      cases = await CaseModel.find({ user: userId }).sort({ createdAt: -1 });
      if (cases.length === 0) {
        const demos = getDemoCases(userId);
        await CaseModel.insertMany(demos);
        cases = await CaseModel.find({ user: userId }).sort({ createdAt: -1 });
      }
    }

    res.status(200).json(cases);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching cases', error: error.message });
  }
};

export const createCase = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id || 'demo-user';
  const { title, description, threatType, riskScore, callerDetails, timeline, connections } = req.body;

  if (!title || !description || !threatType) {
    return res.status(400).json({ message: 'Title, description, and threatType are required' });
  }

  const caseData = {
    user: userId,
    title,
    description,
    status: 'INVESTIGATING' as const,
    riskScore: riskScore || 50,
    threatType,
    evidence: [],
    timeline: timeline || [
      {
        timestamp: new Date().toISOString(),
        title: 'Investigation Opened',
        description: 'AI System flagged case for digital threat evaluation.',
        tag: 'INFO'
      }
    ],
    callerDetails: callerDetails || {},
    connections: connections || []
  };

  try {
    let newCase = null;
    if (isFallbackDB) {
      newCase = await fallbackCases.create(caseData);
    } else {
      newCase = await CaseModel.create(caseData);
    }
    res.status(201).json(newCase);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating case', error: error.message });
  }
};

export const updateCase = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    let updatedCase = null;
    if (isFallbackDB) {
      updatedCase = await fallbackCases.findByIdAndUpdate(id, updates);
    } else {
      updatedCase = await CaseModel.findByIdAndUpdate(id, { $set: updates }, { new: true });
    }

    if (!updatedCase) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.status(200).json(updatedCase);
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating case', error: error.message });
  }
};

export const generateReport = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    let targetCase = null;
    if (isFallbackDB) {
      targetCase = await fallbackCases.findById(id);
    } else {
      targetCase = await CaseModel.findById(id);
    }

    if (!targetCase) {
      return res.status(404).json({ message: 'Case not found' });
    }

    // Return a structured JSON block representing the report.
    // The frontend can compile this into an interactive report view or print preview.
    const reportData = {
      reportId: `REP-${Math.floor(Math.random() * 900000 + 100000)}`,
      generatedAt: new Date().toISOString(),
      subject: targetCase.title,
      riskLevel: targetCase.riskScore >= 80 ? 'CRITICAL' : targetCase.riskScore >= 50 ? 'HIGH' : 'MEDIUM',
      riskScore: targetCase.riskScore,
      threatType: targetCase.threatType,
      summary: `Detailed fraud investigation dossier regarding ${targetCase.title}. Analysis of threat indicators reveals high cognitive stress induction vectors and suspected digital arrest spoofing.`,
      callerContext: targetCase.callerDetails || {},
      timelineEvents: targetCase.timeline,
      technicalFindings: [
        'Voice pitch variations suggest synthetic/deepfake speech elements.',
        'Target was pressured to enter dynamic digital custody outside legitimate law protocols.',
        'Sender domain patterns reveal standard bulletproof hosting structures.'
      ],
      remedialSteps: [
        'Submit evidence screenshot files to regional cyber portal coordinates.',
        'Initiate banking credentials block procedures if transaction codes were entered.',
        'Avoid responding to incoming messaging triggers from flagged phone number pools.'
      ]
    };

    res.status(200).json(reportData);
  } catch (error: any) {
    res.status(500).json({ message: 'Error generating report', error: error.message });
  }
};
