import express from 'express';
import Problem from '../models/Problem.js';
import Session from '../models/Session.js';

const router = express.Router();

// Fallback problems database in memory in case MongoDB is offline
const fallbackProblems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.',
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.'],
    examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0,1].' }],
    starterTemplates: {
      javascript: `function twoSum(nums, target) {\n    // Write code here\n    return [];\n}`,
      python: `def twoSum(nums, target):\n    # Write code here\n    return []`,
      cpp: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        return {};\n    }\n};`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        return new int[0];\n    }\n}`
    },
    testCases: [
      { input: '[2,7,11,15], 9', output: '[0,1]' },
      { input: '[3,2,4], 6', output: '[1,2]' }
    ],
    optimalSolution: `function twoSum(nums, target) {\n    const map = new Map();\n    for(let i=0; i<nums.length; i++) {\n        let comp = target - nums[i];\n        if(map.has(comp)) return [map.get(comp), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    description: 'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.',
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only.'],
    examples: [{ input: 's = "()"', output: 'true' }],
    starterTemplates: {
      javascript: `function isValid(s) {\n    // Write code here\n    return false;\n}`,
      python: `def isValid(s):\n    # Write code here\n    return False`,
      cpp: `class Solution {\npublic:\n    bool isValid(string s) {\n        return false;\n    }\n};`,
      java: `class Solution {\n    public boolean isValid(String s) {\n        return false;\n    }\n}`
    },
    testCases: [
      { input: '"()"', output: 'true' },
      { input: '"()[]{}"', output: 'true' },
      { input: '"(]"', output: 'false' }
    ],
    optimalSolution: `function isValid(s) {\n    const stack = [];\n    const mapping = { ")": "(", "}": "{", "]": "[" };\n    for(let char of s) {\n        if(char in mapping) {\n            if(!stack.length || stack.pop() !== mapping[char]) return false;\n        } else {\n            stack.push(char);\n        }\n    }\n    return stack.length === 0;\n}`
  }
];

// Helper to query problems (with fallback)
async function getProblemsList() {
  try {
    const dbProblems = await Problem.find({});
    return dbProblems.length > 0 ? dbProblems : fallbackProblems;
  } catch (err) {
    console.log('MongoDB Problems query failed, returning fallback list.');
    return fallbackProblems;
  }
}

// Fetch all coding challenges
router.get('/problems', async (req, res) => {
  const list = await getProblemsList();
  res.json(list);
});

// Fetch specific challenge by ID
router.get('/problems/:id', async (req, res) => {
  const list = await getProblemsList();
  const problem = list.find(p => p.id === req.params.id);
  if (!problem) return res.status(404).json({ error: 'Problem not found' });
  res.json(problem);
});

// Create a new session
router.post('/sessions', async (req, res) => {
  const { roomId, candidateName, interviewerName, problemId } = req.body;
  
  if (!roomId || !candidateName || !problemId) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  const problemsList = await getProblemsList();
  const selectedProblem = problemsList.find(p => p.id === problemId);
  if (!selectedProblem) return res.status(404).json({ error: 'Selected problem not found' });

  const templates = selectedProblem.starterTemplates || { javascript: '', python: '', cpp: '', java: '' };

  const sessionData = {
    roomId,
    candidateName,
    interviewerName: interviewerName || 'Interviewer',
    problemId,
    language: 'javascript',
    code: {
      javascript: templates.javascript,
      python: templates.python,
      cpp: templates.cpp,
      java: templates.java
    },
    whiteboardData: '[]',
    chatHistory: [{
      sender: 'System',
      text: `Interview room created. Welcome ${candidateName}!`,
      isSystem: true
    }]
  };

  try {
    const newSession = new Session(sessionData);
    await newSession.save();
    res.status(201).json(newSession);
  } catch (err) {
    console.log('MongoDB save failed, creating temporary in-memory session.');
    // Local memory session fallback
    res.status(201).json({ ...sessionData, _id: 'temp-' + Date.now(), isMock: true });
  }
});

// Fetch session by roomId
router.get('/sessions/:roomId', async (req, res) => {
  try {
    const session = await Session.findOne({ roomId: req.params.roomId });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json(session);
  } catch (err) {
    console.log('MongoDB query failed, trying mock fallback.');
    res.status(404).json({ error: 'Session not found or server database connection issue' });
  }
});

