// src/components/AnalyticsDashboard.jsx
import React from 'react';
import { useProject } from '../context/ProjectContext';

export const AnalyticsDashboard = () => {
  const { tasks } = useProject();

  // --- Productivity Metrics ---
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  
  // Total time tracking sum engine
  const totalSecondsSpent = tasks.reduce((acc, t) => acc + (t.timeSpent || 0), 0);
  const totalHoursSpent = (totalSecondsSpent / 3600).toFixed(1);

  // --- Mocking Historical Data Pipeline for SVG Plots ---
  // In a full production node, these are generated from completion log timestamps
  const weeklyLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dailyCompletedData = [2, 5, 3, 8, 4, 2, completedTasks]; // Dynamic fallback for today
  const burndownIdeal = [15, 12, 9, 6, 3, 1, 0];
  const burndownActual = [15, 14, 11, 7, 6, 4, tasks.filter(t => t.status !== 'Done').length];

  // SVG Dimension Metrics
  const chartWidth = 500;
  const chartHeight = 200;
  const padding = 30;

  // Render Daily Productivity Bar Chart (SVG)
  const maxVelocity = Math.max(...dailyCompletedData, 1);
  const barWidth = (chartWidth - padding * 2) / dailyCompletedData.length;

  // Generate Burndown SVG Path coordinates string
  const generateLinePath = (data) => {
    const maxVal = 15; // Starting total scope backlog
    return data.map((val, index) => {
      const x = padding + (index * (chartWidth - padding * 2)) / (data.length - 1);
      const y = chartHeight - padding - (val * (chartHeight - padding * 2)) / maxVal;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', borderBottom: '1px solid var(--border-color)' }}>
      <h2>Analytics & Productivity Insights</h2>

      {/* Numerical Metrics Cards Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--accent-color)' }}>{completionTasksCount(completedTasks, totalTasks)}%</h3>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)' }}>Tasks Finished ({completedTasks}/{totalTasks})</p>
        </div>
        <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#f59e0b' }}>{inProgressTasks}</h3>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)' }}>Active In-Progress Nodes</p>
        </div>
        <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#10b981' }}>{totalHoursSpent} hrs</h3>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)' }}>Cumulative Time Logged</p>
        </div>
      </div>

      {/* Manual Graphical Visualizations Render Block */}
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        
        {/* 1. Daily Velocity Column Plot */}
        <div style={{ background: 'var(--bg-primary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, minWidth: '320px' }}>
          <h4>Daily Completed Tasks (Velocity)</h4>
          <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
            {/* Horizontal Axis Guides */}
            <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="var(--text-secondary)" strokeWidth="2" />
            
            {/* Draw Columns */}
            {dailyCompletedData.map((val, idx) => {
              const x = padding + idx * barWidth + 5;
              const barHeight = (val / maxVelocity) * (chartHeight - padding * 2);
              const y = chartHeight - padding - barHeight;

              return (
                <g key={idx}>
                  <rect x={x} y={y} width={barWidth - 10} height={barHeight} fill="var(--accent-color)" opacity="0.85" rx="3" />
                  <text x={x + barWidth/2 - 5} y={y - 5} fill="var(--text-primary)" fontSize="10" textAnchor="middle">{val}</text>
                  <text x={x + barWidth/2 - 5} y={chartHeight - 10} fill="var(--text-secondary)" fontSize="11" textAnchor="middle">{weeklyLabels[idx]}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 2. Project Burndown Linear Trend Vector Plot */}
        <div style={{ background: 'var(--bg-primary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, minWidth: '320px' }}>
          <h4>Sprint Burndown Chart (Remaining Tasks)</h4>
          <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
            {/* Boundary Axis line elements */}
            <line x1={padding} y1={padding} x2={padding} y2={chartHeight - padding} stroke="var(--text-secondary)" />
            <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="var(--text-secondary)" />
            
            {/* Ideal Guideline Path (Dashed Grey) */}
            <path d={generateLinePath(burndownIdeal)} fill="none" stroke="#9fadbc" strokeWidth="2" strokeDasharray="5,5" />
            
            {/* Actual Burn Metrics Path (Solid High Vis Cyan/Accent) */}
            <path d={generateLinePath(burndownActual)} fill="none" stroke="var(--accent-color)" strokeWidth="3" />

            {/* Labels overlay */}
            {weeklyLabels.map((l, i) => (
              <text key={i} x={padding + (i * (chartWidth - padding * 2)) / (weeklyLabels.length - 1)} y={chartHeight - 10} fill="var(--text-secondary)" fontSize="11" textAnchor="middle">{l}</text>
            ))}
          </svg>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', marginTop: '0.5rem', justifyContent: 'center' }}>
            <span><span style={{ color: '#9fadbc' }}>--</span> Ideal Burn</span>
            <span><span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>—</span> Actual Backlog</span>
          </div>
        </div>

      </div>
    </div>
  );
};

// Simple inline conditional calculator
function completionTasksCount(done, total) {
  if (total === 0) return 0;
  return Math.round((done / total) * 100);
}