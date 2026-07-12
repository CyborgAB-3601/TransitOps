"use client";
import React, { useEffect, useState } from 'react';

export default function DriverDashboard() {
  const [driver, setDriver] = useState<any>(null);
  const [assignedVehicle, setAssignedVehicle] = useState<any>(null);
  const [currentTrip, setCurrentTrip] = useState<any>(null);
  const [recentTrips, setRecentTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tripActionLoading, setTripActionLoading] = useState(false);

  const fetchDashboardData = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/drivers').then(r => r.json()),
      fetch('/api/vehicles').then(r => r.json()),
      fetch('/api/trips').then(r => r.json())
    ]).then(([dData, vData, tData]) => {
      
      const drivers = dData.success ? dData.data : [];
      const vehicles = Array.isArray(vData) ? vData : (vData.data || []);
      const trips = tData.success ? tData.data : [];

      if (drivers.length > 0) {
        const storedName = localStorage.getItem('driverName');
        const myDriver = drivers.find((d: any) => d.name === storedName) || drivers[0];
        setDriver(myDriver);

        const myTrips = trips.filter((t: any) => t.driver === myDriver.name);
        setRecentTrips(myTrips.filter((t: any) => t.status === 'Completed'));

        const active = myTrips.find((t: any) => t.status === 'Active' || t.status === 'Dispatched');
        setCurrentTrip(active);

        const veh = vehicles.find((v: any) => v.assignedDriver === myDriver.name);
        setAssignedVehicle(veh || null);
      }
      setLoading(false);
    }).catch(console.error);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTripAction = async (action: 'Accept' | 'Reject' | 'Complete') => {
    if (!currentTrip) return;
    setTripActionLoading(true);
    try {
      const res = await fetch(`/api/trips/${currentTrip.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Trip ${action}ed successfully!`);
        fetchDashboardData();
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (e) {
      alert(`Failed to perform action`);
    }
    setTripActionLoading(false);
  };

  if (loading) return <div style={{ padding: '40px', color: 'var(--text-secondary)' }}>Loading Dashboard...</div>;
  if (!driver) return <div style={{ padding: '40px' }}>No driver profile found.</div>;

  const baseSalary = 15000;
  const tripBonus = recentTrips.length * 500;
  const totalSalary = baseSalary + tripBonus;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Driver Dashboard</h1>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        {/* Profile Card */}
        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img src={driver.image ? `data:image/jpeg;base64,${driver.image}` : '/avatar.png'} alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent-blue)' }} />
          <div>
            <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>{driver.name}</h2>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>License: {driver.license} • Class {driver.category}</div>
            <span className={driver.status === 'Available' ? 'pill pill-available' : 'pill pill-in-shop'}>{driver.status}</span>
          </div>
        </div>

        {/* Assigned Vehicle Card */}
        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '20px' }}>
          {assignedVehicle ? (
            <>
              <div style={{ width: '140px', height: '100px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0 }}>
                 <img src={assignedVehicle.image ? `data:image/jpeg;base64,${assignedVehicle.image}` : '/truck.png'} alt="Vehicle" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>Current Vehicle</div>
                <h2 style={{ margin: '4px 0 8px 0', color: 'var(--text-primary)' }}>{assignedVehicle.id}</h2>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{assignedVehicle.model}</div>
              </div>
            </>
          ) : (
            <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', padding: '20px' }}>No vehicle assigned.</div>
          )}
        </div>
      </div>

      {/* Current Trip & Actions */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div>
             <h3 style={{ margin: '0 0 4px 0', color: 'var(--text-primary)' }}>Current Dispatch</h3>
             <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
               {currentTrip ? `${currentTrip.source} → ${currentTrip.destination}` : 'No active dispatch.'}
             </div>
           </div>
           {currentTrip && (
             <div style={{ display: 'flex', gap: '12px' }}>
               {currentTrip.status === 'Active' ? (
                 <button 
                   onClick={() => handleTripAction('Complete')}
                   disabled={tripActionLoading}
                   style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#1d4ed8', color: 'white', fontWeight: 600, cursor: tripActionLoading ? 'not-allowed' : 'pointer', opacity: tripActionLoading ? 0.5 : 1 }}
                 >
                   Complete Trip
                 </button>
               ) : (
                 <>
                   <button 
                     onClick={() => handleTripAction('Reject')}
                     disabled={tripActionLoading}
                     style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#dc2626', fontWeight: 600, cursor: tripActionLoading ? 'not-allowed' : 'pointer', opacity: tripActionLoading ? 0.5 : 1 }}
                   >
                     Reject
                   </button>
                   <button 
                     onClick={() => handleTripAction('Accept')}
                     disabled={tripActionLoading}
                     style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#16a34a', color: 'white', fontWeight: 600, cursor: tripActionLoading ? 'not-allowed' : 'pointer', opacity: tripActionLoading ? 0.5 : 1 }}
                   >
                     Accept Trip
                   </button>
                 </>
               )}
             </div>
           )}
        </div>
        
        {currentTrip && currentTrip.sourceCoords && currentTrip.destCoords ? (
          <div style={{ width: '100%', height: '400px', backgroundColor: '#e2e8f0' }}>
            <iframe 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              src={`https://www.arcgis.com/apps/Embed/index.html?webmap=30e461b6bb4045f891ab0f952cce6bb0&extent=${Math.min(currentTrip.sourceCoords.x, currentTrip.destCoords.x) - 0.1},${Math.min(currentTrip.sourceCoords.y, currentTrip.destCoords.y) - 0.1},${Math.max(currentTrip.sourceCoords.x, currentTrip.destCoords.x) + 0.1},${Math.max(currentTrip.sourceCoords.y, currentTrip.destCoords.y) + 0.1}&zoom=true&scale=true&search=true&searchextent=true&disable_scroll=false&theme=light`}
            />
          </div>
        ) : (
          <div style={{ width: '100%', height: '200px', backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-secondary)' }}>
             {currentTrip ? 'Map unavailable for this route.' : 'Waiting for dispatch...'}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        {/* Recent Trips Table */}
        <div className="card table-container" style={{ flex: 2, minHeight: '300px' }}>
          <h3 style={{ margin: 0, marginBottom: '16px', color: 'var(--text-primary)' }}>My Recent Trips</h3>
          {recentTrips.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No completed trips yet.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Route</th>
                  <th>Vehicle</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTrips.map((t, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{t.id}</td>
                    <td>{t.source} → {t.destination}</td>
                    <td>{t.vehicle}</td>
                    <td>{t.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Salary Block */}
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: 0, marginBottom: '24px', color: 'var(--text-primary)' }}>Salary Overview</h3>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.05)', marginBottom: '16px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Base Salary</span>
            <span style={{ fontWeight: 600 }}>₹{baseSalary.toLocaleString()}</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.05)', marginBottom: '16px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Trip Bonuses ({recentTrips.length})</span>
            <span style={{ fontWeight: 600, color: '#16a34a' }}>+₹{tripBonus.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto', padding: '24px', backgroundColor: 'var(--bg-main)', borderRadius: '12px' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Total Payout</span>
            <span style={{ fontWeight: 800, fontSize: '1.4rem', color: '#1d4ed8' }}>₹{totalSalary.toLocaleString()}</span>
          </div>
        </div>
      </div>

    </div>
  );
}
