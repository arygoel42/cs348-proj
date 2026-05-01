import { useEffect, useState } from 'react';
import { getCategories, getPaymentMethods, getTags, getExpenseReport } from '../api';
import type { Category, PaymentMethod, Tag, ReportResponse } from '../types';

const defaultFilters = { start_date: '', end_date: '', category_id: '', payment_method_id: '', min_amount: '', max_amount: '', user_id: 1 };

export default function Reports() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [, setTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  useEffect(() => {
    Promise.all([getCategories(), getPaymentMethods(), getTags()])
      .then(([c, p, t]) => { setCategories(c); setPaymentMethods(p); setTags(t); setFiltersLoaded(true); });
  }, []);

  const generateReport = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { ...filters };
      Object.keys(params).forEach(k => { if (params[k] === '' || params[k] === null) delete params[k]; });
      const data = await getExpenseReport(params);
      setReport(data);
    } catch (err) { console.error('Failed to generate report', err); }
    finally { setLoading(false); }
  };

  const clearFilters = () => { setFilters(defaultFilters); setReport(null); };

  const s = report?.statistics;

  if (!filtersLoaded) return <div className="loading"><div className="spinner" /> Loading...</div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Expense Reports</h1>
        <p>Filter your expenses and view detailed spending analytics</p>
      </div>

      {/* Filter Panel */}
      <div className="card filter-panel">
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>🔍 Filters</h3>
        <div className="filter-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Start Date</label>
            <input className="form-input" type="date" value={filters.start_date}
              onChange={e => setFilters(f => ({ ...f, start_date: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">End Date</label>
            <input className="form-input" type="date" value={filters.end_date}
              onChange={e => setFilters(f => ({ ...f, end_date: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select className="form-select" value={filters.category_id}
              onChange={e => setFilters(f => ({ ...f, category_id: e.target.value }))}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Payment Method</label>
            <select className="form-select" value={filters.payment_method_id}
              onChange={e => setFilters(f => ({ ...f, payment_method_id: e.target.value }))}>
              <option value="">All Methods</option>
              {paymentMethods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Min Amount ($)</label>
            <input className="form-input" type="number" step="0.01" placeholder="0.00"
              value={filters.min_amount} onChange={e => setFilters(f => ({ ...f, min_amount: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Max Amount ($)</label>
            <input className="form-input" type="number" step="0.01" placeholder="No limit"
              value={filters.max_amount} onChange={e => setFilters(f => ({ ...f, max_amount: e.target.value }))} />
          </div>
        </div>
        <div className="filter-actions">
          <button className="btn btn-primary" onClick={generateReport} disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 16, height: 16, marginRight: 8 }}/>Generating...</> : 'Generate Report'}
          </button>
          <button className="btn btn-secondary" onClick={clearFilters}>Clear Filters</button>
        </div>
      </div>

      {/* Report Results */}
      {!report && !loading && (
        <div className="empty-state card">
          <h3>Select filters and generate a report</h3>
          <p>Use the filters above to analyze your spending patterns. All filter dropdowns are populated dynamically from the database.</p>
        </div>
      )}

      {report && s && (
        <div className="fade-in">
          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="card stat-card">
              <div className="card-title">Total Spending</div>
              <div className="card-value">${s.total_spending.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
            </div>
            <div className="card stat-card info">
              <div className="card-title">Average Expense</div>
              <div className="card-value">${s.average_expense.toFixed(2)}</div>
            </div>
            <div className="card stat-card success">
              <div className="card-title">Transactions</div>
              <div className="card-value">{s.transaction_count}</div>
            </div>
            <div className="card stat-card warning">
              <div className="card-title">Daily Average</div>
              <div className="card-value">${s.daily_average.toFixed(2)}</div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <div className="card stat-card">
              <div className="card-title">Highest Expense</div>
              <div className="card-value" style={{ fontSize: '1.4rem', color: 'var(--danger)' }}>${s.max_expense.toFixed(2)}</div>
            </div>
            <div className="card stat-card">
              <div className="card-title">Lowest Expense</div>
              <div className="card-value" style={{ fontSize: '1.4rem', color: 'var(--success)' }}>${s.min_expense.toFixed(2)}</div>
            </div>
            <div className="card stat-card">
              <div className="card-title">Active Days</div>
              <div className="card-value" style={{ fontSize: '1.4rem' }}>{s.unique_days}</div>
            </div>
            <div className="card stat-card">
              <div className="card-title">Recurring</div>
              <div className="card-value" style={{ fontSize: '1.4rem' }}>{s.recurring_expenses.count} ({s.recurring_expenses.percentage}%)</div>
            </div>
          </div>

          {/* Budget Comparison */}
          {report.budget_comparison && (
            <div className="card budget-card report-section">
              <h3>💰 Budget vs. Actual</h3>
              <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center', marginBottom: 16 }}>
                <div>
                  <div className="card-title">Budget</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>${report.budget_comparison.monthly_limit.toFixed(2)}</div>
                </div>
                <div>
                  <div className="card-title">Spent</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>${report.budget_comparison.spent.toFixed(2)}</div>
                </div>
                <div>
                  <div className="card-title">Remaining</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700 }} className={report.budget_comparison.remaining >= 0 ? 'under-budget' : 'over-budget'}>
                    ${report.budget_comparison.remaining.toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="progress-bar" style={{ height: 12 }}>
                <div className="progress-fill" style={{
                  width: `${Math.min(report.budget_comparison.percentage_used, 100)}%`,
                  background: report.budget_comparison.percentage_used > 100 ? 'var(--danger)' : report.budget_comparison.percentage_used > 80 ? 'var(--warning)' : 'var(--success)'
                }} />
              </div>
              <p style={{ textAlign: 'center', marginTop: 8, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {report.budget_comparison.percentage_used.toFixed(1)}% of budget used
              </p>
            </div>
          )}

          {/* Breakdowns */}
          <div className="two-col">
            <div className="card report-section">
              <h3>📊 By Category</h3>
              {s.category_breakdown.map(cb => (
                <div className="breakdown-item" key={cb.category}>
                  <div className="breakdown-header">
                    <span className="breakdown-label"><span className="category-dot" style={{ backgroundColor: cb.color }} />{cb.category}</span>
                    <span className="breakdown-value">${cb.amount.toFixed(2)} ({cb.percentage}%) · {cb.count} txns</span>
                  </div>
                  <div className="breakdown-bar"><div className="breakdown-fill" style={{ width: `${cb.percentage}%`, background: cb.color }} /></div>
                </div>
              ))}
            </div>
            <div className="card report-section">
              <h3>💳 By Payment Method</h3>
              {s.payment_method_breakdown.map((pb, i) => {
                const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
                return (
                  <div className="breakdown-item" key={pb.payment_method}>
                    <div className="breakdown-header">
                      <span className="breakdown-label">{pb.payment_method}</span>
                      <span className="breakdown-value">${pb.amount.toFixed(2)} ({pb.percentage}%) · {pb.count} txns</span>
                    </div>
                    <div className="breakdown-bar"><div className="breakdown-fill" style={{ width: `${pb.percentage}%`, background: colors[i % colors.length] }} /></div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expenses Table */}
          <div className="card report-section">
            <h3>📋 Filtered Expenses ({report.expenses.length})</h3>
            {report.expenses.length > 0 ? (
              <div className="table-container" style={{ border: 'none' }}>
                <table>
                  <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Payment</th><th>Amount</th></tr></thead>
                  <tbody>
                    {report.expenses.map(e => (
                      <tr key={e.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>{new Date(e.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                        <td>{e.description}{e.is_recurring && <span className="recurring-badge" style={{ marginLeft: 8 }}>↻</span>}</td>
                        <td><span className="category-dot" style={{ backgroundColor: e.category?.color }} />{e.category?.name}</td>
                        <td>{e.payment_method?.name}</td>
                        <td style={{ fontWeight: 700 }}>${e.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p style={{ color: 'var(--text-muted)' }}>No expenses match the selected filters</p>}
          </div>
        </div>
      )}
    </div>
  );
}
