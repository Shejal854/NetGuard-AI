import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Line, Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import api from '../utils/api';
import { useSocket } from '../hooks/useSocket';

Chart.register(...registerables);

const TEAL = '#1D9E75';
const RED  = '#E24B4A';

const SEVERITY_COLORS = { low: '#5DCAA5', medium: '#EF9F27', high: '#E24B4A', critical: '#A32D2D' };

export default function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [threats, setThreats] = useState([]);
  const [heatmap, setHeatmap] = useState([]);

  const fetchData = async () => {
    const [statsRes, threatsRes, heatmapRes] = await Promise.all([
      api.get('/threats/stats'),
      api.get('/threats?limit=5'),
      api.get('/threats/heatmap')
    ]);
    setStats(statsRes.data);
    setThreats(threatsRes.data.threats || []);
    setHeatmap(heatmapRes.data || []);
  };

  useEffect(() => { fetchData(); }, []);

  useSocket({
    'threat:new': (t) => {
      setThreats(prev => [t, ...prev.slice(0, 4)]);
      setStats(prev => prev ? { ...prev, todayCount: prev.todayCount + 1, total: prev.total + 1 } : prev);
    }
  });

  // Build 24-cell heatmap from today's hourly data
  const todayHeatmap = Array(24).fill(0);
  heatmap.forEach(({ _id, count }) => {
    const today = new Date().getDay() + 1; // 1=Sun
    if (_id.dayOfWeek === today) todayHeatmap[_id.hour] = count;
  });
  const maxHeat = Math.max(...todayHeatmap, 1);

  const trafficData = {
    labels: ['12am','2am','4am','6am','8am','10am','12pm','2pm','4pm','6pm','8pm','10pm'],
    datasets: [
      {
        label: 'Blocked',
        data: [3,1,2,8,22,31,27,45,38,22,14,9],
        borderColor: RED, backgroundColor: 'rgba(226,75,74,0.08)',
        tension: 0.4, borderWidth: 1.5, pointRadius: 0
      },
      {
        label: 'Allowed',
        data: [120,90,145,380,920,1100,1050,1200,990,820,610,430],
        borderColor: TEAL, backgroundColor: 'rgba(29,158,117,0.08)',
        tension: 0.4, borderWidth: 1.5, pointRadius: 0, yAxisID: 'y1'
      }
    ]
  };

  const threatTypeData = {
    labels: (stats?.byType || []).map(t => t._id),
    datasets: [{
      data:  (stats?.byType || []).map(t => t.count),
      backgroundColor: ['#F09595','#F0997B','#FAC775','#97C459','#85B7EB','#B4B2A9'],
      borderRadius: 4
    }]
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#6e7681', font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: '#6e7681', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y1: { position: 'right', ticks: { color: TEAL, font: { size: 10 } }, grid: { display: false } }
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Threats blocked</div>
          <div className="metric-value">{stats?.total?.toLocaleString() ?? '—'}</div>
          <div className="metric-sub up">+{stats?.todayCount ?? 0} today</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">High severity</div>
          <div className="metric-value" style={{ color: RED }}>
            {stats?.bySeverity?.find(s => s._id === 'high')?.count ?? 0}
          </div>
          <div className="metric-sub down">Needs attention</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Critical</div>
          <div className="metric-value" style={{ color: '#A32D2D' }}>
            {stats?.bySeverity?.find(s => s._id === 'critical')?.count ?? 0}
          </div>
          <div className="metric-sub">ML anomalies</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Alerts sent</div>
          <div className="metric-value">23</div>
          <div className="metric-sub">Email + SMS</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent threats</span>
            <Link to="/threats" style={{ fontSize: 12, color: TEAL, textDecoration: 'none' }}>View all →</Link>
          </div>
          <table>
            <tbody>
              {threats.map(t => (
                <tr key={t._id}>
                  <td><span className={`badge badge-${t.severity}`}>{t.severity}</span></td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{t.sourceIp}</td>
                  <td>{t.type}</td>
                  <td><span className={`badge badge-${t.action}`}>{t.action}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Traffic (last 12 h)</span></div>
          <div style={{ height: 160 }}>
            <Line data={trafficData} options={chartOptions} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Threat heatmap — by hour (today)</span>
          <Link to="/heatmap" style={{ fontSize: 12, color: TEAL, textDecoration: 'none' }}>Full heatmap →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(24, 1fr)', gap: 4 }}>
          {todayHeatmap.map((v, i) => {
            const intensity = v / maxHeat;
            const bg = intensity === 0
              ? 'rgba(255,255,255,0.04)'
              : `rgba(29,158,117,${Math.max(0.15, intensity)})`;
            return (
              <div key={i} title={`${i}:00 — ${v} threats`}
                style={{ height: 18, borderRadius: 3, background: bg, cursor: 'pointer' }} />
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 10, color: 'var(--text3)' }}>
          <span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Threats by type</span></div>
        <div style={{ height: 180 }}>
          <Bar data={threatTypeData} options={{ ...chartOptions, scales: { x: chartOptions.scales.x, y: chartOptions.scales.y } }} />
        </div>
      </div>
    </div>
  );
}
