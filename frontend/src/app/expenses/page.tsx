"use client";
import React from 'react';

const MOCK_EXPENSES = [
  { id: 'EXP-401', vehicle: 'TRK-11', date: '2026-07-11', type: 'Fuel', amount: '120 L', cost: '$180.00' },
  { id: 'EXP-400', vehicle: 'VAN-05', date: '2026-07-10', type: 'Toll', amount: '-', cost: '$15.50' },
  { id: 'EXP-399', vehicle: 'VAN-08', date: '2026-07-09', type: 'Maintenance', amount: '-', cost: '$400.00' },
];

export default function Expenses() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Fuel & Expenses</h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-primary" style={{ backgroundColor: 'var(--bg-surface-light)', color: 'var(--text-primary)' }}>+ Log Expense</button>
          <button className="btn-primary">+ Log Fuel</button>
        </div>
      </div>

      <div className="card table-container">
        <table>
          <thead>
            <tr>
              <th>Reference ID</th>
              <th>Vehicle</th>
              <th>Date</th>
              <th>Expense Type</th>
              <th>Amount (Liters)</th>
              <th>Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_EXPENSES.map((e, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{e.id}</td>
                <td>{e.vehicle}</td>
                <td>{e.date}</td>
                <td>
                  <span className="pill" style={{ backgroundColor: 'var(--bg-surface-light)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                    {e.type}
                  </span>
                </td>
                <td>{e.amount}</td>
                <td style={{ fontWeight: 'bold' }}>{e.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
