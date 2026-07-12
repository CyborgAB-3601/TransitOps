"use client";
import React, { useEffect, useState } from 'react';

export default function Maintenance() {
  const [maintenance, setMaintenance] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [role, setRole] = useState<string | null>(null);
  
  // Form State
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [category, setCategory] = useState('service');
  const [cost, setCost] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLogs = () => {
    fetch('/api/maintenance')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setMaintenance(data.data.filter((s: any) => !s.type.includes('Trip')));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    setRole(localStorage.getItem('userRole') || 'Fleet Manager');
    fetchLogs();
    
    fetch('/api/vehicles')
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : (data.data || []);
        if (list.length > 0) {
          setVehicles(list);
          setSelectedVehicle(list[0].id);
        }
      });
  }, []);

  const handleReinstate = async (vehicle: any) => {
    if (!confirm(`Mark ${vehicle.id} as repaired and available?`)) return;
    try {
      const res = await fetch(`/api/vehicles/${vehicle.odoo_id}/state`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stateName: 'Available' })
      });
      const data = await res.json();
      if (data.success) {
        // Refresh vehicles
        const vRes = await fetch('/api/vehicles');
        const vData = await vRes.json();
        if (vData.success) setVehicles(vData.data);
      } else {
        alert("Error reinstating vehicle: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async () => {
    if (!selectedVehicle || !serviceType || !cost) {
      alert('Please fill out all fields.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle_license: selectedVehicle,
          type: serviceType,
          cost: cost,
          category: category
        })
      });
      const data = await res.json();
      if (data.success) {
        setServiceType('');
        setCost('');
        fetchLogs();
      } else {
        alert(data.error || 'Failed to submit maintenance log.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred.');
    }
    setSubmitting(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%', paddingBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Maintenance Logs (Live)</h1>
      </div>

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        
        {role === 'Safety Officer' ? (
          <div style={{ flex: 1 }}>
            {vehicles.filter(v => v.status === 'Maintenance').length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                No vehicles are currently in maintenance.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {vehicles.filter(v => v.status === 'Maintenance').map((v, i) => {
                  const activeLog = maintenance.find(m => m.vehicle === v.id && m.status === 'Active');
                  const reason = activeLog ? activeLog.type : 'Scheduled Maintenance';
                  return (
                  <div key={i} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{v.id}</div>
                      <span className="pill pill-in-shop">{v.status}</span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{v.model} • {v.type}</div>
                    
                    <div style={{ padding: '12px', backgroundColor: '#fff7ed', border: '1px solid #ffedd5', borderRadius: '8px', color: '#9a3412', fontSize: '0.85rem', fontWeight: 500 }}>
                      <span style={{ fontWeight: 700 }}>Reason:</span> {reason}
                    </div>
                    
                    <button 
                      className="btn-primary" 
                      style={{ marginTop: 'auto', padding: '12px', width: '100%', backgroundColor: '#166534', color: 'white', border: 'none' }}
                      onClick={() => handleReinstate(v)}
                    >
                      Complete
                    </button>
                  </div>
                )})}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Submit Maintenance Record (Fleet Manager) */}
            <div className="card" style={{ flex: 1, minWidth: '300px' }}>
              <h3 style={{ margin: 0, marginBottom: '24px', color: 'var(--text-primary)' }}>Log Maintenance</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select Vehicle</label>
                <select value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
                  {vehicles.map((v, i) => (
                    <option key={i} value={v.id}>{v.id} - {v.model}</option>
                  ))}
                </select>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
              <option value="service">Maintenance / Service</option>
              <option value="contract">Leasing / Contract</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Description</label>
            <input type="text" value={serviceType} onChange={e => setServiceType(e.target.value)} placeholder={category === 'service' ? "e.g. Brake Replacement" : "e.g. 12-Month Lease"} style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Estimated Cost (₹)</label>
            <input type="number" value={cost} onChange={e => setCost(e.target.value)} placeholder="0.00" style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <button onClick={handleSubmit} disabled={submitting} className="btn-primary" style={{ marginTop: '16px', opacity: submitting ? 0.7 : 1 }}>
            {submitting ? 'Submitting...' : 'Submit Record'}
          </button>
        </div>
        </>
        )}

        {/* Maintenance History Table - Shared by both roles */}
        <div className="card table-container" style={{ position: 'relative', minHeight: '300px', flexGrow: 2, overflowY: 'auto' }}>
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
                  <th>Action</th>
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
                      <td>
                        {m.status === 'Active' && (() => {
                          const vehicleObj = vehicles.find(v => m.vehicle.includes(v.id));
                          return vehicleObj ? (
                            <button 
                              onClick={() => {
                                handleReinstate(vehicleObj).then(() => fetchLogs());
                              }} 
                              className="btn-primary" 
                              style={{ padding: '6px 12px', fontSize: '0.75rem', backgroundColor: '#166534', color: 'white', border: 'none' }}
                            >
                              Complete
                            </button>
                          ) : <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>N/A</span>;
                        })()}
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
