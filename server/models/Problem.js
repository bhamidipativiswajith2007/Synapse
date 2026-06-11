import mongoose from 'mongoose';

const exampleSchema = new mongoose.Schema({
  input: { type: String, required: true },
  output: { type: String, required: true },
  explanation: { type: String }
});

const testCaseSchema = new mongoose.Schema({
  input: { type: String, required: true },
  output: { type: String, required: true },
  isPublic: { type: Boolean, default: true }
});

const starterTemplatesSchema = new mongoose.Schema({
  javascript: { type: String, required: true },
  python: { type: String, required: true },
  cpp: { type: String, required: true },
  java: { type: String, required: true }
});

const problemSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  description: { type: String, required: true },
  constraints: [{ type: String }],
  examples: [exampleSchema],
  starterTemplates: starterTemplatesSchema,
  testCases: [testCaseSchema],
  optimalSolution: { type: String, required: true }
}, { timestamps: true });

const Problem = mongoose.models.Problem || mongoose.model('Problem', problemSchema);
export default Problem;
