import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  sender: { type: String, required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  isSystem: { type: Boolean, default: false }
});

const sessionSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  candidateName: { type: String, required: true },
  interviewerName: { type: String, default: 'Interviewer' },
  problemId: { type: String, required: true },
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  language: { type: String, default: 'javascript' },
  code: {
    javascript: { type: String, default: '' },
    python: { type: String, default: '' },
    cpp: { type: String, default: '' },
    java: { type: String, default: '' }
  },
  whiteboardData: { type: String, default: '[]' },
  chatHistory: [chatMessageSchema],
  report: {
    overallScore: { type: Number },
    correctnessScore: { type: Number },
    complexityScore: { type: Number },
    communicationScore: { type: Number },
    whiteboardScore: { type: Number },
    feedbackAI: { type: String },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    submittedCode: { type: String },
    optimalCode: { type: String },
    completedAt: { type: Date }
  }
}, { timestamps: true });

const Session = mongoose.models.Session || mongoose.model('Session', sessionSchema);
export default Session;
