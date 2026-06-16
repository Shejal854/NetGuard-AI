import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useSocket } from '../hooks/useSocket';

const SEVERITIES = ['all', 'low', 'medium', 'high', 'critical'];

export default function Threats() {
  const [threats, setThreats]   = useState([]);
  const [filter, setFilter]     = useState('all');
  const [loading, setLoading]   = useState(true);

  const fetchThreats = async (sev) => {
    setLoading(true);
    const params = sev !== 'all' ? { severity: sev } : {};
    const { data } = await api.get('/threats', { params: { ...params, limit: 100 } });
    setThreats(data.threats || []);
    setLoading(false);
  };

  useEffect(() => { fetchThreats(filter); }, [filter]);

  useSocket({
    'threat:new': (t) => {
      if (filter === 'all' || t.severity === filter) {
        setThreats(prev => [t, ...prev]);
      }
    }
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Threats</h1>
        <div style={{ display: 'flex', gap: 6 }}>
          {SEVERITIES.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className="btn" style={{ textTransform: 'capitalize', padding: '6px 12px',
                background: filter === s ? 'var(--teal)' : 'transparent',
                borderColor: filter === s ? 'var(--teal)' : 'var(--border2)',
                color: filter === s ? '#fff' : 'var(--text2)'
              }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <p style={{ padding: 20, color: 'var(--text3)', fontSize: 13 }}>Loading threats…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Severity</th><th>Source IP</th><th>Type</th>
                <th>Protocol</th><th>ML Score</th><th>Action</th><th>Time</th>
              </tr>
            </thead>
            <tbody>
              {threats.map(t => (
                <tr key={t._id}>
                  <td><span className={`badge badge-${t.severity}`}>{t.severity}</span></td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{t.sourceIp}</td>
                  <td>{t.type}</td>
                  <td style={{ color: 'var(--text3)' }}>{t.protocol}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>
                    {t.mlScore != null ? t.mlScore.toFixed(3) : '—'}
                  </td>
                  <td><span className={`badge badge-${t.action}`}>{t.action}</span></td>
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>
                    {new Date(t.timestamp).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
