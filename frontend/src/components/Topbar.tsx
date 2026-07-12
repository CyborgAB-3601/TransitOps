"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Topbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [role, setRole] = useState('Manager');
  const [name, setName] = useState('S.Abhinav');
  const router = useRouter();

  React.useEffect(() => {
    const savedRole = localStorage.getItem('userRole') || 'Fleet Manager';
    setRole(savedRole);
    if (savedRole === 'Driver') {
      setName(localStorage.getItem('driverName') || 'S.Abhinav');
    } else {
      setName('S.Abhinav');
    }
  }, []);

  const handleLogout = () => {
    router.push('/login');
  };

  return (
    <header className="card" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1000 }}>
      <div style={{ position: 'relative', width: '300px' }}>
        <input 
          type="text" 
          placeholder="Search vehicles, drivers, trips..." 
          style={{
            width: '100%',
            padding: '10px 16px',
            paddingLeft: '40px',
            borderRadius: '12px',
            border: 'none',
            background: 'rgba(0,0,0,0.03)',
            fontSize: '0.9rem'
          }}
        />
        <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fill: 'var(--text-secondary)' }} width="16" height="16" viewBox="0 0 24 24">
          <path d="M10 2a8 8 0 015.293 13.707l5 5a1 1 0 01-1.414 1.414l-5-5A8 8 0 1110 2zm0 2a6 6 0 100 12A6 6 0 0010 4z" />
        </svg>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{ position: 'relative', cursor: 'pointer' }}>
          <svg width="24" height="24" fill="var(--text-secondary)" viewBox="0 0 24 24">
            <path d="M12 2a7 7 0 00-7 7v4.5l-2 3.5v1h18v-1l-2-3.5V9a7 7 0 00-7-7zm0 19a3 3 0 002.83-2H9.17A3 3 0 0012 21z" />
          </svg>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '8px', height: '8px', backgroundColor: 'var(--accent-mint)', borderRadius: '50%', border: '2px solid white' }}></div>
        </div>
        
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', position: 'relative' }}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{role}</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#002c66', fontWeight: 'bold' }}>
            {name.substring(0, 2).toUpperCase()}
          </div>

          {/* Logout Dropdown Menu */}
          {isMenuOpen && (
            <div className="fade-in" style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              border: '1px solid #eee',
              padding: '8px',
              zIndex: 100,
              minWidth: '150px'
            }}>
              <button 
                onClick={handleLogout}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: 'none',
                  backgroundColor: '#fee2e2',
                  color: '#b91c1c',
                  borderRadius: '6px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fecaca'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
