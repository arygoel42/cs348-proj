from flask import Blueprint, request, jsonify
from models import db, Expense, Category, PaymentMethod, Tag, Budget, User, expense_tags
from sqlalchemy import func
from datetime import datetime, date

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/api/reports/expenses', methods=['GET'])
def expense_report():
    user_id = request.args.get('user_id', 1, type=int)
    query = Expense.query.filter_by(user_id=user_id)

    # Date range filter
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    if start_date:
        query = query.filter(Expense.date >= datetime.strptime(start_date, '%Y-%m-%d').date())
    if end_date:
        query = query.filter(Expense.date <= datetime.strptime(end_date, '%Y-%m-%d').date())

    # Category filter
    category_id = request.args.get('category_id', type=int)
    if category_id:
        query = query.filter_by(category_id=category_id)

    # Payment method filter
    payment_method_id = request.args.get('payment_method_id', type=int)
    if payment_method_id:
        query = query.filter_by(payment_method_id=payment_method_id)

    # Amount range filter
    min_amount = request.args.get('min_amount', type=float)
    max_amount = request.args.get('max_amount', type=float)
    if min_amount is not None:
        query = query.filter(Expense.amount >= min_amount)
    if max_amount is not None:
        query = query.filter(Expense.amount <= max_amount)

    # Recurring filter
    is_recurring = request.args.get('is_recurring')
    if is_recurring is not None:
        query = query.filter_by(is_recurring=is_recurring.lower() == 'true')

    # Tag filter
    tag_ids = request.args.getlist('tag_ids', type=int)
    if tag_ids:
        query = query.join(expense_tags).filter(expense_tags.c.tag_id.in_(tag_ids))

    expenses = query.order_by(Expense.date.desc()).all()

    # Calculate statistics
    if expenses:
        amounts = [e.amount for e in expenses]
        total = sum(amounts)
        category_spending = {}
        for e in expenses:
            cn = e.category.name if e.category else 'Unknown'
            cc = e.category.color if e.category else '#888'
            if cn not in category_spending:
                category_spending[cn] = {'amount': 0, 'count': 0, 'color': cc}
            category_spending[cn]['amount'] += e.amount
            category_spending[cn]['count'] += 1

        payment_spending = {}
        for e in expenses:
            pn = e.payment_method.name if e.payment_method else 'Unknown'
            if pn not in payment_spending:
                payment_spending[pn] = {'amount': 0, 'count': 0}
            payment_spending[pn]['amount'] += e.amount
            payment_spending[pn]['count'] += 1

        dates = set(e.date for e in expenses)
        recurring_amt = sum(e.amount for e in expenses if e.is_recurring)

        statistics = {
            'total_spending': round(total, 2),
            'average_expense': round(total / len(amounts), 2),
            'max_expense': round(max(amounts), 2),
            'min_expense': round(min(amounts), 2),
            'transaction_count': len(expenses),
            'unique_days': len(dates),
            'daily_average': round(total / len(dates), 2) if dates else 0,
            'category_breakdown': sorted([
                {'category': n, 'amount': round(d['amount'], 2), 'count': d['count'],
                 'percentage': round(d['amount'] / total * 100, 1), 'color': d['color']}
                for n, d in category_spending.items()
            ], key=lambda x: x['amount'], reverse=True),
            'payment_method_breakdown': sorted([
                {'payment_method': n, 'amount': round(d['amount'], 2), 'count': d['count'],
                 'percentage': round(d['amount'] / total * 100, 1)}
                for n, d in payment_spending.items()
            ], key=lambda x: x['amount'], reverse=True),
            'recurring_expenses': {
                'count': sum(1 for e in expenses if e.is_recurring),
                'amount': round(recurring_amt, 2),
                'percentage': round(recurring_amt / total * 100, 1) if total > 0 else 0
            }
        }
    else:
        statistics = {
            'total_spending': 0, 'average_expense': 0, 'max_expense': 0, 'min_expense': 0,
            'transaction_count': 0, 'unique_days': 0, 'daily_average': 0,
            'category_breakdown': [], 'payment_method_breakdown': [],
            'recurring_expenses': {'count': 0, 'amount': 0, 'percentage': 0}
        }

    # Budget comparison
    budget_comparison = None
    if category_id:
        budget = Budget.query.filter_by(user_id=user_id, category_id=category_id).first()
        if budget:
            budget_comparison = {
                'monthly_limit': budget.monthly_limit,
                'spent': statistics['total_spending'],
                'remaining': round(budget.monthly_limit - statistics['total_spending'], 2),
                'percentage_used': round(statistics['total_spending'] / budget.monthly_limit * 100, 1) if budget.monthly_limit > 0 else 0
            }

    return jsonify({
        'expenses': [e.to_dict() for e in expenses],
        'statistics': statistics,
        'budget_comparison': budget_comparison,
        'filters_applied': {
            'start_date': start_date, 'end_date': end_date,
            'category_id': category_id, 'payment_method_id': payment_method_id,
            'min_amount': min_amount, 'max_amount': max_amount, 'tag_ids': tag_ids
        }
    })

@reports_bp.route('/api/reports/dashboard', methods=['GET'])
def dashboard():
    user_id = request.args.get('user_id', 1, type=int)
    user = User.query.get_or_404(user_id)
    today = date.today()
    first_of_month = today.replace(day=1)

    month_expenses = Expense.query.filter(
        Expense.user_id == user_id, Expense.date >= first_of_month, Expense.date <= today
    ).all()

    total_this_month = sum(e.amount for e in month_expenses)
    recent = Expense.query.filter_by(user_id=user_id).order_by(Expense.date.desc()).limit(5).all()

    category_totals = {}
    for e in month_expenses:
        cn = e.category.name if e.category else 'Unknown'
        cc = e.category.color if e.category else '#888'
        if cn not in category_totals:
            category_totals[cn] = {'amount': 0, 'color': cc}
        category_totals[cn]['amount'] += e.amount

    return jsonify({
        'user': user.to_dict(),
        'total_this_month': round(total_this_month, 2),
        'budget_remaining': round(user.monthly_budget - total_this_month, 2),
        'budget_percentage': round(total_this_month / user.monthly_budget * 100, 1) if user.monthly_budget > 0 else 0,
        'transaction_count': len(month_expenses),
        'recent_expenses': [e.to_dict() for e in recent],
        'category_totals': sorted([
            {'category': n, 'amount': round(d['amount'], 2), 'color': d['color']}
            for n, d in category_totals.items()
        ], key=lambda x: x['amount'], reverse=True)
    })
