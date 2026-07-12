"use client";

import { usePathname } from 'next/navigation';

export default function Topbar() {
  const pathname = usePathname();
  
  // Format pathname to display title (e.g. /vehicles -> Vehicles)
  const title = pathname === '/' 
    ? 'Dashboard' 
    : pathname.substring(1).charAt(0).toUpperCase() + pathname.substring(2);

  return (
    <header style={{
      height: '64px',
      backgroundColor: 'var(--bg-dark)',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
    }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
        {title}
      </h2>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Placeholder for future topbar actions like notifications or profile dropdown */}
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: 'var(--bg-surface-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          color: 'var(--accent-primary)',
          border: '1px solid var(--accent-primary)'
        }}>
          FM
        </div>
      </div>
    </header>
  );
}
