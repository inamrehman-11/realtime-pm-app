// src/components/RBACWrapper.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';

export const RBACWrapper = ({ action, fallback = null, children }) => {
  const { hasPermission } = useAuth();

  if (!hasPermission(action)) {
    return fallback; // Agar permission nahi hai toh kuch nahi dikhayega (ya locked icon)
  }

  return <>{children}</>;
};