import React, { useState, useEffect } from 'react';
import { Terminal, Zap, ShieldAlert, Wifi, WifiOff, Clock, LogOut } from 'lucide-react';

function Header({ screen, setScreen, sessionInfo, connectionStatus }) {
  const [elapsedTime, setElapsedTime] = useState(0);

  // Timer loop for active interviews
  useEffect(() => {
    let timer;
    if (screen === 'interview-room') {
      timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      setElapsedTime(0);
    }
    return () => clearInterval(timer);
  }, [screen]);

  // Format time to MM:SS
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 30px',
      height: '60px',
      background: 'rgba(9, 13, 22, 0.9)',
      borderBottom: '1px solid var(--panel-border)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setScreen('dashboard')}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <Zap size={18} color="#fff" />
        </div>
        <span style={{
          fontFamily: 'var(--font-title)',
          fontWeight: 800,
          fontSize: '20px',
          letterSpacing: '-0.5px'
        }}>
          Synapse <span style={{ color: 'var(--primary)', fontWeight: 400, fontSize: '14px', fontFamily: 'var(--font-mono)' }}>// MERN</span>
        </span>
      </div>

      {screen === 'interview-room' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="glass-panel" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '13px',
            fontFamily: 'var(--font-mono)'
          }}>
            <Clock size={14} color="var(--primary)" />
            <span style={{ color: '#fff', fontWeight: 600 }}>{formatTime(elapsedTime)}</span>
          </div>

          <div className="glass-panel" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontFamily: 'var(--font-title)',
            fontWeight: 600
          }}>
            <span style={{ color: 'var(--text-muted)' }}>Room ID:</span>
            <span style={{ color: 'var(--accent-cyan)' }}>{sessionInfo.roomId}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        {screen === 'interview-room' && (
          <>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontFamily: 'var(--font-title)',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '20px',
              background: connectionStatus === 'connected' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              border: `1px solid ${connectionStatus === 'connected' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
              color: connectionStatus === 'connected' ? 'var(--accent-emerald)' : 'var(--accent-amber)'
            }}>
              {connectionStatus === 'connected' ? (
                <>
                  <Wifi size={14} />
                  <span>COLLAB ACTIVE</span>
                </>
              ) : (
                <>
                  <WifiOff size={14} className="anim-spin" />
                  <span>SYNCING...</span>
                </>
              )}
            </div>

            <button 
              className="btn btn-danger" 
              style={{ padding: '6px 14px', fontSize: '12px' }}
              onClick={() => {
                if (confirm('Are you sure you want to end this interview session? This will redirect to the lobby.')) {
                  setScreen('dashboard');
                }
              }}
            >
              <LogOut size={13} />
              <span>Leave</span>
            </button>
          </>
        )}

        {screen !== 'interview-room' && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-muted)'
          }}>
            <span>SYSTEM PERSISTENCE:</span>
            <span style={{ color: 'var(--accent-emerald)', fontWeight: 'bold' }}>ONLINE</span>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
