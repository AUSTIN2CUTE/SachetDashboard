import React, { useState, useEffect, useRef } from 'react';
import { Zap, Bell, User, Search, Download, LogOut, Settings, ChevronDown, AlertTriangle, Wrench, CheckCircle } from 'lucide-react';
import {
  getKPIStats,
  getProductionData,
  getDefectReports,
  getMaintenanceTasks,
  getDefectStats,
  calculateAndStoreKPIs,
  getProductionTarget,
  setProductionTarget
} from "../services/storage";
import '../styles/Header.css';

const Header = ({ onLogout }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [kpiStats, setKpiStats] = useState({ oee: '0%', output: '0', waste: '0%', downtime: '0m' });
  const [productionProgress, setProductionProgress] = useState({ target: 15000, current: 0, percent: 0 });
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [editTargetValue, setEditTargetValue] = useState('');

  const [currentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : { name: 'User', role: 'Manager', email: 'user@factory.com' };
    } catch (e) {
      return { name: 'User', role: 'Manager', email: 'user@factory.com' };
    }
  });

  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const loadData = () => {
      const stats = getKPIStats();
      if (stats) setKpiStats(stats);
      const target = getProductionTarget();
      const prodData = getProductionData();
      if (prodData && prodData.length > 0) {
        const current = prodData.reduce((sum, entry) => sum + entry.output, 0);
        setProductionProgress({ target, current, percent: Math.min((current / target) * 100, 100) });
      } else {
        setProductionProgress({ target, current: 0, percent: 0 });
      }
    };
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setEditTargetValue(productionProgress.target);
  }, [productionProgress.target]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) setShowSearchResults(false);
      if (notificationRef.current && !notificationRef.current.contains(event.target)) setShowNotifications(false);
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }
    const query = searchQuery.toLowerCase();
    const results = [];
    (getDefectReports() || []).forEach(d => {
      if (d.type?.toLowerCase().includes(query) || d.machine?.toLowerCase().includes(query)) {
        results.push({ id: `defect-${d.id}`, type: 'Defect', name: `${d.type} - ${d.machine}` });
      }
    });
    setSearchResults(results.slice(0, 8));
    setShowSearchResults(true);
  }, [searchQuery]);

  // ← NO CONFIRMATION DIALOG - LOGS OUT IMMEDIATELY
  const handleLogoutClick = () => {
    console.log('🔴 Logout initiated');
    
    // Clear localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberedEmail');
    
    console.log('🗑️  Cleared localStorage');
    
    // Call parent to redirect
    if (onLogout && typeof onLogout === 'function') {
      console.log('✅ Calling onLogout()');
      onLogout();
    }
  };

  const handleEditTarget = () => { setEditTargetValue(productionProgress.target); setIsEditingTarget(true); };
  const handleSaveTarget = () => {
    const newTarget = parseInt(editTargetValue, 10);
    if (newTarget > 0) {
      setProductionTarget(newTarget);
      setProductionProgress(prev => ({ ...prev, target: newTarget, percent: Math.min((prev.current / newTarget) * 100, 100) }));
    }
    setIsEditingTarget(false);
  };
  const handleCancelEdit = () => { setEditTargetValue(productionProgress.target); setIsEditingTarget(false); };
  const handleTargetKeyDown = (e) => { if (e.key === 'Enter') handleSaveTarget(); else if (e.key === 'Escape') handleCancelEdit(); };
  const markNotificationAsRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllAsRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  const handleExport = () => {
    const exportData = { exportedAt: new Date().toISOString(), kpiStats: getKPIStats(), productionData: getProductionData() };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="header-title">
          <h1>Production Control</h1>
          <p className="header-info">Shift A • Line 1 • <span className="header-status status-running"><Zap size={12} /> Running</span></p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-search" ref={searchRef}>
          <Search size={16} className="search-icon" />
          <input type="text" placeholder="Search..." className="search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          {showSearchResults && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map(result => (
                <div key={result.id} className="search-result-item" onClick={() => { setSearchQuery(''); setShowSearchResults(false); }}>
                  <span className="result-type">{result.type}</span>
                  <span className="result-name">{result.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="header-stats">
          <div className="header-stat-item">
            <p className="header-stat-label">Target</p>
            {isEditingTarget ? (
              <div className="target-edit-container">
                <input type="number" value={editTargetValue} onChange={(e) => setEditTargetValue(e.target.value)} onKeyDown={handleTargetKeyDown} className="target-edit-input" autoFocus />
                <div className="target-edit-actions">
                  <button onClick={handleSaveTarget} className="btn-save">✓</button>
                  <button onClick={handleCancelEdit} className="btn-cancel">✕</button>
                </div>
              </div>
            ) : (
              <p className="header-stat-value primary">{productionProgress.target.toLocaleString()} Units</p>
            )}
          </div>
          <div className="header-divider"></div>
          <div className="header-stat-item">
            <p className="header-stat-label">Current</p>
            <p className="header-stat-value accent">{productionProgress.current.toLocaleString()} Units</p>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${productionProgress.percent}%` }}></div>
          </div>
          <span className="progress-percent">{productionProgress.percent.toFixed(1)}%</span>
        </div>

        <div className="header-icon-button-wrapper" ref={notificationRef}>
          <button className="header-icon-button" onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={20} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>
          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <h4>Notifications</h4>
                <button onClick={markAllAsRead} className="mark-all-read">Mark all read</button>
              </div>
              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty"><CheckCircle size={32} /><p>No new alerts</p></div>
                ) : (
                  notifications.map(notification => (
                    <div key={notification.id} className={`notification-item ${!notification.read ? 'unread' : ''}`} onClick={() => markNotificationAsRead(notification.id)}>
                      <div className="notification-content">
                        <p className="notification-message">{notification.message}</p>
                        <p className="notification-time">{notification.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="header-user" ref={userMenuRef}>
          <button className="user-button" onClick={() => setShowUserMenu(!showUserMenu)}>
            <div className="user-avatar"><User size={20} /></div>
            <span className="user-name">{currentUser.name}</span>
            <ChevronDown size={16} className="user-chevron" />
          </button>
          {showUserMenu && (
            <div className="user-dropdown">
              <div className="user-info">
                <p className="user-name-dropdown">{currentUser.name}</p>
                <p className="user-role">{currentUser.role}</p>
                <p className="user-email">{currentUser.email}</p>
              </div>
              <div className="user-menu-items">
                <button className="menu-item">
                  <Settings size={16} />
                  <span>Settings</span>
                </button>
                <button className="menu-item logout-button" onClick={handleLogoutClick}>
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button className="export-button" onClick={handleExport}>
          <Download size={16} />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};

export default Header;