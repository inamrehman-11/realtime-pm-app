// src/context/ProjectContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const ProjectContext = createContext();

const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Setup Core Architecture',
    description: 'Setup routing, baseline context engines and themes.',
    status: 'Todo', // Todo, In Progress, Review, Done
    priority: 'High', // High, Medium, Low
    dueDate: '2026-07-05',
    assignee: 'u1', // User ID
    subtasks: [{ id: 'sub-1', title: 'Theme Engine', completed: true }],
    timeSpent: 0, // In seconds
  }
];

export const ProjectProvider = ({ children }) => {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('pm-tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  // ==========================
  // Collaboration State
  // ==========================
  const [collaborations, setCollaborations] = useState(() => {
    const saved = localStorage.getItem('pm-collaborations');
    return saved ? JSON.parse(saved) : {};
    // Structure:
    // {
    //   [taskId]: {
    //     viewing: [],
    //     editing: null
    //   }
    // }
  });

  useEffect(() => {
    localStorage.setItem('pm-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // ==========================
  // Sync Collaborations
  // ==========================
  useEffect(() => {
    const interval = setInterval(() => {
      const savedCollabs = localStorage.getItem('pm-collaborations');

      if (savedCollabs) {
        setCollaborations(JSON.parse(savedCollabs));
      }
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // ==========================
  // Update Task Status
  // ==========================
  const updateTaskStatus = (taskId, newStatus) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId
          ? { ...task, status: newStatus }
          : task
      )
    );
  };

  // ==========================
  // Add Task
  // ==========================
  const addTask = (newTask) => {
    setTasks(prev => [
      ...prev,
      {
        ...newTask,
        id: `task-${Date.now()}`,
        timeSpent: 0,
        subtasks: []
      }
    ]);
  };

  // ==========================
  // User starts viewing/editing
  // ==========================
  const sendPresenceSignal = (
    taskId,
    userId,
    isEditing = false
  ) => {
    setCollaborations(prev => {
      const current =
        prev[taskId] || {
          viewing: [],
          editing: null
        };

      const viewingSet = new Set(current.viewing);
      viewingSet.add(userId);

      const updated = {
        ...prev,
        [taskId]: {
          viewing: Array.from(viewingSet),
          editing: isEditing
            ? userId
            : current.editing
        }
      };

      localStorage.setItem(
        'pm-collaborations',
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  // ==========================
  // User leaves task
  // ==========================
  const removePresenceSignal = (
    taskId,
    userId,
    currentRoleAction = 'leave_all'
  ) => {
    setCollaborations(prev => {
      const current = prev[taskId];

      if (!current) return prev;

      let updatedViewing = [...current.viewing];
      let updatedEditing = current.editing;

      if (currentRoleAction === 'stop_editing') {
        if (updatedEditing === userId) {
          updatedEditing = null;
        }
      } else {
        updatedViewing = updatedViewing.filter(
          id => id !== userId
        );

        if (updatedEditing === userId) {
          updatedEditing = null;
        }
      }

      const updated = {
        ...prev,
        [taskId]: {
          viewing: updatedViewing,
          editing: updatedEditing
        }
      };

      localStorage.setItem(
        'pm-collaborations',
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  return (
    <ProjectContext.Provider
      value={{
        tasks,
        setTasks,
        updateTaskStatus,
        addTask,
        collaborations, 
        sendPresenceSignal,
        removePresenceSignal
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => useContext(ProjectContext);