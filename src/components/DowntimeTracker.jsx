import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, TrendingUp, Plus, Trash2, Edit2, X, Save } from 'lucide-react';
import Card from './Card';
import { 
  getDowntimeData, 
  addDowntimeIncident, 
  updateDowntimeIncident, 
  deleteDowntimeIncident,
  getDowntimeStats,
  getTotalDowntime
} from '../services/storage';
import '../styles/DowntimeTracker.css';

export default function DowntimeTracker() {
  const [stats, setStats] = useState({
    totalIncidents: 0,
    resolvedIncidents: 0,
    activeIncidents: 0,
    totalDowntime: 0,
    avgDowntime: 0,
    mostAffectedMachine: null,
    mostCommonReason: null,
    byReason: {},
    byMachine: {},
    todayDowntime: 0,
    todayIncidents: 0,
    incidents: []
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    machine: '',
    reason: '',
    description: '',
    startTime: '',
    endTime: '',
    duration: '',
    severity: 'Medium',
    resolved: false
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = () => {
    const downtimeStats = getDowntimeStats();
    setStats(downtimeStats);
  };

  const resetForm = () => {
    setFormData({
      machine: '',
      reason: '',
      description: '',
      startTime: '',
      endTime: '',
      duration: '',
      severity: 'Medium',
      resolved: false
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleAdd = () => {
    if (!formData.machine || !formData.reason || !formData.startTime) {
      alert('Please fill in all required fields');
      return;
    }

    const newIncident = addDowntimeIncident({
      ...formData,
      duration: formData.duration ? Number(formData.duration) : 0
    });

    loadStats();
    resetForm();
  };

  const handleEdit = (incident) => {
    setEditingId(incident.id);
    setFormData({
      machine: incident.machine || '',
      reason: incident.reason || '',
      description: incident.description || '',
      startTime: incident.startTime ? incident.startTime.slice(0, 16) : '',
      endTime: incident.endTime ? incident.endTime.slice(0, 16) : '',
      duration: incident.duration?.toString() || '',
      severity: incident.severity || 'Medium',
      resolved: incident.resolved || false
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (!formData.machine || !formData.reason || !formData.startTime) {
      alert('Please fill in all required fields');
      return;
    }

    updateDowntimeIncident(editingId, {
      ...formData,
      duration: formData.duration ? Number(formData.duration) : 0
    });

    loadStats();
    resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this downtime incident?')) {
      deleteDowntimeIncident(id);
      loadStats();
    }
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  // Convert byMachine object to array for rendering
  const byMachineArray = Object.entries(stats.byMachine || {})
    .map(([machine, duration]) => ({ machine, duration }))
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 5);

  // Convert byReason object to array for rendering
  const byReasonArray = Object.entries(stats.byReason || {})
    .map(([reason, duration]) => ({ reason, duration }))
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 5);

    return (
    <Card className="downtime-tracker">
      <div className="tracker-header">
        <h3 className="tracker-title">
          <Clock size={20} color="#f59e0b" />
          Downtime Tracker
        </h3>
        {!showForm && (
          <button className="btn-add" onClick={openAddForm}>
            <Plus size={16} /> Add Incident
          </button>
        )}
      </div>

      {/* Summary Stats */}
      <div className="downtime-stats">
        <div className="stat-card primary">
          <div className="stat-icon">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalIncidents}</div>
            <div className="stat-label">Total Incidents</div>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.activeIncidents}</div>
            <div className="stat-label">Active</div>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalDowntime}</div>
            <div className="stat-label">Total Minutes</div>
          </div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.avgDowntime}</div>
            <div className="stat-label">Avg Duration</div>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="downtime-form">
          <h4 className="form-title">{editingId ? 'Edit Incident' : 'Add Downtime Incident'}</h4>
          <div className="form-grid">
            <div className="form-group">
              <label>Machine/Line *</label>
              <input
                type="text"
                value={formData.machine}
                onChange={(e) => setFormData({ ...formData, machine: e.target.value })}
                placeholder="e.g., Line 1, Filler A"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Reason *</label>
              <select
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="form-input"
              >
                <option value="">Select reason...</option>
                <option value="Mechanical Failure">Mechanical Failure</option>
                <option value="Electrical Issue">Electrical Issue</option>
                <option value="Material Shortage">Material Shortage</option>
                <option value="Quality Check">Quality Check</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Changeover">Changeover</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Start Time *</label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="Auto-calculated if end time provided"
                className="form-input"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="form-input"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Additional details..."
                className="form-input"
                rows="2"
              />
            </div>
            <div className="form-group full-width">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.resolved}
                  onChange={(e) => setFormData({ ...formData, resolved: e.target.checked })}
                />
                <span>Mark as resolved</span>
              </label>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-save" onClick={editingId ? handleUpdate : handleAdd}>
              <Save size={16} /> {editingId ? 'Update' : 'Add'}
            </button>
            <button className="btn-cancel" onClick={resetForm}>
              <X size={16} /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Two Column Layout for Machines and Reasons */}
      {(byMachineArray.length > 0 || byReasonArray.length > 0) && (
        <div className="stats-grid">
          {/* Top Affected Machines */}
          {byMachineArray.length > 0 && (
            <div className="stats-section">
              <h4 className="section-title">
                <TrendingUp size={16} />
                Top Affected Machines
              </h4>
              <div className="machine-list">
                {byMachineArray.map(({ machine, duration }) => (
                  <div key={machine} className="machine-item">
                    <div className="machine-info">
                      <span className="machine-name">{machine}</span>
                      <span className="machine-duration">{duration} min</span>
                    </div>
                    <div className="machine-bar">
                      <div 
                        className="machine-bar-fill"
                        style={{ width: `${(duration / byMachineArray[0].duration) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Reasons */}
          {byReasonArray.length > 0 && (
            <div className="stats-section">
              <h4 className="section-title">
                <AlertTriangle size={16} />
                Top Downtime Reasons
              </h4>
              <div className="reason-list">
                {byReasonArray.map(({ reason, duration }) => (
                  <div key={reason} className="reason-item">
                    <div className="reason-info">
                      <span className="reason-name">{reason}</span>
                      <span className="reason-duration">{duration} min</span>
                    </div>
                    <div className="reason-bar">
                      <div 
                        className="reason-bar-fill"
                        style={{ width: `${(duration / byReasonArray[0].duration) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Incidents */}
      {stats.incidents.length > 0 && (
        <div className="incidents-section">
          <h4 className="section-title">Recent Incidents</h4>
          <div className="incidents-list">
            {stats.incidents.slice(-10).reverse().map((incident) => (
              <div key={incident.id} className={`incident-card severity-${incident.severity?.toLowerCase()}`}>
                <div className="incident-header">
                  <div className="incident-title">
                    <span className="incident-machine">{incident.machine}</span>
                    <span className={`severity-badge ${incident.severity?.toLowerCase()}`}>
                      {incident.severity}
                    </span>
                  </div>
                  <div className="incident-actions">
                    <button 
                      className="btn-icon btn-edit" 
                      onClick={() => handleEdit(incident)}
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      className="btn-icon btn-delete" 
                      onClick={() => handleDelete(incident.id)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="incident-body">
                  <p className="incident-reason">{incident.reason}</p>
                  {incident.description && (
                    <p className="incident-description">{incident.description}</p>
                  )}
                  <div className="incident-meta">
                    <span className="incident-time">
                      {incident.startTime ? new Date(incident.startTime).toLocaleString() : 'N/A'}
                    </span>
                    {incident.duration && (
                      <span className="incident-duration">• {incident.duration} min</span>
                    )}
                    {incident.resolved && (
                      <span className="incident-resolved">✓ Resolved</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.incidents.length === 0 && !showForm && (
        <div className="empty-state">
          <Clock size={48} className="empty-icon" />
          <p>No downtime incidents recorded</p>
          <p className="empty-subtext">Click "Add Incident" to track downtime</p>
        </div>
      )}
    </Card>
  );
}