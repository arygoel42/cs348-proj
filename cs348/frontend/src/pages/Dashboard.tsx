import { useEffect, useState } from 'react';
import { getDashboard } from '../api';
import type { DashboardData } from '../types';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Loading dashboard...</div>;
  if (!data) return <div className="empty-state"><h3>No data available</h3></div>;

  const budgetColor = data.budget_percentage > 90 ? 'var(--danger)' : data.budget_percentage > 70 ? 'var(--warning)' : 'var(--success)';

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Welcome back, {data.user.name.split(' ')[0]} 👋</h1>
        <p>Here's your spending overview for this month</p>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="card-title">Spent This Month</div>
          <div className="card-value">${data.total_this_month.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="card stat-card success">
          <div className="card-title">Budget Remaining</div>
          <div className="card-value" style={{ color: budgetColor }}>
            ${data.budget_remaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${Math.min(data.budget_percentage, 100)}%`, background: budgetColor }} />
          </div>
        </div>
        <div className="card stat-card info">
          <div className="card-title">Transactions</div>
          <div className="card-value">{data.transaction_count}</div>
        </div>
        <div className="card stat-card warning">
          <div className="card-title">Monthly Budget</div>
          <div className="card-value">${data.user.monthly_budget.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1.1rem', fontWeight: 600 }}>Spending by Category</h3>
          {data.category_totals.map(ct => (
            <div className="breakdown-item" key={ct.category}>
              <div className="breakdown-header">
                <span className="breakdown-label">
                  <span className="category-dot" style={{ backgroundColor: ct.color }} />
                  {ct.category}
                </span>
                <span className="breakdown-value">${ct.amount.toFixed(2)}</span>
              </div>
              <div className="breakdown-bar">
                <div className="breakdown-fill" style={{
                  width: `${(ct.amount / data.total_this_month * 100)}%`,
                  background: ct.color
                }} />
              </div>
            </div>
          ))}
          {data.category_totals.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No spending this month yet</p>}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1.1rem', fontWeight: 600 }}>Recent Expenses</h3>
          {data.recent_expenses.map(e => (
            <div className="recent-expense-item" key={e.id}>
              <div className="recent-expense-info">
                <span className="category-dot" style={{ backgroundColor: e.category?.color || '#888' }} />
                <div>
                  <div className="recent-expense-desc">{e.description}</div>
                  <div className="recent-expense-meta">{e.category?.name} · {new Date(e.date).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="recent-expense-amount">${e.amount.toFixed(2)}</div>
            </div>
          ))}
          {data.recent_expenses.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No recent expenses</p>}
        </div>
      </div>
    </div>
  );
}
