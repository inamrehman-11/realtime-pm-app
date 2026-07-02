// src/components/FilterToolbar.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';

export const FilterToolbar = ({ filters, setFilters }) => {
  const { users } = useAuth();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', padding: '1rem 2rem', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap', alignItems: 'center' }}>
      <input
        type="text"
        name="search"
        placeholder="Search tasks (debounced)..."
        value={filters.search}
        onChange={handleChange}
        style={{ padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid var(--border-color)', minWidth: '250px', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
      />

      <select name="priority" value={filters.priority} onChange={handleChange} style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <option value="All">All Priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      <select name="assignee" value={filters.assignee} onChange={handleChange} style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <option value="All">All Assignees</option>
        {users.map(u => (
          <option key={u.id} value={u.id}>{u.username}</option>
        ))}
      </select>

      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
        <input
          type="checkbox"
          name="showOverdueOnly"
          checked={filters.showOverdueOnly}
          onChange={handleChange}
        />
        ⚠️ Overdue Tasks Only
      </label>
    </div>
  );
};