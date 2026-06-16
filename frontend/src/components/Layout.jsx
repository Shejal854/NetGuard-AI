import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const NAV = [
  { to: '/',         icon: '⬡', label: 'Dashboard' },
  { to: '/threats',  icon: '⚠', label: 'Threats' },
  { to: '/logs',     icon: '≡', label: 'Live Logs' },
  { to: '/heatmap',  icon: '◫', label: 'Threat Heatmap' },
  { to: '/rules',    icon: '✓', label: 'Firewall Rules' },
  { to: '/alerts',   icon: '◉', label: 'Alert Config' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">🛡</div>
          <div>
            <div className="logo-name">NetGuard AI</div>
            <div className="logo-tagline">Firewall Dashboard</div>
          </div>
        </div>

        <nav className="nav">
          <p className="nav-section">Monitor</p>
          {NAV.slice(0, 4).map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{icon}</span>{label}
            </NavLink>
          ))}
          <p className="nav-section">Manage</p>
          {NAV.slice(4).map(({ to, icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{icon}</span>{label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-row">
            <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{user?.username}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{user?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="status-pill">
            <span className="status-dot" />
            Firewall active
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
