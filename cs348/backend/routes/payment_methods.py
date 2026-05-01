from flask import Blueprint, request, jsonify
from models import db, PaymentMethod

payment_methods_bp = Blueprint('payment_methods', __name__)

@payment_methods_bp.route('/api/payment-methods', methods=['GET'])
def get_payment_methods():
    methods = PaymentMethod.query.order_by(PaymentMethod.name).all()
    return jsonify([m.to_dict() for m in methods])

@payment_methods_bp.route('/api/payment-methods', methods=['POST'])
def create_payment_method():
    data = request.get_json()
    method = PaymentMethod(name=data['name'], description=data.get('description', ''))
    db.session.add(method)
    db.session.commit()
    return jsonify(method.to_dict()), 201

@payment_methods_bp.route('/api/payment-methods/<int:id>', methods=['PUT'])
def update_payment_method(id):
    method = PaymentMethod.query.get_or_404(id)
    data = request.get_json()
    if 'name' in data: method.name = data['name']
    if 'description' in data: method.description = data['description']
    db.session.commit()
    return jsonify(method.to_dict())

@payment_methods_bp.route('/api/payment-methods/<int:id>', methods=['DELETE'])
def delete_payment_method(id):
    method = PaymentMethod.query.get_or_404(id)
    db.session.delete(method)
    db.session.commit()
    return jsonify({'message': 'Payment method deleted'})
