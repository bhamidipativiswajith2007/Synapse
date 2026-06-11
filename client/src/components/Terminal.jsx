import React from 'react';
import { Terminal as TermIcon, Play, Trash2, XCircle, CheckCircle2 } from 'lucide-react';

function Terminal({ terminalLogs, clearLogs, onRunCode, onEndInterview, running, isCandidate }) {
  return (
    <div className="terminal-drawer">
      {/* Terminal Titlebar */}
      <div className="terminal-header">
        <div className="terminal-title">
          <TermIcon size={14} />
          <span>CONSOLE TERMINAL</span>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          {isCandidate && (
            <button 
              className="btn btn-success" 
              style={{ padding: '6px 14px', height: '30px', fontSize: '11px', gap: '4px' }}
              onClick={onRunCode}
              disabled={running}
            >
              <Play size={11} fill="currentColor" />
              <span>{running ? 'Compiling...' : 'Run Local Tests'}</span>
            </button>
          )}

          <button 
            className="btn btn-primary" 
            style={{ padding: '6px 14px', height: '30px', fontSize: '11px', gap: '4px' }}
            onClick={onEndInterview}
          >
            <CheckCircle2 size={11} />
            <span>Finish & Submit</span>
          </button>

          <button 
            className="btn btn-secondary btn-icon" 
            style={{ width: '30px', height: '30px', borderRadius: '6px' }}
            onClick={clearLogs}
            title="Clear Logs"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Output Console Logs */}
      <div className="terminal-body">
        {terminalLogs.length === 0 ? (
          <div style={{ color: 'var(--text-dark)', fontStyle: 'italic', fontSize: '12px' }}>
            $ Awaiting code execution. Press 'Run Local Tests' to compile.
          </div>
        ) : (
          terminalLogs.map((log, index) => {
            if (log.type === 'info') {
              return (
                <div key={index} className="terminal-line" style={{ color: 'var(--text-muted)' }}>
                  {log.text}
                </div>
              );
            }
            if (log.type === 'stdout') {
              return (
                <div key={index} className="terminal-line" style={{ color: 'var(--accent-cyan)' }}>
                  <span style={{ color: 'rgba(255,255,255,0.3)' }}>[stdout]:</span> {log.text}
                </div>
              );
            }
            if (log.type === 'success') {
              return (
                <div key={index} className="terminal-line" style={{ color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={14} />
                  <span className="terminal-success-badge">{log.text}</span>
                </div>
              );
            }
            if (log.type === 'error') {
              return (
                <div key={index} className="terminal-line" style={{ color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <XCircle size={14} />
                  <span className="terminal-error-badge">{log.text}</span>
                </div>
              );
            }
            return null;
          })
        )}
      </div>
    </div>
  );
}

export default Terminal;
