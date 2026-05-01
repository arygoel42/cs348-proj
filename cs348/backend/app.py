from flask import Flask
from flask_cors import CORS
from models import db
from routes import (expenses_bp, categories_bp, payment_methods_bp,
                    reports_bp, users_bp, budgets_bp, tags_bp)

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

import os

# Write to /tmp if running on Google App Engine, otherwise use local app.db
if os.getenv('GAE_ENV', '').startswith('standard'):
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:////tmp/app.db"
else:
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Stage 3 explicitly set isolation level
# SERIALIZABLE avoids concurrent editing issues (e.g., multiple users editing same expense concurrently).
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "isolation_level": "SERIALIZABLE"
}

db.init_app(app)

# Register blueprints
app.register_blueprint(expenses_bp)
app.register_blueprint(categories_bp)
app.register_blueprint(payment_methods_bp)
app.register_blueprint(reports_bp)
app.register_blueprint(users_bp)
app.register_blueprint(budgets_bp)
app.register_blueprint(tags_bp)

@app.route("/")
def home():
    return {"status": "SpendWise API running", "version": "1.0"}

with app.app_context():
    db.create_all()
    try:
        from models import User
        if not User.query.first():
            import seed
            seed.seed()
    except Exception as e:
        print(f"Auto-seed skipped or failed: {e}")

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5001)
