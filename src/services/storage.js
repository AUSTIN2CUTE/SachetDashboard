// ===== STORAGE KEYS =====
const STORAGE_KEYS = {
  PRODUCTION_DATA: 'sachet_production_data',
  DEFECT_DATA: 'sachet_defect_data',
  DEFECT_REPORTS: 'sachet_defect_reports',
  MAINTENANCE_TASKS: 'sachet_maintenance_tasks',
  KPI_STATS: 'sachet_kpi_stats',
  YIELD_DATA: 'sachet_yield_data',
  YIELD_CALCULATOR: 'sachet_yield_calculator',
  LAMINATE_USAGE: 'sachet_laminate_usage',
  DOWNTIME_DATA: 'sachet_downtime_data',
  PRODUCTION_TARGET: 'sachet_production_target',
  USERS: 'sachet_users',
  SESSION: 'sachet_session',
  CURRENT_USER: 'sachet_current_user',
};

// ===== DEFAULT INITIAL DATA =====
const DEFAULT_DATA = {
  productionData: [
    { time: '08:00', output: 1200 },
    { time: '09:00', output: 1450 },
    { time: '10:00', output: 1300 },
    { time: '11:00', output: 1600 },
    { time: '12:00', output: 1100 },
    { time: '13:00', output: 1550 },
    { time: '14:00', output: 1700 },
  ],
  defectData: [
    { name: 'Seal Failure', value: 45, color: '#EF4444' },
    { name: 'Underfill', value: 20, color: '#F59E0B' },
    { name: 'Misprint', value: 15, color: '#3B82F6' },
    { name: 'Tear', value: 10, color: '#10B981' },
  ],
  defectReports: [],
  maintenanceTasks: [],
  kpiStats: {
    oee: '87.4%',
    output: '12,450',
    waste: '2.1%',
    downtime: '14m'
  },
  yieldData: { input: 1000, output: 950 },
  yieldCalculator: { input: 500, output: 420 },
  laminateUsage: {
    totalUsed: 0,
    totalWaste: 0,
    totalCost: 0,
    totalWasteCost: 0,
    overallWastePercentage: 0,
    entries: [],
    dailyStats: {}
  },
  downtimeData: {
    totalDowntime: 0,
    incidents: [],
    byReason: {},
    byMachine: {}
  },
  productionTarget: {
    daily: 15000,
    hourly: 1875,
    unit: 'units'
  }
};

// ===== GENERIC HELPERS =====
const getData = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return null;
  }
};

