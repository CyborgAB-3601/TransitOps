"use client";
import React from 'react';

const MOCK_MAINTENANCE = [
  { id: 'MNT-1029', vehicle: 'VAN-08', date: '2026-07-10', type: 'Engine Repair', cost: '$1,200', status: 'Active' },
  { id: 'MNT-1028', vehicle: 'TRK-02', date: '2026-07-05', type: 'Oil Change', cost: '$150', status: 'Completed' },
  { id: 'MNT-1027', vehicle: 'VAN-05', date: '2026-06-20', type: 'Tire Replacement', cost: '$400', status: 'Completed' },
];

export default function Maintenance() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Maintenance Logs</h1>
        <button className="btn-primary">+ Log Service</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        
        {/* Form to log new maintenance */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>New Service Record</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select Vehicle</label>
            <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>
              <option>VAN-05</option>
              <option>TRK-11</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Service Type</label>
            <input type="text" placeholder="e.g. Brake Replacement" style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Estimated Cost ($)</label>
            <input type="number" placeholder="0.00" style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} />
          </div>

          <button className="btn-primary" style={{ marginTop: '16px' }}>
            Submit Record
          </button>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
            * Submitting this record will automatically move the vehicle status to "In Shop".
          </p>
        </div>

        {/* Maintenance History Table */}
        <div className="card table-container">
          <h3 style={{ margin: 0, marginBottom: '16px', color: 'var(--text-primary)' }}>Recent Services</h3>
          <table>
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Vehicle</th>
                <th>Date</th>
                <th>Service Type</th>
                <th>Cost</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_MAINTENANCE.map((m, i) => {
                const pillClass = m.status === 'Completed' ? 'pill-available' : 'pill-in-shop';
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{m.id}</td>
                    <td>{m.vehicle}</td>
                    <td>{m.date}</td>
                    <td>{m.type}</td>
                    <td>{m.cost}</td>
                    <td>
                      <span className={`pill ${pillClass}`}>{m.status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
