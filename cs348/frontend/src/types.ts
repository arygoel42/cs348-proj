export interface User {
  id: number;
  name: string;
  email: string;
  monthly_budget: number;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  color: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
  description: string;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface Expense {
  id: number;
  user_id: number;
  category_id: number;
  payment_method_id: number;
  amount: number;
  date: string;
  description: string;
  is_recurring: boolean;
  created_at: string;
  updated_at: string;
  category: Category;
  payment_method: PaymentMethod;
  user: { id: number; name: string };
  tags: Tag[];
}

export interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  monthly_limit: number;
  category: Category;
  created_at: string;
}

export interface ReportStatistics {
  total_spending: number;
  average_expense: number;
  max_expense: number;
  min_expense: number;
  transaction_count: number;
  unique_days: number;
  daily_average: number;
  category_breakdown: { category: string; amount: number; count: number; percentage: number; color: string }[];
  payment_method_breakdown: { payment_method: string; amount: number; count: number; percentage: number }[];
  recurring_expenses: { count: number; amount: number; percentage: number };
}

export interface ReportResponse {
  expenses: Expense[];
  statistics: ReportStatistics;
  budget_comparison: { monthly_limit: number; spent: number; remaining: number; percentage_used: number } | null;
  filters_applied: Record<string, unknown>;
}

export interface ExpenseFormData {
  category_id: number;
  payment_method_id: number;
  amount: number | string;
  date: string;
  description: string;
  is_recurring: boolean;
  tag_ids: number[];
}

export interface DashboardData {
  user: User;
  total_this_month: number;
  budget_remaining: number;
  budget_percentage: number;
  transaction_count: number;
  recent_expenses: Expense[];
  category_totals: { category: string; amount: number; color: string }[];
}
