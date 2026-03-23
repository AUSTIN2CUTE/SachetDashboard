import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Activity, Package, Trash2, Clock } from 'lucide-react';
import './styles/global.css';

// ===== Components =====
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Footer from './components/Footer';
import StatCard from './components/StatCard';
import ProductionChart from './components/ProductionChart';
import DefectBreakdown from './components/DefectBreakdown';
import YieldCalculator from './components/YieldCalculator';
import DefectReporter from './components/DefectReporter';
import MaintenanceSchedule from './components/MaintenanceSchedule';
import LaminateUsageCalculator from './components/LaminateUsageCalculator';
import DowntimeTracker from './components/DowntimeTracker';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import ProtectedRoute from './components/ProtectedRoute';

// ===== Services =====
import { initializeStorageWithCalculation, getKPIStats } from './services/storage';
import { getCurrentSession, endSession } from './utils/auth';

// ===== Main Dashboard Component =====
function Dashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [kpiStats, setKpiStats] = useState({
    oee: '0%',
    output: '0',
    waste: '0%',
    downtime: '0m'
  });
  const [kpiLoading, setKpiLoading] = useState(true);

  // Load user from session
  useEffect(() => {
    const session = getCurrentSession();
    if (session?.user) {
      setUser(session.user);
    }
  }, []);

  // Load KPIs
  useEffect(() => {
    initializeStorageWithCalculation();
    
    const loadKPIs = () => {
      try {
        setKpiLoading(true);
        const stats = getKPIStats();
        setKpiStats(stats || { oee: '0%', output: '0', waste: '0%', downtime: '0m' });
      } catch (err) {
        console.error('Failed to load KPI stats:', err);
      } finally {
        setKpiLoading(false);
      }
    };

    loadKPIs();
    window.addEventListener('kpiUpdate', loadKPIs);
    
    return () => {
      window.removeEventListener('kpiUpdate', loadKPIs);
    };
  }, []);

  const handleLogout = () => {
    endSession();
    setUser(null);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <>
            <div className="kpi-grid">
              <StatCard title="OEE Score" value={kpiStats.oee} subtext="vs 85% target" icon={Activity} trend="up" loading={kpiLoading} />
              <StatCard title="Total Output" value={kpiStats.output} subtext="sachets produced" icon={Package} trend="up" loading={kpiLoading} />
              <StatCard title="Waste Rate" value={kpiStats.waste} subtext="within tolerance" icon={Trash2} trend="down" loading={kpiLoading} />
              <StatCard title="Downtime" value={kpiStats.downtime} subtext="last 4 hours" icon={Clock} trend="down" loading={kpiLoading} />
            </div>

            <div className="main-grid">
              <ProductionChart />
              <DefectBreakdown />
            </div>

            <div className="full-width-section">
              <DowntimeTracker />
            </div>

            <div className="bottom-grid">
              <div className="full-width-card">
                <YieldCalculator />
              </div>
              
              <div className="two-thirds-width">
                <LaminateUsageCalculator />
              </div>
              <div className="one-third-width">
                <DefectReporter />
              </div>
            </div>

            <div className="full-width-section">
              <MaintenanceSchedule />
            </div>
          </>
        );
      case 'production':
        return (
          <div className="tab-content">
            <h2 className="tab-title">Production Overview</h2>
            <div className="main-grid">
              <ProductionChart />
              <DefectBreakdown />
            </div>
          </div>
        );
      case 'inventory':
        return (
          <div className="tab-content">
            <h2 className="tab-title">Inventory Management</h2>
            <YieldCalculator />
          </div>
        );
      case 'maintenance':
        return (
          <div className="tab-content">
            <h2 className="tab-title">Maintenance Schedule</h2>
            <MaintenanceSchedule />
          </div>
        );
      default:
        return <div className="tab-content">Select a tab</div>;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="main-wrapper">
        <Header user={user} onLogout={handleLogout} />
        <main className="main-content">{renderContent()}</main>
        <Footer />
      </div>
    </div>
  );
}

// ===== Main App with Routing =====
function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          }
        />
        
        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;