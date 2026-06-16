import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🛡 NetGuard AI</div>
        <p style={styles.sub}>Sign in to your firewall dashboard</p>
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg)'
  },
  card: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 12, padding: '32px 28px',
    width: '100%', maxWidth: 380
  },
  logo: {
    fontSize: 20, fontWeight: 700,
    color: 'var(--teal)', marginBottom: 6
  },
  sub: { fontSize: 13, color: 'var(--text2)', marginBottom: 24 },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 5 },
  error: {
    fontSize: 12, color: 'var(--red)',
    background: 'rgba(226,75,74,.1)',
    padding: '8px 12px', borderRadius: 6, marginBottom: 12
  },
  btn: {
    width: '100%', padding: '10px',
    background: 'var(--teal)', color: '#fff',
    border: 'none', borderRadius: 8,
    fontSize: 14, fontWeight: 500, marginTop: 4,
    cursor: 'pointer'
  }
};
