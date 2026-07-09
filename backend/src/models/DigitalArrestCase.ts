import { Schema, model } from 'mongoose';

export interface IDigitalArrestCase {
  user: string; // User ID
  caseId: string; // Unique human-readable Case ID
  inputData: string; // Raw input (text copy or audio file name)
  transcript: string; // Transcribed call/message text
  riskScore: number; // Threat score (0-100)
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  entities: {
    type: 'person' | 'authority' | 'financial' | 'digital' | 'location';
    value: string;
    label: string;
  }[];
  graphNodes: {
    id: string;
    label: string;
    type: 'person' | 'authority' | 'financial' | 'digital' | 'location';
    status: 'safe' | 'unknown' | 'danger';
    x?: number;
    y?: number;
  }[];
  graphEdges: {
    source: string;
    target: string;
    relationship: string;
  }[];
  aiSummary: string;
  detectedPatterns: string[];
  fakeAuthority: string;
  recommendedAction: string;
  timelineEvents: {
    time: string;
    title: string;
    description: string;
    tag: 'safe' | 'warning' | 'danger';
  }[];
  createdAt?: string;
  updatedAt?: string;
}

const DigitalArrestCaseSchema = new Schema<IDigitalArrestCase>({
  user: { type: String, required: true, index: true },
  caseId: { type: String, required: true, unique: true },
  inputData: { type: String, required: true },
  transcript: { type: String, required: true },
  riskScore: { type: Number, required: true },
  riskLevel: { type: String, required: true, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
  entities: [{
    type: { type: String, required: true, enum: ['person', 'authority', 'financial', 'digital', 'location'] },
    value: { type: String, required: true },
    label: { type: String, required: true }
  }],
  graphNodes: [{
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, required: true, enum: ['person', 'authority', 'financial', 'digital', 'location'] },
    status: { type: String, required: true, enum: ['safe', 'unknown', 'danger'] },
    x: { type: Number },
    y: { type: Number }
  }],
  graphEdges: [{
    source: { type: String, required: true },
    target: { type: String, required: true },
    relationship: { type: String, required: true }
  }],
  aiSummary: { type: String, required: true },
  detectedPatterns: [{ type: String }],
  fakeAuthority: { type: String, required: true },
  recommendedAction: { type: String, required: true },
  timelineEvents: [{
    time: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    tag: { type: String, required: true, enum: ['safe', 'warning', 'danger'] }
  }]
}, {
  timestamps: true
});

export const DigitalArrestCaseModel = model<IDigitalArrestCase>('DigitalArrestCase', DigitalArrestCaseSchema);
export default DigitalArrestCaseModel;
