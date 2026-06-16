import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const EMPTY_RULE = { name: '', type: 'ip', value: '', action: 'block', enabled: true };

export default function Rules() {
  const [rules, setRules]     = useState([]);
  const [adding, setAdding]   = useState(false);
  const [form, setForm]       = useState(EMPTY_RULE);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    api.get('/rules').then(r => setRules(r.data || []));
  }, []);

  const toggle = async (id) => {
    const { data } = await api.patch(`/rules/${id}/toggle`);
    setRules(prev => prev.map(r => r._id === id ? data : r));
  };

  const addRule = async () => {
    setSaving(true);
    try {
      const { data } = await api.post('/rules', form);
      setRules(prev => [data, ...prev]);
      setAdding(false);
      setForm(EMPTY_RULE);
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to create rule');
    } finally { setSaving(false); }
  };

  const deleteRule = async (id) => {
    if (!window.confirm('Delete this rule?')) return;
    await api.delete(`/rules/${id}`);
    setRules(prev => prev.filter(r => r._id !== id));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Firewall Rules</h1>
        <button className="btn btn-primary" onClick={() => setAdding(!adding)}>
          {adding ? '✕ Cancel' : '+ Add rule'}
        </button>
      </div>

      {adding && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header"><span className="card-title">New rule</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 4 }}>Rule name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Block SQL injection" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 4 }}>Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="ip">IP / IP Range</option>
                <option value="domain">Domain</option>
                <option value="application">Application</option>
                <option value="host">Host</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 4 }}>Value</label>
              <input value={form.value} onChange={e => setForm({ ...form, value: e.target.value })}
                placeholder={form.type === 'ip' ? '192.168.1.0/24' : form.type === 'domain' ? 'malware.ru' : '...'} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 4 }}>Action</label>
              <select value={form.action} onChange={e => setForm({ ...form, action: e.target.value })}>
                <option value="block">Block</option>
                <option value="allow">Allow</option>
                <option value="flag">Flag</option>
              </select>
            </div>
          </div>
          <button className="btn btn-primary" onClick={addRule} disabled={!form.name || !form.value || saving}>
            {saving ? 'Saving…' : 'Save rule'}
          </button>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: 48 }}>On/Off</th>
              <th>Rule name</th>
              <th>Type</th>
              <th>Value</th>
              <th>Action</th>
              <th>Hits</th>
              <th style={{ width: 60 }}></th>
            </tr>
          </thead>
          <tbody>
            {rules.map(r => (
              <tr key={r._id}>
                <td>
                  <div onClick={() => toggle(r._id)} style={{
                    width: 32, height: 18, borderRadius: 9,
                    background: r.enabled ? 'var(--teal)' : 'var(--border2)',
                    position: 'relative', cursor: 'pointer', transition: 'background .2s'
                  }}>
                    <div style={{
                      position: 'absolute', width: 14, height: 14,
                      background: '#fff', borderRadius: '50%',
                      top: 2, left: r.enabled ? 16 : 2,
                      transition: 'left .2s'
                    }} />
                  </div>
                </td>
                <td style={{ fontWeight: 500, color: 'var(--text)' }}>{r.name}</td>
                <td><span style={{
                  background: 'var(--bg3)', color: 'var(--text3)',
                  padding: '2px 8px', borderRadius: 4, fontSize: 11
                }}>{r.type}</span></td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{r.value}</td>
                <td><span className={`badge badge-${r.action === 'block' ? 'blocked' : r.action === 'allow' ? 'allowed' : 'flagged'}`}>{r.action}</span></td>
                <td style={{ color: 'var(--text3)', fontSize: 12 }}>{r.hits}</td>
                <td>
                  <button onClick={() => deleteRule(r._id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text3)', fontSize: 16, cursor: 'pointer' }}>
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
