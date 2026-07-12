"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  MdDashboard, 
  MdDirectionsCar, 
  MdPerson, 
  MdRoute, 
  MdBuild, 
  MdLocalGasStation, 
  MdInsertChart, 
  MdSettings 
} from 'react-icons/md';
import { FaTruckMoving } from 'react-icons/fa';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: <MdDashboard /> },
  { label: 'Fleet', path: '/vehicles', icon: <MdDirectionsCar /> },
  { label: 'Drivers', path: '/drivers', icon: <MdPerson /> },
  { label: 'Trips', path: '/trips', icon: <MdRoute /> },
  { label: 'Maintenance', path: '/maintenance', icon: <MdBuild /> },
  { label: 'Fuel & Expenses', path: '/expenses', icon: <MdLocalGasStation /> },
  { label: 'Analytics', path: '/analytics', icon: <MdInsertChart /> },
  { label: 'Settings', path: '/settings', icon: <MdSettings /> },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside style={{
      width: '240px',
      backgroundColor: 'var(--bg-surface)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 0'
    }}>
      <div style={{ padding: '0 24px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ color: 'var(--accent-primary)', fontSize: '24px' }}>
          <FaTruckMoving />
        </div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0, color: 'var(--text-primary)' }}>
          TransitOps
        </h1>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link 
              key={item.path} 
              href={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                borderRadius: '8px',
                textDecoration: 'none',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'rgba(255,153,0,0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent-primary)' : '3px solid transparent',
                fontWeight: isActive ? 600 : 500,
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ fontSize: '1.25rem', color: isActive ? 'var(--accent-primary)' : 'inherit' }}>
                {item.icon}
              </div>
              {item.label}
            </Link>
          )
        })}
      </nav>
      
      <div style={{ padding: '24px', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Logged in as<br/>
          <strong style={{ color: 'var(--text-primary)' }}>Fleet Manager</strong>
        </div>
      </div>
    </aside>
  );
}
