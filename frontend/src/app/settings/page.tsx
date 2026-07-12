"use client";
import React from 'react';

export default function Settings() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>
      <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Settings & RBAC</h1>

      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--text-primary)' }}>Profile Settings</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Full Name</label>
            <input type="text" defaultValue="Admin User" style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Email Address</label>
            <input type="email" defaultValue="admin@transitops.com" style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }} />
          </div>
        </div>
        <button className="btn-primary" style={{ marginTop: '24px' }}>Save Profile</button>
      </div>

      <div className="card table-container">
        <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'var(--text-primary)' }}>Role-Based Access Control (RBAC)</h3>
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Dispatch Trips</th>
              <th>Edit Vehicles</th>
              <th>View Financials</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ fontWeight: 600 }}>Fleet Manager</td>
              <td>✅ Yes</td>
              <td>✅ Yes</td>
              <td>✅ Yes</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Driver</td>
              <td>❌ No</td>
              <td>❌ No</td>
              <td>❌ No</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Safety Officer</td>
              <td>❌ No</td>
              <td>✅ Yes</td>
              <td>❌ No</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 600 }}>Financial Analyst</td>
              <td>❌ No</td>
              <td>❌ No</td>
              <td>✅ Yes</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  );
}
