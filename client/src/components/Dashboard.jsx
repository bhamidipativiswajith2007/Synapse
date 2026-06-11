import React, { useState } from 'react';
import { Terminal, Shield, Play, User, Users, ClipboardList, RefreshCw, KeyRound, Code } from 'lucide-react';

function Dashboard({ problems, sessionInfo, setSessionInfo, setSelectedProblem, setScreen }) {
  const backendUrl = import.meta.env.VITE_API_URL || '';
  const [candidateName, setCandidateName] = useState('');
  const [interviewerName, setInterviewerName] = useState('Interviewer');
  const [roomId, setRoomId] = useState(Math.random().toString(36).substring(2, 8).toUpperCase());
  const [selectedProblemId, setSelectedProblemId] = useState('two-sum');
  const [role, setRole] = useState('candidate');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle room creation and backend registration
  const handleStartSession = async (e) => {
    e.preventDefault();
    
    if (role === 'candidate' && !candidateName.trim()) {
      setErrorMessage('Please enter a Candidate Name');
      return;
    }

    if (role === 'interviewer' && !interviewerName.trim()) {
      setErrorMessage('Please enter your Interviewer Name');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    let finalCandidateName = role === 'candidate' ? candidateName : 'Candidate';
    let finalInterviewerName = role === 'interviewer' ? interviewerName : 'Interviewer';

    // If joining as an interviewer, try to fetch the existing candidate name from MongoDB
    if (role === 'interviewer') {
      try {
        const checkRes = await fetch(`${backendUrl}/api/sessions/${roomId}`);
        if (checkRes.ok) {
          const sessionData = await checkRes.json();
          finalCandidateName = sessionData.candidateName;
        }
      } catch (err) {
        console.warn('Could not query session from server, using default name.');
      }
    }

    const targetProblem = problems.find(p => p.id === selectedProblemId) || problems[0];
    setSelectedProblem(targetProblem);

    const sessionPayload = {
      roomId,
      candidateName: finalCandidateName,
      interviewerName: finalInterviewerName,
      problemId: selectedProblemId
    };

    try {
      const res = await fetch(`${backendUrl}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionPayload)
      });
      
      if (!res.ok) throw new Error('API server could not store session');
      const savedSession = await res.json();
      
      setSessionInfo({
        roomId: savedSession.roomId,
        candidateName: savedSession.candidateName,
        interviewerName: savedSession.interviewerName,
        role: role,
        problemId: savedSession.problemId
      });

      setScreen('interview-room');
    } catch (err) {
      console.warn('Backend server database offline or failed. Starting session locally...', err);
      // Fallback local startup
      setSessionInfo({
        roomId,
        candidateName: finalCandidateName,
        interviewerName: finalInterviewerName,
        role,
        problemId: selectedProblemId
      });
      setScreen('interview-room');
    } finally {
      setLoading(false);
    }
  };

  // Quick action practice mode
  const startPractice = (prob) => {
    const practiceRoomId = 'PRACTICE-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    setSelectedProblem(prob);
    setSessionInfo({
      roomId: practiceRoomId,
      candidateName: 'Practice User',
      interviewerName: 'AI Co-pilot',
      role: 'candidate',
      problemId: prob.id
    });
    setScreen('interview-room');
  };

  return (
    <main className="dashboard-container">
      <div className="dashboard-hero">
        <h1 className="dashboard-logo glow-text">SYNAPSE</h1>
        <p className="dashboard-tagline">Real-Time Collaborative Coding & AI-Driven Technical Evaluation Suite</p>
      </div>

      <div className="dashboard-grid">
        {/* Collaborative Lobby Card */}
        <div className="glass-panel lobby-card pulse-glow">
          <h2>
            <Users color="var(--primary)" size={24} />
            <span>Interactive Lobby</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Create a shared coding chamber to evaluate engineering candidates in real-time. Share the Room ID to connect instantly.
          </p>

          <form onSubmit={handleStartSession} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {role === 'candidate' ? (
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  CANDIDATE NAME
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '12px', top: '14px' }} />
                  <input 
                    type="text" 
                    placeholder="e.g. Alan Turing" 
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  YOUR NAME (INTERVIEWER)
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '12px', top: '14px' }} />
                  <input 
                    type="text" 
                    placeholder="e.g. Grace Hopper" 
                    className="input-field" 
                    style={{ paddingLeft: '38px' }}
                    value={interviewerName} 
                    onChange={(e) => setInterviewerName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                CHALLENGE QUESTION
              </label>
              <select 
                className="input-field"
                style={{ cursor: 'pointer' }}
                value={selectedProblemId}
                onChange={(e) => setSelectedProblemId(e.target.value)}
              >
                {problems.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.difficulty})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                CHOOSE ROLE
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  className={`btn ${role === 'candidate' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '13px', padding: '10px' }}
                  onClick={() => setRole('candidate')}
                >
                  Candidate
                </button>
                <button
                  type="button"
                  className={`btn ${role === 'interviewer' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '13px', padding: '10px' }}
                  onClick={() => setRole('interviewer')}
                >
                  Interviewer
                </button>
              </div>
            </div>



            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                ROOM ID KEY (SHARE THIS TO COLLABORATE)
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <KeyRound size={16} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '12px', top: '14px' }} />
                  <input 
                    type="text" 
                    placeholder="ENTER ROOM ID" 
                    className="input-field"
                    style={{ paddingLeft: '38px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontWeight: 'bold', textTransform: 'uppercase' }}
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  />
                </div>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-icon"
                  onClick={() => setRoomId(Math.random().toString(36).substring(2, 8).toUpperCase())}
                  title="Generate New Room ID"
                  style={{ width: '44px', height: '44px', borderRadius: '8px' }}
                >
                  <RefreshCw size={15} />
                </button>
              </div>
            </div>

            {errorMessage && (
              <div style={{ fontSize: '12px', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Shield size={14} />
                <span>{errorMessage}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
              <Play size={15} />
              <span>{loading ? 'Initializing Server...' : 'Launch Collaborative Suite'}</span>
            </button>
          </form>
        </div>

        {/* Challenge Library Card */}
        <div className="glass-panel lobby-card">
          <h2>
            <Code color="var(--accent-cyan)" size={24} />
            <span>Challenge Index</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Pick from curated, industry-standard interview algorithms to practice immediately in dynamic solo mode.
          </p>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '380px', paddingRight: '4px' }}>
            {problems.map((prob) => (
              <div 
                key={prob.id} 
                className="problem-row" 
                style={{ margin: 0, padding: '12px 16px', background: 'rgba(255,255,255,0.01)' }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-title)' }}>{prob.title}</div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center' }}>
                    <span className={`badge ${
                      prob.difficulty === 'Easy' ? 'badge-easy' : 
                      prob.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'
                    }`}>
                      {prob.difficulty}
                    </span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Console Tested</span>
                  </div>
                </div>
                <button className="btn btn-secondary btn-icon" onClick={() => startPractice(prob)} title="Run Solo Sandbox">
                  <Play size={12} fill="currentColor" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
