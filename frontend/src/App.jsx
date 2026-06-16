import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Threats from './pages/Threats';
import LiveLogs from './pages/LiveLogs';
import Heatmap from './pages/Heatmap';
import Rules from './pages/Rules';
import AlertConfig from './pages/AlertConfig';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ color: '#8b949e', padding: 40 }}>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="threats"  element={<Threats />} />
            <Route path="logs"     element={<LiveLogs />} />
            <Route path="heatmap"  element={<Heatmap />} />
            <Route path="rules"    element={<Rules />} />
            <Route path="alerts"   element={<AlertConfig />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
