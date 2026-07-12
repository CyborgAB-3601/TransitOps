"use client";
import React, { useEffect, useState } from 'react';

export default function Drivers() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newDriver, setNewDriver] = useState({
    name: '',
    license: '',
    category: 'Heavy Rigid',
    expiry: '',
    image_base64: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchDrivers = () => {
    setLoading(true);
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
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewDriver({ ...newDriver, image_base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDriver)
      });
      const data = await res.json();
      if (data.success) {
        setIsAdding(false);
        fetchDrivers();
      } else {
        alert("Error adding driver: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
      
      {/* Main Table Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Drivers & Safety Profiles (Live)</h1>
          <button className="btn-primary" onClick={() => setIsAdding(true)}>+ Add Driver</button>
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
                  <tr 
                    key={i}
                    onClick={() => setSelectedDriver(d)}
                    style={{ cursor: 'pointer' }}
                  >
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

      </div> {/* End Main Table Column */}

      {/* Slide-out Side Panel (In-Flow) */}
      <div 
        style={{
          width: selectedDriver ? '400px' : '0px',
          opacity: selectedDriver ? 1 : 0,
          visibility: selectedDriver ? 'visible' : 'hidden',
          transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          flexShrink: 0,
          backgroundColor: 'white',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-soft)',
          overflow: 'hidden',
          border: selectedDriver ? '1px solid rgba(0,0,0,0.05)' : 'none'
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
                    {selectedDriver.name.split(' ').map((n: string) => n[0]).join('')}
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
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{selectedDriver.status === 'On Trip' ? 'TRK-11 (Active)' : 'Unassigned'}</div>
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

              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Driver Modal */}
      {isAdding && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="card" style={{ width: '500px', padding: '32px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ margin: 0 }}>Add New Driver</h2>
            
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Full Name</label>
                  <input required type="text" placeholder="e.g. John Doe" value={newDriver.name} onChange={e => setNewDriver({...newDriver, name: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>License No.</label>
                  <input required type="text" placeholder="e.g. DL-987654" value={newDriver.license} onChange={e => setNewDriver({...newDriver, license: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>License Category</label>
                  <select value={newDriver.category} onChange={e => setNewDriver({...newDriver, category: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}>
                    <option value="Heavy Rigid">Heavy Rigid</option>
                    <option value="Heavy Combination">Heavy Combination</option>
                    <option value="Light Rigid">Light Rigid</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Expiry Date</label>
                  <input required type="text" placeholder="MM/YYYY" value={newDriver.expiry} onChange={e => setNewDriver({...newDriver, expiry: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Upload Profile Photo</label>
                <div style={{ border: '2px dashed #ddd', borderRadius: '12px', padding: '24px', textAlign: 'center', backgroundColor: '#f9f9fb' }}>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ width: '100%' }} />
                  {newDriver.image_base64 && <div style={{ marginTop: '12px', color: 'var(--status-available)' }}>Image ready for upload</div>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsAdding(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: 'white', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 1 }}>
                  {submitting ? 'Saving to Odoo...' : 'Save Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
