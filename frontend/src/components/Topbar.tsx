"use client";
import React from 'react';

export default function Topbar() {
  return (
    <header className="card" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Alex Fleet</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Manager</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#002c66', fontWeight: 'bold' }}>
            AF
          </div>
        </div>
      </div>
    </header>
  );
}
