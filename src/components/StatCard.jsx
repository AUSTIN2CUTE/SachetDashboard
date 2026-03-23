import React, { useState } from 'react';
import { Edit2, X, Save } from 'lucide-react';
import Card from './Card';
import '../styles/StatCard.css';

const StatCard = ({ title, value, subtext, icon: Icon, trend, loading = false, onEdit, storageKey }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);

  const handleEdit = () => {
    setIsEditing(true);
    setEditValue(value);
  };

  const handleSave = () => {
    if (onEdit) {
      onEdit(editValue);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue(value);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (loading) {
    return (
      <Card className="stat-card">
        <div className="stat-card-content">
          <p className="stat-card-title">{title}</p>
          <div className="loading-placeholder"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="stat-card">
      <div className="stat-card-content">
        <p className="stat-card-title">{title}</p>
        
        {isEditing ? (
          <div className="edit-mode">
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleKeyPress}
              className="stat-input"
              autoFocus
            />
            <div className="stat-actions">
              <button className="stat-btn stat-btn-save" onClick={handleSave} title="Save">
                <Save size={14} />
              </button>
              <button className="stat-btn stat-btn-cancel" onClick={handleCancel} title="Cancel">
                <X size={14} />
              </button>
            </div>
          </div>
        ) : (
          <>
            <h3 className="stat-card-value" onDoubleClick={handleEdit} title="Double-click to edit">
              {value}
            </h3>
            <button className="stat-edit-btn" onClick={handleEdit} title="Click to edit">
              <Edit2 size={14} />
            </button>
          </>
        )}
        
        <div className="stat-card-trend">
          <span className={`trend-badge ${trend === 'up' ? 'up' : 'down'}`}>
            {trend === 'up' ? '↑ +4.5%' : '↓ -1.2%'}
          </span>
          <span className="stat-card-subtext">{subtext}</span>
        </div>
      </div>
      <div className="stat-card-icon">
        <Icon size={24} />
      </div>
      <div className="stat-card-decoration"></div>
    </Card>
  );
};

export default StatCard;