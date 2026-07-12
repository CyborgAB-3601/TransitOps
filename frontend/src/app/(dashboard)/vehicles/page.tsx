"use client";
import React, { useEffect, useState } from 'react';
import Image from 'next/image';

const PREVIEW_COUNT = 2;

function CollapsibleSection({
  title, count, expanded, onToggle, accentColor, bgColor, borderColor, icon, emptyMsg, items, renderItem
}: {
  title: string; count: number; expanded: boolean; onToggle: () => void;
  accentColor: string; bgColor: string; borderColor: string; icon: React.ReactNode;
  emptyMsg: string; items: any[]; renderItem: (item: any, i: number) => React.ReactNode;
}) {
  const visible = expanded ? items : items.slice(0, PREVIEW_COUNT);
  const hasMore = items.length > PREVIEW_COUNT;

  return (
    <div style={{ borderRadius: '12px', overflow: 'hidden', border: `1px solid ${borderColor}` }}>
      <button
        onClick={onToggle}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '12px 16px', backgroundColor: bgColor, border: 'none', cursor: 'pointer',
          fontWeight: 700, fontSize: '0.9rem', color: accentColor, transition: 'all 0.2s'
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {icon}{title}
          <span style={{ fontSize: '0.75rem', backgroundColor: accentColor, color: 'white', borderRadius: '100px', padding: '1px 8px' }}>{count}</span>
        </span>
        <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{expanded ? '▲ Collapse' : '▼ Expand'}</span>
      </button>

      {count === 0 ? (
        <div style={{ padding: '16px', textAlign: 'center', color: '#9ca3af', fontSize: '0.85rem', backgroundColor: 'white' }}>{emptyMsg}</div>
      ) : (
        <div style={{ backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px' }}>
          {visible.map((item, i) => renderItem(item, i))}
          {hasMore && (
            <button
              onClick={onToggle}
              style={{
                width: '100%', padding: '10px', borderRadius: '8px',
                border: `1px dashed ${borderColor}`, backgroundColor: 'transparent',
                color: accentColor, fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              {expanded ? '▲ Show less' : `▼ Show all ${count} records`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [vehicleLogs, setVehicleLogs] = useState<{maintenanceLogs: any[], challans: any[], fuelLogs: any[]}>({maintenanceLogs: [], challans: [], fuelLogs: []});
  const [logsLoading, setLogsLoading] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<Record<string, boolean>>({});
  const [drivers, setDrivers] = useState<any[]>([]);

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

  useEffect(() => {
    setRole(localStorage.getItem('userRole'));
    fetchVehicles();
    fetch('/api/drivers').then(r => r.json()).then(d => {
      if (d.success) setDrivers(d.data);
    });
  }, []);

  const fetchVehicles = () => {
    setLoading(true);
    fetch('/api/vehicles')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setVehicles(data.data);
        } else if (Array.isArray(data)) {
          setVehicles(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (selectedVehicle) {
      setLogsLoading(true);
      setExpandedSection({}); // reset expand state on new vehicle
      fetch(`/api/vehicles/${selectedVehicle.odoo_id}/logs`)
        .then(r => r.json())
        .then(d => {
          if (d.success) setVehicleLogs(d.data);
          setLogsLoading(false);
        })
        .catch(() => setLogsLoading(false));
    }
  }, [selectedVehicle]);

  const handleStateChange = async (newState: string) => {
    if (!selectedVehicle) return;
    try {
      const res = await fetch(`/api/vehicles/${selectedVehicle.odoo_id}/state`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stateName: newState })
      });
      const d = await res.json();
      if (d.success) {
        alert(`Vehicle successfully marked as ${newState} in Odoo!`);
        fetchVehicles();
        setSelectedVehicle(null);
      } else {
        alert("Error: " + d.error);
      }
    } catch (e) {
      alert("Network error");
    }
  };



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
      
      {/* Main Grid Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Vehicle Fleet</h1>
          
          {role !== 'Safety Officer' && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-primary" onClick={() => setIsAdding(true)}>+ Add Vehicle</button>
            </div>
          )}
        </div>

      <div style={{ minHeight: '300px', position: 'relative' }}>
        {loading ? (
          <div style={{ position: 'absolute', top: '100px', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            Syncing with Odoo Database...
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{ position: 'absolute', top: '100px', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            No vehicles found in Odoo.
          </div>
        ) : role === 'Safety Officer' ? (
          /* Safety Officer: Image Card Grid */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', width: '100%' }}>
            {vehicles.map((v, i) => {
              const statusStr = typeof v.status === 'string' ? v.status : 'Available';
              const pillClass = statusStr.includes('Available') ? 'pill-available' 
                            : statusStr.includes('Trip') ? 'pill-on-trip' 
                            : statusStr.includes('Maintenance') || statusStr.includes('Shop') ? 'pill-in-shop' : 'pill-retired';
              return (
                <div 
                  key={i} 
                  className="card bento-hover" 
                  onClick={() => setSelectedVehicle(v)} 
                  style={{ 
                    padding: 0, 
                    overflow: 'hidden', 
                    cursor: 'pointer', 
                    border: selectedVehicle?.id === v.id ? '2px solid var(--accent-blue)' : '1px solid rgba(0,0,0,0.05)',
                    boxShadow: selectedVehicle?.id === v.id ? '0 4px 20px rgba(0,0,0,0.1)' : 'var(--shadow-soft)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ height: '160px', width: '100%', position: 'relative', backgroundColor: '#f8fafc' }}>
                    <img src={v.image ? `data:image/jpeg;base64,${v.image}` : "/truck.png"} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                      <span className={`pill ${pillClass}`} style={{ backdropFilter: 'blur(4px)', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>{statusStr}</span>
                    </div>
                  </div>
                  <div style={{ padding: '16px' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-primary)' }}>{v.id}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>{v.model} • {v.type}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v.odo.toLocaleString()}</span> km</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{v.capacity}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Fleet Manager: Classic Information Table */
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
                {vehicles.map((v, i) => {
                  const statusStr = typeof v.status === 'string' ? v.status : 'Available';
                  const pillClass = statusStr.includes('Available') ? 'pill-available' 
                                : statusStr.includes('Trip') ? 'pill-on-trip' 
                                : statusStr.includes('Maintenance') || statusStr.includes('Shop') ? 'pill-in-shop' : 'pill-retired';
                  return (
                    <tr 
                      key={i} 
                      onClick={() => setSelectedVehicle(v)}
                      style={{ cursor: 'pointer', backgroundColor: selectedVehicle?.id === v.id ? 'rgba(99,102,241,0.04)' : 'transparent' }}
                    >
                      <td style={{ fontWeight: 600 }}>{v.id}</td>
                      <td>{v.model}</td>
                      <td>{v.type}</td>
                      <td>{v.capacity}</td>
                      <td>{v.odo.toLocaleString()}</td>
                      <td><span className={`pill ${pillClass}`}>{statusStr}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      </div> {/* End Main Grid Column */}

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
          border: selectedVehicle ? '1px solid rgba(0,0,0,0.05)' : 'none',
          position: 'sticky',
          top: '24px',
          maxHeight: 'calc(100vh - 120px)',
          overflowY: 'auto',
          alignSelf: 'flex-start'
        }}
      >
        {selectedVehicle && (
          <div style={{ display: 'flex', flexDirection: 'column' }}>

            {/* Hero Image — natural block, header floats on top */}
            <div style={{ position: 'relative', height: '220px', flexShrink: 0 }}>
              <img
                src={selectedVehicle.image ? `data:image/jpeg;base64,${selectedVehicle.image}` : '/truck.png'}
                alt="Truck"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
              />
              {/* Full-height slow fade — from text at top, white slowly reveals down */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0.04) 42%, rgba(255,255,255,0.1) 52%, rgba(255,255,255,0.22) 62%, rgba(255,255,255,0.42) 72%, rgba(255,255,255,0.65) 82%, rgba(255,255,255,0.88) 92%, rgba(255,255,255,1) 100%)'
              }} />
              {/* Header bar — top gradient for legibility */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(to bottom, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.4) 60%, rgba(255,255,255,0) 100%)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => setSelectedVehicle(null)}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  <span style={{ fontWeight: 600, fontSize: '1rem' }}>Vehicle Details</span>
                </div>
                {role !== 'Safety Officer' && (
                  <button onClick={openEditModal} title="Edit Vehicle" style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(0,0,0,0.1)', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', transition: 'all 0.2s ease', color: 'var(--text-primary)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Plate + Type row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px 0 20px' }}>
              <div style={{ fontWeight: 800, fontSize: '1.4rem' }}>{selectedVehicle.id}</div>
              <div style={{ backgroundColor: 'rgba(0,0,0,0.06)', color: 'var(--text-secondary)', fontSize: '0.72rem', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{selectedVehicle.type}</div>
            </div>

            {/* All content below image — natural flow, padded */}
            <div style={{ padding: '16px 20px 24px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {role === 'Safety Officer' ? (
                <>
                  {/* Action Buttons — Safety Officer only */}
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => handleStateChange('Maintenance')} style={{ flex: 1, backgroundColor: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', padding: '12px', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', transition: 'all 0.2s' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
                      Send to Maintenance
                    </button>
                    {selectedVehicle.status === 'Downgraded' ? (
                      <button onClick={() => handleStateChange('Available')} style={{ flex: 1, backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', transition: 'all 0.2s' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        Reinstate Vehicle
                      </button>
                    ) : (
                      <button onClick={() => handleStateChange('Downgraded')} style={{ flex: 1, backgroundColor: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca', padding: '12px', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', transition: 'all 0.2s' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                        Downgrade Vehicle
                      </button>
                    )}
                  </div>

                  {/* Collapsible History — Safety Officer only */}
                  {logsLoading ? (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '24px 0' }}>Loading logs...</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <CollapsibleSection
                        title="Challans" count={vehicleLogs.challans.length}
                        expanded={!!expandedSection['challans']}
                        onToggle={() => setExpandedSection(p => ({ ...p, challans: !p.challans }))}
                        accentColor="#b91c1c" bgColor="#fef2f2" borderColor="#fecaca"
                        icon={<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                        emptyMsg="No challans recorded." items={vehicleLogs.challans}
                        renderItem={(c: any, i: number) => (
                          <div key={`c-${i}`} style={{ padding: '12px', backgroundColor: '#fff5f5', border: '1px solid #fecaca', borderRadius: '10px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                            <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#fecaca', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#b91c1c', flexShrink: 0 }}>
                              <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            </div>
                            <div><div style={{ color: '#991b1b', fontWeight: 600, fontSize: '0.85rem' }}>{c.description}</div><div style={{ fontSize: '0.78rem', color: '#ef4444', marginTop: '2px' }}>{c.date} • ₹{c.amount.toLocaleString()}</div></div>
                          </div>
                        )}
                      />
                      <CollapsibleSection
                        title="Maintenance" count={vehicleLogs.maintenanceLogs.length}
                        expanded={!!expandedSection['maintenance']}
                        onToggle={() => setExpandedSection(p => ({ ...p, maintenance: !p.maintenance }))}
                        accentColor="#1d4ed8" bgColor="#eff6ff" borderColor="#bfdbfe"
                        icon={<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                        emptyMsg="No maintenance records." items={vehicleLogs.maintenanceLogs}
                        renderItem={(m: any, i: number) => (
                          <div key={`m-${i}`} style={{ padding: '12px', backgroundColor: '#f0f7ff', border: '1px solid #bfdbfe', borderRadius: '10px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                            <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#bfdbfe', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#1d4ed8', flexShrink: 0 }}>
                              <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                            </div>
                            <div><div style={{ color: '#1e3a8a', fontWeight: 600, fontSize: '0.85rem' }}>{m.description}</div><div style={{ fontSize: '0.78rem', color: '#3b82f6', marginTop: '2px' }}>{m.date} • ₹{m.amount.toLocaleString()}</div></div>
                          </div>
                        )}
                      />
                      <CollapsibleSection
                        title="Fuel Logs" count={vehicleLogs.fuelLogs.length}
                        expanded={!!expandedSection['fuel']}
                        onToggle={() => setExpandedSection(p => ({ ...p, fuel: !p.fuel }))}
                        accentColor="#166534" bgColor="#f0fdf4" borderColor="#bbf7d0"
                        icon={<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                        emptyMsg="No fuel logs recorded." items={vehicleLogs.fuelLogs}
                        renderItem={(f: any, i: number) => (
                          <div key={`f-${i}`} style={{ padding: '12px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                            <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#bbf7d0', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#166534', flexShrink: 0 }}>
                              <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </div>
                            <div><div style={{ color: '#14532d', fontWeight: 600, fontSize: '0.85rem' }}>{f.description}</div><div style={{ fontSize: '0.78rem', color: '#16a34a', marginTop: '2px' }}>{f.date} • ₹{f.amount.toLocaleString()}</div></div>
                          </div>
                        )}
                      />
                      {vehicleLogs.challans.length === 0 && vehicleLogs.maintenanceLogs.length === 0 && vehicleLogs.fuelLogs.length === 0 && (
                        <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px 0', fontSize: '0.88rem', backgroundColor: '#f9f9fb', borderRadius: '12px' }}>No history found for this vehicle.</div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Fleet Manager Bento Grid */}
                  <div className="bento-grid" style={{ gridAutoRows: 'auto' }}>
                    <div className="card" style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--accent-lavender)' }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>Odometer</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px', color: '#3b2f5b' }}>{selectedVehicle.odo.toLocaleString()} km</div>
                    </div>
                    <div className="card" style={{ gridColumn: 'span 6', padding: '16px', backgroundColor: 'var(--status-shop)' }}>
                      <div style={{ color: '#663300', fontSize: '0.8rem', fontWeight: 500 }}>Service Alert</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 'bold', marginTop: '4px', color: '#663300' }}>Due in 500km</div>
                    </div>
                  {/* Assigned Driver Card */}
                  {(() => {
                    const assignedDriverName = selectedVehicle.assignedDriver;
                    const assigned = drivers.find(d => d.name === assignedDriverName);
                    
                    return (
                      <div className="card" style={{ gridColumn: 'span 12', padding: '16px', backgroundColor: 'var(--accent-mint)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        {assigned ? (
                          <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#004d30', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '1rem', flexShrink: 0 }}>
                             {assigned.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                          </div>
                        ) : (
                          <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'rgba(0, 77, 48, 0.2)', color: '#004d30', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '1rem', flexShrink: 0 }}>
                             ?
                          </div>
                        )}
                        <div style={{ flex: 1 }}>
                          <div style={{ color: 'rgba(0, 77, 48, 0.7)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Assigned Driver</div>
                          <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#004d30' }}>{assigned ? assigned.name : 'Unassigned'}</div>
                        </div>
                        {assigned && (
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ color: 'rgba(0, 77, 48, 0.7)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>License • Exp: {assigned.expiry}</div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#004d30' }}>{assigned.license}</div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                    <div className="card" style={{ gridColumn: 'span 12', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '2px' }}>Live tracking</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Status: {selectedVehicle.status}</div>
                      </div>
                      <span style={{ color: 'var(--text-secondary)' }}>→</span>
                    </div>
                  </div>
                </>
              )}
            </div>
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
