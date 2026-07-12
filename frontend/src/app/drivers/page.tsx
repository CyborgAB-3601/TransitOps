"use client";
import React from 'react';

const MOCK_DRIVERS = [
  { name: 'Alex Johnson', license: 'DL-847291', category: 'Heavy Rigid', expiry: '12/2028', score: 98, status: 'Available' },
  { name: 'Sarah Connor', license: 'DL-192837', category: 'Light Rigid', expiry: '05/2026', score: 92, status: 'On Trip' },
  { name: 'Michael Smith', license: 'DL-554433', category: 'Heavy Articulated', expiry: '01/2025', score: 85, status: 'Off Duty' },
  { name: 'David Lee', license: 'DL-990088', category: 'Medium Rigid', expiry: '08/2024', score: 60, status: 'Suspended' },
];

export default function Drivers() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Drivers & Safety Profiles</h1>
        <button className="btn-primary">+ Add Driver</button>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>License No.</th>
              <th>Category</th>
              <th>Expiry Date</th>
              <th>Safety Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_DRIVERS.map((d, i) => {
              const pillClass = d.status === 'Available' ? 'pill-available' 
                            : d.status === 'On Trip' ? 'pill-on-trip' 
                            : d.status === 'Suspended' ? 'pill-in-shop' : 'pill-retired';
              const scoreColor = d.score >= 90 ? 'var(--status-available)' : d.score >= 70 ? 'var(--status-trip)' : 'var(--status-shop)';
              return (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{d.name}</td>
                  <td>{d.license}</td>
                  <td>{d.category}</td>
                  <td>{d.expiry}</td>
                  <td style={{ color: scoreColor, fontWeight: 'bold' }}>{d.score} / 100</td>
                  <td>
                    <span className={`pill ${pillClass}`}>{d.status}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
