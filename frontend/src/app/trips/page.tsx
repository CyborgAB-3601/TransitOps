"use client";
import React, { useState } from 'react';

export default function Trips() {
  const [cargoWeight, setCargoWeight] = useState(0);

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
            <input type="text" placeholder="e.g. Warehouse A" style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Destination Location</label>
            <input type="text" placeholder="e.g. Distribution Center" style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign Vehicle</label>
              <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>
                <option>VAN-05 (Available)</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign Driver</label>
              <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>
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
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} 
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
           <div style={{ flex: 1, border: '1px dashed var(--border-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', padding: '24px', textAlign: 'center' }}>
              Map and route path will render here when a source and destination are selected.
           </div>
           
           <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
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
    </div>
  );
}
