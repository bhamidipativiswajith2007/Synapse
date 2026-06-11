import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Dashboard from './components/Dashboard';
import InterviewRoom from './components/InterviewRoom';
import FeedbackReport from './components/FeedbackReport';
import Header from './components/Header';

function App() {
  const backendUrl = import.meta.env.VITE_API_URL || '';
  const [screen, setScreen] = useState(() => {
    return sessionStorage.getItem('synapse_screen') || 'dashboard';
  });
  const [sessionInfo, setSessionInfo] = useState(() => {
    const saved = sessionStorage.getItem('synapse_sessionInfo');
    return saved ? JSON.parse(saved) : {
      roomId: '',
      candidateName: '',
      interviewerName: 'Interviewer',
      role: 'candidate', // 'candidate' or 'interviewer'
      problemId: 'two-sum'
    };
  });
  
  const [socket, setSocket] = useState(null);
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(() => {
    const saved = sessionStorage.getItem('synapse_selectedProblem');
    return saved ? JSON.parse(saved) : null;
  });
  const [reportData, setReportData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');

  // Sync state changes to sessionStorage for persistence across page refreshes
  useEffect(() => {
    sessionStorage.setItem('synapse_screen', screen);
  }, [screen]);

  useEffect(() => {
    sessionStorage.setItem('synapse_sessionInfo', JSON.stringify(sessionInfo));
  }, [sessionInfo]);

  useEffect(() => {
    if (selectedProblem) {
      sessionStorage.setItem('synapse_selectedProblem', JSON.stringify(selectedProblem));
    }
  }, [selectedProblem]);

  // Fetch problems list on boot
  useEffect(() => {
    fetch(`${backendUrl}/api/problems`)
      .then((res) => {
        if (!res.ok) throw new Error('API server offline');
        return res.json();
      })
      .then((data) => {
        setProblems(data);
        if (data.length > 0) {
          setSelectedProblem(data[0]);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch problems from backend server. Using offline fallback collection.', err);
        // Offline default fallback mock array
        const mockProblems = [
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
              { input: '"()[]{}"', output: 'true' }
            ],
            optimalSolution: `function isValid(s) {\n    const stack = [];\n    const mapping = { ")": "(", "}": "{", "]": "[" };\n    for(let char of s) {\n        if(char in mapping) {\n            if(!stack.length || stack.pop() !== mapping[char]) return false;\n        } else {\n            stack.push(char);\n        }\n    }\n    return stack.length === 0;\n}`
          }
        ];
        setProblems(mockProblems);
        setSelectedProblem(mockProblems[0]);
      });
  }, []);

  // Initialize socket when entering interview room
  useEffect(() => {
    if (screen === 'interview-room' && sessionInfo.roomId) {
      // Connect to the backend port or fallback to window.location
      const socketUrl = backendUrl || (window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin);
      const newSocket = io(socketUrl, {
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        setConnectionStatus('connected');
        console.log('[Socket] Connected with ID:', newSocket.id);
        
        // Join interview room
        newSocket.emit('join-room', {
          roomId: sessionInfo.roomId,
          username: sessionInfo.role === 'candidate' ? sessionInfo.candidateName : sessionInfo.interviewerName,
          role: sessionInfo.role
        });
      });

      newSocket.on('disconnect', () => {
        setConnectionStatus('disconnected');
        console.log('[Socket] Disconnected from server');
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnectionStatus('disconnected');
      }
    }
  }, [screen, sessionInfo.roomId]);

  return (
    <div className="app-container">
      <Header 
        screen={screen} 
        setScreen={setScreen} 
        sessionInfo={sessionInfo} 
        connectionStatus={connectionStatus}
      />
      
      {screen === 'dashboard' && (
        <Dashboard 
          problems={problems}
          sessionInfo={sessionInfo}
          setSessionInfo={setSessionInfo}
          setSelectedProblem={setSelectedProblem}
          setScreen={setScreen}
        />
      )}
      
      {screen === 'interview-room' && (
        <InterviewRoom 
          socket={socket}
          sessionInfo={sessionInfo}
          selectedProblem={selectedProblem}
          setScreen={setScreen}
          setReportData={setReportData}
        />
      )}
      
      {screen === 'feedback-report' && (
        <FeedbackReport 
          reportData={reportData}
          sessionInfo={sessionInfo}
          setScreen={setScreen}
        />
      )}
    </div>
  );
}

export default App;
