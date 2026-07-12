"use client";
import React, { useEffect, useState } from 'react';

export default function SafetyDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [selectedDriver, setSelectedDriver] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editDriver, setEditDriver] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  const fetchSafetyData = () => {
    fetch('/api/safety')
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setData(res.data);
          if (selectedDriver) {
            const updatedDriver = res.data.drivers.find((d: any) => d.id === selectedDriver.id);
            if (updatedDriver) setSelectedDriver(updatedDriver);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchSafetyData();
  }, []);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/drivers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editDriver, suspended: editDriver.suspended ?? selectedDriver?.suspended })
      });
      const resData = await res.json();
      if (resData.success) {
        setIsEditing(false);
        fetchSafetyData();
      } else {
        alert("Error updating driver: " + resData.error);
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  const handleSuspendToggle = async (driver: any) => {
    if (!confirm(`Are you sure you want to ${driver.suspended ? 'reinstate' : 'suspend'} ${driver.name}?`)) return;
    try {
      const res = await fetch('/api/drivers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          odoo_id: driver.id, 
          name: driver.name, 
          license: driver.license, 
          category: driver.category, 
          expiry: driver.expiry,
          suspended: !driver.suspended 
        })
      });
      const resData = await res.json();
      if (resData.success) {
        fetchSafetyData();
      } else {
        alert("Error updating driver status: " + resData.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditDriver({ ...editDriver, image_base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>Loading safety data from Odoo...</div>;
  }

  if (!data) {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Failed to load safety data.</div>;
  }

  // Safety Score Color
  let scoreColor = '#4ade80';
  if (data.safetyScore < 80) scoreColor = '#f59e0b';
  if (data.safetyScore < 50) scoreColor = '#ef4444';

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
      
      {/* Main Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '32px', minWidth: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-primary)' }}>Safety Officer Dashboard</h1>
          <div style={{ color: 'var(--text-secondary)' }}>Monitor fleet compliance, challans, and driver validity</div>
        </div>
      </div>

      {/* Hero Metric & Top Level Bento */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        
        {/* Main Safety Score */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px 24px', backgroundColor: '#0f172a', color: 'white', border: 'none' }}>
          <div style={{ fontSize: '0.9rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Fleet Safety Score</div>
          <div style={{ fontSize: '4.5rem', fontWeight: 800, color: scoreColor, lineHeight: 1 }}>{data.safetyScore}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.6, marginTop: '16px', textAlign: 'center' }}>
            Score drops by 10 per active challan and 5 per expired license.
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Vehicles in Maintenance */}
          <div className="card" style={{ backgroundColor: '#fff7ed', border: '1px solid #ffedd5' }}>
            <div style={{ color: '#c2410c', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Vehicles in Maintenance</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#9a3412', marginTop: '8px' }}>{data.vehiclesInMaint}</div>
            <div style={{ fontSize: '0.85rem', color: '#ea580c', marginTop: '4px' }}>Needs immediate safety check</div>
          </div>
          
          {/* Total Challans */}
          <div className="card" style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}>
            <div style={{ color: '#991b1b', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Active Challans</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#b91c1c', marginTop: '8px' }}>{data.challanCount}</div>
            <div style={{ fontSize: '0.85rem', color: '#ef4444', marginTop: '4px' }}>Requires resolution</div>
          </div>
          
          {/* Compliance Rate */}
          <div className="card" style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce3', gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <div>
                  <div style={{ color: '#166534', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Driver Compliance Rate</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#15803d', marginTop: '8px' }}>{data.complianceRate}%</div>
               </div>
               <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#22c55e', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                 <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </div>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: '#dcfce3', borderRadius: '4px', marginTop: '16px', overflow: 'hidden' }}>
              <div style={{ width: `${data.complianceRate}%`, height: '100%', backgroundColor: '#22c55e' }} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Compliance Table */}
        <div className="card">
          <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem' }}>Driver License Compliance</h3>
          </div>
          
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '12px', fontWeight: 500, fontSize: '0.9rem' }}>Driver Name</th>
                <th style={{ padding: '12px', fontWeight: 500, fontSize: '0.9rem' }}>DL Number</th>
                <th style={{ padding: '12px', fontWeight: 500, fontSize: '0.9rem' }}>Expiry Date</th>
                <th style={{ padding: '12px', fontWeight: 500, fontSize: '0.9rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.drivers.length > 0 ? data.drivers.map((d: any, i: number) => (
                <tr key={i} onClick={() => setSelectedDriver(d)} style={{ borderBottom: '1px solid rgba(0,0,0,0.02)', cursor: 'pointer' }}>
                  <td style={{ padding: '16px 12px', fontWeight: 500 }}>{d.name}</td>
                  <td style={{ padding: '16px 12px', color: 'var(--text-secondary)' }}>{d.license}</td>
                  <td style={{ padding: '16px 12px', color: 'var(--text-secondary)' }}>{d.expiry}</td>
                  <td style={{ padding: '16px 12px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '100px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      backgroundColor: d.status === 'Valid' ? '#dcfce3' : d.status === 'Expired' ? '#fecaca' : d.status === 'Expiring Soon' ? '#fef08a' : '#f1f5f9',
                      color: d.status === 'Valid' ? '#166534' : d.status === 'Expired' ? '#991b1b' : d.status === 'Expiring Soon' ? '#854d0e' : '#64748b'
                    }}>
                      {d.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>No drivers found in Odoo. Add a driver in the Fleet Manager page.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Recent Challans List */}
        <div className="card" style={{ height: 'fit-content' }}>
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem' }}>Recent Challans</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {data.recentChallans.length > 0 ? data.recentChallans.map((c: any, i: number) => (
              <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', paddingBottom: '16px', borderBottom: i === data.recentChallans.length - 1 ? 'none' : '1px solid rgba(0,0,0,0.05)' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#fee2e2', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ef4444', flexShrink: 0 }}>
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.description}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{c.vehicle} • ₹{c.amount}</div>
                </div>
              </div>
            )) : (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '24px 0' }}>
                No active challans. Perfect record!
              </div>
            )}
          </div>
        </div>

      </div> {/* End Main Column */}

      {/* Slide-out Side Panel (Fixed Sidebar) */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          right: selectedDriver ? 0 : '-420px',
          width: '400px',
          height: '100vh',
          zIndex: 1000,
          transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          backgroundColor: 'white',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          borderLeft: '1px solid rgba(0,0,0,0.05)'
        }}
      >
        {selectedDriver && (
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {/* Scrollable Content */}
            <div style={{ position: 'relative', zIndex: 10, padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', cursor: 'pointer' }} onClick={() => setSelectedDriver(null)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 500 }}>Driver Profile</h2>
              </div>

              {/* Profile Image Bento */}
              <div className="card" style={{ backgroundColor: 'var(--accent-mint)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 16px', marginBottom: '24px' }}>
                {selectedDriver.image ? (
                  <img src={`data:image/jpeg;base64,${selectedDriver.image}`} alt={selectedDriver.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', marginBottom: '16px', boxShadow: '0 8px 16px rgba(0,77,48,0.2)' }} />
                ) : (
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#004d30', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '16px', boxShadow: '0 8px 16px rgba(0,77,48,0.2)' }}>
                    {selectedDriver.name.split(' ').map((n: string) => n[0]).join('').substring(0,2)}
                  </div>
                )}
                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#004d30' }}>{selectedDriver.name}</div>
                <div style={{ color: 'rgba(0, 77, 48, 0.8)', fontSize: '0.95rem', marginTop: '8px', fontWeight: 500 }}>License: {selectedDriver.license}</div>
                <div style={{ color: 'rgba(0, 77, 48, 0.8)', fontSize: '0.95rem', fontWeight: 500 }}>Expires: {selectedDriver.expiry}</div>
              </div>

              {/* Details Bento Grid */}
              <div className="bento-grid" style={{ gridAutoRows: 'auto' }}>
                 
                 <div className="card" style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--accent-lavender)' }}>
                   <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Total Distance</div>
                   <div style={{ fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px', color: '#3b2f5b' }}>
                     {(Math.floor(Math.random() * 50) + 12)},{Math.floor(Math.random() * 900) + 100} km
                   </div>
                 </div>
                 
                 <div className="card" style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--bg-card)', border: '1px solid #eaeaea' }}>
                   <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Safety Score</div>
                   <div style={{ fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px', color: selectedDriver.score >= 90 ? 'var(--status-available)' : selectedDriver.score >= 70 ? 'var(--status-trip)' : 'var(--status-shop)' }}>
                     {selectedDriver.score} / 100
                   </div>
                 </div>

                 <div className="card" style={{ gridColumn: 'span 12', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-card)', border: '1px solid #eaeaea' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '2px' }}>Current Assignment</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{selectedDriver.assignment ? `${selectedDriver.assignment} (Active)` : 'Unassigned'}</div>
                    </div>
                    <span style={{color: 'var(--text-secondary)'}}>→</span>
                 </div>
                 
                 <div className="card" style={{ gridColumn: 'span 12', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-card)', border: '1px solid #eaeaea' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '2px' }}>Driving History</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>View past trips</div>
                    </div>
                    <span style={{color: 'var(--text-secondary)'}}>→</span>
                 </div>

                 <div style={{ gridColumn: 'span 12', display: 'flex', gap: '12px', marginTop: '12px' }}>
                    <button 
                      className="btn-secondary" 
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => {
                        setEditDriver({
                          odoo_id: selectedDriver.id,
                          name: selectedDriver.name,
                          license: selectedDriver.license,
                          category: selectedDriver.category,
                          expiry: selectedDriver.expiry,
                          suspended: selectedDriver.suspended
                        });
                        setIsEditing(true);
                      }}
                    >
                      Edit Details
                    </button>
                    <button 
                      className="btn-secondary" 
                      style={{ flex: 1, justifyContent: 'center', color: selectedDriver.suspended ? '#166534' : '#dc2626', borderColor: selectedDriver.suspended ? '#166534' : '#dc2626', backgroundColor: selectedDriver.suspended ? '#f0fdf4' : '#fef2f2' }}
                      onClick={() => handleSuspendToggle(selectedDriver)}
                    >
                      {selectedDriver.suspended ? 'Reinstate Driver' : 'Suspend Driver'}
                    </button>
                 </div>

              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Driver Modal */}
      {isEditing && (
        <div className="modal-overlay" onClick={() => !submitting && setIsEditing(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ width: '450px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Edit Driver</h2>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => !submitting && setIsEditing(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="input-field" value={editDriver.name || ''} onChange={e => setEditDriver({...editDriver, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>License Number</label>
                <input type="text" className="input-field" value={editDriver.license || ''} onChange={e => setEditDriver({...editDriver, license: e.target.value})} required />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select className="input-field" value={editDriver.category || ''} onChange={e => setEditDriver({...editDriver, category: e.target.value})}>
                    <option value="Standard">Standard</option>
                    <option value="Heavy">Heavy</option>
                    <option value="Hazmat">Hazmat</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Expiry Date</label>
                  <input type="text" className="input-field" placeholder="MM/YYYY" value={editDriver.expiry || ''} onChange={e => {
                    const val = e.target.value;
                    const cleaned = val.replace(/\D/g, '');
                    let formatted = cleaned;
                    if (cleaned.length >= 3) formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 6);
                    setEditDriver({...editDriver, expiry: formatted});
                  }} maxLength={7} />
                </div>
              </div>
              <div className="form-group">
                <label>Profile Image</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'block', padding: '8px 0' }} />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: '16px', padding: '12px' }} disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}
