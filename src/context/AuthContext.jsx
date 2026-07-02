// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

// Mock initial users agar LocalStorage khali ho
const INITIAL_USERS = [
  { id: 'u1', username: 'inam_owner', email: 'owner@task.com', password: 'password123', role: 'Owner' },
  { id: 'u2', username: 'ali_editor', email: 'editor@task.com', password: 'password123', role: 'Editor' },
  { id: 'u3', username: 'usman_viewer', email: 'viewer@task.com', password: 'password123', role: 'Viewer' }
];

export const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem('pm-users');
    if (!savedUsers) {
      localStorage.setItem('pm-users', JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(savedUsers);
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('pm-current-user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Login Function
  const login = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('pm-current-user', JSON.stringify(user));
      return { success: true };
    }
    return { success: false, message: 'Invalid email or password!' };
  };

  // Logout Function (Requirement: Must trigger time tracker stopping)
  const logout = () => {
    // Custom event dispatch taake running timers auto-stop ho sakein
    const event = new CustomEvent('app-logout');
    window.dispatchEvent(event);

    setCurrentUser(null);
    localStorage.removeItem('pm-current-user');
  };

  // Helper function to check permissions instantly in UI
  const hasPermission = (action) => {
    if (!currentUser) return false;
    const role = currentUser.role;

    switch (action) {
      case 'DELETE_PROJECT':
      case 'MANAGE_USERS':
        return role === 'Owner';
      case 'CREATE_TASK':
      case 'EDIT_TASK':
      case 'DRAG_TASK':
        return role === 'Owner' || role === 'Editor';
      case 'VIEW_BOARD':
        return ['Owner', 'Editor', 'Viewer'].includes(role);
      default:
        return false;
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, hasPermission, users }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);