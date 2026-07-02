// src/App.jsx
import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { KanbanBoard } from './components/KanbanBoard';
import { Login } from './components/Login';
import { Navbar } from './components/Navbar';
import { FilterToolbar } from './components/FilterToolbar';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { TaskModal } from './components/TaskModal';
import { useDebounce } from './hooks/useDebounce';
import './styles/themes.css';

const AppContent = () => {
  const { currentUser } = useAuth();
  const { tasks } = useProject();
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [showDashboard, setShowDashboard] = useState(false);

  // Filters State Matrix
  const [filters, setFilters] = useState({
    search: '',
    priority: 'All',
    assignee: 'All',
    showOverdueOnly: false
  });

  // Apply Debounce over text query string
  const debouncedSearchTerm = useDebounce(filters.search, 300);

  if (!currentUser) return <Login />;

  // --- Core Heavy Filtering Data Pipeline Logic ---
  const processedFilteredTasks = tasks.filter(task => {
    // 1. Text Search Evaluation
    if (debouncedSearchTerm) {
      const matchTitle = task.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      const matchDesc = task.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      if (!matchTitle && !matchDesc) return false;
    }
    // 2. Priority check
    if (filters.priority !== 'All' && task.priority !== filters.priority) return false;
    // 3. Assignee evaluation
    if (filters.assignee !== 'All' && task.assignee !== filters.assignee) return false;
    // 4. Overdue detection logic
    if (filters.showOverdueOnly) {
      const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';
      if (!isOverdue) return false;
    }
    return true;
  });

  return (
    <div className="app-layout">
      <Navbar />
      
      {/* Dashboard Top Toggle Controls Panel */}
      <div style={{ padding: '1rem 2rem 0', background: 'var(--bg-primary)' }}>
        <button 
          onClick={() => setShowDashboard(!showDashboard)}
          style={{ padding: '0.6rem 1.2rem', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {showDashboard ? '📊 Hide Analytics Dashboard' : '📊 Show Analytics Dashboard'}
        </button>
      </div>

      {showDashboard && <AnalyticsDashboard />}

      <FilterToolbar filters={filters} setFilters={setFilters} />

      <main className="container">
        {/* Pass processed tasks down to the board visualization */}
        <KanbanBoard 
          customTasksSource={processedFilteredTasks} 
          onTaskClick={(task) => setSelectedTaskId(task.id)} 
        />
      </main>

      {selectedTaskId && (
        <TaskModal taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
      )}
    </div>
  );
};

// Main App Component with Providers
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProjectProvider>
          <AppContent />
        </ProjectProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Ensure default export is exactly here
export default App;