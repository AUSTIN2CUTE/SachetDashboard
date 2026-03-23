import React, { useState, useEffect } from 'react';
import { AlertTriangle, Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import Card from './Card';
import { 
  getDefectReports, 
  addDefectReport, 
  updateDefectReport, 
  deleteDefectReport 
} from '../services/storage';
import '../styles/DefectReporter.css';

const DefectReporter = () => {
  const [defects, setDefects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    type: '',
    qty: '',
    machine: 'Line 1',
    time: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      setLoading(true);
      const storedDefects = getDefectReports();
      setDefects(storedDefects || []);
    } catch (err) {
      console.error('Failed to load defects:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      type: '',
      qty: '',
      machine: 'Line 1',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split('T')[0]
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleAdd = () => {
    if (!formData.type || !formData.qty) {
      alert('Please fill in all required fields');
      return;
    }

    const handleAdd = () => {
  if (!formData.type || !formData.qty) {
    alert('Please fill in all required fields');
    return;
  }

  const newDefect = addDefectReport({
    ...formData,
    qty: Number(formData.qty)
  });
  
  setDefects([newDefect, ...defects]);
  
  // Trigger update event for Defect Breakdown
  window.dispatchEvent(new CustomEvent('defectDataUpdate'));
  
  resetForm();
};

const handleUpdate = () => {
  if (!formData.type || !formData.qty) {
    alert('Please fill in all required fields');
    return;
  }

  const updatedDefect = updateDefectReport(editingId, {
    ...formData,
    qty: Number(formData.qty)
  });

  setDefects(defects.map(d => d.id === editingId ? updatedDefect : d));
  
  // Trigger update event for Defect Breakdown
  window.dispatchEvent(new CustomEvent('defectDataUpdate'));
  
  resetForm();
};

const handleDelete = (id) => {
  if (window.confirm('Delete this defect report?')) {
    deleteDefectReport(id);
    setDefects(defects.filter(d => d.id !== id));
    
    // Trigger update event for Defect Breakdown
    window.dispatchEvent(new CustomEvent('defectDataUpdate'));
    }
  };

    const newDefect = addDefectReport({
      ...formData,
      qty: Number(formData.qty)
    });
    
    setDefects([newDefect, ...defects]);
    resetForm();
  };

  const handleEdit = (defect) => {
    setEditingId(defect.id);
    setFormData({
      type: defect.type,
      qty: defect.qty.toString(),
      machine: defect.machine,
      time: defect.time,
      date: defect.date
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (!formData.type || !formData.qty) {
      alert('Please fill in all required fields');
      return;
    }

    const updatedDefect = updateDefectReport(editingId, {
      ...formData,
      qty: Number(formData.qty)
    });

    setDefects(defects.map(d => d.id === editingId ? updatedDefect : d));
    resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this defect report?')) {
      deleteDefectReport(id);
      setDefects(defects.filter(d => d.id !== id));
    }
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  if (loading) {
    return (
      <Card className="defect-reporter">
        <div className="loading-state">Loading...</div>
      </Card>
    );
  }

  return (
    <Card className="defect-reporter">
      <div className="defect-header">
        <h3 className="defect-title">
          <AlertTriangle size={20} color="#ef4444" />
          Defect Reporting
        </h3>
        {!showForm && (
          <button onClick={openAddForm} className="defect-add-button">
            <Plus size={16} /> Report Issue
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="defect-form">
          <h4 className="form-title">{editingId ? 'Edit Defect' : 'Report New Defect'}</h4>
          <div className="form-grid">
            <div className="form-group">
              <label>Defect Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="form-input"
              >
                <option value="">Select type...</option>
                <option value="Seal Failure">Seal Failure</option>
                <option value="Underfill">Underfill</option>
                <option value="Overfill">Overfill</option>
                <option value="Misprint">Misprint</option>
                <option value="Tear">Tear</option>
                <option value="Contamination">Contamination</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantity (units) *</label>
              <input
                type="number"
                value={formData.qty}
                onChange={(e) => setFormData({ ...formData, qty: e.target.value })}
                className="form-input"
                placeholder="0"
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Machine/Line</label>
              <select
                value={formData.machine}
                onChange={(e) => setFormData({ ...formData, machine: e.target.value })}
                className="form-input"
              >
                <option value="Line 1">Line 1</option>
                <option value="Line 2">Line 2</option>
                <option value="Line 3">Line 3</option>
                <option value="Filler A">Filler A</option>
                <option value="Filler B">Filler B</option>
                <option value="Sealer A">Sealer A</option>
                <option value="Sealer B">Sealer B</option>
              </select>
            </div>
            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="form-input"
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

      {/* Defects List */}
      <div className="defect-list">
        {defects.length === 0 ? (
          <div className="empty-state">
            <AlertTriangle size={48} className="empty-icon" />
            <p>No defects reported yet</p>
            <p className="empty-subtext">Click "Report Issue" to add a defect</p>
          </div>
        ) : (
          defects.map((defect) => (
            <div key={defect.id} className="defect-item">
              <div className="defect-border"></div>
              <div className="defect-content">
                <div className="defect-main">
                  <h4 className="defect-type">{defect.type}</h4>
                  <div className="defect-meta">
                    <span className="machine-badge">{defect.machine}</span>
                    <span className="defect-time">{defect.date} • {defect.time}</span>
                  </div>
                </div>
                <div className="defect-actions">
                  <div className="defect-qty">
                    <span className="qty-value">{defect.qty}</span>
                    <span className="qty-label">UNITS</span>
                  </div>
                  <div className="action-buttons">
                    <button 
                      className="btn-icon btn-edit" 
                      onClick={() => handleEdit(defect)}
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      className="btn-icon btn-delete" 
                      onClick={() => handleDelete(defect.id)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default DefectReporter;