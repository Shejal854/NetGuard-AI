import React, { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { useSocket } from '../hooks/useSocket';

const ACTION_COLORS = {
  BLOCK: { bg: 'rgba(226,75,74,.12)', color: '#F09595' },
  ALLOW: { bg: 'rgba(29,158,117,.12)', color: '#5DCAA5' },
  WARN:  { bg: 'rgba(239,159,39,.12)', color: '#FAC775' }
};

export default function LiveLogs() {
  const [logs, setLogs]       = useState([]);
  const [paused, setPaused]   = useState(false);
  const pausedRef             = useRef(false);
  const bottomRef             = useRef(null);

  useEffect(() => {
    api.get('/logs').then(r => setLogs(r.data || []));
  }, []);

  useSocket({
    'log:new': (log) => {
      if (pausedRef.current) return;
      setLogs(prev => [log, ...prev].slice(0, 200));
    }
  });

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Live Logs</h1>
        <button className="btn" onClick={togglePause}>
          {paused ? '▶ Resume' : '⏸ Pause'}
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{
          padding: '10px 16px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: paused ? 'var(--text3)' : 'var(--teal)',
            animation: paused ? 'none' : 'pulse 2s infinite',
            display: 'inline-block'
          }} />
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>
            {paused ? 'Stream paused' : 'Streaming live — ' + logs.length + ' entries'}
          </span>
        </div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>
          {logs.map((log, i) => {
            const style = ACTION_COLORS[log.action] || ACTION_COLORS.ALLOW;
            return (
              <div key={i} style={{
                display: 'flex', gap: 12, padding: '6px 16px',
                borderBottom: '1px solid var(--border)',
                alignItems: 'flex-start'
              }}>
                <span style={{ color: 'var(--text3)', flexShrink: 0, minWidth: 58 }}>
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span style={{
                  ...style, padding: '1px 6px', borderRadius: 4,
                  fontSize: 10, fontWeight: 600, flexShrink: 0, minWidth: 44, textAlign: 'center'
                }}>
                  {log.action}
                </span>
                <span style={{ color: 'var(--text2)', flex: 1 }}>{log.message}</span>
                <span style={{ color: 'var(--text3)', flexShrink: 0 }}>
                  {log.protocol}
                </span>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}
