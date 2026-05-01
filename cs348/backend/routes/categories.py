from flask import Blueprint, request, jsonify
from models import db, Category

categories_bp = Blueprint('categories', __name__)

@categories_bp.route('/api/categories', methods=['GET'])
def get_categories():
    categories = Category.query.order_by(Category.name).all()
    return jsonify([c.to_dict() for c in categories])

@categories_bp.route('/api/categories', methods=['POST'])
def create_category():
    data = request.get_json()
    category = Category(name=data['name'], description=data.get('description', ''), color=data.get('color', '#6366f1'))
    db.session.add(category)
    db.session.commit()
    return jsonify(category.to_dict()), 201

@categories_bp.route('/api/categories/<int:id>', methods=['PUT'])
def update_category(id):
    category = Category.query.get_or_404(id)
    data = request.get_json()
    if 'name' in data: category.name = data['name']
    if 'description' in data: category.description = data['description']
    if 'color' in data: category.color = data['color']
    db.session.commit()
    return jsonify(category.to_dict())

@categories_bp.route('/api/categories/<int:id>', methods=['DELETE'])
def delete_category(id):
    category = Category.query.get_or_404(id)
    db.session.delete(category)
    db.session.commit()
    return jsonify({'message': 'Category deleted'})
