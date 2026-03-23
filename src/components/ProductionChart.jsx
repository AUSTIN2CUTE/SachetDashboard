import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Edit2, Trash2, Plus, X, Save } from 'lucide-react';
import Card from './Card';
import { getProductionData, setProductionData } from '../services/storage';
import '../styles/ProductionChart.css';

const ProductionChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ time: '', output: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      setLoading(true);
      const storedData = getProductionData();
      setData(storedData || []);
    } catch (err) {
      console.error('Failed to load production data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    if (!formData.time || !formData.output) {
      alert('Please fill in all fields');
      return;
    }

    const newEntry = {
      id: Date.now(),
      time: formData.time,
      output: Number(formData.output)
    };

    const updatedData = [...data, newEntry].sort((a, b) => a.time.localeCompare(b.time));
    setData(updatedData);
    setProductionData(updatedData);
    setFormData({ time: '', output: '' });
    setShowAddForm(false);
  };

  const handleEdit = (entry) => {
    setEditingId(entry.id);
    setFormData({ time: entry.time, output: entry.output.toString() });
  };

  const handleUpdate = () => {
    if (!formData.time || !formData.output) {
      alert('Please fill in all fields');
      return;
    }

    const updatedData = data.map(entry => 
      entry.id === editingId 
        ? { ...entry, time: formData.time, output: Number(formData.output) }
        : entry
    ).sort((a, b) => a.time.localeCompare(b.time));

    setData(updatedData);
    setProductionData(updatedData);
    setEditingId(null);
    setFormData({ time: '', output: '' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const updatedData = data.filter(entry => entry.id !== id);
      setData(updatedData);
      setProductionData(updatedData);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowAddForm(false);
    setFormData({ time: '', output: '' });
  };

  if (loading) {
    return (
      <Card className="chart-container">
        <div className="chart-header">
          <h3 className="chart-title">Hourly Production Rate</h3>
        </div>
        <div className="chart-wrapper">
          <div className="loading-state">Loading...</div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="chart-container">
      <div className="chart-header">
        <h3 className="chart-title">Hourly Production Rate</h3>
        <div className="chart-actions">
          {!showAddForm && (
            <button 
              className="btn-add" 
              onClick={() => setShowAddForm(true)}
              title="Add new entry"
            >
              <Plus size={16} /> Add
            </button>
          )}
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingId !== null) && (
        <div className="edit-form">
          <div className="form-group">
            <label>Time (HH:MM)</label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Output (units)</label>
            <input
              type="number"
              value={formData.output}
              onChange={(e) => setFormData({ ...formData, output: e.target.value })}
              className="form-input"
              min="0"
            />
          </div>
          <div className="form-actions">
            <button className="btn-save" onClick={editingId !== null ? handleUpdate : handleAdd}>
              <Save size={16} /> {editingId !== null ? 'Update' : 'Add'}
            </button>
            <button className="btn-cancel" onClick={handleCancel}>
              <X size={16} /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Output (units)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan="3" className="empty-state">
                  No production data. Click "Add" to create your first entry.
                </td>
              </tr>
            ) : (
              data.map((entry) => (
                <tr key={entry.id} className={editingId === entry.id ? 'editing' : ''}>
                  <td>{entry.time}</td>
                  <td>{entry.output.toLocaleString()}</td>
                  <td className="actions">
                    {editingId === entry.id ? (
                      <span className="editing-indicator">Editing...</span>
                    ) : (
                      <>
                        <button 
                          className="btn-icon btn-edit" 
                          onClick={() => handleEdit(entry)}
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn-icon btn-delete" 
                          onClick={() => handleDelete(entry.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Chart */}
      <div className="chart-wrapper">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value/1000}k`} />
              <Tooltip 
                cursor={{fill: '#334155', opacity: 0.4}}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                formatter={(value) => [`${value.toLocaleString()} units`, 'Output']}
              />
              <Bar dataKey="output" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-chart">
            <p>Add production data to see the chart</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ProductionChart;