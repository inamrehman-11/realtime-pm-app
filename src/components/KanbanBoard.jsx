// src/components/KanbanBoard.jsx
import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import '../styles/kanban.css';

const COLUMNS = ['Todo', 'In Progress', 'Review', 'Done'];

export const KanbanBoard = ({ customTasksSource, onTaskClick }) => {
  const { tasks, updateTaskStatus } = useProject();
  const { hasPermission, users } = useAuth();
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const canDrag = hasPermission('DRAG_TASK');
  const tasksToDisplay = customTasksSource || tasks;

  const handleDragStart = (e, taskId) => {
    if (!canDrag) { e.preventDefault(); return; }
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e) => { e.preventDefault(); };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    if (!draggedTaskId) return;
    updateTaskStatus(draggedTaskId, targetStatus);
    setDraggedTaskId(null);
  };

  // Keyboard navigation handler for accessibility
  const handleKeyDown = (e, task) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTaskClick(task);
    }
  };

  return (
    <div className="kanban-container" role="region" aria-label="Kanban Board Matrix">
      {COLUMNS.map(column => {
        const filteredTasks = tasksToDisplay.filter(t => t.status === column);
        
        return (
          <div 
            key={column} 
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column)}
            role="section"
            aria-label={`${column} column with ${filteredTasks.length} tasks`}
          >
            <h3 id={`col-header-${column}`}>{column} ({filteredTasks.length})</h3>
            
            <div 
              className="column-body"
              role="list"
              aria-labelledby={`col-header-${column}`}
            >
              {filteredTasks.map(task => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';
                const assigneeUser = users.find(u => u.id === task.assignee);

                return (
                  <div
                    key={task.id}
                    className={`task-card priority-${task.priority.toLowerCase()} ${isOverdue ? 'card-overdue' : ''}`}
                    draggable={canDrag}
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onClick={() => onTaskClick(task)}
                    
                    // --- Core A11y Upgrades ---
                    tabIndex="0" 
                    role="listitem"
                    aria-grabbed={draggedTaskId === task.id}
                    onKeyDown={(e) => handleKeyDown(e, task)}
                    aria-label={`Task: ${task.title}, Priority: ${task.priority}, Assigned to: ${assigneeUser ? assigneeUser.username : 'Unassigned'}`}
                    style={{ cursor: canDrag ? 'grab' : 'not-allowed' }}
                  >
                    <h4>{task.title}</h4>
                    <p>{task.description ? task.description.substring(0, 60) : ''}...</p>
                    
                    {task.assignee && (
                      <div className="card-assignee" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                        👤 {assigneeUser ? assigneeUser.username : 'Unknown'}
                      </div>
                    )}

                    <div className="card-footer">
                      <span className="badge" aria-label={`Priority ${task.priority}`}>{task.priority}</span>
                      {task.dueDate && (
                        <span className={`date-badge ${isOverdue ? 'overdue-alert' : ''}`} aria-label={`Due date ${task.dueDate}`}>
                          ⏳ {task.dueDate} {isOverdue ? '(Overdue)' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              {filteredTasks.length === 0 && (
                <div className="empty-placeholder" role="status">Drop tasks here</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};