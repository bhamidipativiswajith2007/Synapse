import React, { useState, useEffect, useRef } from 'react';
import { Pencil, Square, Circle, Minus, Trash2, Eraser } from 'lucide-react';

function Whiteboard({ socket, roomId }) {
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#8b5cf6'); // Default Cyber Purple
  const [width, setWidth] = useState(4);
  const [tool, setTool] = useState('pencil'); // 'pencil', 'eraser', 'line', 'rect', 'circle'
  const startPos = useRef({ x: 0, y: 0 });
  const [snapshot, setSnapshot] = useState(null); // Canvas screenshot for drawing shapes

  // Colors Palette
  const colors = [
    '#8b5cf6', // Cyber Purple
    '#06b6d4', // High-tech Cyan
    '#10b981', // Emerald Mint
    '#f43f5e', // Error Rose
    '#f59e0b', // Warning Amber
    '#ffffff'  // Pure White
  ];

  // Set up canvas sizes and crisp scaling factors
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth * 2;
    canvas.height = parent.clientHeight * 2;
    canvas.style.width = `${parent.clientWidth}px`;
    canvas.style.height = `${parent.clientHeight}px`;

    const context = canvas.getContext('2d');
    context.scale(2, 2);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = color;
    context.lineWidth = width;
    contextRef.current = context;

    // Redraw on resize handler or standard fit
    const handleResize = () => {
      // Create backup image
      const backup = canvas.toDataURL();
      canvas.width = parent.clientWidth * 2;
      canvas.height = parent.clientHeight * 2;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      
      context.scale(2, 2);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = color;
      context.lineWidth = width;

      const img = new Image();
      img.src = backup;
      img.onload = () => {
        context.drawImage(img, 0, 0, parent.clientWidth, parent.clientHeight);
      };
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync stroke color and brush width with drawing contexts
  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = tool === 'eraser' ? '#0a0e17' : color;
      contextRef.current.lineWidth = tool === 'eraser' ? 24 : width;
    }
  }, [color, width, tool]);

  // Handle Socket events receiving drawings from peer
  useEffect(() => {
    if (!socket) return;

    socket.on('whiteboard-stroke', (stroke) => {
      const ctx = contextRef.current;
      if (!ctx) return;

      const { x0, y0, x1, y1, strokeColor, strokeWidth, strokeTool } = stroke;

      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = strokeTool === 'eraser' ? '#0a0e17' : strokeColor;
      ctx.lineWidth = strokeTool === 'eraser' ? 24 : strokeWidth;
      
      if (strokeTool === 'pencil' || strokeTool === 'eraser') {
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      } else if (strokeTool === 'line') {
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      } else if (strokeTool === 'rect') {
        ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      } else if (strokeTool === 'circle') {
        const radius = Math.sqrt(Math.pow(x1 - x0, 2) + Math.pow(y1 - y0, 2));
        ctx.arc(x0, y0, radius, 0, 2 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    });

    socket.on('whiteboard-cleared', () => {
      const canvas = canvasRef.current;
      if (canvas && contextRef.current) {
        contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
      }
    });

    return () => {
      socket.off('whiteboard-stroke');
      socket.off('whiteboard-cleared');
    };
  }, [socket]);

  // Drawing event handlers
  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    startPos.current = { x, y };

    contextRef.current.beginPath();
    contextRef.current.moveTo(x, y);

    // Snapshot image for cleaner shape drag outlines
    setSnapshot(contextRef.current.getImageData(0, 0, canvas.width, canvas.height));
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'pencil' || tool === 'eraser') {
      ctx.lineTo(x, y);
      ctx.stroke();

      // Emit stroke coordinates to room
      if (socket) {
        socket.emit('whiteboard-draw', {
          roomId,
          stroke: {
            x0: startPos.current.x,
            y0: startPos.current.y,
            x1: x,
            y1: y,
            strokeColor: color,
            strokeWidth: width,
            strokeTool: tool
          }
        });
      }

      startPos.current = { x, y };
    } else {
      // Shape dragging: Restore canvas image snapshot and redraw overlay outline
      ctx.putImageData(snapshot, 0, 0);
      ctx.beginPath();
      
      if (tool === 'line') {
        ctx.moveTo(startPos.current.x, startPos.current.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else if (tool === 'rect') {
        ctx.strokeRect(startPos.current.x, startPos.current.y, x - startPos.current.x, y - startPos.current.y);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(Math.pow(x - startPos.current.x, 2) + Math.pow(y - startPos.current.y, 2));
        ctx.arc(startPos.current.x, startPos.current.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    setIsDrawing(false);

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Send final completed shape vector to server
    if (tool !== 'pencil' && tool !== 'eraser') {
      if (socket) {
        socket.emit('whiteboard-draw', {
          roomId,
          stroke: {
            x0: startPos.current.x,
            y0: startPos.current.y,
            x1: x,
            y1: y,
            strokeColor: color,
            strokeWidth: width,
            strokeTool: tool
          }
        });
      }
    }
  };

  // Clear all pixels
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !contextRef.current) return;

    contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
    
    if (socket) {
      socket.emit('whiteboard-clear', { roomId });
    }
  };

  return (
    <div className="whiteboard-container">
      {/* Toolbar */}
      <div className="whiteboard-toolbar">
        <div className="tool-picker" style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn btn-secondary btn-icon ${tool === 'pencil' ? 'btn-primary' : ''}`}
            onClick={() => setTool('pencil')}
            style={{ width: '32px', height: '32px', borderRadius: '6px' }}
            title="Pencil Tool"
          >
            <Pencil size={14} />
          </button>
          
          <button 
            className={`btn btn-secondary btn-icon ${tool === 'eraser' ? 'btn-primary' : ''}`}
            onClick={() => setTool('eraser')}
            style={{ width: '32px', height: '32px', borderRadius: '6px' }}
            title="Eraser Tool"
          >
            <Eraser size={14} />
          </button>

          <button 
            className={`btn btn-secondary btn-icon ${tool === 'line' ? 'btn-primary' : ''}`}
            onClick={() => setTool('line')}
            style={{ width: '32px', height: '32px', borderRadius: '6px' }}
            title="Line Tool"
          >
            <Minus size={14} />
          </button>

          <button 
            className={`btn btn-secondary btn-icon ${tool === 'rect' ? 'btn-primary' : ''}`}
            onClick={() => setTool('rect')}
            style={{ width: '32px', height: '32px', borderRadius: '6px' }}
            title="Rectangle Tool"
          >
            <Square size={14} />
          </button>

          <button 
            className={`btn btn-secondary btn-icon ${tool === 'circle' ? 'btn-primary' : ''}`}
            onClick={() => setTool('circle')}
            style={{ width: '32px', height: '32px', borderRadius: '6px' }}
            title="Circle Tool"
          >
            <Circle size={14} />
          </button>
        </div>

        {/* Color picker */}
        {tool !== 'eraser' && (
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {colors.map((c) => (
              <div 
                key={c}
                className={`color-dot ${color === c ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        )}

        {/* Action button */}
        <button 
          className="btn btn-danger" 
          onClick={clearCanvas}
          style={{ padding: '4px 10px', height: '32px', fontSize: '11px', gap: '4px' }}
          title="Clear Entire Canvas"
        >
          <Trash2 size={12} />
          <span>Wipe</span>
        </button>
      </div>

      {/* Canvas screen */}
      <div className="whiteboard-canvas-holder">
        <canvas 
          ref={canvasRef}
          className="whiteboard-canvas"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
      </div>
    </div>
  );
}

export default Whiteboard;
