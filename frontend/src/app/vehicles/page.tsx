"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    license_plate: '',
    model_name: 'FH16',
    type: 'Truck',
    capacity: '10,000 kg',
    odometer: '',
    image_base64: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editVehicle, setEditVehicle] = useState({
    odoo_id: '',
    license_plate: '',
    model_name: '',
    type: '',
    capacity: '',
    odometer: '',
    image_base64: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchVehicles = () => {
    setLoading(true);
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
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewVehicle({ ...newVehicle, image_base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVehicle)
      });
      const data = await res.json();
      if (data.success) {
        setIsAdding(false);
        fetchVehicles();
      } else {
        alert("Error adding vehicle: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  const openEditModal = () => {
    setEditVehicle({
      odoo_id: selectedVehicle.odoo_id,
      license_plate: selectedVehicle.id,
      model_name: selectedVehicle.model,
      type: selectedVehicle.type,
      capacity: selectedVehicle.capacity,
      odometer: selectedVehicle.odo.toString(),
      image_base64: ''
    });
    setIsEditing(true);
  };

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditVehicle({ ...editVehicle, image_base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/vehicles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editVehicle)
      });
      const data = await res.json();
      if (data.success) {
        setIsEditing(false);
        fetchVehicles();
        setSelectedVehicle(null);
      } else {
        alert("Error updating vehicle: " + data.error);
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
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Vehicle Registry (Live)</h1>
          <button className="btn-primary" onClick={() => setIsAdding(true)}>+ Add Vehicle</button>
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
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {/* Hero Image Background with Fade to White */}
            <div style={{ 
              position: 'absolute', 
              top: 0, left: 0, right: 0, 
              height: '320px', 
              zIndex: 0,
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)'
            }}>
              <img 
                src={selectedVehicle.image ? `data:image/jpeg;base64,${selectedVehicle.image}` : "/truck.png"} 
                alt="Truck" 
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} 
              />
            </div>

            {/* Scrollable Content on Top */}
            <div style={{ position: 'relative', zIndex: 10, padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }} onClick={() => setSelectedVehicle(null)}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 500 }}>Your vehicle</h2>
                </div>
                <button onClick={openEditModal} title="Edit Vehicle" className="bento-hover" style={{ marginTop: '-24px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(8px)', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', transition: 'all 0.2s ease', color: 'var(--text-primary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingLeft: '40px', marginTop: '-2px' }}>
                <div style={{ fontWeight: 600 }}>{selectedVehicle.id}</div>
                <div style={{ backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--text-secondary)', fontSize: '0.75rem', padding: '4px 12px', borderRadius: '20px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{selectedVehicle.type}</div>
              </div>

              {/* Spacer to push Bento Grid below the hero image focus */}
              <div style={{ height: '180px', flexShrink: 0 }}></div>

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

               <div className="card" style={{ gridColumn: 'span 12', padding: '16px', backgroundColor: 'var(--accent-mint)', display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}>
                 <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#004d30', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                   SC
                 </div>
                 <div style={{ flex: 1 }}>
                   <div style={{ color: 'rgba(0, 77, 48, 0.7)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Assigned Driver</div>
                   <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#004d30' }}>Sarah Connor</div>
                 </div>
                 <div style={{ textAlign: 'right' }}>
                   <div style={{ color: 'rgba(0, 77, 48, 0.7)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>License</div>
                   <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#004d30' }}>DL-847291</div>
                 </div>
               </div>

               <div className="card" style={{ gridColumn: 'span 12', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '2px' }}>Live tracking</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Status: {selectedVehicle.status}</div>
                  </div>
                  <span style={{color: 'var(--text-secondary)'}}>→</span>
               </div>

            </div>
            
            </div> {/* End Scrollable Content */}
          </div>
        )}
      </div>

      {/* Add Vehicle Modal */}
      {isAdding && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="card fade-in" style={{ width: '500px', padding: '32px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ margin: 0 }}>Add New Vehicle</h2>
            
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Registration Plate</label>
                  <input required type="text" placeholder="e.g. AB-1234" value={newVehicle.license_plate} onChange={e => setNewVehicle({...newVehicle, license_plate: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Odometer (km)</label>
                  <input required type="number" placeholder="0" value={newVehicle.odometer} onChange={e => setNewVehicle({...newVehicle, odometer: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Model</label>
                  <select value={newVehicle.model_name} onChange={e => setNewVehicle({...newVehicle, model_name: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}>
                    <option value="FH16">Volvo FH16</option>
                    <option value="Transit">Ford Transit</option>
                    <option value="Sprinter">Mercedes Sprinter</option>
                    <option value="R-Series">Scania R-Series</option>
                  </select>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Type</label>
                  <input required type="text" placeholder="Truck, Van..." value={newVehicle.type} onChange={e => setNewVehicle({...newVehicle, type: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Capacity Details</label>
                <input required type="text" placeholder="e.g. 15,000 kg" value={newVehicle.capacity} onChange={e => setNewVehicle({...newVehicle, capacity: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Upload Vehicle Photo</label>
                <div style={{ border: '2px dashed #ddd', borderRadius: '12px', padding: '24px', textAlign: 'center', backgroundColor: '#f9f9fb' }}>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ width: '100%' }} />
                  {newVehicle.image_base64 && <div style={{ marginTop: '12px', color: 'var(--status-available)' }}>Image ready for upload</div>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsAdding(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: 'white', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 1 }}>
                  {submitting ? 'Saving to Odoo...' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Vehicle Modal */}
      {isEditing && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="card fade-in" style={{ width: '500px', padding: '32px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ margin: 0 }}>Edit Vehicle</h2>
            
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Registration Plate</label>
                  <input required type="text" value={editVehicle.license_plate} onChange={e => setEditVehicle({...editVehicle, license_plate: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Odometer (km)</label>
                  <input required type="number" value={editVehicle.odometer} onChange={e => setEditVehicle({...editVehicle, odometer: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Model</label>
                  <select value={editVehicle.model_name} onChange={e => setEditVehicle({...editVehicle, model_name: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}>
                    <option value="FH16">Volvo FH16</option>
                    <option value="Transit">Ford Transit</option>
                    <option value="Sprinter">Mercedes Sprinter</option>
                    <option value="R-Series">Scania R-Series</option>
                  </select>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Type</label>
                  <input required type="text" value={editVehicle.type} onChange={e => setEditVehicle({...editVehicle, type: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Capacity Details</label>
                <input required type="text" value={editVehicle.capacity} onChange={e => setEditVehicle({...editVehicle, capacity: e.target.value})} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Upload New Photo</label>
                <div style={{ border: '2px dashed #ddd', borderRadius: '12px', padding: '24px', textAlign: 'center', backgroundColor: '#f9f9fb' }}>
                  <input type="file" accept="image/*" onChange={handleEditImageUpload} style={{ width: '100%' }} />
                  {editVehicle.image_base64 && <div style={{ marginTop: '12px', color: 'var(--status-available)' }}>New image ready for upload</div>}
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
