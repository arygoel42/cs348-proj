"""Seed the database with sample data for demo purposes."""
from app import app, db
from models import User, Category, PaymentMethod, Tag, Expense, Budget
from datetime import date, timedelta
import random

def seed():
    with app.app_context():
        # Clear existing data
        db.drop_all()
        db.create_all()

        # Users
        user = User(name="Aryan Goel", email="aryan@purdue.edu", monthly_budget=2000.00)
        db.session.add(user)
        db.session.flush()

        # Categories
        categories_data = [
            ("Food & Dining", "Restaurants, takeout, coffee", "#ef4444"),
            ("Transportation", "Gas, uber, public transit", "#f59e0b"),
            ("Shopping", "Clothing, electronics, online", "#8b5cf6"),
            ("Entertainment", "Movies, games, concerts", "#ec4899"),
            ("Bills & Utilities", "Rent, electric, water, internet", "#6366f1"),
            ("Health & Fitness", "Gym, medicine, doctor visits", "#10b981"),
            ("Education", "Books, courses, supplies", "#3b82f6"),
            ("Travel", "Hotels, flights, vacation", "#14b8a6"),
            ("Subscriptions", "Streaming, software, memberships", "#f97316"),
            ("Groceries", "Supermarket, household items", "#22c55e"),
        ]
        categories = []
        for name, desc, color in categories_data:
            c = Category(name=name, description=desc, color=color)
            db.session.add(c)
            categories.append(c)
        db.session.flush()

        # Payment Methods
        pm_data = [
            ("Cash", "Physical cash payments"),
            ("Credit Card", "Visa/Mastercard credit"),
            ("Debit Card", "Bank debit card"),
            ("Venmo", "Venmo mobile payments"),
            ("PayPal", "PayPal online payments"),
        ]
        payment_methods = []
        for name, desc in pm_data:
            pm = PaymentMethod(name=name, description=desc)
            db.session.add(pm)
            payment_methods.append(pm)
        db.session.flush()

        # Tags
        tags_data = [
            ("Essential", "#ef4444"), ("Luxury", "#f59e0b"), ("Work", "#3b82f6"),
            ("Personal", "#8b5cf6"), ("Recurring", "#10b981"), ("One-time", "#ec4899"),
            ("Planned", "#6366f1"), ("Impulse", "#f97316"),
        ]
        tags = []
        for name, color in tags_data:
            t = Tag(name=name, color=color)
            db.session.add(t)
            tags.append(t)
        db.session.flush()

        # Budgets
        budget_data = [(0, 500), (1, 200), (3, 150), (2, 300), (8, 100), (9, 400)]
        for cat_idx, limit in budget_data:
            b = Budget(user_id=user.id, category_id=categories[cat_idx].id, monthly_limit=limit)
            db.session.add(b)

        # Expenses - realistic sample data spread over 3 months
        expense_templates = [
            (0, "Chipotle lunch", 12.50, [0, 3]), (0, "Starbucks coffee", 6.75, [3, 7]),
            (0, "Pizza delivery", 24.99, [3]), (0, "Dinner at Olive Garden", 45.00, [5]),
            (0, "McDonald's breakfast", 8.99, [0, 7]), (9, "Walmart groceries", 67.50, [0]),
            (9, "Trader Joe's haul", 89.20, [0, 6]), (9, "Costco bulk buy", 145.30, [0, 6]),
            (1, "Uber ride", 18.50, [3]), (1, "Gas station fill-up", 52.00, [0, 4]),
            (1, "Bus pass monthly", 45.00, [0, 4]), (1, "Parking garage", 12.00, [3]),
            (2, "Amazon order", 34.99, [7]), (2, "Target clothing", 78.50, [1, 5]),
            (2, "Best Buy headphones", 129.99, [1, 5]), (3, "Movie tickets", 28.00, [3, 5]),
            (3, "Concert tickets", 85.00, [1, 5]), (3, "Netflix subscription", 15.99, [4]),
            (4, "Rent payment", 850.00, [0, 4]), (4, "Electric bill", 65.00, [0, 4]),
            (4, "Internet bill", 49.99, [0, 4]), (4, "Phone bill", 75.00, [0, 4]),
            (5, "Gym membership", 35.00, [0, 4]), (5, "CVS pharmacy", 22.50, [0]),
            (6, "Textbook purchase", 89.99, [0, 2]), (6, "Udemy course", 14.99, [2, 6]),
            (7, "Weekend hotel", 189.00, [1, 6]), (7, "Flight booking", 245.00, [6]),
            (8, "Spotify premium", 10.99, [4]), (8, "iCloud storage", 2.99, [4]),
            (8, "Adobe Creative Cloud", 54.99, [2, 4]), (0, "Panda Express", 11.25, [3]),
            (9, "Kroger groceries", 55.80, [0]), (1, "Lyft ride to airport", 32.00, [3]),
            (2, "Nike shoes online", 110.00, [1, 7]), (3, "Video game purchase", 59.99, [1, 5]),
            (5, "Dentist visit copay", 40.00, [0]), (6, "School supplies", 28.50, [0, 2]),
            (0, "Taco Bell", 9.50, [3, 7]), (4, "Water bill", 35.00, [0, 4]),
        ]

        today = date.today()
        for i, (cat_idx, desc, amount, tag_indices) in enumerate(expense_templates):
            days_ago = random.randint(0, 90)
            exp_date = today - timedelta(days=days_ago)
            pm = random.choice(payment_methods)
            is_rec = any(t == 4 for t in tag_indices)  # Recurring tag
            variation = random.uniform(0.85, 1.15)

            expense = Expense(
                user_id=user.id, category_id=categories[cat_idx].id,
                payment_method_id=pm.id, amount=round(amount * variation, 2),
                date=exp_date, description=desc, is_recurring=is_rec
            )
            selected_tags = [tags[idx] for idx in tag_indices if idx < len(tags)]
            expense.tags = selected_tags
            db.session.add(expense)

        db.session.commit()
        print(f"Seeded: 1 user, {len(categories)} categories, {len(payment_methods)} payment methods, "
              f"{len(tags)} tags, {len(expense_templates)} expenses, {len(budget_data)} budgets")

if __name__ == "__main__":
    seed()
