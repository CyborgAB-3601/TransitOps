"use client";
import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });

export default function Trips() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [cargoWeight, setCargoWeight] = useState(0);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');
  
  // Dropdown Data
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);

  // Geocoding & Map State
  const [sourceSuggestions, setSourceSuggestions] = useState<any[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<any[]>([]);
  const [isSearchingSource, setIsSearchingSource] = useState(false);
  const [isSearchingDest, setIsSearchingDest] = useState(false);
  const [isSourceFocused, setIsSourceFocused] = useState(false);
  const [isDestFocused, setIsDestFocused] = useState(false);
  const [markers, setMarkers] = useState<any[]>([]);
  const [estDistance, setEstDistance] = useState<string>('--');
  // Default map center set to New Delhi, India
  const [mapCenter, setMapCenter] = useState<[number, number]>([28.6139, 77.2090]);

  const sourceTimeout = useRef<NodeJS.Timeout | null>(null);
  const destTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchTrips = () => {
    fetch('/api/trips')
      .then(res => res.json())
      .then(data => {
        if (data.success) setTrips(data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTrips();

    // Fetch Vehicles and Drivers for dropdowns
    fetch('/api/vehicles').then(r => r.json()).then(d => {
      const list = Array.isArray(d) ? d : (d.data || []);
      const availableVehicles = list.filter((v: any) => v.status === 'Available');
      if (availableVehicles.length > 0) {
        setVehicles(availableVehicles);
        setSelectedVehicle(availableVehicles[0].id);
      }
    });

    fetch('/api/drivers').then(r => r.json()).then(d => {
      if (d.success && d.data.length > 0) {
        setDrivers(d.data);
        setSelectedDriver(d.data[0].name);
      }
    });
  }, []);

  useEffect(() => {
    if (markers.length === 2) {
      const [lat1, lon1] = markers[0].position;
      const [lat2, lon2] = markers[1].position;
      
      // Use OSRM for actual driving distance
      fetch(`https://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=false`)
        .then(res => res.json())
        .then(data => {
          if (data.routes && data.routes.length > 0) {
            setEstDistance((data.routes[0].distance / 1000).toFixed(1));
          }
        })
        .catch(err => {
          console.error('OSRM Failed, falling back to Haversine', err);
          // Haversine fallback (straight line * 1.3 approximation for roads)
          const R = 6371; 
          const dLat = (lat2 - lat1) * Math.PI / 180;
          const dLon = (lon2 - lon1) * Math.PI / 180;
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
                    Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          setEstDistance((R * c * 1.3).toFixed(1));
        });
    } else {
      setEstDistance('--');
    }
  }, [markers]);

  const fetchGeocode = async (query: string, isSource: boolean) => {
    if (isSource) setIsSearchingSource(true);
    else setIsSearchingDest(true);
    
    try {
      // Using Esri ArcGIS Geocoding API which has commercial-grade Google Maps level data for India
      const res = await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&singleLine=${encodeURIComponent(query)}&maxLocations=5`);
      const data = await res.json();
      
      const candidates = data.candidates || [];
      if (isSource) setSourceSuggestions(candidates);
      else setDestSuggestions(candidates);
    } catch (e) {
      console.error(e);
      if (isSource) setSourceSuggestions([]);
      else setDestSuggestions([]);
    } finally {
      if (isSource) setIsSearchingSource(false);
      else setIsSearchingDest(false);
    }
  };

  const coordinateRegex = /^[-+]?\d{1,2}(\.\d+)?,\s*[-+]?\d{1,3}(\.\d+)?$/;

  const handleSourceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSource(val);
    if (sourceTimeout.current) clearTimeout(sourceTimeout.current);
    
    if (coordinateRegex.test(val.trim())) {
      const [latStr, lonStr] = val.trim().split(',');
      setIsSearchingSource(false);
      setSourceSuggestions([{ address: `GPS Coordinates, ${parseFloat(latStr).toFixed(4)} ${parseFloat(lonStr).toFixed(4)}`, location: { x: parseFloat(lonStr), y: parseFloat(latStr) } }]);
      return;
    }

    if (val.length > 3) {
      setIsSearchingSource(true);
      sourceTimeout.current = setTimeout(() => {
        fetchGeocode(val, true);
      }, 800);
    } else {
      setSourceSuggestions([]);
      setIsSearchingSource(false);
    }
  };

  const handleDestChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDestination(val);
    if (destTimeout.current) clearTimeout(destTimeout.current);
    
    if (coordinateRegex.test(val.trim())) {
      const [latStr, lonStr] = val.trim().split(',');
      setIsSearchingDest(false);
      setDestSuggestions([{ address: `GPS Coordinates, ${parseFloat(latStr).toFixed(4)} ${parseFloat(lonStr).toFixed(4)}`, location: { x: parseFloat(lonStr), y: parseFloat(latStr) } }]);
      return;
    }

    if (val.length > 3) {
      setIsSearchingDest(true);
      destTimeout.current = setTimeout(() => {
        fetchGeocode(val, false);
      }, 800);
    } else {
      setDestSuggestions([]);
      setIsSearchingDest(false);
    }
  };

  const selectSuggestion = (item: any, isSource: boolean) => {
    const lon = item.location.x;
    const lat = item.location.y;
    const name = item.address.split(',')[0];
    
    const newMarker = { position: [lat, lon], label: name };

    if (isSource) {
      setSource(name);
      setSourceSuggestions([]);
      setMarkers([newMarker, ...markers.filter(m => m.label !== source)]);
    } else {
      setDestination(name);
      setDestSuggestions([]);
      setMarkers([...markers.filter(m => m.label !== destination), newMarker]);
    }
    setMapCenter([lat, lon]);
  };

  const handleDispatch = async () => {
    if (!source || !destination || !selectedVehicle || !selectedDriver) return alert("Please fill all fields");
    setSubmitting(true);
    try {
      const payload = {
        vehicle_license: selectedVehicle,
        driver_name: selectedDriver,
        source,
        destination,
        cargo_weight: cargoWeight,
        est_distance: estDistance
      };
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setSource('');
        setDestination('');
        setCargoWeight(0);
        setMarkers([]);
        fetchTrips();
      } else {
        alert("Error dispatching: " + data.error);
      }
    } catch (e) {
      console.error(e);
    }
    setSubmitting(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Trip Dispatcher</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Form */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>New Dispatch</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Source Location</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <svg style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" value={source} onChange={handleSourceChange} onFocus={() => setIsSourceFocused(true)} onBlur={() => setTimeout(() => setIsSourceFocused(false), 200)} placeholder="Search starting point..." style={{ padding: '12px 12px 12px 40px', width: '100%', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'white', color: 'var(--text-primary)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)', fontSize: '0.95rem' }} />
            </div>
            
            {isSourceFocused && (isSearchingSource || sourceSuggestions.length > 0 || (source.length > 3 && sourceSuggestions.length === 0 && !isSearchingSource)) && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', backgroundColor: 'white', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '8px', zIndex: 100, boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                {isSearchingSource ? (
                  <div style={{ padding: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    Searching global maps...
                  </div>
                ) : sourceSuggestions.length > 0 ? (
                  sourceSuggestions.map((s, i) => {
                    const parts = s.address.split(',');
                    const mainText = parts[0];
                    const subText = parts.slice(1).join(',').trim();
                    return (
                      <div key={i} onClick={() => selectSuggestion(s, true)} className="suggestion-row" style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: i === sourceSuggestions.length - 1 ? 'none' : '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ backgroundColor: '#f0f2f5', padding: '8px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mainText}</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subText}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No matching addresses found.</div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Destination Location</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <svg style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" value={destination} onChange={handleDestChange} onFocus={() => setIsDestFocused(true)} onBlur={() => setTimeout(() => setIsDestFocused(false), 200)} placeholder="Search destination..." style={{ padding: '12px 12px 12px 40px', width: '100%', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'white', color: 'var(--text-primary)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)', fontSize: '0.95rem' }} />
            </div>
            
            {isDestFocused && (isSearchingDest || destSuggestions.length > 0 || (destination.length > 3 && destSuggestions.length === 0 && !isSearchingDest)) && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', backgroundColor: 'white', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '8px', zIndex: 100, boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                {isSearchingDest ? (
                  <div style={{ padding: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    Searching global maps...
                  </div>
                ) : destSuggestions.length > 0 ? (
                  destSuggestions.map((s, i) => {
                    const parts = s.address.split(',');
                    const mainText = parts[0];
                    const subText = parts.slice(1).join(',').trim();
                    return (
                      <div key={i} onClick={() => selectSuggestion(s, false)} className="suggestion-row" style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: i === destSuggestions.length - 1 ? 'none' : '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ backgroundColor: '#f0f2f5', padding: '8px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mainText}</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subText}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No matching addresses found.</div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign Vehicle</label>
              <select value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.id} ({v.type})</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Assign Driver</label>
              <select value={selectedDriver} onChange={e => setSelectedDriver(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }}>
                {drivers.map((d, i) => <option key={i} value={d.name}>{d.name}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Cargo Weight (kg)</label>
            <input 
              type="number" 
              value={cargoWeight}
              onChange={(e) => setCargoWeight(Number(e.target.value))}
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(0,0,0,0.02)', color: 'var(--text-primary)' }} 
            />
          </div>

          <button onClick={handleDispatch} disabled={submitting} className="btn-primary" style={{ marginTop: '16px', opacity: submitting ? 0.5 : 1 }}>
            {submitting ? 'Dispatching...' : 'Dispatch Trip'}
          </button>
        </div>

        {/* Visualization */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
           <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Trip Visualization</h3>
           <div style={{ flex: 1, border: '1px solid rgba(0,0,0,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', textAlign: 'center', overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.9 }}>
                <Map 
                  center={mapCenter} 
                  zoom={12} 
                  markers={markers} 
                />
              </div>
           </div>
           
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9fafb', padding: '16px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Est. Distance</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-primary)' }}>{estDistance} km</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status Update</div>
                <div style={{ fontWeight: 'bold', color: 'var(--status-trip)' }}>Draft Mode</div>
              </div>
             <style>{`
              @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
          </div>
        </div>

      </div>

      {/* Recent Trips Table */}
      <div className="card table-container" style={{ position: 'relative', minHeight: '300px' }}>
        <h3 style={{ margin: 0, marginBottom: '16px', color: 'var(--text-primary)' }}>Recent Dispatches</h3>
        {loading ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            Syncing with Odoo...
          </div>
        ) : trips.length === 0 ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            No recent trips found.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Reference ID</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Route Details</th>
                <th>Est. Distance</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((t, i) => {
                const pillClass = t.status === 'Completed' ? 'pill-available' : 'pill-on-trip';
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{t.id}</td>
                    <td>{t.vehicle}</td>
                    <td>{t.driver}</td>
                    <td>{t.details}</td>
                    <td>{t.distance} km</td>
                    <td>{t.date}</td>
                    <td>
                      <span className={`pill ${pillClass}`}>{t.status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
