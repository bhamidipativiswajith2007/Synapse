import React, { useState, useEffect, useRef } from 'react';
import { Video, VideoOff, Mic, MicOff, Monitor, Sparkles, UserCheck, Bot } from 'lucide-react';

function VideoPanel({ socket, roomId, role, candidateName, interviewerName }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [camActive, setCamActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('none'); // 'none', 'cyberpunk', 'noir', 'matrix'

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null); // RTCPeerConnection reference

  // WebRTC Configuration
  const rtcConfig = {
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
  };

  // Capture user camera & mic streams
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setLocalStream(stream);
      setCamActive(true);
      setMicActive(true);
    } catch (err) {
      console.warn('Webcam capture locked or unavailable. Initializing high-tech animated video canvas fallback.', err);
      
      // Create a gorgeous canvas stream simulation
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      
      // Pulse animation loop variables
      let angle = 0;
      let isCanvasRunning = true;

      const drawFrame = () => {
        if (!isCanvasRunning || !canvas || !ctx) return;
        
        ctx.fillStyle = '#0a0d18'; // dark panel theme background
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw cyberpunk scanning grid
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 20) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, canvas.height);
          ctx.stroke();
        }
        for (let j = 0; j < canvas.height; j += 20) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(canvas.width, j);
          ctx.stroke();
        }

        // Draw dynamic pulsing orbital core
        const pulse = Math.abs(Math.sin(angle)) * 12 + 35;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, pulse, 0, 2 * Math.PI);
        ctx.strokeStyle = role === 'candidate' ? '#8b5cf6' : '#06b6d4'; // Purple for candidate, Cyan for interviewer
        ctx.lineWidth = 3;
        ctx.shadowColor = role === 'candidate' ? '#8b5cf6' : '#06b6d4';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0; // reset glow shadow

        // Inner core orbital fill
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 20, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();

        // Write high-tech scanning metadata
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(role === 'candidate' ? 'CANDIDATE FEED' : 'INTERVIEWER FEED', canvas.width / 2, canvas.height / 2 - 3);
        
        ctx.fillStyle = role === 'candidate' ? '#d8b4fe' : '#a5f3fc';
        ctx.font = '8px Fira Code, monospace';
        ctx.fillText('LIVE STREAM SYNC', canvas.width / 2, canvas.height / 2 + 8);
        
        angle += 0.04;
        requestAnimationFrame(drawFrame);
      };
      
      drawFrame();
      
      // Capture canvas stream at 30 FPS
      const canvasStream = canvas.captureStream(30);
      
      // Inject a silent mock audio track so the stream contains both channels for WebRTC
      try {
        const ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctxAudio.createOscillator();
        const dst = ctxAudio.createMediaStreamDestination();
        osc.connect(dst);
        osc.start();
        const audioTrack = dst.stream.getAudioTracks()[0];
        if (audioTrack) {
          canvasStream.addTrack(audioTrack);
        }
      } catch (e) {
        console.warn('Audio synthesis fallback blocked by browser autoplay rules.');
      }

      setLocalStream(canvasStream);
      setCamActive(true);
      setMicActive(true);
    }
  };

  // Toggle Camera
  const toggleCam = () => {
    if (camActive) {
      if (localStream) {
        localStream.getVideoTracks().forEach(track => {
          track.enabled = false;
        });
      }
      setCamActive(false);
    } else {
      if (localStream) {
        localStream.getVideoTracks().forEach(track => {
          track.enabled = true;
        });
      } else {
        startCamera();
      }
      setCamActive(true);
    }
  };

  // Toggle Microphone
  const toggleMic = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMicActive(audioTrack.enabled);
      }
    }
  };

  // Toggle Screen Sharing
  const toggleScreenShare = async () => {
    if (screenSharing) {
      if (localStream) {
        localStream.getTracks().forEach(t => t.stop());
      }
      setScreenSharing(false);
      startCamera();
    } else {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setLocalStream(stream);
        setScreenSharing(true);
      } catch (err) {
        console.warn('Screen share cancelled or failed.', err);
      }
    }
  };

  // Bind localStream to video DOM element whenever available
  useEffect(() => {
    if (localStream && localVideoRef.current) {
      console.log('[WebRTC] Binding localStream to video element');
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, camActive]);

  // Bind remoteStream to video DOM element whenever available
  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      console.log('[WebRTC] Binding remoteStream to video element');
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Setup WebRTC peer-to-peer signaling connections exactly ONCE on socket load
  useEffect(() => {
    if (!socket) return;

    console.log('[WebRTC] Creating RTCPeerConnection signaling listeners...');
    const pc = new RTCPeerConnection(rtcConfig);

    // Track listener
    pc.ontrack = (event) => {
      console.log('[WebRTC] Received remote stream tracks from peer.');
      setRemoteStream(event.streams[0]);
    };

    // ICE Candidate emission
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('peer-signal', {
          roomId,
          signal: { type: 'candidate', candidate: event.candidate }
        });
      }
    };

    pcRef.current = pc;

    // Listen to signaling messages
    socket.on('peer-signal', async ({ signal, from }) => {
      if (!pcRef.current) return;

      try {
        if (signal.type === 'offer') {
          console.log('[WebRTC] Received peer offer, generating answer...');
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          const answer = await pcRef.current.createAnswer();
          await pcRef.current.setLocalDescription(answer);
          
          socket.emit('peer-signal', {
            roomId,
            signal: { type: 'answer', sdp: answer },
            to: from
          });
        } else if (signal.type === 'answer') {
          console.log('[WebRTC] Received answer, setting remote description.');
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        } else if (signal.type === 'candidate' && signal.candidate) {
          // Safeguard: Wait for RemoteDescription to set before importing candidates
          if (pcRef.current.remoteDescription) {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(signal.candidate));
          } else {
            setTimeout(async () => {
              if (pcRef.current && pcRef.current.remoteDescription) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
              }
            }, 400);
          }
        } else if (signal.type === 'stream-ready') {
          console.log('[WebRTC] Received stream-ready handshake from peer.');
          
          // Only the Candidate acts as the offer initiator to avoid signaling clashes
          if (role === 'candidate') {
            console.log('[WebRTC] Both streams are active. Initiating negotiation offer...');
            try {
              const offer = await pcRef.current.createOffer();
              await pcRef.current.setLocalDescription(offer);
              
              socket.emit('peer-signal', {
                roomId,
                signal: { type: 'offer', sdp: offer }
              });
            } catch (err) {
              console.error('[WebRTC] Offer generation on stream-ready failed:', err);
            }
          }
        }
      } catch (err) {
        console.error('[WebRTC] Description synchronization error:', err);
      }
    });

    // When peer joins, initiate offer IF our stream is already loaded
    socket.on('user-joined', async ({ id }) => {
      console.log('[WebRTC] Peer joined room. Checking stream readiness...');
      if (!pcRef.current) return;

      // If Candidate is ready, we can trigger an offer immediately
      if (role === 'candidate' && localStream) {
        try {
          const offer = await pcRef.current.createOffer();
          await pcRef.current.setLocalDescription(offer);
          
          socket.emit('peer-signal', {
            roomId,
            signal: { type: 'offer', sdp: offer },
            to: id
          });
        } catch (err) {
          console.error('[WebRTC] Negotiation offer generation failed:', err);
        }
      }
    });

    return () => {
      socket.off('peer-signal');
      socket.off('user-joined');
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
    };
  }, [socket, localStream, roomId, role]);

  // Synchronize tracks dynamically when localStream updates without destroying signaling connection
  useEffect(() => {
    const pc = pcRef.current;
    if (!pc || !localStream) return;

    console.log('[WebRTC] Synchronizing local stream tracks inside connection.');
    
    // Remove existing senders to prevent duplicate stream tracks
    const senders = pc.getSenders();
    senders.forEach(sender => pc.removeTrack(sender));

    // Bind current local stream tracks
    localStream.getTracks().forEach(track => {
      pc.addTrack(track, localStream);
    });

    // Broadcast that our stream is fully ready and tracks are binded!
    if (socket) {
      console.log('[WebRTC] Emitting stream-ready signaling handshake.');
      socket.emit('peer-signal', {
        roomId,
        signal: { type: 'stream-ready' }
      });
    }
  }, [localStream, socket, roomId]);

  // Capture local webcam on component startup
  useEffect(() => {
    startCamera();
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const getFilterStyles = () => {
    if (selectedFilter === 'cyberpunk') {
      return { filter: 'hue-rotate(280deg) saturate(1.8) contrast(1.1)' };
    }
    if (selectedFilter === 'noir') {
      return { filter: 'grayscale(1) contrast(1.3) brightness(0.9)' };
    }
    if (selectedFilter === 'matrix') {
      return { filter: 'hue-rotate(90deg) saturate(1.5) sepia(0.2) contrast(1.2)' };
    }
    return {};
  };

  return (
    <div className="video-panel-wrapper">
      <div className="video-grid">
        {/* Local Stream - stays mounted inside DOM to prevent turns-black bug */}
        <div className="video-frame glow-border" style={getFilterStyles()}>
          <video 
            ref={localVideoRef} 
            autoPlay 
            playsInline 
            muted 
            className="video-stream-el" 
            style={{ display: camActive && localStream ? 'block' : 'none' }}
          />
          {(!camActive || !localStream) && (
            <div className="video-avatar-fallback">
              <UserCheck size={30} color="var(--primary)" className="anim-spin" />
              <span>{role === 'candidate' ? candidateName : interviewerName} (You)</span>
              <span style={{ fontSize: '9px', color: 'var(--text-dark)' }}>Camera Stream Offline</span>
            </div>
          )}
          <div className="video-name-tag">
            {role === 'candidate' ? candidateName : interviewerName} (Local)
          </div>
        </div>

        {/* Remote Stream - stays mounted inside DOM */}
        <div className="video-frame">
          <video 
            ref={remoteVideoRef} 
            autoPlay 
            playsInline 
            className="video-stream-el" 
            style={{ display: remoteStream ? 'block' : 'none' }}
          />
          {!remoteStream && (
            <div className="video-avatar-fallback">
              <Bot size={30} color="var(--accent-cyan)" className="anim-spin" />
              <span style={{ fontFamily: 'var(--font-mono)' }}>PEER SYNC CONNECTING</span>
              <span style={{ fontSize: '9px', color: 'var(--accent-cyan)' }}>Awaiting Remote Camera...</span>
            </div>
          )}
          <div className="video-name-tag" style={{ color: 'var(--accent-cyan)' }}>
            {role === 'candidate' ? interviewerName : candidateName} (Remote)
          </div>
        </div>
      </div>

      {/* Buttons controls bar */}
      <div className="video-controls">
        <button 
          className={`btn btn-secondary btn-icon ${camActive ? 'video-btn-active' : 'video-btn-muted'}`}
          onClick={toggleCam}
          title={camActive ? "Mute Camera Feed" : "Unmute Camera Feed"}
        >
          {camActive ? <Video size={16} /> : <VideoOff size={16} />}
        </button>

        <button 
          className={`btn btn-secondary btn-icon ${micActive ? 'video-btn-active' : 'video-btn-muted'}`}
          onClick={toggleMic}
          title={micActive ? "Mute Microphone" : "Unmute Microphone"}
        >
          {micActive ? <Mic size={16} /> : <MicOff size={16} />}
        </button>

        <button 
          className={`btn btn-secondary btn-icon ${screenSharing ? 'btn-primary' : ''}`}
          onClick={toggleScreenShare}
          title={screenSharing ? "Close Screen Share" : "Share Screen"}
        >
          <Monitor size={16} />
        </button>

        <button 
          className="btn btn-secondary btn-icon" 
          onClick={() => {
            const filters = ['none', 'cyberpunk', 'noir', 'matrix'];
            const nextIndex = (filters.indexOf(selectedFilter) + 1) % filters.length;
            setSelectedFilter(filters[nextIndex]);
          }}
          title="Toggle Screen Filters"
        >
          <Sparkles size={16} color={selectedFilter !== 'none' ? 'var(--primary)' : 'var(--text-main)'} />
        </button>
      </div>
    </div>
  );
}

export default VideoPanel;
