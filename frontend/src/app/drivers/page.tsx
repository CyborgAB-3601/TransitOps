"use client";
import React, { useEffect, useState } from 'react';

export default function Drivers() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/drivers')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setDrivers(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Drivers & Safety Profiles (Live)</h1>
        <button className="btn-primary">+ Add Driver</button>
      </div>

      <div className="card table-container" style={{ minHeight: '300px', position: 'relative' }}>
        {loading ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            Syncing with Odoo Database...
          </div>
        ) : drivers.length === 0 ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            No drivers found in Odoo.
          </div>
        ) : (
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
              {drivers.map((d, i) => {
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
        )}
      </div>
    </div>
  );
}
