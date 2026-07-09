import { Schema, model } from 'mongoose';

export interface ICaseTimeline {
  timestamp: string;
  title: string;
  description: string;
  tag: string; // 'ALERT' | 'INFO' | 'ACTION' | 'EVIDENCE'
}

export interface ICaseConnection {
  source: string;
  target: string;
  relationship: string;
}

export interface ICase {
  user: string; // User ID
  title: string;
  description: string;
  status: 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';
  riskScore: number;
  threatType: 'digital_arrest' | 'vishing' | 'phishing' | 'banking_fraud';
  evidence: string[]; // List of file paths or text evidence
  timeline: ICaseTimeline[];
  callerDetails?: {
    name?: string;
    phone?: string;
    location?: string;
    allegedAuthority?: string; // 'Police' | 'CBI' | 'ED' | 'Customs' | 'Bank'
  };
  connections?: ICaseConnection[]; // Visual knowledge graph nodes list
  createdAt?: string;
  updatedAt?: string;
}

const CaseSchema = new Schema<ICase>({
  user: { type: String, required: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, required: true, enum: ['INVESTIGATING', 'RESOLVED', 'CLOSED'], default: 'INVESTIGATING' },
  riskScore: { type: Number, required: true, min: 0, max: 100 },
  threatType: { type: String, required: true, enum: ['digital_arrest', 'vishing', 'phishing', 'banking_fraud'] },
  evidence: [{ type: String }],
  timeline: [{
    timestamp: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    tag: { type: String, required: true }
  }],
  callerDetails: {
    name: { type: String },
    phone: { type: String },
    location: { type: String },
    allegedAuthority: { type: String }
  },
  connections: [{
    source: { type: String, required: true },
    target: { type: String, required: true },
    relationship: { type: String, required: true }
  }]
}, {
  timestamps: true
});

export const CaseModel = model<ICase>('Case', CaseSchema);
export default CaseModel;
