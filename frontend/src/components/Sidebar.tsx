"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Sidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setRole(localStorage.getItem('userRole') || 'Fleet Manager');
  }, []);

    let displayLinks = [
      { name: 'Dashboard', href: '/' },
      { name: 'Vehicles', href: '/vehicles' },
      { name: 'Drivers', href: '/drivers' },
      { name: 'Trips', href: '/trips' },
      { name: 'Maintenance', href: '/maintenance' },
      { name: 'Fuel & Expenses', href: '/expenses' },
      { name: 'Analytics', href: '/analytics' },
      { name: 'Safety', href: '/safety' }
    ];

    if (role === 'Safety Officer') {
      displayLinks = [
        { name: 'Safety', href: '/safety' },
        { name: 'Vehicles', href: '/vehicles' },
        { name: 'Maintenance', href: '/maintenance' }
      ];
    } else if (role === 'Driver') {
      displayLinks = [
        { name: 'My Dashboard', href: '/driver-dashboard' }
      ];
    }

  return (
    <aside className="card" style={{ width: '260px', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '40px', padding: '0 12px' }}>
        <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.5rem', letterSpacing: '-0.5px' }}>
          Transit<span style={{ color: 'var(--accent-blue)' }}>Ops</span>
        </h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {displayLinks.map((link) => {
          if (role === 'Financial Analyst' && link.name !== 'Analytics') return null;
          if (role !== 'Financial Analyst' && link.name === 'Analytics') return null;
          
          if (role !== 'Safety Officer' && link.name === 'Safety') return null;
          
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.name} 
              href={link.href}
              style={{
                textDecoration: 'none',
                padding: '12px 16px',
                borderRadius: '12px',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'rgba(0,0,0,0.04)' : 'transparent',
                fontWeight: isActive ? 600 : 500,
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', padding: '16px', backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: '12px' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>System Status</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-mint)' }}></div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>All Systems Operational</span>
        </div>
      </div>
    </aside>
  );
}
