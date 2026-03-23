import React, { useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { AlertTriangle, TrendingUp } from 'lucide-react';
import Card from './Card';
import { getDefectStats, getDefectsByPeriod } from '../services/storage';
import '../styles/DefectBreakdown.css';

const DefectBreakdown = () => {
  const [stats, setStats] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    
    // Listen for storage changes
    const handleStorageChange = () => {
      loadData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('defectDataUpdate', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('defectDataUpdate', handleStorageChange);
    };
  }, [selectedPeriod]);

  const loadData = () => {
    try {
      setLoading(true);
      const defectStats = getDefectStats();
      setStats(defectStats);
    } catch (err) {
      console.error('Failed to load defect data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Prepare pie chart data by type
  const typeData = stats?.byType 
    ? Object.entries(stats.byType).map(([name, value]) => ({ name, value }))
    : [];

  // Prepare pie chart data by machine
  const machineData = stats?.byMachine
    ? Object.entries(stats.byMachine).map(([name, value]) => ({ name, value }))
    : [];

  // Prepare pie chart data by severity
  const severityData = stats?.bySeverity
    ? Object.entries(stats.bySeverity).map(([name, value]) => ({ name, value }))
    : [];

  // Colors for charts
  const COLORS = {
    type: {
      'Seal Failure': '#EF4444',
      'Underfill': '#F59E0B',
      'Misprint': '#3B82F6',
      'Tear': '#10B981',
      'Overfill': '#8B5CF6',
      'Contamination': '#EC4899',
      'Dimension Issue': '#06B6D4',
      'Other': '#6B7280'
    },
    severity: {
      'Critical': '#DC2626',
      'High': '#F97316',
      'Medium': '#F59E0B',
      'Low': '#10B981'
    },
    machine: ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6']
  };

  const getMachineColor = (index) => COLORS.machine[index % COLORS.machine.length];

  if (loading) {
    return (
      <Card className="defect-breakdown">
        <div className="loading-state">Loading...</div>
      </Card>
    );
  }

  return (
    <Card className="defect-breakdown">
      <div className="breakdown-header">
        <h3 className="breakdown-title">
          <AlertTriangle size={20} className="warning-icon" />
          Defect Breakdown
        </h3>
        <select 
          className="period-select"
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(Number(e.target.value))}
        >
          <option value={7}>Last 7 Days</option>
          <option value={14}>Last 14 Days</option>
          <option value={30}>Last 30 Days</option>
        </select>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-box">
          <div className="stat-value">{stats?.totalDefects || 0}</div>
          <div className="stat-label">Total Defects</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats?.totalReports || 0}</div>
          <div className="stat-label">Reports</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats?.todayDefects || 0}</div>
          <div className="stat-label">Today</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats?.weekDefects || 0}</div>
          <div className="stat-label">This Week</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* By Type */}
        <div className="chart-container">
          <h4 className="chart-subtitle">By Defect Type</h4>
          {typeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {typeData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS.type[entry.name] || COLORS.type['Other']} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  formatter={(value) => [`${value} units`, 'Quantity']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No defect data - add defects in the reporter</div>
          )}
        </div>

        {/* By Severity */}
        <div className="chart-container">
          <h4 className="chart-subtitle">By Severity</h4>
          {severityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {severityData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS.severity[entry.name] || '#6B7280'} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  formatter={(value) => [`${value} reports`, 'Count']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No severity data</div>
          )}
        </div>

        {/* By Machine */}
        <div className="chart-container full-width">
          <h4 className="chart-subtitle">
            <TrendingUp size={16} />
            By Machine/Line
          </h4>
          {machineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={machineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={11}
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  formatter={(value) => [`${value} units`, 'Defects']}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {machineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getMachineColor(index)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No machine data available</div>
          )}
        </div>
      </div>

      {/* Top Defects List */}
      {typeData.length > 0 && (
        <div className="top-defects">
          <h4 className="section-title">Top Defect Types</h4>
          <div className="defect-list">
            {typeData
              .sort((a, b) => b.value - a.value)
              .slice(0, 5)
              .map((defect, index) => (
                <div key={defect.name} className="defect-rank">
                  <span className="rank-number">{index + 1}</span>
                  <span className="rank-name">{defect.name}</span>
                  <div className="rank-bar">
                    <div 
                      className="rank-fill"
                      style={{ 
                        width: `${(defect.value / typeData[0].value) * 100}%`,
                        backgroundColor: COLORS.type[defect.name] || COLORS.type['Other']
                      }}
                    />
                  </div>
                  <span className="rank-value">{defect.value} units</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default DefectBreakdown;