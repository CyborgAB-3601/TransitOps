"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';

export default function Expenses() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [expandedSection, setExpandedSection] = useState<'fuel' | 'maint' | 'salary' | 'others' | null>(null);
  
  // Fuel Modal State
  const [isAddingFuel, setIsAddingFuel] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newFuel, setNewFuel] = useState({ vehicle_license: '', cost: '', liters: '' });
  const [newExpense, setNewExpense] = useState({ vehicle_license: '', type: 'Toll', cost: '' });

  const fetchLogs = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/vehicles').then(res => res.json()),
      fetch('/api/maintenance').then(res => res.json()),
      fetch('/api/fuel').then(res => res.json()),
      fetch('/api/expenses').then(res => res.json())
    ]).then(([vehData, maintData, fuelData, expData]) => {
      const vehList = Array.isArray(vehData) ? vehData : (vehData.data || []);
      setVehicles(vehList);
      if (vehList.length > 0) {
         setNewFuel(prev => ({ ...prev, vehicle_license: vehList[0].id }));
         setNewExpense(prev => ({ ...prev, vehicle_license: vehList[0].id }));
      }
      
      const allLogs = [
        ...(maintData.success ? maintData.data.filter((l: any) => !l.type.includes('Trip')) : []),
        ...(fuelData.success ? fuelData.data : []),
        ...(expData.success ? expData.data : [])
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setLogs(allLogs);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleAddFuel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/fuel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFuel)
      });
      const data = await res.json();
      if (data.success) {
        setIsAddingFuel(false);
        setNewFuel({ vehicle_license: vehicles.length > 0 ? vehicles[0].id : '', cost: '', liters: '' });
        fetchLogs();
      } else {
        alert("Error logging fuel: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExpense)
      });
      const data = await res.json();
      if (data.success) {
        setIsAddingExpense(false);
        setNewExpense({ ...newExpense, cost: '' });
        fetchLogs();
      } else {
        alert("Error logging expense: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  // Fleet Aggregation Logic
  const isFuel = (type: string) => type.toLowerCase().includes('fuel') || type.toLowerCase().includes('petrol') || type.toLowerCase().includes('diesel');
  
  const fleetFuelSpend = logs.filter(l => isFuel(l.type)).reduce((acc, l) => acc + parseFloat(l.cost.replace(/[\$₹]/g, '')), 0);
  const fleetMaintSpend = logs.filter(l => !isFuel(l.type)).reduce((acc, l) => acc + parseFloat(l.cost.replace(/[\$₹]/g, '')), 0);

  // Mocking past 6 days + today's real spend for the CSS Graph
  const graphData = [
    { day: 'Mon', amount: fleetFuelSpend * 0.4 },
    { day: 'Tue', amount: fleetFuelSpend * 0.7 },
    { day: 'Wed', amount: fleetFuelSpend * 0.2 },
    { day: 'Thu', amount: fleetFuelSpend * 0.9 },
    { day: 'Fri', amount: fleetFuelSpend * 0.5 },
    { day: 'Sat', amount: fleetFuelSpend * 0.3 },
    { day: 'Sun', amount: fleetFuelSpend } // Today
  ];
  const maxGraph = Math.max(...graphData.map(d => d.amount), 1);

  // Vehicle Specific Aggregation
  const getVehicleFuelStats = (licensePlate: string) => {
    const vLogs = logs.filter(l => l.vehicle.includes(licensePlate) && isFuel(l.type));
    const total = vLogs.reduce((acc, l) => acc + parseFloat(l.cost.replace(/[\$₹]/g, '')), 0);
    const estLiters = vLogs.reduce((acc, l) => acc + (parseFloat(l.cost.replace(/[\$₹]/g, '')) / 1.5), 0).toFixed(1);
    return { total, estLiters, count: vLogs.length, all: vLogs, recent: vLogs.slice(0, 3) };
  };

  const getVehicleMaintStats = (licensePlate: string) => {
    const vLogs = logs.filter(l => l.vehicle.includes(licensePlate) && String(l.id).startsWith('MNT-'));
    const total = vLogs.reduce((sum, l) => sum + parseFloat(l.cost.replace(/[\$₹]/g, '')), 0);
    return { total, count: vLogs.length, recent: vLogs.slice(0, 3), all: vLogs };
  };

  const getVehicleOtherStats = (licensePlate: string) => {
    const vLogs = logs.filter(l => l.vehicle.includes(licensePlate) && String(l.id).startsWith('EXP-'));
    const total = vLogs.reduce((sum, l) => sum + parseFloat(l.cost.replace(/[\$₹]/g, '')), 0);
    return { total, count: vLogs.length, recent: vLogs.slice(0, 3), all: vLogs };
  };

  const getVehicleSalaryStats = (licensePlate: string) => {
    const vLogs = logs.filter(l => l.vehicle.includes(licensePlate) && l.type.toLowerCase().includes('salary'));
    const total = vLogs.reduce((acc, l) => acc + parseFloat(l.cost.replace(/[\$₹]/g, '')), 0);
    return { total, count: vLogs.length, recent: vLogs.slice(0, 3), all: vLogs };
  };

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', height: '100%' }}>
      
      {/* Main Content Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0, paddingBottom: '32px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-primary)' }}>Expenses & Logistics</h1>
            <div style={{ color: 'var(--text-secondary)' }}>Live financial overview of the fleet</div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-secondary" onClick={() => setIsAddingExpense(true)} style={{ backgroundColor: 'white', color: 'var(--text-primary)', border: '1px solid #ddd' }}>+ Log Expense</button>
            <button className="btn-primary" onClick={() => setIsAddingFuel(true)}>+ Log Fuel</button>
          </div>
        </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Syncing with Odoo...</div>
      ) : (
        <>
          {/* Top Section: Fleet Fuel Spend Graph */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Total Fleet Fuel Spend</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '4px' }}>
                  ₹{fleetFuelSpend.toFixed(2)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', height: '120px', paddingBottom: '10px' }}>
                {graphData.map((d, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <div style={{ 
                      width: '32px', 
                      height: `${(d.amount / maxGraph) * 100}px`, 
                      backgroundColor: i === 6 ? 'var(--primary)' : 'rgba(0,0,0,0.1)', 
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 1s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}></div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: i === 6 ? 'bold' : 'normal' }}>{d.day}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle Section: Vehicle List */}
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)', marginTop: '8px' }}>Vehicles</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {vehicles.map((v, i) => {
              const fuelStats = getVehicleFuelStats(v.id);
              return (
                <div key={i} className="card bento-hover" onClick={() => { setSelectedVehicle(v); setExpandedSection(null); }} style={{ cursor: 'pointer', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                     <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--bg-main)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {v.id.substring(0,2)}
                     </div>
                     <div>
                       <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--text-primary)' }}>{v.id}</div>
                       <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{v.model}</div>
                     </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                     <div style={{ textAlign: 'right' }}>
                       <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Fuel</div>
                       <div style={{ fontWeight: 'bold', color: '#1d4ed8', fontSize: '1.1rem', marginTop: '2px' }}>₹{fuelStats.total.toFixed(2)}</div>
                     </div>
                     <div style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>→</div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      </div> {/* End Main Content Column */}

      {/* Slide-out Side Panel (In-Flow) */}
      <div style={{
        width: selectedVehicle ? '400px' : '0px',
        opacity: selectedVehicle ? 1 : 0,
        visibility: selectedVehicle ? 'visible' : 'hidden',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        flexShrink: 0,
        backgroundColor: 'white',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-soft)',
        overflow: 'hidden',
        border: selectedVehicle ? '1px solid rgba(0,0,0,0.05)' : 'none',
        display: 'flex', flexDirection: 'column'
      }}>
        {selectedVehicle && (() => {
          return (
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', paddingBottom: '24px' }}>
              {/* Panel Header */}
              <div style={{ position: 'relative', height: '200px', backgroundColor: 'var(--primary)' }}>
                {selectedVehicle.image && (
                  <Image src={`data:image/jpeg;base64,${selectedVehicle.image}`} alt={selectedVehicle.id} fill style={{ objectFit: 'cover' }} />
                )}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(248,250,252,1))' }}></div>
                
                <button onClick={() => { setSelectedVehicle(null); setExpandedSection(null); }} style={{ position: 'absolute', top: '24px', right: '24px', background: 'white', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50 }}>
                  ✕
                </button>
              </div>

              <div style={{ position: 'relative', zIndex: 10, padding: '0 24px', display: 'flex', flexDirection: 'column', flex: 1, marginTop: '24px' }}>
                
                {/* Vehicle Title Box */}
                {!expandedSection && (
                  <div style={{ marginBottom: '24px', paddingLeft: '4px' }}>
                    <h2 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-primary)' }}>{selectedVehicle.id}</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '4px', fontWeight: 500 }}>{selectedVehicle.model}</div>
                  </div>
                )}
                
                {expandedSection ? (
                  <div className="card fade-in" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%', marginBottom: '24px' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', cursor: 'pointer' }} onClick={() => setExpandedSection(null)}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-main)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-secondary)' }}>
                           ←
                        </div>
                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                          {expandedSection === 'fuel' ? 'All Fuel Records' : expandedSection === 'maint' ? 'All Maintenance Records' : expandedSection === 'others' ? 'Other Expenses History' : 'All Salary Records'}
                        </h3>
                     </div>
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                       {(expandedSection === 'fuel' ? getVehicleFuelStats(selectedVehicle.id).all : 
                         expandedSection === 'maint' ? getVehicleMaintStats(selectedVehicle.id).all :
                         expandedSection === 'others' ? getVehicleOtherStats(selectedVehicle.id).all :
                         getVehicleSalaryStats(selectedVehicle.id).all).length === 0 ? (
                          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px 0' }}>No history available.</div>
                       ) : (
                         (expandedSection === 'fuel' ? getVehicleFuelStats(selectedVehicle.id).all : 
                          expandedSection === 'maint' ? getVehicleMaintStats(selectedVehicle.id).all : 
                          expandedSection === 'others' ? getVehicleOtherStats(selectedVehicle.id).all :
                          getVehicleSalaryStats(selectedVehicle.id).all).map((log: any, i: number) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{log.type}</span>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{log.date}</span>
                            </div>
                            <span style={{ fontWeight: 'bold', fontSize: '1.05rem', color: expandedSection === 'fuel' ? '#1d4ed8' : '#b91c1c' }}>{log.cost}</span>
                          </div>
                       )))}
                     </div>
                  </div>
                ) : (
                  <div className="bento-grid fade-in" style={{ gridAutoRows: 'auto' }}>
                  
                  {/* Fuel Box */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('fuel')} style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'rgba(59, 130, 246, 0.1)', cursor: 'pointer' }}>
                    <div style={{ color: 'rgba(30, 58, 138, 0.7)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Fuel</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', marginTop: '8px', color: '#1e3a8a' }}>
                      ₹{getVehicleFuelStats(selectedVehicle.id).total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </div>
                  </div>
                  
                  {/* Maint Box */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('maint')} style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--status-retired)', cursor: 'pointer' }}>
                    <div style={{ color: 'rgba(153, 27, 27, 0.8)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Expense</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', marginTop: '8px', color: '#7f1d1d' }}>
                      ₹{getVehicleMaintStats(selectedVehicle.id).total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </div>
                  </div>

                  {/* Others Box */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('others')} style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--status-in-shop)', cursor: 'pointer' }}>
                    <div style={{ color: '#8a4d0f', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Other Expenses</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', marginTop: '8px', color: '#8a4d0f' }}>
                      ₹{getVehicleOtherStats(selectedVehicle.id).total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </div>
                  </div>

                  {/* Salary Box */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('salary')} style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--accent-lavender)', cursor: 'pointer' }}>
                    <div style={{ color: 'rgba(59, 47, 91, 0.8)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Driver Salary</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', marginTop: '8px', color: '#3b2f5b' }}>
                      ₹{getVehicleSalaryStats(selectedVehicle.id).total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </div>
                  </div>

                  {/* Fuel History Bento */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('fuel')} style={{ gridColumn: 'span 12', padding: '20px', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Fuel History</h3>
                      <span style={{ color: 'var(--text-secondary)' }}>→</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {getVehicleFuelStats(selectedVehicle.id).recent.length > 0 ? getVehicleFuelStats(selectedVehicle.id).recent.map((log: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: i === 2 ? 'none' : '1px solid rgba(0,0,0,0.05)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{log.type}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{log.date}</span>
                          </div>
                          <span style={{ fontWeight: 'bold', color: '#1d4ed8' }}>{log.cost}</span>
                        </div>
                      )) : (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No fuel records found.</div>
                      )}
                    </div>
                  </div>

                  {/* Maintenance History Bento */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('maint')} style={{ gridColumn: 'span 12', padding: '20px', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Maintenance History</h3>
                      <span style={{ color: 'var(--text-secondary)' }}>→</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {getVehicleMaintStats(selectedVehicle.id).recent.length > 0 ? getVehicleMaintStats(selectedVehicle.id).recent.map((log: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: i === 2 ? 'none' : '1px solid rgba(0,0,0,0.05)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{log.type}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{log.date}</span>
                          </div>
                          <span style={{ fontWeight: 'bold', color: '#b91c1c' }}>{log.cost}</span>
                        </div>
                      )) : (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No maintenance records found.</div>
                      )}
                    </div>
                  </div>

                  {/* Other Expenses History Bento */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('others')} style={{ gridColumn: 'span 12', padding: '20px', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Other Expenses</h3>
                      <span style={{ color: 'var(--text-secondary)' }}>→</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {getVehicleOtherStats(selectedVehicle.id).recent.length > 0 ? getVehicleOtherStats(selectedVehicle.id).recent.map((log: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: i === 2 ? 'none' : '1px solid rgba(0,0,0,0.05)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{log.type}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{log.date}</span>
                          </div>
                          <span style={{ fontWeight: 'bold', color: '#8a4d0f' }}>{log.cost}</span>
                        </div>
                      )) : (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No expenses found.</div>
                      )}
                    </div>
                  </div>

                  {/* Driver Salary History Bento */}
                  <div className="card bento-hover" onClick={() => setExpandedSection('salary')} style={{ gridColumn: 'span 12', padding: '20px', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Driver Salary</h3>
                      <span style={{ color: 'var(--text-secondary)' }}>→</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {getVehicleSalaryStats(selectedVehicle.id).recent.length > 0 ? getVehicleSalaryStats(selectedVehicle.id).recent.map((log: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: i === 2 ? 'none' : '1px solid rgba(0,0,0,0.05)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{log.type}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{log.date}</span>
                          </div>
                          <span style={{ fontWeight: 'bold', color: '#3b2f5b' }}>{log.cost}</span>
                        </div>
                      )) : (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No salary records found.</div>
                      )}
                    </div>
                  </div>

                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Add Fuel Modal */}
      {isAddingFuel && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="card" style={{ width: '400px', padding: '32px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ margin: 0 }}>Log Fuel Fill</h2>
            
            <form onSubmit={handleAddFuel} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Select Vehicle</label>
                <select value={newFuel.vehicle_license} onChange={e => setNewFuel({...newFuel, vehicle_license: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.id} ({v.model})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Amount (Liters)</label>
                  <input required type="number" step="0.01" placeholder="0.00" value={newFuel.liters} onChange={e => setNewFuel({...newFuel, liters: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Total Cost (₹)</label>
                  <input required type="number" step="0.01" placeholder="0.00" value={newFuel.cost} onChange={e => setNewFuel({...newFuel, cost: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsAddingFuel(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: 'white', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 1 }}>
                  {submitting ? 'Saving...' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {isAddingExpense && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="card fade-in" style={{ width: '450px', padding: '32px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>Log Expense</h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Record tolls, challans, and parking fees</div>
            </div>
            
            <form onSubmit={handleExpenseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Select Vehicle</label>
                <select 
                  required 
                  value={newExpense.vehicle_license} 
                  onChange={e => setNewExpense({...newExpense, vehicle_license: e.target.value})} 
                  style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9f9fb' }}
                >
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.id} - {v.model}</option>
                  ))}
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Expense Category</label>
                  <select 
                    required 
                    value={newExpense.type} 
                    onChange={e => setNewExpense({...newExpense, type: e.target.value})} 
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                  >
                    <option value="Toll">Toll Fee</option>
                    <option value="Challan">Challan / Fine</option>
                    <option value="Parking">Parking Fee</option>
                    <option value="Other">Other Expense</option>
                  </select>
                </div>
                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Total Cost (₹)</label>
                  <input 
                    required 
                    type="number" 
                    step="0.01"
                    placeholder="e.g. 15.00" 
                    value={newExpense.cost} 
                    onChange={e => setNewExpense({...newExpense, cost: e.target.value})} 
                    style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} 
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsAddingExpense(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: 'white', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 1 }}>
                  {submitting ? 'Saving...' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
