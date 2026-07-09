import { Schema, model, Document } from 'mongoose';

export interface IChatMessage {
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
}

export interface IAIChat extends Document {
  user: string;
  messages: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new Schema<IChatMessage>({
  role: { type: String, required: true, enum: ['user', 'ai'] },
  content: { type: String, required: true },
  timestamp: { type: String, required: true }
});

const aiChatSchema = new Schema<IAIChat>({
  user: { type: String, required: true, index: true },
  messages: [chatMessageSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const AIChatModel = model<IAIChat>('AIChat', aiChatSchema);
export default AIChatModel;
