import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, TrendingUp, DollarSign, Plus, Trash2, Edit2, X, Check, Calendar, Info, ArrowUp, ArrowDown } from 'lucide-react';
import {
  getLaminateUsage,
  addLaminateUsageEntry,
  deleteLaminateUsageEntry,
  getDailyWasteData,
  getWasteTrend
} from '../services/storage';
import '../styles/LaminateUsageCalculator.css';

const LaminateUsageCalculator = () => {
  const [usageData, setUsageData] = useState({
    totalUsed: 0,
    totalWaste: 0,
    totalCost: 0,
    totalWasteCost: 0,
    overallWastePercentage: 0,
    entries: [],
    dailyStats: {}
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [timeRange, setTimeRange] = useState(7);
  const [dailyData, setDailyData] = useState([]);
  const [wasteTrend, setWasteTrend] = useState('stable');
  const [hoveredStat, setHoveredStat] = useState(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    shift: 'A',
    machine: '',
    laminateUsed: '',
    wasteGenerated: '',
    unitCost: '2.5',
    notes: ''
  });

  const shifts = ['A', 'B', 'C'];
  const machines = ['Line 1', 'Line 2', 'Filler A', 'Filler B', 'Sealer A', 'Sealer B'];

  const loadData = () => {
    const data = getLaminateUsage() || {
      totalUsed: 0,
      totalWaste: 0,
      totalCost: 0,
      totalWasteCost: 0,
      overallWastePercentage: 0,
      entries: [],
      dailyStats: {}
    };
    
    setUsageData(data);
    setDailyData(getDailyWasteData(timeRange));
    setWasteTrend(getWasteTrend());
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [timeRange]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const calculateWastePercentage = (used, waste) => {
    if (!used || used === 0) return 0;
    const percentage = (waste / used) * 100;
    return isNaN(percentage) ? 0 : percentage.toFixed(1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const laminateUsed = parseFloat(formData.laminateUsed) || 0;
    const wasteGenerated = parseFloat(formData.wasteGenerated) || 0;
    const unitCost = parseFloat(formData.unitCost) || 2.5;
    
    if (laminateUsed <= 0) {
      alert('Please enter a valid laminate used amount');
      return;
    }

    const entry = {
      ...formData,
      laminateUsed,
      wasteGenerated,
      unitCost,
      wastePercentage: calculateWastePercentage(laminateUsed, wasteGenerated)
    };

    if (editingId) {
      const currentData = getLaminateUsage();
      const updatedEntries = currentData.entries.map(e => 
        e.id === editingId ? { ...e, ...entry } : e
      );
      
      const totalUsed = updatedEntries.reduce((sum, e) => sum + e.laminateUsed, 0);
      const totalWaste = updatedEntries.reduce((sum, e) => sum + e.wasteGenerated, 0);
      const totalCost = updatedEntries.reduce((sum, e) => sum + (e.laminateUsed * e.unitCost), 0);
      const totalWasteCost = updatedEntries.reduce((sum, e) => sum + (e.wasteGenerated * e.unitCost), 0);
      
      const updatedData = {
        ...currentData,
        totalUsed,
        totalWaste,
        totalCost,
        totalWasteCost,
        overallWastePercentage: totalUsed > 0 ? ((totalWaste / totalUsed) * 100).toFixed(1) : 0,
        entries: updatedEntries
      };
      
      const dailyStats = { ...currentData.dailyStats };
      const entryDate = entry.date;
      
      if (!dailyStats[entryDate]) {
        dailyStats[entryDate] = {
          date: entryDate,
          totalUsed: 0,
          totalWaste: 0,
          totalCost: 0,
          wasteCost: 0,
          entryCount: 0
        };
      }
      
      Object.keys(dailyStats).forEach(date => {
        const dayEntries = updatedEntries.filter(e => e.date === date);
        dailyStats[date] = {
          date,
          totalUsed: dayEntries.reduce((sum, e) => sum + e.laminateUsed, 0),
          totalWaste: dayEntries.reduce((sum, e) => sum + e.wasteGenerated, 0),
          totalCost: dayEntries.reduce((sum, e) => sum + (e.laminateUsed * e.unitCost), 0),
          wasteCost: dayEntries.reduce((sum, e) => sum + (e.wasteGenerated * e.unitCost), 0),
          entryCount: dayEntries.length
        };
        dailyStats[date].avgWastePercentage = dailyStats[date].totalUsed > 0
          ? ((dailyStats[date].totalWaste / dailyStats[date].totalUsed) * 100).toFixed(1)
          : 0;
      });
      
      updatedData.dailyStats = dailyStats;
      
      localStorage.setItem('sachet_laminate_usage', JSON.stringify(updatedData));
    } else {
      addLaminateUsageEntry(entry);
    }
    
    resetForm();
    loadData();
  };

  const handleEdit = (entry) => {
    setFormData({
      date: entry.date,
      shift: entry.shift,
      machine: entry.machine,
      laminateUsed: entry.laminateUsed.toString(),
      wasteGenerated: entry.wasteGenerated.toString(),
      unitCost: entry.unitCost.toString(),
      notes: entry.notes || ''
    });
    setEditingId(entry.id);
    setShowAddModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this entry?')) {
      deleteLaminateUsageEntry(id);
      loadData();
    }
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      shift: 'A',
      machine: '',
      laminateUsed: '',
      wasteGenerated: '',
      unitCost: '2.5',
      notes: ''
    });
    setEditingId(null);
    setShowAddModal(false);
  };

  const formatCurrency = (value) => {
    const num = parseFloat(value) || 0;
    return `$${num.toFixed(2)}`;
  };

  const formatNumber = (value, decimals = 1) => {
    const num = parseFloat(value) || 0;
    return num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  const getWastePercentageColor = (percentage) => {
    const num = parseFloat(percentage) || 0;
    if (num < 5) return 'excellent';
    if (num < 10) return 'good';
    if (num < 15) return 'warning';
    return 'critical';
  };

  const getStatDetails = (statType) => {
    switch(statType) {
      case 'used':
        return {
          title: 'Total Laminate Used',
          value: `${formatNumber(usageData.totalUsed)} kg`,
          icon: Package,
          color: 'used',
          details: [
            { label: 'Total Entries', value: usageData.entries.length },
            { label: 'Average per Entry', value: `${formatNumber(usageData.entries.length > 0 ? usageData.totalUsed / usageData.entries.length : 0)} kg` },
            { label: 'Total Cost', value: formatCurrency(usageData.totalCost) },
            { label: 'Last Updated', value: new Date().toLocaleDateString() }
          ]
        };
      case 'waste':
        return {
          title: 'Total Waste',
          value: `${formatNumber(usageData.totalWaste)} kg`,
          icon: AlertTriangle,
          color: 'waste',
          details: [
            { label: 'Waste Percentage', value: `${usageData.overallWastePercentage}%` },
            { label: 'Waste Cost', value: formatCurrency(usageData.totalWasteCost) },
            { label: 'Savings Potential', value: formatCurrency(usageData.totalWasteCost * 0.5) },
            { label: 'Trend', value: wasteTrend.charAt(0).toUpperCase() + wasteTrend.slice(1) }
          ]
        };
      case 'rate':
        const rate = parseFloat(usageData.overallWastePercentage) || 0;
        return {
          title: 'Waste Rate',
          value: `${usageData.overallWastePercentage}%`,
          icon: TrendingUp,
          color: getWastePercentageColor(rate),
          details: [
            { label: 'Target Rate', value: '< 5%' },
            { label: 'Status', value: rate < 5 ? 'Excellent ✓' : rate < 10 ? 'Good' : rate < 15 ? 'Warning ⚠' : 'Critical ✗' },
            { label: 'vs Last Week', value: wasteTrend === 'improving' ? '↓ Improving' : wasteTrend === 'worsening' ? '↑ Worsening' : '→ Stable' },
            { label: 'Industry Avg', value: '8-12%' }
          ]
        };
      case 'cost':
        return {
          title: 'Waste Cost',
          value: formatCurrency(usageData.totalWasteCost),
          icon: DollarSign,
          color: 'cost',
          details: [
            { label: 'Total Material Cost', value: formatCurrency(usageData.totalCost) },
            { label: 'Waste % of Total', value: `${((usageData.totalWasteCost / (usageData.totalCost || 1)) * 100).toFixed(1)}%` },
            { label: 'Monthly Projection', value: formatCurrency(usageData.totalWasteCost * 30) },
            { label: 'Unit Cost', value: `$${parseFloat(formData.unitCost || 2.5).toFixed(2)}/kg` }
          ]
        };
      default:
        return null;
    }
  };

  return (
    <div className="laminate-usage-calculator">
      <div className="calculator-header">
        <div className="calculator-title">
          <Package size={20} className="calculator-icon" />
          <h3>Laminate Usage & Daily Waste Calculator</h3>
        </div>
        <div className="header-actions">
          <select 
            className="time-range-select"
            value={timeRange}
            onChange={(e) => setTimeRange(parseInt(e.target.value))}
          >
            <option value={7}>Last 7 Days</option>
            <option value={14}>Last 14 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>
          <button 
            className="add-entry-btn"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={16} />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Interactive Stats Cards */}
      <div className="stats-grid">
        {['used', 'waste', 'rate', 'cost'].map((statType) => {
          const stat = getStatDetails(statType);
          const Icon = stat.icon;
          const isHovered = hoveredStat === statType;
          
          return (
            <div 
              key={statType}
              className={`stat-card interactive ${stat.color} ${isHovered ? 'expanded' : ''}`}
              onMouseEnter={() => setHoveredStat(statType)}
              onMouseLeave={() => setHoveredStat(null)}
            >
              <div className="stat-icon">
                <Icon size={24} />
              </div>
              <div className="stat-content">
                <span className="stat-label">{stat.title}</span>
                <span className={`stat-value ${stat.color}`}>{stat.value}</span>
                {isHovered && (
                  <div className="stat-details">
                    {stat.details.map((detail, index) => (
                      <div key={index} className="stat-detail-item">
                        <span className="detail-label">{detail.label}:</span>
                        <span className="detail-value">{detail.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="stat-indicator">
                <Info size={16} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Daily Waste Chart */}
      {dailyData.length > 0 && (
        <div className="daily-chart">
          <h4>Daily Waste Trend</h4>
          <div className="chart-bars">
            {dailyData.map(day => (
              <div key={day.date} className="chart-bar-container">
                <div 
                  className="chart-bar"
                  style={{ height: `${Math.min((parseFloat(day.wastePercentage) / 20) * 100, 100)}%` }}
                  title={`${day.date}: ${day.wastePercentage}%`}
                ></div>
                <div className="chart-label">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="chart-value">{day.wastePercentage}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Entries */}
      <div className="entries-section">
        <h4 className="section-title">Recent Entries</h4>
        <div className="table-container">
          <div className="table-header">
            <span>Date</span>
            <span>Shift</span>
            <span>Machine</span>
            <span>Laminate Used</span>
            <span>Waste</span>
            <span>Waste %</span>
            <span>Cost</span>
            <span>Actions</span>
          </div>
          <div className="table-body">
            {usageData.entries.slice(-10).reverse().map(entry => (
              <div key={entry.id} className="table-row">
                <span>{entry.date}</span>
                <span><span className={`shift-badge shift-${entry.shift.toLowerCase()}`}>Shift {entry.shift}</span></span>
                <span>{entry.machine || '-'}</span>
                <span>{formatNumber(entry.laminateUsed)} kg</span>
                <span>{formatNumber(entry.wasteGenerated)} kg</span>
                <span className={`waste-percentage ${getWastePercentageColor(entry.wastePercentage)}`}>
                  {entry.wastePercentage}%
                </span>
                <span>{formatCurrency(entry.wasteCost)}</span>
                <div className="actions">
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEdit(entry)}
                    title="Edit"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDelete(entry.id)}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
            {usageData.entries.length === 0 && (
              <div className="no-entries">
                <Package size={32} />
                <p>No laminate usage recorded yet</p>
                <button 
                  className="add-first-btn"
                  onClick={() => setShowAddModal(true)}
                >
                  <Plus size={16} />
                  Add First Entry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? 'Edit Entry' : 'Add Laminate Usage'}</h3>
              <button className="close-btn" onClick={resetForm}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="entry-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input 
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Shift *</label>
                  <select 
                    name="shift"
                    value={formData.shift}
                    onChange={handleInputChange}
                    required
                  >
                    {shifts.map(s => (
                      <option key={s} value={s}>Shift {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Machine</label>
                  <select 
                    name="machine"
                    value={formData.machine}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Machine</option>
                    {machines.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Unit Cost ($/kg)</label>
                  <input 
                    type="number"
                    name="unitCost"
                    value={formData.unitCost}
                    onChange={handleInputChange}
                    step="0.1"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Laminate Used (kg) *</label>
                  <input 
                    type="number"
                    name="laminateUsed"
                    value={formData.laminateUsed}
                    onChange={handleInputChange}
                    step="0.1"
                    min="0"
                    placeholder="e.g., 150.5"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Waste Generated (kg) *</label>
                  <input 
                    type="number"
                    name="wasteGenerated"
                    value={formData.wasteGenerated}
                    onChange={handleInputChange}
                    step="0.1"
                    min="0"
                    placeholder="e.g., 7.5"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea 
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Additional notes..."
                  rows="2"
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <Check size={16} />
                  {editingId ? 'Update' : 'Add'} Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaminateUsageCalculator;