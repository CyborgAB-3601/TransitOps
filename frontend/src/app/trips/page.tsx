"use client";
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });


export default function Trips() {
  const [cargoWeight, setCargoWeight] = useState(0);
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/trips')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setTrips(data.data);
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
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Trip Dispatcher</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Form */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>New Dispatch</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Source Location</label>
            <input type="text" placeholder="e.g. Warehouse A" style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Destination Location</label>
            <input type="text" placeholder="e.g. Distribution Center" style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign Vehicle</label>
              <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
                <option>VAN-05 (Available)</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign Driver</label>
              <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
                <option>Alex Johnson (Available)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Cargo Weight (kg)</label>
            <input 
              type="number" 
              value={cargoWeight}
              onChange={(e) => setCargoWeight(Number(e.target.value))}
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} 
            />
            {cargoWeight > 1500 && (
              <span style={{ color: 'var(--status-shop)', fontSize: '0.8rem', marginTop: '4px' }}>
                ⚠️ Warning: Exceeds vehicle max capacity (1500 kg)
              </span>
            )}
          </div>

          <button className="btn-primary" style={{ marginTop: '16px', opacity: cargoWeight > 1500 ? 0.5 : 1 }}>
            Dispatch Trip
          </button>
        </div>

        {/* Visualization */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
           <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Trip Visualization</h3>
           <div style={{ flex: 1, border: '1px solid rgba(0,0,0,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', textAlign: 'center', overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.9 }}>
                <Map 
                  center={[37.7749, -122.4194]} 
                  zoom={12} 
                  markers={[
                    { position: [37.7749, -122.4194], label: 'Warehouse A' },
                    { position: [37.8049, -122.4294], label: 'Distribution Center' }
                  ]} 
                />
              </div>
           </div>
           
           <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.05)' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Est. Distance</div>
                <div style={{ fontWeight: 'bold' }}>-- km</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status Update</div>
                <div style={{ fontWeight: 'bold', color: 'var(--status-trip)' }}>Draft Mode</div>
              </div>
           </div>
        </div>

      </div>

      {/* Recent Trips Table */}
      <div className="card table-container" style={{ position: 'relative', minHeight: '300px' }}>
        <h3 style={{ margin: 0, marginBottom: '16px', color: 'var(--text-primary)' }}>Recent Dispatches</h3>
        {loading ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            Syncing with Odoo...
          </div>
        ) : trips.length === 0 ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            No recent trips found.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Vehicle</th>
                <th>Route Details</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((t, i) => {
                const pillClass = t.status === 'Completed' ? 'pill-available' : 'pill-on-trip';
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{t.id}</td>
                    <td>{t.vehicle}</td>
                    <td>{t.details}</td>
                    <td>{t.date}</td>
                    <td>
                      <span className={`pill ${pillClass}`}>{t.status}</span>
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
