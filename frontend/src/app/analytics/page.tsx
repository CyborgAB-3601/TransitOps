"use client";
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ROI_DATA = [
  { name: 'VAN-05', roi: 12 },
  { name: 'TRK-11', roi: 18 },
  { name: 'VAN-08', roi: -5 },
  { name: 'TRK-02', roi: 22 },
];

export default function Analytics() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Reports & Analytics</h1>
        <button className="btn-primary" style={{ backgroundColor: 'var(--bg-surface-light)', color: 'var(--text-primary)' }}>Export CSV</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Operational Cost</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--status-shop)' }}>$12,450.00</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Average Fuel Efficiency</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--status-available)' }}>8.4 km/L</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Overall Fleet ROI</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--status-available)' }}>+ 14.2%</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* ROI Chart */}
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text-primary)' }}>Vehicle ROI Analysis (%)</h3>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ROI_DATA}>
                <XAxis dataKey="name" stroke="var(--text-secondary)" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-secondary)" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-surface-light)' }}
                  contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                />
                <Bar dataKey="roi" radius={[4, 4, 0, 0]}>
                  {ROI_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.roi >= 0 ? 'var(--status-available)' : 'var(--status-shop)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Breakdown */}
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text-primary)' }}>Cost Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Fuel Expenses</span>
                <span style={{ fontWeight: 'bold' }}>$8,200</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface-light)', borderRadius: '4px' }}>
                <div style={{ width: '65%', height: '100%', backgroundColor: 'var(--accent-primary)', borderRadius: '4px' }} />
              </div>
            </div>
            
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Maintenance</span>
                <span style={{ fontWeight: 'bold' }}>$3,150</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface-light)', borderRadius: '4px' }}>
                <div style={{ width: '25%', height: '100%', backgroundColor: 'var(--status-shop)', borderRadius: '4px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tolls & Other</span>
                <span style={{ fontWeight: 'bold' }}>$1,100</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface-light)', borderRadius: '4px' }}>
                <div style={{ width: '10%', height: '100%', backgroundColor: 'var(--text-secondary)', borderRadius: '4px' }} />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
