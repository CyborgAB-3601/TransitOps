"use client";
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);

  // Derived Stats
  const [totalOperationalCost, setTotalOperationalCost] = useState(0);
  const [fuelSpend, setFuelSpend] = useState(0);
  const [maintSpend, setMaintSpend] = useState(0);
  const [salarySpend, setSalarySpend] = useState(0);
  const [otherSpend, setOtherSpend] = useState(0);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [vehicleLeaderboard, setVehicleLeaderboard] = useState<any[]>([]);

  // Sliding Panel State
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const MOCK_REVENUE_TOTAL = 450000; 

  useEffect(() => {
    setMounted(true);
    Promise.all([
      fetch('/api/maintenance').then(res => res.json()),
      fetch('/api/fuel').then(res => res.json()),
      fetch('/api/expenses').then(res => res.json()),
      fetch('/api/vehicles').then(res => res.json())
    ]).then(([maintData, fuelData, expData, vehicleData]) => {
      
      const allLogs = [
        ...(maintData.success ? maintData.data.filter((l: any) => !l.type.includes('Trip')) : []),
        ...(fuelData.success ? fuelData.data : []),
        ...(expData.success ? expData.data : [])
      ];
      
      setLogs(allLogs);
      if (vehicleData.success) {
        setVehicles(vehicleData.data);
      } else if (Array.isArray(vehicleData)) {
        setVehicles(vehicleData);
      }

      // Aggregations
      let fuel = 0, maint = 0, salary = 0, others = 0;
      const vehicleTotals: Record<string, number> = {};

      allLogs.forEach(log => {
        const cost = parseFloat(log.cost.replace(/[^0-9.-]+/g, '')) || 0;
        const type = log.type.toLowerCase();
        
        if (type.includes('fuel') || type.includes('petrol') || type.includes('diesel')) {
          fuel += cost;
        } else if (type.includes('salary')) {
          salary += cost;
        } else if (String(log.id).startsWith('EXP-')) {
          others += cost;
        } else {
          maint += cost;
        }

        const v = log.vehicle;
        if (!vehicleTotals[v]) vehicleTotals[v] = 0;
        vehicleTotals[v] += cost;
      });

      setFuelSpend(fuel);
      setMaintSpend(maint);
      setSalarySpend(salary);
      setOtherSpend(others);
      setTotalOperationalCost(fuel + maint + salary + others);

      const leaderboard = Object.keys(vehicleTotals)
        .map(v => ({ name: v, cost: vehicleTotals[v] }))
        .sort((a, b) => b.cost - a.cost);
      setVehicleLeaderboard(leaderboard);

      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const realDailyData = [
        { name: 'Mon', spend: 0 },
        { name: 'Tue', spend: 0 },
        { name: 'Wed', spend: 0 },
        { name: 'Thu', spend: 0 },
        { name: 'Fri', spend: 0 },
        { name: 'Sat', spend: 0 },
        { name: 'Sun', spend: 0 },
      ];

      allLogs.forEach(log => {
        const cost = parseFloat(log.cost.replace(/[^0-9.-]+/g, '')) || 0;
        if (log.date) {
           const d = new Date(log.date);
           if (!isNaN(d.getTime())) {
             const dayName = daysOfWeek[d.getDay()];
             const dayIndex = realDailyData.findIndex(x => x.name === dayName);
             if (dayIndex !== -1) {
               realDailyData[dayIndex].spend += cost;
             }
           }
        }
      });

      setDailyData(realDailyData);

      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading financial data...</div>;
  }

  const profitability = MOCK_REVENUE_TOTAL - totalOperationalCost;
  const totalCapEx = vehicles.reduce((acc, v) => acc + (v.initialCost || 0), 0);

  // --- Specific Vehicle Calculation Logic ---
  const selectedVehicleData = vehicles.find(v => selectedVehicleId?.includes(v.id));
  
  let vFuel = 0, vMaint = 0, vSalary = 0, vOthers = 0;
  if (selectedVehicleId) {
    const vLogs = logs.filter(l => l.vehicle.includes(selectedVehicleId));
    vLogs.forEach(log => {
      const cost = parseFloat(log.cost.replace(/[^0-9.-]+/g, '')) || 0;
      const type = log.type.toLowerCase();
      if (type.includes('fuel') || type.includes('petrol') || type.includes('diesel')) vFuel += cost;
      else if (type.includes('salary')) vSalary += cost;
      else if (String(log.id).startsWith('EXP-')) vOthers += cost;
      else vMaint += cost;
    });
  }

  const vOpEx = vFuel + vMaint + vSalary + vOthers;
  const vInitialCost = selectedVehicleData?.initialCost || 0;
  const vTotalInvestment = vInitialCost + vOpEx;
  const vMockRevenue = 95000; // Mock revenue per vehicle
  const vProfit = vMockRevenue - vTotalInvestment;
  const vROI = ((vProfit / vTotalInvestment) * 100).toFixed(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '32px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-primary)' }}>Financial Analytics</h1>
          <div style={{ color: 'var(--text-secondary)' }}>Review operational expenses, profitability, and cost distribution</div>
        </div>
      </div>

      {/* Top Level Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Total OpEx</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '8px' }}>₹{totalOperationalCost.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Profitability (Mock)</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: profitability >= 0 ? 'var(--status-available)' : 'var(--status-shop)', marginTop: '8px' }}>
            ₹{profitability.toLocaleString(undefined, {minimumFractionDigits: 2})}
          </div>
        </div>
        <div className="card" style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}>
          <div style={{ color: '#1e40af', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Fuel Cost</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1d4ed8', marginTop: '8px' }}>₹{fuelSpend.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
        </div>
        <div className="card" style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}>
          <div style={{ color: '#991b1b', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Maint Cost</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#b91c1c', marginTop: '8px' }}>₹{maintSpend.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
        </div>
      </div>

      {/* Chart & Breakdowns */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem' }}>Money Spent (7 Days)</h3>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>Daily aggregate of all operational expenses</div>
          </div>
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis stroke="var(--text-secondary)" tickLine={false} axisLine={false} fontSize={12} tickFormatter={(value) => `₹${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #eee', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: any) => {
                    const numVal = typeof value === 'number' ? value : 0;
                    return [`₹${numVal.toFixed(2)}`, 'Spent'];
                  }}
                />
                <Area type="monotone" dataKey="spend" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSpend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* CapEx vs OpEx Bento */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {/* CapEx */}
            <div className="card" style={{ padding: '20px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#64748b' }}></div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>CAPITAL EXP.</div>
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                ₹{totalCapEx.toLocaleString(undefined, {minimumFractionDigits: 2})}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Total Fleet Purchase Cost</div>
            </div>

            {/* OpEx */}
            <div className="card" style={{ padding: '20px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>OPERATIONAL EXP.</div>
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#b91c1c' }}>
                ₹{totalOperationalCost.toLocaleString(undefined, {minimumFractionDigits: 2})}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Total Fleet Running Costs</div>
            </div>
          </div>

          {/* Global OpEx Breakdown */}
          <div className="card" style={{ padding: '24px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <h3 style={{ margin: 0, marginBottom: '24px', color: 'var(--text-primary)', fontSize: '1.1rem' }}>OpEx Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                { label: 'Fuel & Oil', val: fuelSpend, color: '#3b82f6' },
                { label: 'Maintenance & Repairs', val: maintSpend, color: '#ef4444' },
                { label: 'Driver Salaries', val: salarySpend, color: '#8b5cf6' },
                { label: 'Tolls & Citations', val: otherSpend, color: '#f59e0b' }
              ].map(b => (
                <div key={b.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>{b.label}</span>
                    <span style={{ fontWeight: 'bold' }}>₹{b.val.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${totalOperationalCost > 0 ? (b.val / totalOperationalCost) * 100 : 0}%`, height: '100%', backgroundColor: b.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fleet Expense Per Vehicle */}
      <div className="card">
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem' }}>Fleet Expense Per Vehicle</h3>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>Click on a vehicle to view its deep financial ROI report</div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {vehicleLeaderboard.map((v, i) => (
            <div 
              key={i} 
              onClick={() => setSelectedVehicleId(v.name)}
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '16px 12px',
                borderBottom: i === vehicleLeaderboard.length - 1 ? 'none' : '1px solid rgba(0,0,0,0.05)',
                cursor: 'pointer',
                borderRadius: '8px',
                transition: 'background-color 0.2s ease',
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.02)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: i < 3 ? '#fee2e2' : '#f1f5f9', display: 'flex', justifyContent: 'center', alignItems: 'center', color: i < 3 ? '#ef4444' : '#64748b', fontWeight: 'bold', fontSize: '0.8rem' }}>
                  #{i + 1}
                </div>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div style={{ width: '200px', height: '6px', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${(v.cost / (vehicleLeaderboard[0]?.cost || 1)) * 100}%`, height: '100%', backgroundColor: i < 3 ? '#ef4444' : '#94a3b8' }} />
                </div>
                <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', width: '100px', textAlign: 'right' }}>
                  ₹{v.cost.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </span>
                <svg width="20" height="20" fill="var(--text-secondary)" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
            </div>
          ))}
          {vehicleLeaderboard.length === 0 && (
             <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px' }}>No vehicle data available.</div>
          )}
        </div>
      </div>

      {/* Sliding Vehicle Financial Side Panel via Portal */}
      {mounted && createPortal(
        <>
          <div 
            style={{
              position: 'fixed',
              top: 0,
              right: selectedVehicleId ? 0 : '-600px',
              width: '550px',
              height: '100vh',
              backgroundColor: '#f8fafc',
              boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
              transition: 'right 0.4s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.4s',
              zIndex: 2000,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              visibility: selectedVehicleId ? 'visible' : 'hidden'
            }}
          >
            {selectedVehicleId && (
              <>
                {/* Panel Header */}
                <div style={{ padding: '24px', borderBottom: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'white', position: 'sticky', top: 0, zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    {selectedVehicleData?.image ? (
                      <img src={`data:image/jpeg;base64,${selectedVehicleData.image}`} alt="Vehicle" style={{ width: '80px', height: '80px', borderRadius: '16px', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '80px', height: '80px', borderRadius: '16px', backgroundColor: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🚐</div>
                    )}
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{selectedVehicleId}</h2>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>{selectedVehicleData?.model || 'Generic Model'} • {selectedVehicleData?.type || 'Standard'}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedVehicleId(null)}
                    style={{ background: 'rgba(0,0,0,0.05)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'}
                  >
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>

                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  
                  {/* ROI Block */}
                  <div style={{ backgroundColor: '#0f172a', borderRadius: '24px', padding: '32px', color: 'white', boxShadow: '0 10px 30px rgba(15, 23, 42, 0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>Vehicle ROI</div>
                        <div style={{ fontSize: '3.5rem', fontWeight: 800, marginTop: '8px', letterSpacing: '-2px' }}>{vROI}%</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Net Profit/Loss</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '8px', color: vProfit >= 0 ? '#4ade80' : '#f87171' }}>
                          {vProfit >= 0 ? '+' : ''}₹{vProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </div>
                      </div>
                    </div>
                    <div style={{ width: '100%', height: '1px', backgroundColor: 'rgba(255,255,255,0.1)', margin: '24px 0' }}></div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                      *ROI calculated by comparing Mock Generated Revenue (₹{vMockRevenue.toLocaleString()}) against Capital Exp + Operational Exp.
                    </div>
                  </div>

                  {/* CapEx vs OpEx Bento */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    
                    {/* CapEx */}
                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#64748b' }}></div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>CAPITAL EXP.</div>
                      </div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        ₹{vInitialCost.toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Initial Purchase Cost</div>
                    </div>

                    {/* OpEx */}
                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>OPERATIONAL EXP.</div>
                      </div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#b91c1c' }}>
                        ₹{vOpEx.toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Total running costs</div>
                    </div>
                  </div>

                  {/* OpEx Breakdown */}
                  <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                    <h3 style={{ margin: 0, marginBottom: '20px', fontSize: '1.1rem' }}>OpEx Breakdown</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {[
                        { label: 'Fuel & Oil', val: vFuel, color: '#3b82f6' },
                        { label: 'Maintenance & Repairs', val: vMaint, color: '#ef4444' },
                        { label: 'Driver Salaries', val: vSalary, color: '#8b5cf6' },
                        { label: 'Tolls & Citations', val: vOthers, color: '#f59e0b' }
                      ].map(b => (
                        <div key={b.label}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>{b.label}</span>
                            <span style={{ fontWeight: 'bold' }}>₹{b.val.toFixed(2)}</span>
                          </div>
                          <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${vOpEx > 0 ? (b.val / vOpEx) * 100 : 0}%`, height: '100%', backgroundColor: b.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </>
            )}
          </div>

          {/* Overlay */}
          {selectedVehicleId && (
            <div 
              onClick={() => setSelectedVehicleId(null)}
              style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1999, cursor: 'pointer', opacity: 1, transition: 'opacity 0.3s' }} 
            />
          )}
        </>,
        document.body
      )}

    </div>
  );
}
