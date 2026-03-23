import React, { useState, useEffect } from 'react';
import { 
  Hammer, Settings, Plus, Edit2, Trash2, X, Save, 
  Calendar, Clock, AlertCircle, CheckCircle, AlertTriangle 
} from 'lucide-react';
import Card from './Card';
import { 
  getMaintenanceTasks, 
  addMaintenanceTask, 
  updateMaintenanceTask, 
  deleteMaintenanceTask,
  getMaintenanceStats
} from '../services/storage';
import '../styles/MaintenanceSchedule.css';

export default function MaintenanceSchedule() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    byPriority: {},
    byMachine: {}
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, completed, overdue
  const [formData, setFormData] = useState({
    machine: '',
    type: 'Routine',
    status: 'Pending',
    priority: 'Medium',
    scheduledDate: '',
    completedDate: '',
    description: ''
  });

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = () => {
    const maintenanceTasks = getMaintenanceTasks() || [];
    const maintenanceStats = getMaintenanceStats();
    setTasks(maintenanceTasks);
    setStats(maintenanceStats);
  };

  const resetForm = () => {
    setFormData({
      machine: '',
      type: 'Routine',
      status: 'Pending',
      priority: 'Medium',
      scheduledDate: new Date().toISOString().split('T')[0],
      completedDate: '',
      description: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleAdd = () => {
    if (!formData.machine || !formData.scheduledDate) {
      alert('Please fill in all required fields');
      return;
    }

    const newTask = addMaintenanceTask({
      ...formData,
      completedDate: formData.status === 'Completed' ? new Date().toISOString().split('T')[0] : null
    });

    loadTasks();
    resetForm();
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setFormData({
      machine: task.machine || '',
      type: task.type || 'Routine',
      status: task.status || 'Pending',
      priority: task.priority || 'Medium',
      scheduledDate: task.scheduledDate || new Date().toISOString().split('T')[0],
      completedDate: task.completedDate || '',
      description: task.description || ''
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (!formData.machine || !formData.scheduledDate) {
      alert('Please fill in all required fields');
      return;
    }

    updateMaintenanceTask(editingId, {
      ...formData,
      completedDate: formData.status === 'Completed' && !formData.completedDate 
        ? new Date().toISOString().split('T')[0] 
        : formData.completedDate
    });

    loadTasks();
    resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this maintenance task?')) {
      deleteMaintenanceTask(id);
      loadTasks();
    }
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const getFilteredTasks = () => {
    if (filter === 'all') return tasks;
    if (filter === 'overdue') {
      const today = new Date().toISOString().split('T')[0];
      return tasks.filter(task => 
        task.status !== 'Completed' && task.scheduledDate < today
      );
    }
    return tasks.filter(task => task.status.toLowerCase() === filter);
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return <CheckCircle size={16} className="status-icon completed" />;
      case 'overdue':
        return <AlertTriangle size={16} className="status-icon overdue" />;
      case 'pending':
        return <Clock size={16} className="status-icon pending" />;
      default:
        return <AlertCircle size={16} className="status-icon pending" />;
    }
  };

  const getPriorityClass = (priority) => {
    return priority?.toLowerCase() || 'medium';
  };

  const isOverdue = (task) => {
    if (task.status === 'Completed') return false;
    const today = new Date().toISOString().split('T')[0];
    return task.scheduledDate < today;
  };

  const filteredTasks = getFilteredTasks();

  return (
    <Card className="maintenance-schedule">
      <div className="schedule-header">
        <h3 className="schedule-title">
          <Hammer size={20} color="#f59e0b" />
          Maintenance Schedule
        </h3>
        <div className="header-actions">
          <select 
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
          {!showForm && (
            <button className="btn-add" onClick={openAddForm}>
              <Plus size={16} /> Add Task
            </button>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="maintenance-stats">
        <div className="stat-item">
          <div className="stat-value">{stats.totalTasks}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-item pending">
          <div className="stat-value">{stats.pendingTasks}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-item completed">
          <div className="stat-value">{stats.completedTasks}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-item overdue">
          <div className="stat-value">{stats.overdueTasks}</div>
          <div className="stat-label">Overdue</div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="maintenance-form">
          <h4 className="form-title">{editingId ? 'Edit Task' : 'Add Maintenance Task'}</h4>
          <div className="form-grid">
            <div className="form-group">
              <label>Machine/Equipment *</label>
              <input
                type="text"
                value={formData.machine}
                onChange={(e) => setFormData({ ...formData, machine: e.target.value })}
                placeholder="e.g., Filler A, Sealer B"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Maintenance Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="form-input"
              >
                <option value="Routine">Routine</option>
                <option value="Preventive">Preventive</option>
                <option value="Corrective">Corrective</option>
                <option value="Emergency">Emergency</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Lubrication">Lubrication</option>
                <option value="Inspection">Inspection</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="form-input"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="form-input"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <div className="form-group">
              <label>Scheduled Date *</label>
              <input
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Completed Date</label>
              <input
                type="date"
                value={formData.completedDate}
                onChange={(e) => setFormData({ ...formData, completedDate: e.target.value })}
                className="form-input"
                disabled={formData.status !== 'Completed'}
              />
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Additional details about the maintenance task..."
                className="form-input"
                rows="3"
              />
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

      {/* Tasks List */}
      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <Settings size={48} className="empty-icon" />
            <p>No maintenance tasks found</p>
            <p className="empty-subtext">
              {filter === 'all' ? 'Click "Add Task" to create a maintenance task' : `No ${filter} tasks`}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div 
              key={task.id} 
              className={`task-item priority-${getPriorityClass(task.priority)} ${isOverdue(task) ? 'overdue' : ''}`}
            >
              <div className="task-main">
                <div className="task-header">
                  <div className="task-title">
                    {getStatusIcon(task.status)}
                    <h4 className="task-machine">{task.machine}</h4>
                    <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="task-actions">
                    <button 
                      className="btn-icon btn-edit" 
                      onClick={() => handleEdit(task)}
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      className="btn-icon btn-delete" 
                      onClick={() => handleDelete(task.id)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="task-details">
                  <div className="task-info">
                    <span className="task-type">{task.type}</span>
                    <span className="task-status">{task.status}</span>
                  </div>
                  <div className="task-dates">
                    <div className="date-item">
                      <Calendar size={14} />
                      <span>Scheduled: {new Date(task.scheduledDate).toLocaleDateString()}</span>
                    </div>
                    {task.completedDate && (
                      <div className="date-item completed">
                        <CheckCircle size={14} />
                        <span>Completed: {new Date(task.completedDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}