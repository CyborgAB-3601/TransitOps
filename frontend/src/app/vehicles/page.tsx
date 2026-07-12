"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/vehicles')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setVehicles(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
      
      {/* Main Table Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Vehicle Registry (Live)</h1>
          <button className="btn-primary">+ Add Vehicle</button>
        </div>

      <div className="card table-container" style={{ minHeight: '300px', position: 'relative' }}>
        {loading ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            Syncing with Odoo Database...
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            No vehicles found in Odoo.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Registration</th>
                <th>Model</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Odometer (km)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v, i) => {
                const statusStr = typeof v.status === 'string' ? v.status : 'Available';
                const pillClass = statusStr.includes('Available') ? 'pill-available' 
                              : statusStr.includes('Trip') ? 'pill-on-trip' 
                              : statusStr.includes('Shop') ? 'pill-in-shop' : 'pill-retired';
                return (
                  <tr 
                    key={i} 
                    onClick={() => setSelectedVehicle(v)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ fontWeight: 600 }}>{v.id}</td>
                    <td>{v.model}</td>
                    <td>{v.type}</td>
                    <td>{v.capacity}</td>
                    <td>{v.odo.toLocaleString()}</td>
                    <td>
                      <span className={`pill ${pillClass}`}>{statusStr}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      </div> {/* End Main Table Column */}

      {/* Slide-out Side Panel (In-Flow) */}
      <div 
        style={{
          width: selectedVehicle ? '400px' : '0px',
          opacity: selectedVehicle ? 1 : 0,
          visibility: selectedVehicle ? 'visible' : 'hidden',
          transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          flexShrink: 0,
          backgroundColor: 'white',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-soft)',
          overflow: 'hidden',
          border: selectedVehicle ? '1px solid rgba(0,0,0,0.05)' : 'none'
        }}
      >
        {selectedVehicle && (
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px', cursor: 'pointer' }} onClick={() => setSelectedVehicle(null)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 500 }}>Your vehicle</h2>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', paddingLeft: '40px' }}>
              <div style={{ fontWeight: 600 }}>{selectedVehicle.id}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{selectedVehicle.type}</div>
            </div>

            {/* Hero Image (Contained properly) */}
            <div style={{ width: '100%', height: '220px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '24px' }}>
              <img src="/truck.png" alt="Truck" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.1))' }} />
            </div>

            {/* Proper Bento Grid */}
            <div className="bento-grid" style={{ gridAutoRows: 'auto' }}>
               
               <div className="card" style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--accent-lavender)' }}>
                 <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Odometer</div>
                 <div style={{ fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px', color: '#3b2f5b' }}>
                   {selectedVehicle.odo.toLocaleString()} km
                 </div>
               </div>
               
               <div className="card" style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--status-shop)' }}>
                 <div style={{ color: '#663300', fontSize: '0.8rem', fontWeight: 500 }}>Service Alert</div>
                 <div style={{ fontSize: '0.95rem', fontWeight: 'bold', marginTop: '4px', color: '#663300' }}>
                   Due in 500km
                 </div>
               </div>

               <div className="card" style={{ gridColumn: 'span 12', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '2px' }}>Live tracking</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Status: {selectedVehicle.status}</div>
                  </div>
                  <span style={{color: 'var(--text-secondary)'}}>→</span>
               </div>

               <div className="card" style={{ gridColumn: 'span 12', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '2px' }}>Assigned Driver</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>View driver profile</div>
                  </div>
                  <span style={{color: 'var(--text-secondary)'}}>→</span>
               </div>

            </div>

          </div>
        )}
      </div>

    </div>
  );
}
