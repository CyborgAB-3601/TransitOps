"use client";
import React from 'react';

const MOCK_VEHICLES = [
  { id: 'VAN-05', model: 'Ford Transit', type: 'Van', capacity: '1,500 kg', odo: '45,200', status: 'Available' },
  { id: 'TRK-11', model: 'Volvo FH16', type: 'Truck', capacity: '15,000 kg', odo: '120,400', status: 'On Trip' },
  { id: 'VAN-08', model: 'Mercedes Sprinter', type: 'Van', capacity: '1,800 kg', odo: '38,100', status: 'In Shop' },
  { id: 'TRK-02', model: 'Scania R-Series', type: 'Truck', capacity: '14,000 kg', odo: '210,000', status: 'Retired' },
];

export default function Vehicles() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Vehicle Registry</h1>
        <button className="btn-primary">+ Add Vehicle</button>
      </div>

      <div className="card table-container">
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
            {MOCK_VEHICLES.map((v, i) => {
              const pillClass = v.status === 'Available' ? 'pill-available' 
                            : v.status === 'On Trip' ? 'pill-on-trip' 
                            : v.status === 'In Shop' ? 'pill-in-shop' : 'pill-retired';
              return (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{v.id}</td>
                  <td>{v.model}</td>
                  <td>{v.type}</td>
                  <td>{v.capacity}</td>
                  <td>{v.odo}</td>
                  <td>
                    <span className={`pill ${pillClass}`}>{v.status}</span>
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
