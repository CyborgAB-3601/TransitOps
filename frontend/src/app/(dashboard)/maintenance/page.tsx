"use client";
import React, { useEffect, useState } from 'react';

export default function Maintenance() {
  const [maintenance, setMaintenance] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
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
    fetchLogs();
    
    // Fetch live vehicles for the dropdown
    fetch('/api/vehicles')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          setVehicles(data.data);
          setSelectedVehicle(data.data[0].id);
        }
      });
  }, []);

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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', flexGrow: 1 }}>
        
        {/* Form to log new maintenance */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'fit-content' }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>New Service Record</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select Vehicle</label>
            <select value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.id} ({v.model})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Estimated Cost ($)</label>
            <input type="number" value={cost} onChange={e => setCost(e.target.value)} placeholder="0.00" style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} />
          </div>

          <button onClick={handleSubmit} disabled={submitting} className="btn-primary" style={{ marginTop: '16px', opacity: submitting ? 0.7 : 1 }}>
            {submitting ? 'Submitting...' : 'Submit Record'}
          </button>
        </div>

        {/* Maintenance History Table */}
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
