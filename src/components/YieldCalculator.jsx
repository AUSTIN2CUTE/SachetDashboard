import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import Card from './Card';
import '../styles/YieldCalculator.css';

// Use separate localStorage key for yield calculator
const YIELD_STORAGE_KEY = 'sachet_yield_calculator';

const YieldCalculator = () => {
  const [input, setInput] = useState(500);
  const [output, setOutput] = useState(420);
  const [loading, setLoading] = useState(true);

  // Load saved yield data on mount
  useEffect(() => {
    const savedData = localStorage.getItem(YIELD_STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setInput(parsed.input || 500);
        setOutput(parsed.output || 420);
      } catch (err) {
        console.error('Failed to load yield data:', err);
      }
    }
    setLoading(false);
  }, []);

  // Save yield data when changed (independent of KPIs)
  useEffect(() => {
    const yieldData = { input, output };
    localStorage.setItem(YIELD_STORAGE_KEY, JSON.stringify(yieldData));
    // Note: We do NOT dispatch kpiUpdate event here
  }, [input, output]);

  const yieldPercent = input > 0 ? ((output / input) * 100).toFixed(1) : 0;
  const wastePercent = (100 - yieldPercent).toFixed(1);
  
  const getEfficiencyClass = () => {
    if (yieldPercent > 85) return 'high';
    if (yieldPercent > 75) return 'medium';
    return 'low';
  };

  const handleInputChange = (field, value) => {
    if (field === 'input') setInput(value);
    if (field === 'output') setOutput(value);
    // No KPI update triggered - completely independent
  };

  const pieData = [
    { name: 'Yield', value: parseFloat(yieldPercent) },
    { name: 'Waste', value: parseFloat(wastePercent) }
  ];

  if (loading) {
    return (
      <Card className="yield-calculator">
        <div className="yield-header">
          <h3 className="yield-title">
            <TrendingUp size={20} color="#6366f1" />
            Yield & Waste Calculator
          </h3>
        </div>
        <div className="loading-state">Loading...</div>
      </Card>
    );
  }

  return (
    <Card className="yield-calculator">
      <div className="yield-header">
        <h3 className="yield-title">
          <TrendingUp size={20} color="#6366f1" />
          Yield & Waste Calculator
        </h3>
        <span className="yield-badge">Live Calculation</span>
      </div>
      <div className="yield-content">
        <div className="yield-inputs">
          <div className="input-group">
            <label>Raw Material Input (kg)</label>
            <input 
              type="number" 
              value={input} 
              onChange={(e) => handleInputChange('input', Number(e.target.value))} 
            />
          </div>
          <div className="input-group">
            <label>Finished Goods (kg)</label>
            <input 
              type="number" 
              value={output} 
              onChange={(e) => handleInputChange('output', Number(e.target.value))} 
            />
          </div>
        </div>
        <div className="yield-visualizer">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie 
                data={pieData} 
                innerRadius={40} 
                outerRadius={60} 
                paddingAngle={5} 
                dataKey="value"
              >
                <Cell fill="#6366f1" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} 
                itemStyle={{ color: '#fff' }} 
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="yield-overlay">
            <span className={`yield-percentage ${getEfficiencyClass()}`}>{yieldPercent}%</span>
            <span className="yield-label">Efficiency</span>
          </div>
        </div>
        <div className="yield-stats">
          <div className="yield-stat-item">
            <span className="yield-stat-label">Waste Volume</span>
            <span className="yield-stat-value">{(input - output).toFixed(1)} kg</span>
          </div>
          <div className="yield-stat-item">
            <span className="yield-stat-label">Waste Cost (Est)</span>
            <span className="yield-stat-value">${((input - output) * 2.5).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default YieldCalculator;