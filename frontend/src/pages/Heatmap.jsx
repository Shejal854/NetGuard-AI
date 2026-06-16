import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const HOURS  = Array.from({ length: 24 }, (_, i) => i);

function getColor(value, max) {
  if (value === 0) return 'rgba(255,255,255,0.04)';
  const intensity = value / max;
  if (intensity < 0.2) return 'rgba(29,158,117,0.2)';
  if (intensity < 0.4) return 'rgba(29,158,117,0.4)';
  if (intensity < 0.6) return 'rgba(29,158,117,0.65)';
  if (intensity < 0.8) return 'rgba(29,158,117,0.85)';
  return '#E24B4A';
}

export default function Heatmap() {
  const [data, setData]     = useState([]);
  const [tooltip, setTip]   = useState(null);

  useEffect(() => {
    api.get('/threats/heatmap').then(r => setData(r.data || []));
  }, []);

  // Build 7x24 grid: grid[dayOfWeek][hour] = count (dayOfWeek: 1=Sun..7=Sat)
  const grid = {};
  data.forEach(({ _id, count }) => {
    if (!grid[_id.dayOfWeek]) grid[_id.dayOfWeek] = {};
    grid[_id.dayOfWeek][_id.hour] = count;
  });

  const allValues = data.map(d => d.count);
  const maxVal    = Math.max(...allValues, 1);

  // Stats
  let peakHour = 0, peakCount = 0, peakDay = 1;
  data.forEach(({ _id, count }) => {
    if (count > peakCount) { peakCount = count; peakHour = _id.hour; peakDay = _id.dayOfWeek; }
  });

  const totalByDay = Array(8).fill(0);
  data.forEach(({ _id, count }) => { totalByDay[_id.dayOfWeek] += count; });
  const busiestDay = totalByDay.indexOf(Math.max(...totalByDay.slice(1)));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Threat Heatmap</h1>
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>Last 7 days · by day & hour</span>
      </div>

      <div className="metrics-grid" style={{ marginBottom: 20 }}>
        <div className="metric-card">
          <div className="metric-label">Peak hour</div>
          <div className="metric-value" style={{ fontSize: 20 }}>{peakHour}:00 – {peakHour + 1}:00</div>
          <div className="metric-sub">Highest density</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Busiest day</div>
          <div className="metric-value" style={{ fontSize: 20 }}>{DAYS[busiestDay - 1] || '—'}</div>
          <div className="metric-sub">Most threats</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Peak count</div>
          <div className="metric-value">{peakCount}</div>
          <div className="metric-sub up">Threats in one slot</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total (7 days)</div>
          <div className="metric-value">{allValues.reduce((a, b) => a + b, 0)}</div>
          <div className="metric-sub">All severity levels</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Activity grid</span></div>

        {/* Hour labels */}
        <div style={{ display: 'grid', gridTemplateColumns: '36px repeat(24, 1fr)', gap: 3, marginBottom: 3 }}>
          <div />
          {HOURS.map(h => (
            <div key={h} style={{ fontSize: 9, color: 'var(--text3)', textAlign: 'center' }}>
              {h % 4 === 0 ? `${h}h` : ''}
            </div>
          ))}
        </div>

        {/* Heatmap rows */}
        {[1,2,3,4,5,6,7].map(day => (
          <div key={day} style={{ display: 'grid', gridTemplateColumns: '36px repeat(24, 1fr)', gap: 3, marginBottom: 3 }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', display: 'flex', alignItems: 'center' }}>
              {DAYS[day - 1]}
            </div>
            {HOURS.map(h => {
              const val = grid[day]?.[h] ?? 0;
              return (
                <div key={h}
                  onMouseEnter={e => setTip({ val, day, h, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTip(null)}
                  style={{
                    height: 20, borderRadius: 3, cursor: 'pointer',
                    background: getColor(val, maxVal),
                    transition: 'opacity .15s'
                  }}
                />
              );
            })}
          </div>
        ))}

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, fontSize: 11, color: 'var(--text3)' }}>
          <span>None</span>
          {[0.1, 0.3, 0.55, 0.75, 1].map((v, i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: getColor(Math.round(v * maxVal), maxVal) }} />
          ))}
          <span>Critical</span>
        </div>

        {tooltip && (
          <div style={{
            position: 'fixed', left: tooltip.x + 10, top: tooltip.y - 30,
            background: 'var(--bg)', border: '1px solid var(--border2)',
            borderRadius: 6, padding: '4px 10px', fontSize: 12, color: 'var(--text)',
            pointerEvents: 'none', zIndex: 100
          }}>
            {DAYS[tooltip.day - 1]} {tooltip.h}:00 — <strong>{tooltip.val}</strong> threats
          </div>
        )}
      </div>
    </div>
  );
}
