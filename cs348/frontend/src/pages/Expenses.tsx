import { useEffect, useState } from 'react';
import { getExpenses, getCategories, getPaymentMethods, getTags, createExpense, updateExpense, deleteExpense } from '../api';
import type { Expense, Category, PaymentMethod, Tag, ExpenseFormData } from '../types';

const emptyForm: ExpenseFormData = { category_id: 0, payment_method_id: 0, amount: '', date: new Date().toISOString().split('T')[0], description: '', is_recurring: false, tag_ids: [] };

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ExpenseFormData>(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = () => {
    Promise.all([getExpenses(), getCategories(), getPaymentMethods(), getTags()])
      .then(([e, c, p, t]) => { setExpenses(e); setCategories(c); setPaymentMethods(p); setTags(t); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const openAdd = () => {
    setForm({ ...emptyForm, category_id: categories[0]?.id || 0, payment_method_id: paymentMethods[0]?.id || 0 });
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (e: Expense) => {
    setForm({
      category_id: e.category_id, payment_method_id: e.payment_method_id,
      amount: e.amount, date: e.date, description: e.description,
      is_recurring: e.is_recurring, tag_ids: e.tags.map(t => t.id),
    });
    setEditingId(e.id);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    const data = { ...form, amount: Number(form.amount) };
    if (!data.amount || !data.category_id || !data.payment_method_id) return;
    if (editingId) await updateExpense(editingId, data);
    else await createExpense(data);
    setShowModal(false);
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    await deleteExpense(deleteConfirm.id);
    setDeleteConfirm(null);
    fetchAll();
  };

  const toggleTag = (id: number) => {
    setForm(f => ({ ...f, tag_ids: f.tag_ids.includes(id) ? f.tag_ids.filter(t => t !== id) : [...f.tag_ids, id] }));
  };

  if (loading) return <div className="loading"><div className="spinner" /> Loading expenses...</div>;

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Expenses</h1>
          <p>Manage your expenses — add, edit, or remove transactions</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Expense
        </button>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state card">
          <h3>No expenses yet</h3>
          <p>Click "Add Expense" to start tracking your spending</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th><th>Description</th><th>Category</th><th>Payment</th>
                <th>Tags</th><th>Amount</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(e => (
                <tr key={e.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(e.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td>
                    {e.description}
                    {e.is_recurring && <span className="recurring-badge" style={{ marginLeft: 8 }}>↻ Recurring</span>}
                  </td>
                  <td>
                    <span className="category-badge" style={{ background: `${e.category?.color}18`, color: e.category?.color }}>
                      <span className="category-dot" style={{ backgroundColor: e.category?.color }} />
                      {e.category?.name}
                    </span>
                  </td>
                  <td>{e.payment_method?.name}</td>
                  <td>
                    {e.tags.map(t => (
                      <span key={t.id} className="tag" style={{ background: `${t.color}20`, color: t.color }}>{t.name}</span>
                    ))}
                  </td>
                  <td style={{ fontWeight: 700, fontSize: '0.95rem' }}>${e.amount.toFixed(2)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn-icon" onClick={() => openEdit(e)} title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="btn-icon danger" onClick={() => setDeleteConfirm(e)} title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editingId ? 'Edit Expense' : 'Add New Expense'}</h2>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Amount ($) *</label>
                <input className="form-input" type="number" step="0.01" min="0" placeholder="0.00"
                  value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input className="form-input" type="date" value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="What was this expense for?"
                value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-select" value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: Number(e.target.value) }))}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method *</label>
                <select className="form-select" value={form.payment_method_id}
                  onChange={e => setForm(f => ({ ...f, payment_method_id: Number(e.target.value) }))}>
                  {paymentMethods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tags</label>
              <div className="tag-selector">
                {tags.map(t => (
                  <button key={t.id} type="button"
                    className={`tag-option ${form.tag_ids.includes(t.id) ? 'selected' : ''}`}
                    onClick={() => toggleTag(t.id)}>{t.name}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-checkbox">
                <input type="checkbox" checked={form.is_recurring}
                  onChange={e => setForm(f => ({ ...f, is_recurring: e.target.checked }))} />
                This is a recurring expense
              </label>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                {editingId ? 'Save Changes' : 'Add Expense'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal confirm-modal" onClick={e => e.stopPropagation()}>
            <h2>Delete Expense?</h2>
            <p>Are you sure you want to delete this expense?</p>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>{deleteConfirm.description}</p>
            <div className="amount">${deleteConfirm.amount.toFixed(2)}</div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ background: 'var(--danger)', color: '#fff', border: 'none' }} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
