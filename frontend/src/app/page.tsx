"use client";
import React from 'react';
import { MdDirectionsCar, MdBuild, MdRoute, MdPerson } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const KPIData = [
  { title: 'Total Vehicles', value: 45, icon: <MdDirectionsCar />, color: '#3b82f6' },
  { title: 'On Trip', value: 12, icon: <MdRoute />, color: '#f59e0b' },
  { title: 'In Shop', value: 3, icon: <MdBuild />, color: '#ef4444' },
  { title: 'Drivers On Duty', value: 18, icon: <MdPerson />, color: '#22c55e' },
];

const chartData = [
  { name: 'Mon', trips: 14 },
  { name: 'Tue', trips: 22 },
  { name: 'Wed', trips: 18 },
  { name: 'Thu', trips: 26 },
  { name: 'Fri', trips: 30 },
  { name: 'Sat', trips: 10 },
  { name: 'Sun', trips: 5 },
];

export default function Dashboard() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        {KPIData.map((kpi, idx) => (
          <div key={idx} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              backgroundColor: `${kpi.color}22`,
              color: kpi.color,
              padding: '16px',
              borderRadius: '12px',
              fontSize: '24px',
              display: 'flex'
            }}>
              {kpi.icon}
            </div>
            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '4px' }}>
                {kpi.title}
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>
                {kpi.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Chart */}
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text-secondary)' }}>Weekly Trips</h3>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="var(--text-secondary)" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-surface-light)' }}
                  contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                />
                <Bar dataKey="trips" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="var(--accent-primary)" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text-secondary)' }}>Recent Activity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { text: 'Trip T-102 dispatched to Austin', time: '10 mins ago', type: 'dispatch' },
              { text: 'Van-05 moved to In Shop', time: '1 hr ago', type: 'maintenance' },
              { text: 'Trip T-099 completed', time: '2 hrs ago', type: 'complete' },
              { text: 'Fuel logged for Truck-11', time: '3 hrs ago', type: 'fuel' },
            ].map((act, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: act.type === 'dispatch' ? 'var(--status-trip)' : act.type === 'maintenance' ? 'var(--status-shop)' : act.type === 'complete' ? 'var(--status-available)' : 'var(--text-secondary)',
                  marginTop: '6px'
                }} />
                <div>
                  <div style={{ fontSize: '0.9rem' }}>{act.text}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