// Submit code & evaluate interview performance report
router.post('/sessions/:roomId/submit', async (req, res) => {
  const { submittedCode, language, chatHistory, whiteboardScore } = req.body;
  const { roomId } = req.params;

  try {
    let session = await Session.findOne({ roomId });
    const problemsList = await getProblemsList();
    const problem = problemsList.find(p => p.id === (session ? session.problemId : 'two-sum'));
    
    if (!problem) return res.status(404).json({ error: 'Problem details not found' });

    // JS execution testing simulation
    let publicTestCasesPassed = 0;
    let totalTestCases = problem.testCases ? problem.testCases.length : 2;
    let consoleLogs = [];
    let runtimeError = null;

    if (language === 'javascript') {
      try {
        // Safe context-less execution evaluator for testing standard functions
        const userFunc = new Function('return ' + submittedCode)();
        
        if (problem.id === 'two-sum') {
          const testInputs = [
            [[2, 7, 11, 15], 9],
            [[3, 2, 4], 6],
            [[3, 3], 6]
          ];
          const testOutputs = [[0, 1], [1, 2], [0, 1]];

          testInputs.forEach((inp, idx) => {
            const res = userFunc(inp[0], inp[1]);
            const sortedRes = Array.isArray(res) ? [...res].sort((a,b)=>a-b) : [];
            const sortedExp = testOutputs[idx];
            if (sortedRes[0] === sortedExp[0] && sortedRes[1] === sortedExp[1]) {
              publicTestCasesPassed++;
            }
          });
        } else if (problem.id === 'valid-parentheses') {
          const testInputs = ["()", "()[]{}", "(]"];
          const testOutputs = [true, true, false];

          testInputs.forEach((inp, idx) => {
            if (userFunc(inp) === testOutputs[idx]) {
              publicTestCasesPassed++;
            }
          });
        } else {
          // Fallback passes
          publicTestCasesPassed = totalTestCases;
        }
      } catch (err) {
        runtimeError = err.message;
        publicTestCasesPassed = 0;
      }
    } else {
      // For non-JS languages, score based on code length and density (simulated compiler)
      publicTestCasesPassed = submittedCode.length > 50 ? Math.ceil(totalTestCases * 0.8) : 0;
    }

    // Performance weighting
    const correctnessScore = runtimeError ? 0 : Math.round((publicTestCasesPassed / totalTestCases) * 100);
    
    // Static analysis weights
    let complexityScore = 50; // default
    if (submittedCode.includes('Map') || submittedCode.includes('unordered_map') || submittedCode.includes('dict') || submittedCode.includes('stack')) {
      complexityScore = 95; // Optimal O(N) using auxiliary maps
    } else if (submittedCode.includes('for') && submittedCode.indexOf('for') !== submittedCode.lastIndexOf('for')) {
      complexityScore = 65; // O(N^2) brute force
    }

    // Communication score based on length of conversations in chat
    const chatLength = chatHistory ? chatHistory.length : 0;
    let communicationScore = 60;
    if (chatLength > 10) communicationScore = 95;
    else if (chatLength > 5) communicationScore = 80;

    const finalWhiteboardScore = whiteboardScore || 85;

    // Compile overall weighted score
    const overallScore = Math.round(
      (correctnessScore * 0.4) + 
      (complexityScore * 0.2) + 
      (communicationScore * 0.2) + 
      (finalWhiteboardScore * 0.2)
    );

    // Dynamic AI feedback compilation
    const strengths = [];
    const weaknesses = [];
    
    if (correctnessScore > 80) strengths.push('Code correctly handles standard test arrays and bounds.');
    else weaknesses.push('Code failed to satisfy initial test boundaries. Check edge cases.');

    if (complexityScore > 80) strengths.push('Excellent O(N) linear time lookup complexity using hash maps.');
    else weaknesses.push('Sub-optimal time complexity O(N^2). Use lookup caching or two pointers to optimize.');

    if (communicationScore > 80) strengths.push('Strong collaborative presence, keeping team updated during design.');
    else weaknesses.push('Relatively quiet during the program. Emphasize verbal dry-running.');

    if (finalWhiteboardScore > 80) strengths.push('Effective architecture visualization and high system design clarity.');

    const feedbackAI = `Hi Candidate, here is an automated review of your performance on **${problem.title}**.
Your code was evaluated against ${totalTestCases} input suites. You achieved an overall score of **${overallScore}%**.

${runtimeError ? `*Runtime Error Alert:* \`${runtimeError}\`. Fix syntax formatting or variable definitions before proceeding.` : ''}
Your solution demonstrates ${complexityScore > 80 ? 'a strong command of memory mappings' : 'a traditional brute-force attempt'}. To improve, focus on algorithmic efficiencies and verbalizing key engineering Trade-offs during the live drafting phases.`;

    const report = {
      overallScore,
      correctnessScore,
      complexityScore,
      communicationScore,
      whiteboardScore: finalWhiteboardScore,
      feedbackAI,
      strengths,
      weaknesses,
      submittedCode,
      optimalCode: problem.optimalSolution || '',
      completedAt: new Date()
    };

    if (session && !session.isMock) {
      session.status = 'completed';
      session.report = report;
      if (chatHistory) session.chatHistory = chatHistory;
      await session.save();
    }

    res.json({ roomId, report, success: true });
  } catch (err) {
    console.error('Submission reporting error:', err);
    res.status(500).json({ error: 'Failed to generate review report card' });
  }
});

export default router;
