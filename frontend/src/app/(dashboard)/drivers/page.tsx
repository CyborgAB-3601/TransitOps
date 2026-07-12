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
  const [isEditing, setIsEditing] = useState(false);
  const [editDriver, setEditDriver] = useState({
    odoo_id: '',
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

  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 3) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 6)}`;
    }
    return cleaned;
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

  const openEditModal = () => {
    setEditDriver({
      odoo_id: selectedDriver.odoo_id,
      name: selectedDriver.name,
      license: selectedDriver.license,
      category: selectedDriver.category,
      expiry: selectedDriver.expiry,
      image_base64: ''
    });
    setIsEditing(true);
  };

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditDriver({ ...editDriver, image_base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/drivers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editDriver)
      });
      const data = await res.json();
      if (data.success) {
        setIsEditing(false);
        fetchDrivers();
        setSelectedDriver(null);
      } else {
        alert("Error updating driver: " + data.error);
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
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Drivers</h1>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }} onClick={() => setSelectedDriver(null)}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 500 }}>Driver Profile</h2>
                </div>
                <button onClick={openEditModal} title="Edit Driver" style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(0,0,0,0.1)', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', transition: 'all 0.2s ease', color: 'var(--text-primary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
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
                  <input required type="text" placeholder="MM/YYYY" maxLength={7} value={newDriver.expiry} onChange={e => setNewDriver({...newDriver, expiry: formatExpiry(e.target.value)})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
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

      {/* Edit Driver Modal */}
      {isEditing && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="card fade-in" style={{ width: '500px', padding: '32px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ margin: 0 }}>Edit Driver</h2>
            
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Full Name</label>
                  <input required type="text" value={editDriver.name} onChange={e => setEditDriver({...editDriver, name: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>License No.</label>
                  <input required type="text" value={editDriver.license} onChange={e => setEditDriver({...editDriver, license: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>License Category</label>
                  <select value={editDriver.category} onChange={e => setEditDriver({...editDriver, category: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}>
                    <option value="Heavy Rigid">Heavy Rigid</option>
                    <option value="Heavy Combination">Heavy Combination</option>
                    <option value="Light Rigid">Light Rigid</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Expiry Date</label>
                  <input required type="text" placeholder="MM/YYYY" maxLength={7} value={editDriver.expiry} onChange={e => setEditDriver({...editDriver, expiry: formatExpiry(e.target.value)})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Update Profile Photo</label>
                <div style={{ border: '2px dashed #ddd', borderRadius: '12px', padding: '24px', textAlign: 'center', backgroundColor: '#f9f9fb' }}>
                  <input type="file" accept="image/*" onChange={handleEditImageUpload} style={{ width: '100%' }} />
                  {editDriver.image_base64 && <div style={{ marginTop: '12px', color: 'var(--status-available)' }}>New image ready for upload</div>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsEditing(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: 'white', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 1 }}>
                  {submitting ? 'Updating Odoo...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
