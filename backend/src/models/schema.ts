import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

// User Schema
const userSchema = new Schema({
  _id: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', userSchema);

// AnalysisResult Schema
const analysisResultSchema = new Schema({
  documentId: { type: String, required: true, unique: true },
  extractedData: { type: String, required: true },
  hiddenCharges: { type: String, required: true },
  complianceStatus: { type: String, required: true },
  riskScore: { type: Number, required: true }
});

export const AnalysisResult = mongoose.model('AnalysisResult', analysisResultSchema);

// Document Schema
const documentSchema = new Schema({
  userId: { type: String, required: true, ref: 'User' },
  name: { type: String, required: true },
  url: { type: String, required: true },
  size: { type: Number },
  status: { type: String, default: 'Analyzed' },
  createdAt: { type: Date, default: Date.now },
  analysisId: { type: Schema.Types.ObjectId, ref: 'AnalysisResult' }
});

export const AppDocument = mongoose.model('AppDocument', documentSchema);

// ChatSession Schema
const chatSessionSchema = new Schema({
  userId: { type: String, required: true, ref: 'User' },
  title: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const ChatSession = mongoose.model('ChatSession', chatSessionSchema);

// ChatMessage Schema
const chatMessageSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, required: true, ref: 'ChatSession' },
  role: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
