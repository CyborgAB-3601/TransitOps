"use client";
import React, { useEffect, useState } from 'react';

export default function Expenses() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Re-using the maintenance API since they map to the same Odoo model
    fetch('/api/maintenance')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setExpenses(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Fuel & Expenses (Live)</h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-primary" style={{ backgroundColor: 'rgba(0,0,0,0.04)', color: 'var(--text-primary)' }}>+ Log Expense</button>
          <button className="btn-primary">+ Log Fuel</button>
        </div>
      </div>

      <div className="card table-container" style={{ position: 'relative', minHeight: '300px' }}>
        {loading ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            Syncing with Odoo...
          </div>
        ) : expenses.length === 0 ? (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)' }}>
            No expenses found.
          </div>
        ) : (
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
              {expenses.map((e, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{e.id}</td>
                  <td>{e.vehicle}</td>
                  <td>{e.date}</td>
                  <td>
                    <span className="pill" style={{ backgroundColor: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.05)', color: 'var(--text-primary)' }}>
                      {e.type}
                    </span>
                  </td>
                  <td>-</td>
                  <td style={{ fontWeight: 'bold' }}>{e.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
