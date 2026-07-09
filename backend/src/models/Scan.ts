import { Schema, model } from 'mongoose';

export interface IScan {
  user: string; // User ID
  scanType: 'message' | 'url' | 'audio';
  input: string; // The raw content (URL, SMS text, or Audio file name)
  result: {
    riskScore: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    confidence: number;
    explanation: string;
    suspiciousIndicators: string[];
    safetyAdvice: string[];
    technicalDetails?: any;
  };
  audioUrl?: string;
  fileName?: string;
  duration?: number;
  transcript?: string;
  scamType?: string;
  detectedThreats?: string[];
  createdAt?: string;
  updatedAt?: string;
}

const ScanSchema = new Schema<IScan>({
  user: { type: String, required: true, index: true },
  scanType: { type: String, required: true, enum: ['message', 'url', 'audio'] },
  input: { type: String, required: true },
  result: {
    riskScore: { type: Number, required: true },
    riskLevel: { type: String, required: true, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
    confidence: { type: Number, required: true },
    explanation: { type: String, required: true },
    suspiciousIndicators: [{ type: String }],
    safetyAdvice: [{ type: String }],
    technicalDetails: { type: Schema.Types.Mixed }
  },
  audioUrl: { type: String },
  fileName: { type: String },
  duration: { type: Number },
  transcript: { type: String },
  scamType: { type: String },
  detectedThreats: [{ type: String }]
}, {
  timestamps: true
});

export const ScanModel = model<IScan>('Scan', ScanSchema);
export default ScanModel;
