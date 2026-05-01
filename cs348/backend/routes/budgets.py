from flask import Blueprint, request, jsonify
from models import db, Budget

budgets_bp = Blueprint('budgets', __name__)

@budgets_bp.route('/api/budgets', methods=['GET'])
def get_budgets():
    user_id = request.args.get('user_id', 1, type=int)
    budgets = Budget.query.filter_by(user_id=user_id).all()
    return jsonify([b.to_dict() for b in budgets])

@budgets_bp.route('/api/budgets', methods=['POST'])
def create_budget():
    data = request.get_json()
    existing = Budget.query.filter_by(user_id=data.get('user_id', 1), category_id=data['category_id']).first()
    if existing:
        existing.monthly_limit = data['monthly_limit']
        db.session.commit()
        return jsonify(existing.to_dict())
    budget = Budget(user_id=data.get('user_id', 1), category_id=data['category_id'], monthly_limit=data['monthly_limit'])
    db.session.add(budget)
    db.session.commit()
    return jsonify(budget.to_dict()), 201

@budgets_bp.route('/api/budgets/<int:id>', methods=['PUT'])
def update_budget(id):
    budget = Budget.query.get_or_404(id)
    data = request.get_json()
    if 'monthly_limit' in data: budget.monthly_limit = data['monthly_limit']
    if 'category_id' in data: budget.category_id = data['category_id']
    db.session.commit()
    return jsonify(budget.to_dict())

@budgets_bp.route('/api/budgets/<int:id>', methods=['DELETE'])
def delete_budget(id):
    budget = Budget.query.get_or_404(id)
    db.session.delete(budget)
    db.session.commit()
    return jsonify({'message': 'Budget deleted'})
