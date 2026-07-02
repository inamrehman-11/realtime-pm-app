// src/components/TaskModal.jsx (Updated to include Collaboration Engine)
import React, { useState, useEffect, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import '../styles/modal.css';

export const TaskModal = ({ taskId, onClose }) => {
  const { tasks, setTasks, collaborations, sendPresenceSignal, removePresenceSignal } = useProject();
  const { currentUser, users, hasPermission } = useAuth();
  
  const task = tasks.find(t => t.id === taskId);
  const [isTracking, setIsTracking] = useState(false);
  const timerRef = useRef(null);

  // --- Multi-User Collaboration Logic ---
  const currentTaskCollab = collaborations[taskId] || { viewing: [], editing: null };
  
  // Checking if someone else has locked this task
  const isLockedBySomeoneElse = currentTaskCollab.editing && currentTaskCollab.editing !== currentUser.id;
  const lockingUser = users.find(u => u.id === currentTaskCollab.editing);

  // Base permission evaluation blended with edit lock check
  const canEdit = hasPermission('EDIT_TASK') && !isLockedBySomeoneElse;

  // Track Presence on Open / Close
  useEffect(() => {
    if (currentUser) {
      sendPresenceSignal(taskId, currentUser.id, false);
    }
    return () => {
      if (currentUser) {
        removePresenceSignal(taskId, currentUser.id, 'leave_all');
      }
    };
  }, [taskId, currentUser?.id]);

  if (!task) return null;

  // --- Lock Triggers on Focus ---
  const handleInputFocus = () => {
    if (hasPermission('EDIT_TASK') && !isLockedBySomeoneElse) {
      sendPresenceSignal(taskId, currentUser.id, true); // Acquire Edit Lock
    }
  };

  const handleInputBlur = () => {
    // Note: In real app, we release on blur or save, here we can keep it till they are active
  };

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(s => s.completed).length || 0;
  const completionPercentage = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const updateField = (field, value) => {
    if (!canEdit) return;
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, [field]: value } : t));
  };

  // Rest of functions (toggleSubtask, addSubtask, startTimer, formatTime) same as Phase 4...
  const toggleSubtask = (subtaskId) => {
    if (!canEdit) return;
    const updatedSubtasks = task.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
    updateField('subtasks', updatedSubtasks);
  };

  const addSubtask = (e) => {
    e.preventDefault();
    if (!canEdit) return;
    const title = e.target.elements.subtaskTitle.value.trim();
    if (!title) return;
    updateField('subtasks', [...(task.subtasks || []), { id: `sub-${Date.now()}`, title, completed: false }]);
    e.target.reset();
  };

  const startTimer = () => {
    if (!canEdit || isTracking) return;
    setIsTracking(true);
    timerRef.current = setInterval(() => {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, timeSpent: (t.timeSpent || 0) + 1 } : t));
    }, 1000);
  };

  const pauseTimer = () => {
    setIsTracking(false);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  const formatTime = (seconds = 0) => {
    const hrs = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        
        {/* Real-time Presence Banner */}
        <div className="collaboration-banner">
          <div className="viewing-status">
            👁️ Users viewing: {currentTaskCollab.viewing.map(id => users.find(u => u.id === id)?.username).join(', ')}
          </div>
          {isLockedBySomeoneElse && (
            <div className="lock-status-alert">
              ⚠️ Lock Active: <strong>{lockingUser?.username}</strong> is currently editing this task. Your changes are disabled.
            </div>
          )}
        </div>

        <div className="modal-body-layout">
          <div className="modal-main-form">
            <input 
              type="text" 
              className="modal-title-input"
              value={task.title} 
              onChange={(e) => updateField('title', e.target.value)} 
              onFocus={handleInputFocus}
              disabled={!canEdit}
            />

            <label>Description</label>
            <textarea 
              value={task.description} 
              onChange={(e) => updateField('description', e.target.value)} 
              onFocus={handleInputFocus}
              disabled={!canEdit}
            />

            {/* Subtasks Section */}
            <div className="subtasks-section">
              <h3>Subtasks ({completedSubtasks}/{totalSubtasks}) - {completionPercentage}%</h3>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${completionPercentage}%` }}></div>
              </div>

              <div className="subtasks-list">
                {task.subtasks?.map(sub => (
                  <label key={sub.id} className="subtask-item">
                    <input 
                      type="checkbox" 
                      checked={sub.completed} 
                      onChange={() => toggleSubtask(sub.id)}
                      disabled={!canEdit}
                    />
                    <span style={{ textDecoration: sub.completed ? 'line-through' : 'none' }}>{sub.title}</span>
                  </label>
                ))}
              </div>

              {canEdit && (
                <form onSubmit={addSubtask} className="add-subtask-form">
                  <input type="text" name="subtaskTitle" placeholder="Add a nested subtask..." required />
                  <button type="submit">+</button>
                </form>
              )}
            </div>
          </div>

          {/* Right Side Controls */}
          <div className="modal-sidebar">
            <div className="sidebar-widget timer-widget">
              <h4>Time Tracker</h4>
              <div className="timer-display">{formatTime(task.timeSpent)}</div>
              <div className="timer-controls">
                {!isTracking ? (
                  <button className="btn-start" onClick={startTimer} disabled={!canEdit}>▶ Start</button>
                ) : (
                  <button className="btn-pause" onClick={pauseTimer}>⏸ Pause</button>
                )}
              </div>
            </div>

            <div className="sidebar-widget">
              <label>Priority</label>
              <select value={task.priority} onChange={(e) => updateField('priority', e.target.value)} onFocus={handleInputFocus} disabled={!canEdit}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