const setData = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Error writing ${key}:`, error);
    return false;
  }
};

// ===== INITIALIZATION =====
export const initializeStorage = () => {
  if (!getData(STORAGE_KEYS.PRODUCTION_DATA)) {
    setData(STORAGE_KEYS.PRODUCTION_DATA, DEFAULT_DATA.productionData);
  }
  if (!getData(STORAGE_KEYS.DEFECT_DATA)) {
    setData(STORAGE_KEYS.DEFECT_DATA, DEFAULT_DATA.defectData);
  }
  if (!getData(STORAGE_KEYS.DEFECT_REPORTS)) {
    setData(STORAGE_KEYS.DEFECT_REPORTS, DEFAULT_DATA.defectReports);
  }
  if (!getData(STORAGE_KEYS.MAINTENANCE_TASKS)) {
    setData(STORAGE_KEYS.MAINTENANCE_TASKS, DEFAULT_DATA.maintenanceTasks);
  }
  if (!getData(STORAGE_KEYS.KPI_STATS)) {
    setData(STORAGE_KEYS.KPI_STATS, DEFAULT_DATA.kpiStats);
  }
  if (!getData(STORAGE_KEYS.YIELD_DATA)) {
    setData(STORAGE_KEYS.YIELD_DATA, DEFAULT_DATA.yieldData);
  }
  if (!getData(STORAGE_KEYS.LAMINATE_USAGE)) {
    setData(STORAGE_KEYS.LAMINATE_USAGE, DEFAULT_DATA.laminateUsage);
  }
  if (!getData(STORAGE_KEYS.DOWNTIME_DATA)) {
    setData(STORAGE_KEYS.DOWNTIME_DATA, DEFAULT_DATA.downtimeData);
  }
  if (!getData(STORAGE_KEYS.PRODUCTION_TARGET)) {
    setData(STORAGE_KEYS.PRODUCTION_TARGET, DEFAULT_DATA.productionTarget);
  }
};

export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  initializeStorage();
};

// ===== PRODUCTION DATA =====
export const getProductionData = () => getData(STORAGE_KEYS.PRODUCTION_DATA);
export const setProductionData = (data) => setData(STORAGE_KEYS.PRODUCTION_DATA, data);

export const addProductionEntry = (entry) => {
  const data = getProductionData() || [];
  const newEntry = {
    id: Date.now(),
    time: entry.time,
    output: Number(entry.output)
  };
  const updated = [...data, newEntry].sort((a, b) => a.time.localeCompare(b.time));
  setProductionData(updated);
  return newEntry;
};

export const updateProductionEntry = (id, updates) => {
  const data = getProductionData() || [];
  const updated = data.map(entry => 
    entry.id === id ? { ...entry, ...updates, output: Number(updates.output) } : entry
  ).sort((a, b) => a.time.localeCompare(b.time));
  setProductionData(updated);
  return updated.find(e => e.id === id);
};

export const deleteProductionEntry = (id) => {
  const data = getProductionData() || [];
  const updated = data.filter(entry => entry.id !== id);
  setProductionData(updated);
  return true;
};

// ===== PRODUCTION TARGET =====
export const getProductionTarget = () => {
  try {
    const target = localStorage.getItem(STORAGE_KEYS.PRODUCTION_TARGET);
    return target ? JSON.parse(target) : DEFAULT_DATA.productionTarget;
  } catch (error) {
    console.error('Error reading production target:', error);
    return DEFAULT_DATA.productionTarget;
  }
};

export const setProductionTarget = (target) => {
  try {
    const targetData = {
      daily: Number(target.daily) || 15000,
      hourly: Number(target.hourly) || 1875,
      unit: target.unit || 'units',
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.PRODUCTION_TARGET, JSON.stringify(targetData));
    return targetData;
  } catch (error) {
    console.error('Error saving production target:', error);
    return null;
  }
};

export const updateProductionTarget = (updates) => {
  const current = getProductionTarget();
  const updated = {
    ...current,
    ...updates,
    daily: Number(updates.daily) !== undefined ? Number(updates.daily) : current.daily,
    hourly: Number(updates.hourly) !== undefined ? Number(updates.hourly) : current.hourly,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEYS.PRODUCTION_TARGET, JSON.stringify(updated));
  return updated;
};

export const calculateTargetProgress = () => {
  const target = getProductionTarget();
  const productionData = getProductionData() || [];
  
  const currentOutput = productionData.reduce((sum, entry) => sum + (entry.output || 0), 0);
  const percentage = target.daily > 0 ? ((currentOutput / target.daily) * 100).toFixed(1) : 0;
  
  return {
    target: target.daily,
    current: currentOutput,
    percentage: parseFloat(percentage),
    remaining: target.daily - currentOutput,
    onTrack: currentOutput >= target.daily
  };
};

// ===== DEFECT DATA =====
export const getDefectData = () => getData(STORAGE_KEYS.DEFECT_DATA);
export const setDefectData = (data) => setData(STORAGE_KEYS.DEFECT_DATA, data);

// ===== DEFECT REPORTS =====
export const getDefectReports = () => getData(STORAGE_KEYS.DEFECT_REPORTS);
export const setDefectReports = (reports) => setData(STORAGE_KEYS.DEFECT_REPORTS, reports);

export const addDefectReport = (report) => {
  const reports = getDefectReports() || [];
  const newReport = {
    id: Date.now(),
    type: report.type || 'Unknown',
    qty: Number(report.qty) || 0,
    machine: report.machine || 'Line 1',
    time: report.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: report.date || new Date().toISOString().split('T')[0],
    severity: report.severity || 'Medium',
    description: report.description || '',
    createdAt: new Date().toISOString()
  };
  const updated = [newReport, ...reports];
  setDefectReports(updated);
  return newReport;
};

export const updateDefectReport = (id, updates) => {
  const reports = getDefectReports() || [];
  const updated = reports.map(report => 
    report.id === id ? { ...report, ...updates, qty: Number(updates.qty) } : report
  );
  setDefectReports(updated);
  return updated.find(r => r.id === id);
};

export const deleteDefectReport = (id) => {
  const reports = getDefectReports() || [];
  const updated = reports.filter(report => report.id !== id);
  setDefectReports(updated);
  return true;
};

export const getDefectStats = () => {
  const reports = getDefectReports() || [];
  
  const totalDefects = reports.reduce((sum, r) => sum + (r.qty || 0), 0);
  const totalReports = reports.length;
  
  const byType = reports.reduce((acc, report) => {
    acc[report.type] = (acc[report.type] || 0) + (report.qty || 0);
    return acc;
  }, {});
  
  const byMachine = reports.reduce((acc, report) => {
    acc[report.machine] = (acc[report.machine] || 0) + (report.qty || 0);
    return acc;
  }, {});
  
  const bySeverity = reports.reduce((acc, report) => {
    acc[report.severity] = (acc[report.severity] || 0) + 1;
    return acc;
  }, {});
  
  const today = new Date().toISOString().split('T')[0];
  const todayDefects = reports
    .filter(r => r.date === today)
    .reduce((sum, r) => sum + (r.qty || 0), 0);
  
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekDefects = reports
    .filter(r => new Date(r.date) >= weekAgo)
    .reduce((sum, r) => sum + (r.qty || 0), 0);
  
  return {
    totalDefects,
    totalReports,
    byType,
    byMachine,
    bySeverity,
    todayDefects,
    weekDefects,
    reports
  };
};

export const getDefectsByPeriod = (days = 7) => {
  const reports = getDefectReports() || [];
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return reports.filter(report => {
    const reportDate = new Date(report.date);
    return reportDate >= cutoffDate;
  });
};

// ===== MAINTENANCE TASKS =====
export const getMaintenanceTasks = () => getData(STORAGE_KEYS.MAINTENANCE_TASKS);
export const setMaintenanceTasks = (tasks) => setData(STORAGE_KEYS.MAINTENANCE_TASKS, tasks);

export const addMaintenanceTask = (task) => {
  const tasks = getMaintenanceTasks() || [];
  const newTask = {
    id: Date.now(),
    machine: task.machine || 'Unknown',
    type: task.type || 'Routine',
    status: task.status || 'Pending',
    priority: task.priority || 'Medium',
    scheduledDate: task.scheduledDate || new Date().toISOString().split('T')[0],
    completedDate: task.completedDate || null,
    description: task.description || '',
    createdAt: new Date().toISOString()
  };
  const updated = [...tasks, newTask];
  setMaintenanceTasks(updated);
  return newTask;
};

export const updateMaintenanceTask = (id, updates) => {
  const tasks = getMaintenanceTasks() || [];
  const updated = tasks.map(task => 
    task.id === id ? { ...task, ...updates } : task
  );
  setMaintenanceTasks(updated);
  return updated.find(t => t.id === id);
};

export const deleteMaintenanceTask = (id) => {
  const tasks = getMaintenanceTasks() || [];
  const updated = tasks.filter(task => task.id !== id);
  setMaintenanceTasks(updated);
  return true;
};

export const getMaintenanceStats = () => {
  const tasks = getMaintenanceTasks() || [];
  
  return {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'Completed').length,
    pendingTasks: tasks.filter(t => t.status === 'Pending').length,
    overdueTasks: tasks.filter(t => t.status === 'Overdue').length,
    byPriority: tasks.reduce((acc, t) => {
      acc[t.priority] = (acc[t.priority] || 0) + 1;
      return acc;
    }, {}),
    byMachine: tasks.reduce((acc, t) => {
      acc[t.machine] = (acc[t.machine] || 0) + 1;
      return acc;
    }, {}),
    tasks
  };
};

// ===== KPI STATS =====
export const getKPIStats = () => getData(STORAGE_KEYS.KPI_STATS);
export const setKPIStats = (data) => setData(STORAGE_KEYS.KPI_STATS, data);

export const calculateAndStoreKPIs = () => {
  const productionData = getProductionData() || [];
  const defectData = getDefectData() || [];
  const yieldData = getYieldData() || { input: 1000, output: 950 };
  
  const totalOutput = productionData.reduce((sum, entry) => sum + (entry.output || 0), 0);
  
  const totalDefects = defectData.reduce((sum, item) => sum + (item.value || 0), 0);
  const wasteRate = totalOutput > 0 
    ? ((totalDefects / totalOutput) * 100).toFixed(1)
    : '0.0';
  
  const targetPerHour = 1500;
  const expectedOutput = productionData.length * targetPerHour;
  const efficiency = expectedOutput > 0 ? (totalOutput / expectedOutput) * 100 : 0;
  const oeeScore = Math.min(efficiency * 0.9, 100).toFixed(1);
  
  const downtime = 14;
  
  const kpiStats = {
    oee: `${oeeScore}%`,
    output: totalOutput > 0 ? totalOutput.toLocaleString() : '0',
    waste: `${wasteRate}%`,
    downtime: `${downtime}m`
  };
  
  setKPIStats(kpiStats);
  return kpiStats;
};

export const initializeStorageWithCalculation = () => {
  initializeStorage();
  calculateAndStoreKPIs();
};

// ===== YIELD DATA =====
export const getYieldData = () => getData(STORAGE_KEYS.YIELD_DATA);
export const setYieldData = (input, output) => {
  const data = { input, output };
  setData(STORAGE_KEYS.YIELD_DATA, data);
  return data;
};

// ===== YIELD CALCULATOR (INDEPENDENT) =====
export const getYieldCalculatorData = () => getData(STORAGE_KEYS.YIELD_CALCULATOR);
export const setYieldCalculatorData = (input, output) => {
  const data = { input, output };
  setData(STORAGE_KEYS.YIELD_CALCULATOR, data);
  return data;
};

// ===== LAMINATE USAGE =====
export const getLaminateUsage = () => {
  const data = getData(STORAGE_KEYS.LAMINATE_USAGE);
  return data || DEFAULT_DATA.laminateUsage;
};

export const setLaminateUsage = (data) => setData(STORAGE_KEYS.LAMINATE_USAGE, data);

export const addLaminateUsageEntry = (entry) => {
  const currentData = getLaminateUsage();
  
  const laminateUsed = Number(entry.laminateUsed) || 0;
  const wasteGenerated = Number(entry.wasteGenerated) || 0;
  const unitCost = Number(entry.unitCost) || 2.5;
  
  const newEntry = {
    id: Date.now(),
    date: entry.date || new Date().toISOString().split('T')[0],
    shift: entry.shift || 'A',
    machine: entry.machine || '',
    laminateUsed,
    wasteGenerated,
    unitCost,
    notes: entry.notes || '',
    totalCost: laminateUsed * unitCost,
    wasteCost: wasteGenerated * unitCost,
    wastePercentage: laminateUsed > 0 
      ? ((wasteGenerated / laminateUsed) * 100).toFixed(1) 
      : 0
  };
  
  const updatedEntries = [...(currentData.entries || []), newEntry];
  
  const dailyStats = { ...currentData.dailyStats };
  if (!dailyStats[newEntry.date]) {
    dailyStats[newEntry.date] = {
      date: newEntry.date,
      totalUsed: 0,
      totalWaste: 0,
      totalCost: 0,
      wasteCost: 0,
      entryCount: 0
    };
  }
  dailyStats[newEntry.date].totalUsed += laminateUsed;
  dailyStats[newEntry.date].totalWaste += wasteGenerated;
  dailyStats[newEntry.date].totalCost += newEntry.totalCost;
  dailyStats[newEntry.date].wasteCost += newEntry.wasteCost;
  dailyStats[newEntry.date].entryCount += 1;
  dailyStats[newEntry.date].avgWastePercentage = 
    ((dailyStats[newEntry.date].totalWaste / dailyStats[newEntry.date].totalUsed) * 100).toFixed(1);
  
  const totalUsed = updatedEntries.reduce((sum, e) => sum + e.laminateUsed, 0);
  const totalWaste = updatedEntries.reduce((sum, e) => sum + e.wasteGenerated, 0);
  const totalCost = updatedEntries.reduce((sum, e) => sum + e.totalCost, 0);
  const totalWasteCost = updatedEntries.reduce((sum, e) => sum + e.wasteCost, 0);
  
  const updatedData = {
    totalUsed,
    totalWaste,
    totalCost,
    totalWasteCost,
    overallWastePercentage: totalUsed > 0 
      ? ((totalWaste / totalUsed) * 100).toFixed(1) 
      : 0,
    entries: updatedEntries,
    dailyStats
  };
  
  setLaminateUsage(updatedData);
  return updatedData;
};

export const deleteLaminateUsageEntry = (id) => {
  const currentData = getLaminateUsage();
  if (!currentData || !currentData.entries) return currentData;
  
  const entryToDelete = currentData.entries.find(e => e.id === id);
  if (!entryToDelete) return currentData;
  
  const updatedEntries = currentData.entries.filter(e => e.id !== id);
  
  const dailyStats = {};
  updatedEntries.forEach(entry => {
    if (!dailyStats[entry.date]) {
      dailyStats[entry.date] = {
        date: entry.date,
        totalUsed: 0,
        totalWaste: 0,
        totalCost: 0,
        wasteCost: 0,
        entryCount: 0
      };
    }
    dailyStats[entry.date].totalUsed += entry.laminateUsed;
    dailyStats[entry.date].totalWaste += entry.wasteGenerated;
    dailyStats[entry.date].totalCost += entry.totalCost;
    dailyStats[entry.date].wasteCost += entry.wasteCost;
    dailyStats[entry.date].entryCount += 1;
    dailyStats[entry.date].avgWastePercentage = 
      ((dailyStats[entry.date].totalWaste / dailyStats[entry.date].totalUsed) * 100).toFixed(1);
  });
  
  const totalUsed = updatedEntries.reduce((sum, e) => sum + e.laminateUsed, 0);
  const totalWaste = updatedEntries.reduce((sum, e) => sum + e.wasteGenerated, 0);
  const totalCost = updatedEntries.reduce((sum, e) => sum + e.totalCost, 0);
  const totalWasteCost = updatedEntries.reduce((sum, e) => sum + e.wasteCost, 0);
  
  const updatedData = {
    totalUsed,
    totalWaste,
    totalCost,
    totalWasteCost,
    overallWastePercentage: totalUsed > 0 
      ? ((totalWaste / totalUsed) * 100).toFixed(1) 
      : 0,
    entries: updatedEntries,
    dailyStats
  };
  
  setLaminateUsage(updatedData);
  return updatedData;
};

export const getDailyWasteData = (days = 7) => {
  const data = getLaminateUsage();
  if (!data || !data.dailyStats) return [];
  
  const dates = Object.keys(data.dailyStats).sort().slice(-days);
  
  return dates.map(date => ({
    ...data.dailyStats[date],
    wastePercentage: data.dailyStats[date].avgWastePercentage
  }));
};

export const getWasteTrend = () => {
  const dailyData = getDailyWasteData(14);
  if (dailyData.length < 2) return 'stable';
  
  const recent = dailyData.slice(-7);
  const older = dailyData.slice(-14, -7);
  
  const recentAvg = recent.reduce((sum, d) => sum + parseFloat(d.wastePercentage || 0), 0) / recent.length;
  const olderAvg = older.reduce((sum, d) => sum + parseFloat(d.wastePercentage || 0), 0) / older.length;
  
  const change = recentAvg - olderAvg;
  if (change < -1) return 'improving';
  if (change > 1) return 'worsening';
  return 'stable';
};

export const calculateLaminateEfficiency = () => {
  const usageData = getLaminateUsage();
  const yieldData = getYieldData();
  
  if (!usageData || !yieldData || yieldData.input === 0) return 0;
  const efficiency = ((yieldData.output / usageData.totalUsed) * 100);
  return isNaN(efficiency) ? 0 : efficiency.toFixed(1);
};

// ===== DOWNTIME TRACKER =====
export const getDowntimeData = () => getData(STORAGE_KEYS.DOWNTIME_DATA);
export const setDowntimeData = (data) => setData(STORAGE_KEYS.DOWNTIME_DATA, data);

export const addDowntimeIncident = (incident) => {
  const currentData = getDowntimeData() || DEFAULT_DATA.downtimeData;
  
  const newIncident = {
    id: Date.now(),
    startTime: incident.startTime || new Date().toISOString(),
    endTime: incident.endTime || null,
    duration: incident.duration || 0,
    machine: incident.machine || 'Unknown',
    reason: incident.reason || 'Unknown',
    description: incident.description || '',
    severity: incident.severity || 'Medium',
    resolved: incident.resolved || false
  };
  
  if (!newIncident.duration && newIncident.endTime) {
    const start = new Date(newIncident.startTime);
    const end = new Date(newIncident.endTime);
    newIncident.duration = Math.round((end - start) / 60000);
  }
  
  const updatedIncidents = [...(currentData.incidents || []), newIncident];
  
  const totalDowntime = updatedIncidents.reduce((sum, i) => sum + (i.duration || 0), 0);
  
  const byReason = updatedIncidents.reduce((acc, i) => {
    acc[i.reason] = (acc[i.reason] || 0) + (i.duration || 0);
    return acc;
  }, {});
  
  const byMachine = updatedIncidents.reduce((acc, i) => {
    acc[i.machine] = (acc[i.machine] || 0) + (i.duration || 0);
    return acc;
  }, {});
  
  const updatedData = {
    totalDowntime,
    incidents: updatedIncidents,
    byReason,
    byMachine
  };
  
  setDowntimeData(updatedData);
  return newIncident;
};

export const updateDowntimeIncident = (id, updates) => {
  const currentData = getDowntimeData();
  if (!currentData || !currentData.incidents) return null;
  
  const updatedIncidents = currentData.incidents.map(incident => {
    if (incident.id === id) {
      const updated = { ...incident, ...updates };
      if (updates.startTime || updates.endTime) {
        const start = new Date(updated.startTime || incident.startTime);
        const end = new Date(updated.endTime || incident.endTime);
        if (start && end) {
          updated.duration = Math.round((end - start) / 60000);
        }
      }
      return updated;
    }
    return incident;
  });
  
  const totalDowntime = updatedIncidents.reduce((sum, i) => sum + (i.duration || 0), 0);
  const byReason = updatedIncidents.reduce((acc, i) => {
    acc[i.reason] = (acc[i.reason] || 0) + (i.duration || 0);
    return acc;
  }, {});
  const byMachine = updatedIncidents.reduce((acc, i) => {
    acc[i.machine] = (acc[i.machine] || 0) + (i.duration || 0);
    return acc;
  }, {});
  
  const updatedData = {
    totalDowntime,
    incidents: updatedIncidents,
    byReason,
    byMachine
  };
  
  setDowntimeData(updatedData);
  return updatedIncidents.find(i => i.id === id);
};

export const deleteDowntimeIncident = (id) => {
  const currentData = getDowntimeData();
  if (!currentData || !currentData.incidents) return false;
  
  const updatedIncidents = currentData.incidents.filter(i => i.id !== id);
  
  const totalDowntime = updatedIncidents.reduce((sum, i) => sum + (i.duration || 0), 0);
  const byReason = updatedIncidents.reduce((acc, i) => {
    acc[i.reason] = (acc[i.reason] || 0) + (i.duration || 0);
    return acc;
  }, {});
  const byMachine = updatedIncidents.reduce((acc, i) => {
    acc[i.machine] = (acc[i.machine] || 0) + (i.duration || 0);
    return acc;
  }, {});
  
  const updatedData = {
    totalDowntime,
    incidents: updatedIncidents,
    byReason,
    byMachine
  };
  
  setDowntimeData(updatedData);
  return true;
};

// Aliases for component compatibility
export const deleteDowntimeEntry = deleteDowntimeIncident;
export const addDowntimeEntry = addDowntimeIncident;
export const updateDowntimeEntry = updateDowntimeIncident;

export const getDowntimeStats = () => {
  const data = getDowntimeData() || { incidents: [], totalDowntime: 0, byReason: {}, byMachine: {} };
  
  const totalIncidents = data.incidents?.length || 0;
  const resolvedIncidents = data.incidents?.filter(i => i.resolved).length || 0;
  const activeIncidents = totalIncidents - resolvedIncidents;
  
  const avgDowntime = totalIncidents > 0 
    ? Math.round(data.totalDowntime / totalIncidents) 
    : 0;
  
  let mostAffectedMachine = null;
  let maxDowntime = 0;
  if (data.byMachine) {
    Object.entries(data.byMachine).forEach(([machine, duration]) => {
      if (duration > maxDowntime) {
        maxDowntime = duration;
        mostAffectedMachine = machine;
      }
    });
  }
  
  let mostCommonReason = null;
  let maxReasonDuration = 0;
  if (data.byReason) {
    Object.entries(data.byReason).forEach(([reason, duration]) => {
      if (duration > maxReasonDuration) {
        maxReasonDuration = duration;
        mostCommonReason = reason;
      }
    });
  }
  
  const today = new Date().toISOString().split('T')[0];
  const todayIncidents = data.incidents?.filter(i => i.startTime?.startsWith(today)) || [];
  const todayDowntime = todayIncidents.reduce((sum, i) => sum + (i.duration || 0), 0);
  
  return {
    totalIncidents,
    resolvedIncidents,
    activeIncidents,
    totalDowntime: data.totalDowntime || 0,
    avgDowntime,
    mostAffectedMachine,
    mostCommonReason,
    byReason: data.byReason || {},
    byMachine: data.byMachine || {},
    todayDowntime,
    todayIncidents: todayIncidents.length,
    incidents: data.incidents || []
  };
};

// Get total downtime (simple helper)
export const getTotalDowntime = () => {
  const data = getDowntimeData() || { totalDowntime: 0 };
  return data.totalDowntime || 0;
};

// Get today's downtime
export const getTodayDowntime = () => {
  const data = getDowntimeData() || { incidents: [] };
  const today = new Date().toISOString().split('T')[0];
  const todayIncidents = data.incidents?.filter(i => i.startTime?.startsWith(today)) || [];
  return todayIncidents.reduce((sum, i) => sum + (i.duration || 0), 0);
};

// ===== AUTHENTICATION =====
export const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const generateUserId = () => {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

export const saveUser = (user) => {
  const users = getData(STORAGE_KEYS.USERS) || [];
  const existingIndex = users.findIndex(u => u.email === user.email);
  
  if (existingIndex >= 0) {
    users[existingIndex] = { ...users[existingIndex], ...user };
  } else {
    users.push(user);
  }
  
  setData(STORAGE_KEYS.USERS, users);
  return user;
};

export const getUserByEmail = (email) => {
  const users = getData(STORAGE_KEYS.USERS) || [];
  return users.find(u => u.email === email);
};

export const getUserById = (id) => {
  const users = getData(STORAGE_KEYS.USERS) || [];
  return users.find(u => u.id === id);
};

export const validateLogin = async (email, password) => {
  const user = getUserByEmail(email);
  if (!user) return { success: false, message: 'User not found' };
  
  const hashedPassword = await hashPassword(password);
  if (user.password !== hashedPassword) {
    return { success: false, message: 'Invalid password' };
  }
  
  const { password: _, ...userWithoutPassword } = user;
  return { success: true, user: userWithoutPassword };
};

export const registerUser = async (name, email, password) => {
  const existingUser = getUserByEmail(email);
  if (existingUser) {
    return { success: false, message: 'Email already registered' };
  }
  
  const hashedPassword = await hashPassword(password);
  const newUser = {
    id: generateUserId(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    createdAt: new Date().toISOString(),
    role: 'user',
    lastLogin: null
  };
  
  saveUser(newUser);
  const { password: _, ...userWithoutPassword } = newUser;
  return { success: true, user: userWithoutPassword };
};

export const startSession = (user) => {
  const session = {
    userId: user.id,
    email: user.email,
    token: 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16),
    loginTime: new Date().toISOString()
  };
  
  setData(STORAGE_KEYS.SESSION, session);
  setData(STORAGE_KEYS.CURRENT_USER, user);
  return session;
};

export const getCurrentSession = () => {
  const session = getData(STORAGE_KEYS.SESSION);
  const user = getData(STORAGE_KEYS.CURRENT_USER);
  if (!session || !user) return null;
  return { session, user };
};

export const endSession = () => {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const isAuthenticated = () => {
  return getCurrentSession() !== null;
};

export const updateLastLogin = (userId) => {
  const users = getData(STORAGE_KEYS.USERS) || [];
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex >= 0) {
    users[userIndex].lastLogin = new Date().toISOString();
    setData(STORAGE_KEYS.USERS, users);
  }
};

// ===== DEFAULT EXPORT =====
export default {
  initializeStorage,
  initializeStorageWithCalculation,
  clearAllData,
  getProductionData,
  setProductionData,
  addProductionEntry,
  updateProductionEntry,
  deleteProductionEntry,
  getProductionTarget,
  setProductionTarget,
  updateProductionTarget,
  calculateTargetProgress,
  getDefectData,
  setDefectData,
  getDefectReports,
  setDefectReports,
  addDefectReport,
  updateDefectReport,
  deleteDefectReport,
  getDefectStats,
  getDefectsByPeriod,
  getMaintenanceTasks,
  setMaintenanceTasks,
  addMaintenanceTask,
  updateMaintenanceTask,
  deleteMaintenanceTask,
  getMaintenanceStats,
  getKPIStats,
  setKPIStats,
  calculateAndStoreKPIs,
  getYieldData,
  setYieldData,
  getYieldCalculatorData,
  setYieldCalculatorData,
  getLaminateUsage,
  setLaminateUsage,
  addLaminateUsageEntry,
  deleteLaminateUsageEntry,
  getDailyWasteData,
  getWasteTrend,
  calculateLaminateEfficiency,
  getDowntimeData,
  setDowntimeData,
  addDowntimeIncident,
  updateDowntimeIncident,
  deleteDowntimeIncident,
  deleteDowntimeEntry,
  addDowntimeEntry,
  updateDowntimeEntry,
  getDowntimeStats,
  getTotalDowntime,        // ← ADD THIS
  getTodayDowntime, 
  hashPassword,
  generateUserId,
  saveUser,
  getUserByEmail,
  getUserById,
  validateLogin,
  registerUser,
  startSession,
  getCurrentSession,
  endSession,
  isAuthenticated,
  updateLastLogin
};