"use client";
import React, { useEffect, useState } from 'react';

export default function Maintenance() {
  const [maintenance, setMaintenance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/maintenance')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setMaintenance(data.data);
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
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Maintenance Logs (Live)</h1>
        <button className="btn-primary">+ Log Service</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        
        {/* Form to log new maintenance */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>New Service Record</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select Vehicle</label>
            <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
              <option>VAN-05</option>
              <option>TRK-11</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Service Type</label>
            <input type="text" placeholder="e.g. Brake Replacement" style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Estimated Cost ($)</label>
            <input type="number" placeholder="0.00" style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <button className="btn-primary" style={{ marginTop: '16px' }}>
            Submit Record
          </button>
        </div>

        {/* Maintenance History Table */}
        <div className="card table-container" style={{ position: 'relative', minHeight: '300px' }}>
          <h3 style={{ margin: 0, marginBottom: '16px', color: 'var(--text-primary)' }}>Recent Services</h3>
          {loading ? (
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
              Syncing with Odoo...
            </div>
          ) : maintenance.length === 0 ? (
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
              No maintenance logs found.
            </div>
          ) : (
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
                {maintenance.map((m, i) => {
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
          )}
        </div>

      </div>
    </div>
  );
}
