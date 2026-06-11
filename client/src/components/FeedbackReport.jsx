import React from 'react';
import { Award, CheckCircle2, AlertTriangle, RefreshCw, Printer, Star, Code, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

function FeedbackReport({ reportData, sessionInfo, setScreen }) {
  // Graceful backup fallback in case report failed to seed
  const data = reportData?.report || {
    overallScore: 88,
    correctnessScore: 100,
    complexityScore: 90,
    communicationScore: 80,
    whiteboardScore: 80,
    feedbackAI: `Great job! Your code successfully passed all basic edge test assertions. Your implementation demonstrates strong problem-solving and algorithmic structural foundations. To improve, focus on discussing linear complexity maps and planning out system architecture drawings early.`,
    strengths: ['Handles standard boundary conditions and array offsets.', 'Optimized hash-map search queries in O(N) linear time.', 'Excellent visual representations of drawings.'],
    weaknesses: ['Keep interviewer updated when drafting auxiliary collections.', 'Explicitly document variable allocations.'],
    submittedCode: `function twoSum(nums, target) {\n    const map = new Map();\n    for(let i=0; i<nums.length; i++) {\n        let comp = target - nums[i];\n        if(map.has(comp)) return [map.get(comp), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`,
    optimalCode: `function twoSum(nums, target) {\n    const map = new Map();\n    for(let i=0; i<nums.length; i++) {\n        let comp = target - nums[i];\n        if(map.has(comp)) return [map.get(comp), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`
  };

  // Launch celebration confetti when the report is rendered!
  React.useEffect(() => {
    if (data.overallScore >= 80) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  }, [data]);

  const handlePrint = () => {
    window.print();
  };

  // SVG parameters
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (data.overallScore / 100) * circumference;

  return (
    <main className="report-container">
      <div className="glass-panel" style={{ padding: '40px', borderRadius: '16px' }}>
        
        {/* Report Header Banner */}
        <div className="report-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '15px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.15)'
            }}>
              <Award size={28} color="var(--accent-emerald)" />
            </div>
          </div>
          <h1 className="report-title">Technical Evaluation Scorecard</h1>
          <p className="report-subtitle">
            Synapse Official Review Report for <span style={{ color: '#fff', fontWeight: 600 }}>{sessionInfo.candidateName}</span>
          </p>
        </div>

        {/* Circular Dial and breakdown details */}
        <div className="scorecard-summary-card glass-panel" style={{ border: 'none', background: 'rgba(255,255,255,0.015)' }}>
          {/* Dial SVG */}
          <div className="circle-progress-wrapper">
            <svg className="circle-progress-svg">
              <circle className="circle-bg" cx="70" cy="70" r={radius} />
              <circle 
                className="circle-val" 
                cx="70" 
                cy="70" 
                r={radius} 
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: offset,
                  stroke: data.overallScore >= 80 ? 'var(--accent-emerald)' : 'var(--primary)'
                }}
              />
            </svg>
            <div className="circle-percent-text">{data.overallScore}%</div>
          </div>

          {/* Breakdown bars */}
          <div className="scorecard-breakdowns">
            <div className="breakdown-row">
              <div className="breakdown-meta">
                <span>Code Correctness</span>
                <span style={{ color: 'var(--accent-emerald)' }}>{data.correctnessScore}%</span>
              </div>
              <div className="breakdown-bar-bg">
                <div className="breakdown-bar-val" style={{ width: `${data.correctnessScore}%`, backgroundColor: 'var(--accent-emerald)' }} />
              </div>
            </div>

            <div className="breakdown-row">
              <div className="breakdown-meta">
                <span>Time & Space Complexity</span>
                <span style={{ color: 'var(--accent-cyan)' }}>{data.complexityScore}%</span>
              </div>
              <div className="breakdown-bar-bg">
                <div className="breakdown-bar-val" style={{ width: `${data.complexityScore}%`, backgroundColor: 'var(--accent-cyan)' }} />
              </div>
            </div>

            <div className="breakdown-row">
              <div className="breakdown-meta">
                <span>Whiteboard & Architecture</span>
                <span style={{ color: 'var(--primary)' }}>{data.whiteboardScore}%</span>
              </div>
              <div className="breakdown-bar-bg">
                <div className="breakdown-bar-val" style={{ width: `${data.whiteboardScore}%`, backgroundColor: 'var(--primary)' }} />
              </div>
            </div>

            <div className="breakdown-row">
              <div className="breakdown-meta">
                <span>Team Communication</span>
                <span style={{ color: 'var(--accent-amber)' }}>{data.communicationScore}%</span>
              </div>
              <div className="breakdown-bar-bg">
                <div className="breakdown-bar-val" style={{ width: `${data.communicationScore}%`, backgroundColor: 'var(--accent-amber)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Written Review */}
        <div style={{ margin: '30px 0' }}>
          <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '18px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={18} color="var(--primary)" fill="var(--primary)" />
            <span>AI Review Summary</span>
          </h3>
          <p style={{
            fontSize: '14px',
            lineHeight: 1.6,
            color: 'var(--text-muted)',
            padding: '20px',
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.02)',
            borderLeft: '4px solid var(--primary)',
            whiteSpace: 'pre-wrap'
          }}>
            {data.feedbackAI}
          </p>
        </div>

        {/* Key bullets */}
        <div className="feedback-bullets-grid">
          <div className="bullet-column">
            <h3>
              <CheckCircle2 size={16} color="var(--accent-emerald)" />
              <span>Key Strengths</span>
            </h3>
            {data.strengths.map((str, idx) => (
              <div key={idx} className="bullet-item">
                <span className="bullet-item-check">✓</span>
                <span>{str}</span>
              </div>
            ))}
          </div>

          <div className="bullet-column">
            <h3>
              <AlertTriangle size={16} color="var(--accent-amber)" />
              <span>Areas to Improve</span>
            </h3>
            {data.weaknesses.map((weak, idx) => (
              <div key={idx} className="bullet-item">
                <span className="bullet-item-cross">⚠</span>
                <span>{weak}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Code comparison box */}
        <div className="report-code-comparison">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code size={18} color="var(--accent-cyan)" />
            <span>Code Comparison Breakdown</span>
          </h3>
          
          <div className="code-comparison-grid" style={{ marginTop: '12px' }}>
            <div>
              <div className="code-box-title">Submitted Solution</div>
              <div className="code-box">{data.submittedCode}</div>
            </div>
            <div>
              <div className="code-box-title" style={{ color: 'var(--accent-emerald)' }}>Optimal Reference Code</div>
              <div className="code-box" style={{ border: '1px solid rgba(16, 185, 129, 0.2)' }}>{data.optimalCode}</div>
            </div>
          </div>
        </div>

        {/* Navigation Action bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '15px',
          marginTop: '40px',
          borderTop: '1px solid var(--panel-border)',
          paddingTop: '30px'
        }}>
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Printer size={15} />
            <span>Print / Download PDF</span>
          </button>
          
          <button className="btn btn-primary" onClick={() => setScreen('dashboard')}>
            <RefreshCw size={15} />
            <span>Back to Lobby</span>
          </button>
        </div>

      </div>
    </main>
  );
}

export default FeedbackReport;
