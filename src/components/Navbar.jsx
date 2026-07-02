// src/components/Navbar.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar = () => {
  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', backgroundColor: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)' }}>
      <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--accent-color)' }}>🚀 ProjectX</div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <select value={theme} onChange={(e) => setTheme(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px' }}>
          <option value="light">Light Mode</option>
          <option value="dark">Dark Mode</option>
          <option value="high-contrast">High Contrast</option>
        </select>
        <button onClick={logout} style={{ padding: '0.5rem 1rem', border: '1px solid #ef4444', color: '#ef4444', background: 'transparent', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
      </div>
    </nav>
  );
};