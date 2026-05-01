const API = 'https://fine-avatar-493914-p7.wl.r.appspot.com/api';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${url}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

import type { Expense, Category, PaymentMethod, Tag, Budget, ReportResponse, DashboardData } from './types';

export const getExpenses = (userId = 1) => fetchApi<Expense[]>(`/expenses?user_id=${userId}`);
export const createExpense = (data: Record<string, unknown>) =>
  fetchApi<Expense>('/expenses', { method: 'POST', body: JSON.stringify({ user_id: 1, ...data }) });
export const updateExpense = (id: number, data: Record<string, unknown>) =>
  fetchApi<Expense>(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteExpense = (id: number) =>
  fetchApi<{ message: string }>(`/expenses/${id}`, { method: 'DELETE' });

export const getCategories = () => fetchApi<Category[]>('/categories');
export const getPaymentMethods = () => fetchApi<PaymentMethod[]>('/payment-methods');
export const getTags = () => fetchApi<Tag[]>('/tags');
export const getBudgets = (userId = 1) => fetchApi<Budget[]>(`/budgets?user_id=${userId}`);
export const getDashboard = (userId = 1) => fetchApi<DashboardData>(`/reports/dashboard?user_id=${userId}`);

export const getExpenseReport = (params: Record<string, unknown>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      if (Array.isArray(v)) v.forEach(i => sp.append(k, String(i)));
      else sp.set(k, String(v));
    }
  });
  return fetchApi<ReportResponse>(`/reports/expenses?${sp.toString()}`);
};
