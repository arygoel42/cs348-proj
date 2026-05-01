from flask import Blueprint, request, jsonify
from models import db, Tag

tags_bp = Blueprint('tags', __name__)

@tags_bp.route('/api/tags', methods=['GET'])
def get_tags():
    tags = Tag.query.order_by(Tag.name).all()
    return jsonify([t.to_dict() for t in tags])

@tags_bp.route('/api/tags', methods=['POST'])
def create_tag():
    data = request.get_json()
    tag = Tag(name=data['name'], color=data.get('color', '#8b5cf6'))
    db.session.add(tag)
    db.session.commit()
    return jsonify(tag.to_dict()), 201

@tags_bp.route('/api/tags/<int:id>', methods=['DELETE'])
def delete_tag(id):
    tag = Tag.query.get_or_404(id)
    db.session.delete(tag)
    db.session.commit()
    return jsonify({'message': 'Tag deleted'})
