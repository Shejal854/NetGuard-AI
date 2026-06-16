import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const CHANNELS   = ['email', 'sms', 'slack', 'webhook'];

export default function AlertConfig() {
  const [config, setConfig]   = useState(null);
  const [saved, setSaved]     = useState(false);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    api.get('/alerts/config').then(r => setConfig(r.data));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/alerts/config', config);
      setConfig(data); setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  };

  const toggleChannel = (ch) => {
    const channels = config.channels.includes(ch)
      ? config.channels.filter(c => c !== ch)
      : [...config.channels, ch];
    setConfig({ ...config, channels });
  };

  if (!config) return <p style={{ color: 'var(--text3)', padding: 20 }}>Loading…</p>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Alert Configuration</h1>
        {saved && (
          <span style={{
            background: 'rgba(29,158,117,.15)', color: 'var(--teal)',
            padding: '6px 14px', borderRadius: 8, fontSize: 13
          }}>✓ Settings saved</span>
        )}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header"><span className="card-title">Notification channels</span></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {CHANNELS.map(ch => (
            <button key={ch} onClick={() => toggleChannel(ch)}
              style={{
                padding: '7px 16px', borderRadius: 20,
                border: '1px solid',
                borderColor: config.channels?.includes(ch) ? 'var(--teal)' : 'var(--border2)',
                background: config.channels?.includes(ch) ? 'rgba(29,158,117,.12)' : 'transparent',
                color: config.channels?.includes(ch) ? 'var(--teal)' : 'var(--text2)',
                textTransform: 'capitalize', fontSize: 13, cursor: 'pointer'
              }}>
              {ch === 'email' ? '📧' : ch === 'sms' ? '📱' : ch === 'slack' ? '💬' : '🔗'} {ch}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--text2)' }}>Alert on severity ≥</span>
          {SEVERITIES.map(s => (
            <button key={s} onClick={() => setConfig({ ...config, minSeverity: s })}
              style={{
                padding: '5px 12px', borderRadius: 6, fontSize: 12,
                border: '1px solid',
                borderColor: config.minSeverity === s ? 'var(--teal)' : 'var(--border2)',
                background: config.minSeverity === s ? 'rgba(29,158,117,.12)' : 'transparent',
                color: config.minSeverity === s ? 'var(--teal)' : 'var(--text2)',
                textTransform: 'capitalize', cursor: 'pointer'
              }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header"><span className="card-title">Email settings</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 13, color: 'var(--text2)' }}>Enable email alerts</span>
          <div onClick={() => setConfig({ ...config, emailEnabled: !config.emailEnabled })}
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: config.emailEnabled ? 'var(--teal)' : 'var(--border2)',
              position: 'relative', cursor: 'pointer', transition: 'background .2s'
            }}>
            <div style={{
              position: 'absolute', width: 16, height: 16,
              background: '#fff', borderRadius: '50%',
              top: 2, left: config.emailEnabled ? 18 : 2,
              transition: 'left .2s'
            }} />
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 5 }}>
            Recipient email
          </label>
          <input value={config.emailRecipient || ''} type="email"
            onChange={e => setConfig({ ...config, emailRecipient: e.target.value })}
            placeholder="admin@example.com" style={{ maxWidth: 360 }} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><span className="card-title">SMS settings (Twilio)</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 13, color: 'var(--text2)' }}>Enable SMS alerts</span>
          <div onClick={() => setConfig({ ...config, smsEnabled: !config.smsEnabled })}
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: config.smsEnabled ? 'var(--teal)' : 'var(--border2)',
              position: 'relative', cursor: 'pointer', transition: 'background .2s'
            }}>
            <div style={{
              position: 'absolute', width: 16, height: 16,
              background: '#fff', borderRadius: '50%',
              top: 2, left: config.smsEnabled ? 18 : 2,
              transition: 'left .2s'
            }} />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 5 }}>
            Phone number (E.164 format, e.g. +919876543210)
          </label>
          <input value={config.phoneRecipient || ''} type="tel"
            onChange={e => setConfig({ ...config, phoneRecipient: e.target.value })}
            placeholder="+919876543210" style={{ maxWidth: 280 }} />
        </div>
      </div>

      <button className="btn btn-primary" onClick={save} disabled={saving}>
        {saving ? 'Saving…' : 'Save alert settings'}
      </button>
    </div>
  );
}
