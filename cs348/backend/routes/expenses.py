from flask import Blueprint, request, jsonify
from models import db, Expense, Tag
from datetime import datetime

expenses_bp = Blueprint('expenses', __name__)

@expenses_bp.route('/api/expenses', methods=['GET'])
def get_expenses():
    user_id = request.args.get('user_id', 1, type=int)
    expenses = Expense.query.filter_by(user_id=user_id).order_by(Expense.date.desc()).all()
    return jsonify([e.to_dict() for e in expenses])

@expenses_bp.route('/api/expenses/<int:id>', methods=['GET'])
def get_expense(id):
    expense = Expense.query.get_or_404(id)
    return jsonify(expense.to_dict())

@expenses_bp.route('/api/expenses', methods=['POST'])
def create_expense():
    data = request.get_json()
    # Stage 3 explicitly uses sanitization and relies on SQLAlchemy parameterized queries
    raw_desc = data.get('description', '')
    sanitized_desc = raw_desc.replace('<', '&lt;').replace('>', '&gt;')  # Basic sanitization

    expense = Expense(
        user_id=data.get('user_id', 1),
        category_id=data['category_id'],
        payment_method_id=data['payment_method_id'],
        amount=data['amount'],
        date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
        description=sanitized_desc,
        is_recurring=data.get('is_recurring', False)
    )
    if 'tag_ids' in data and data['tag_ids']:
        tags = Tag.query.filter(Tag.id.in_(data['tag_ids'])).all()
        expense.tags = tags
    db.session.add(expense)
    db.session.commit()
    return jsonify(expense.to_dict()), 201

@expenses_bp.route('/api/expenses/<int:id>', methods=['PUT'])
def update_expense(id):
    expense = Expense.query.get_or_404(id)
    data = request.get_json()
    if 'category_id' in data:
        expense.category_id = data['category_id']
    if 'payment_method_id' in data:
        expense.payment_method_id = data['payment_method_id']
    if 'amount' in data:
        expense.amount = data['amount']
    if 'date' in data:
        expense.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
    if 'description' in data:
        expense.description = data['description']
    if 'is_recurring' in data:
        expense.is_recurring = data['is_recurring']
    if 'tag_ids' in data:
        tags = Tag.query.filter(Tag.id.in_(data['tag_ids'])).all()
        expense.tags = tags
    db.session.commit()
    return jsonify(expense.to_dict())

@expenses_bp.route('/api/expenses/<int:id>', methods=['DELETE'])
def delete_expense(id):
    expense = Expense.query.get_or_404(id)
    db.session.delete(expense)
    db.session.commit()
    return jsonify({'message': 'Expense deleted successfully'})
