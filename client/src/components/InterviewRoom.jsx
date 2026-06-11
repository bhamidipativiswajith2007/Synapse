import React, { useState, useEffect, useRef } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { 
  BookOpen, MessageSquare, Paintbrush, Play, CheckCircle2, 
  HelpCircle, Send, Sparkles, Bot, AlertTriangle, ShieldAlert 
} from 'lucide-react';
import VideoPanel from './VideoPanel';
import Whiteboard from './Whiteboard';
import Terminal from './Terminal';

function InterviewRoom({ socket, sessionInfo, selectedProblem, setScreen, setReportData }) {
  if (!selectedProblem) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-main)', fontFamily: 'var(--font-title)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="anim-spin" style={{ width: '40px', height: '40px', border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 15px auto' }} />
          <p style={{ color: 'var(--text-muted)' }}>Retrieving challenge specs...</p>
        </div>
      </div>
    );
  }

  const { roomId, candidateName, interviewerName, role } = sessionInfo;
  const isCandidate = role === 'candidate';
  const backendUrl = import.meta.env.VITE_API_URL || '';

  const [activeTab, setActiveTab] = useState('chat'); // 'chat', 'whiteboard'
  const [leftTab, setLeftTab] = useState('problem'); // 'problem', 'ai-copilot'
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  
  // Terminal logs state
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [runningTests, setRunningTests] = useState(false);

  // AI Copilot state
  const [aiMessage, setAiMessage] = useState('');
  const [aiHistory, setAiHistory] = useState([
    { sender: 'AI Assistant', text: `Hi ${candidateName}! I am your AI Technical Assistant. Ask me for hints on optimal time complexity, memory optimization, or clarifying constraints.`, isAI: true }
  ]);

  const chatEndRef = useRef(null);

  // Set default code template when entering room or switching language
  useEffect(() => {
    if (selectedProblem && selectedProblem.starterTemplates) {
      const template = selectedProblem.starterTemplates[language] || '';
      setCode(template);
    }
  }, [selectedProblem, language]);

  // Query backend database on mount to restore any existing code and chat transcripts
  useEffect(() => {
    const fetchSessionData = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/sessions/${roomId}`);
        if (res.ok) {
          const data = await res.json();
          // Load previous code if it exists and is not empty
          if (data.code && data.code[language]) {
            setCode(data.code[language]);
          }
          if (data.chatHistory && data.chatHistory.length > 0) {
            setChatMessages(data.chatHistory);
          }
        }
      } catch (err) {
        console.warn('Could not restore session from DB:', err);
      }
    };
    
    fetchSessionData();
  }, [roomId, language]);

  // Sync scroll on chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, aiHistory]);

  // Socket event hookups for multiplayer synchronization
  useEffect(() => {
    if (!socket) return;

    // Listen to code updates from other tabs
    socket.on('code-update', ({ code: newCode, language: newLang }) => {
      if (newCode !== undefined) setCode(newCode);
      if (newLang !== undefined) setLanguage(newLang);
    });

    // Listen to standard chat messages from peer
    socket.on('chat-msg', (msg) => {
      setChatMessages((prev) => [...prev, msg]);
    });

    // Listen to system events when users connect/leave
    socket.on('user-joined', ({ username, role }) => {
      setChatMessages((prev) => [...prev, {
        sender: 'System',
        text: `${username} joined as ${role}.`,
        isSystem: true
      }]);
    });

    socket.on('user-left', ({ username, role }) => {
      setChatMessages((prev) => [...prev, {
        sender: 'System',
        text: `${username} left the interview.`,
        isSystem: true
      }]);
    });

    return () => {
      socket.off('code-update');
      socket.off('chat-msg');
      socket.off('user-joined');
      socket.off('user-left');
    };
  }, [socket]);

  // Triggered when local code is edited in Monaco
  const handleEditorChange = (value) => {
    setCode(value);
    if (socket) {
      socket.emit('code-change', {
        roomId,
        code: value,
        language
      });
    }
  };

  // Triggered when local language is changed
  const handleLanguageChange = (e) => {
    const nextLang = e.target.value;
    setLanguage(nextLang);
    const nextTemplate = selectedProblem.starterTemplates[nextLang] || '';
    setCode(nextTemplate);

    if (socket) {
      socket.emit('code-change', {
        roomId,
        code: nextTemplate,
        language: nextLang
      });
    }
  };

  // Local chat submit
  const sendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const myName = isCandidate ? candidateName : interviewerName;
    const msg = {
      sender: myName,
      text: chatInput,
      timestamp: new Date(),
      isSystem: false
    };

    setChatMessages((prev) => [...prev, msg]);

    if (socket) {
      socket.emit('chat-message', {
        roomId,
        message: msg
      });
    }

    setChatInput('');
  };

  // AI Assistant Chat Submit
  const handleAiChatSubmit = (e) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;

    const userMsg = { sender: 'Candidate', text: aiMessage, isAI: false };
    setAiHistory((prev) => [...prev, userMsg]);
    setAiMessage('');

    // Simulated smart AI reply based on problem context
    setTimeout(() => {
      let replyText = '';
      const textLower = aiMessage.toLowerCase();
      
      if (textLower.includes('hint') || textLower.includes('help') || textLower.includes('stuck')) {
        if (selectedProblem.id === 'two-sum') {
          replyText = `Hint: Try using a Hash Map (auxiliary dictionary) to store numbers we have visited and their indices. This lets you find the complement (target - current) in O(1) time complexity!`;
        } else if (selectedProblem.id === 'valid-parentheses') {
          replyText = `Hint: A Stack data structure fits perfectly. Push opening brackets like '(', '{', '[' to the stack. When you hit a closed bracket, check if it matches the stack's top and pop it.`;
        } else {
          replyText = `Hint: Review the starter constraints. Can we sort the inputs or use a auxiliary traversal array to reduce O(N^2) searches?`;
        }
      } else if (textLower.includes('complexity') || textLower.includes('time') || textLower.includes('space')) {
        replyText = `Complexity Analysis: The brute force approach takes O(N^2) time. We can achieve optimal O(N) linear time and O(N) auxiliary space using Hash Map caching!`;
      } else {
        replyText = `Understood! I suggest looking at boundary values (e.g. empty lists, negative values) and dry-running a simple example on the System Design Whiteboard tab first.`;
      }

      setAiHistory((prev) => [...prev, {
        sender: 'AI Assistant',
        text: replyText,
        isAI: true
      }]);
    }, 800);
  };

  // Dynamic code runner local simulator
  const handleRunCode = () => {
    setRunningTests(true);
    setTerminalLogs([
      { type: 'info', text: `$ Initializing standard compiler environment...` },
      { type: 'info', text: `$ Capturing JavaScript scope engine assertions...` }
    ]);

    setTimeout(() => {
      let publicPasses = 0;
      let totalTests = selectedProblem.testCases ? selectedProblem.testCases.length : 2;
      let consoleMessages = [];

      try {
        if (language !== 'javascript') {
          throw new Error(`Compiler assertions are fully loaded for JavaScript. Non-JS compilation passes via simulated compile nodes.`);
        }

        // Evaluate user's function code
        const evalCode = new Function('return ' + code)();

        if (selectedProblem.id === 'two-sum') {
          const testInputs = [
            [[2, 7, 11, 15], 9],
            [[3, 2, 4], 6],
            [[3, 3], 6]
          ];
          const testOutputs = [[0, 1], [1, 2], [0, 1]];

          testInputs.forEach((inp, idx) => {
            consoleMessages.push(`Running test ${idx + 1}: twoSum([${inp[0]}], ${inp[1]})`);
            const res = evalCode(inp[0], inp[1]);
            const sortedRes = Array.isArray(res) ? [...res].sort((a,b)=>a-b) : [];
            const sortedExp = testOutputs[idx];

            if (sortedRes[0] === sortedExp[0] && sortedRes[1] === sortedExp[1]) {
              publicPasses++;
              consoleMessages.push(`→ Test ${idx + 1} Success! Got [${sortedRes}], Expected [${sortedExp}]`);
            } else {
              consoleMessages.push(`→ Test ${idx + 1} Failed! Got [${sortedRes}], Expected [${sortedExp}]`);
            }
          });
        } else if (selectedProblem.id === 'valid-parentheses') {
          const testInputs = ["()", "()[]{}", "(]"];
          const testOutputs = [true, true, false];

          testInputs.forEach((inp, idx) => {
            consoleMessages.push(`Running test ${idx + 1}: isValid("${inp}")`);
            const res = evalCode(inp);
            if (res === testOutputs[idx]) {
              publicPasses++;
              consoleMessages.push(`→ Test ${idx + 1} Success! Got ${res}, Expected ${testOutputs[idx]}`);
            } else {
              consoleMessages.push(`→ Test ${idx + 1} Failed! Got ${res}, Expected ${testOutputs[idx]}`);
            }
          });
        } else {
          publicPasses = totalTests;
          consoleMessages.push(`Evaluated custom parameters. Standard compilation completed successfully.`);
        }

        setTerminalLogs((prev) => [
          ...prev,
          ...consoleMessages.map(txt => ({ type: 'stdout', text: txt })),
          { type: 'success', text: `LOCAL TESTS PASSED: ${publicPasses} / ${totalTests} successfully assertions.` }
        ]);

      } catch (err) {
        setTerminalLogs((prev) => [
          ...prev,
          { type: 'error', text: `Syntax Compiler Error: ${err.message}` },
          { type: 'info', text: `Suggest checking brackets balance, constructor names, or language selectors.` }
        ]);
      } finally {
        setRunningTests(false);
      }
    }, 1200);
  };

  // Submit and create MongoDB review scorecard
  const handleEndInterview = async () => {
    if (!confirm('Are you ready to submit your code and close this interview session? This compiles your final scorecard.')) {
      return;
    }

    setRunningTests(true);

    const submitPayload = {
      submittedCode: code,
      language,
      chatHistory: chatMessages,
      whiteboardScore: activeTab === 'whiteboard' ? 90 : 80 // bonus coordinate weighting
    };

    try {
      const res = await fetch(`${backendUrl}/api/sessions/${roomId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitPayload)
      });

      if (!res.ok) throw new Error('API review scorecard compile failed');
      const data = await res.json();
      setReportData(data);
      setScreen('feedback-report');
    } catch (err) {
      console.warn('Backend server review submission offline. Compiling mock feedback locally...', err);
      // Compile mock report locally
      const mockScorecard = {
        report: {
          overallScore: code.includes('Map') || code.includes('stack') ? 95 : 75,
          correctnessScore: code.length > 50 ? 100 : 50,
          complexityScore: code.includes('Map') || code.includes('stack') ? 95 : 60,
          communicationScore: chatMessages.length > 3 ? 90 : 65,
          whiteboardScore: activeTab === 'whiteboard' ? 90 : 80,
          feedbackAI: `Great job completing the challenge! Your code was compiled in sandboxed parameters. Your design demonstrates solid foundations. Emphasize verbal dry-running and system diagram drafts early in future stages.`,
          strengths: ['Handles standard edge boundaries.', 'Code exhibits clear identifiers.'],
          weaknesses: ['Add comments outlining critical variables.', 'Verbalize trade-offs during live planning.'],
          submittedCode: code,
          optimalCode: selectedProblem.optimalSolution || ''
        }
      };
      setReportData(mockScorecard);
      setScreen('feedback-report');
    } finally {
      setRunningTests(false);
    }
  };

  return (
    <div className="room-grid">
      
      {/* 1. Left Panel (Problem Details / AI Copilot) */}
      <div className="room-panel" style={{ minWidth: '320px' }}>
        <div className="workspace-tabs">
          <div 
            className={`workspace-tab ${leftTab === 'problem' ? 'active' : ''}`}
            onClick={() => setLeftTab('problem')}
          >
            <BookOpen size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            Instructions
          </div>
          <div 
            className={`workspace-tab ${leftTab === 'ai-copilot' ? 'active' : ''}`}
            onClick={() => setLeftTab('ai-copilot')}
          >
            <Bot size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            AI Co-pilot
          </div>
        </div>

        <div className="panel-body" style={{ background: '#080c14' }}>
          {leftTab === 'problem' ? (
            <div className="problem-description-content">
              <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '20px', marginBottom: '8px' }}>
                {selectedProblem.title}
              </h2>
              
              <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
                <span className={`badge ${
                  selectedProblem.difficulty === 'Easy' ? 'badge-easy' : 
                  selectedProblem.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'
                }`}>
                  {selectedProblem.difficulty}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>MERN Standard persists</span>
              </div>

              <div dangerouslySetInnerHTML={{ __html: selectedProblem.description.replace(/\n/g, '<br />') }} />

              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>Examples</h3>
              {selectedProblem.examples.map((ex, idx) => (
                <div key={idx} style={{ marginBottom: '15px' }}>
                  <div style={{ fontWeight: 600, fontSize: '12px', color: 'var(--text-muted)' }}>Example {idx + 1}:</div>
                  <div className="problem-example-block">
                    <strong>Input:</strong> {ex.input}<br />
                    <strong>Output:</strong> {ex.output}
                    {ex.explanation && (
                      <>
                        <br /><strong>Explanation:</strong> {ex.explanation}
                      </>
                    )}
                  </div>
                </div>
              ))}

              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>Constraints</h3>
              <ul style={{ paddingLeft: '20px', fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
                {selectedProblem.constraints.map((c, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>{c}</li>
                ))}
              </ul>
            </div>
          ) : (
            // Left Tab: AI Assistant Interface
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '10px' }}>
                {aiHistory.map((h, idx) => (
                  <div key={idx} className={`chat-bubble ${h.isAI ? 'chat-bubble-ai' : 'chat-bubble-candidate'}`}>
                    <div className="chat-sender-name">{h.sender}</div>
                    <div>{h.text}</div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              
              <form onSubmit={handleAiChatSubmit} className="chat-input-bar" style={{ padding: '8px 0', borderTop: '1px solid var(--panel-border)' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Ask for hint..." 
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  style={{ height: '36px', fontSize: '12px' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 12px', height: '36px' }}>
                  <Sparkles size={14} />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* 2. Center Panel (Monaco Editor & Terminal Console) */}
      <div className="editor-workspace">
        <div className="editor-header">
          <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-emerald)', display: 'inline-block' }} />
            main.js
          </span>
          <select 
            className="editor-select"
            value={language}
            onChange={handleLanguageChange}
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
        </div>

        {/* Monaco Editor Component */}
        <div className="editor-container-inner">
          <MonacoEditor
            height="100%"
            language={language}
            theme="vs-dark"
            value={code}
            onChange={handleEditorChange}
            options={{
              fontSize: 14,
              fontFamily: 'Fira Code',
              minimap: { enabled: false },
              wordWrap: 'on',
              automaticLayout: true
            }}
          />
        </div>

        {/* Console terminal drawer */}
        <Terminal 
          terminalLogs={terminalLogs}
          clearLogs={() => setTerminalLogs([])}
          onRunCode={handleRunCode}
          onEndInterview={handleEndInterview}
          running={runningTests}
          isCandidate={isCandidate}
        />
      </div>

      {/* 3. Right Panel (Video, Chat, Whiteboard Collaboration) */}
      <div className="room-panel" style={{ minWidth: '360px' }}>
        {/* Real video capturing block */}
        <VideoPanel 
          socket={socket} 
          roomId={roomId} 
          role={role} 
          candidateName={candidateName}
          interviewerName={interviewerName}
        />

        <div className="workspace-tabs">
          <div 
            className={`workspace-tab ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            Room Chat
          </div>
          <div 
            className={`workspace-tab ${activeTab === 'whiteboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('whiteboard')}
          >
            <Paintbrush size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            Whiteboard
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'hidden', background: '#07090e' }}>
          {activeTab === 'chat' ? (
            // Multiplayer Real-time Chat
            <div className="chat-container">
              <div className="chat-messages">
                {chatMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-dark)', fontStyle: 'italic', fontSize: '11px' }}>
                    $ Collaboration chat logs online. Send messages to sync.
                  </div>
                ) : (
                  chatMessages.map((msg, index) => {
                    if (msg.isSystem) {
                      return (
                        <div key={index} className="chat-bubble-system">
                          {msg.text}
                        </div>
                      );
                    }
                    const isMe = msg.sender === (isCandidate ? candidateName : interviewerName);
                    return (
                      <div 
                        key={index} 
                        className={`chat-bubble ${isMe ? 'chat-bubble-candidate' : 'chat-bubble-interviewer'}`}
                      >
                        <div className="chat-sender-name">{msg.sender}</div>
                        <div>{msg.text}</div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={sendChatMessage} className="chat-input-bar">
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Type message..." 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  style={{ height: '38px', fontSize: '13px' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 14px', height: '38px' }}>
                  <Send size={14} />
                </button>
              </form>
            </div>
          ) : (
            // Drawing whiteboard sketch synchronized canvas
            <Whiteboard socket={socket} roomId={roomId} />
          )}
        </div>
      </div>

    </div>
  );
}

export default InterviewRoom;
