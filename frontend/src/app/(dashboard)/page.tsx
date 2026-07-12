"use client";
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });


const WEEKLY_TRIPS = [
  { day: 'Mon', trips: 12 },
  { day: 'Tue', trips: 19 },
  { day: 'Wed', trips: 15 },
  { day: 'Thu', trips: 22 },
  { day: 'Fri', trips: 28 },
  { day: 'Sat', trips: 10 },
  { day: 'Sun', trips: 5 },
];

export default function Dashboard() {
  const [stats, setStats] = useState<any>({ vehicles: 0, drivers: 0, activeTrips: 0, nonOperational: 0, weeklyTrips: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.data);
        }
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      <div className="bento-grid">
        
        {/* Main Status Card (Large) */}
        <div className="card" style={{ gridColumn: 'span 8', gridRow: 'span 2', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: 'var(--accent-lavender)' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '2rem', color: '#3b2f5b' }}>Fleet is running smoothly.</h2>
            <p style={{ color: 'rgba(59, 47, 91, 0.7)', marginTop: '8px', fontSize: '1.1rem' }}>
              You have {loading ? '...' : stats.activeTrips} vehicles in active transit right now. No critical alerts.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
             <button className="btn-primary" style={{ backgroundColor: '#3b2f5b', color: 'white' }}>View Active Trips</button>
             <button className="btn-primary" style={{ backgroundColor: 'rgba(255,255,255,0.4)', color: '#3b2f5b', boxShadow: 'none' }}>Dispatch New</button>
          </div>
        </div>

        <div className="card" style={{ gridColumn: 'span 4', gridRow: 'span 1', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Vehicles Not Operational</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
              {loading ? '...' : `${stats.nonOperational || 0}/${stats.vehicles || 0}`}
            </div>
          </div>
        </div>

        {/* Small KPI 2 */}
        <div className="card" style={{ gridColumn: 'span 4', gridRow: 'span 1', backgroundColor: 'var(--accent-mint)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ color: '#004d30', fontSize: '0.9rem', fontWeight: 500 }}>Registered Drivers</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#004d30' }}>{loading ? '...' : stats.drivers}</div>
        </div>

        {/* Chart Card */}
        <div className="card" style={{ gridColumn: 'span 6', gridRow: 'span 2', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
             <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Weekly Trips</h3>
          </div>
          <div style={{ flex: 1, minHeight: '150px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyTrips || WEEKLY_TRIPS}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-soft)' }} />
                <Bar dataKey="trips" fill="var(--text-primary)" radius={[4, 4, 4, 4]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action/Map Card */}
        <div className="card" style={{ gridColumn: 'span 6', gridRow: 'span 2', position: 'relative', overflow: 'hidden', padding: 0 }}>
          <div style={{ padding: '24px', zIndex: 1, position: 'relative' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Live Tracking</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '4px 0 16px' }}>3 vehicles nearing destination.</p>
          </div>
          {/* Real Leaflet Map */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.8, borderRadius: 'var(--radius-lg)' }}>
            <Map 
              center={[37.7749, -122.4194]} 
              zoom={13} 
              markers={[
                { position: [37.7749, -122.4194], label: 'TRK-11 (Active)' },
                { position: [37.7849, -122.4094], label: 'VAN-05 (Idle)' }
              ]} 
            />
          </div>
        </div>

      </div>

    </div>
  );
}
