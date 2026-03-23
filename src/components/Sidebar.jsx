import React from 'react';
import { Activity, Factory, Droplets, Calendar, Package } from 'lucide-react';
import '../styles/Sidebar.css';

const Sidebar = ({ activeTab, onTabChange }) => {
  const navItems = [
    { id: 'dashboard', icon: Activity, label: 'Dashboard' },
    { id: 'production', icon: Factory, label: 'Production' },
    { id: 'inventory', icon: Droplets, label: 'Inventory' },
    { id: 'maintenance', icon: Calendar, label: 'Maintenance' },
  ];

  const handleClick = (tabId) => {
    console.log('Sidebar clicked:', tabId);
    if (onTabChange) onTabChange(tabId);
  };

  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <Package size={24} color="white" />
      </div>
      <div className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleClick(item.id)}
              className={`sidebar-button ${isActive ? 'active' : ''}`}
              title={item.label}
              type="button"
              aria-label={item.label}
            >
              <Icon size={20} className={`sidebar-icon ${isActive ? 'active' : ''}`} />
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Sidebar;