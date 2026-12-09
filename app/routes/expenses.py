from datetime import datetime
from decimal import Decimal, InvalidOperation
from flask import Blueprint, jsonify, request
from flask_login import login_required, current_user
from app import db, csrf
from app.models import Expense

expenses_bp = Blueprint("expenses", __name__, url_prefix="/api/expenses")

ALLOWED_CATEGORIES = [
    "Food", "Transport", "Shopping", "Bills",
    "Entertainment", "Health", "Education", "Other",
]


@expenses_bp.route("", methods=["GET"])
@login_required
def list_expenses():
    expenses = (
        Expense.query.filter_by(user_id=current_user.id)
        .order_by(Expense.date.desc(), Expense.id.desc())
        .all()
    )
    return jsonify([e.to_dict() for e in expenses])


@expenses_bp.route("", methods=["POST"])
@login_required
def create_expense():
    data = request.get_json(silent=True) or {}
    error, payload = _validate(data)
    if error:
        return jsonify({"error": error}), 400

    expense = Expense(user_id=current_user.id, **payload)
    db.session.add(expense)
    db.session.commit()
    return jsonify(expense.to_dict()), 201


@expenses_bp.route("/<int:expense_id>", methods=["PUT"])
@login_required
def update_expense(expense_id):
    expense = Expense.query.filter_by(
        id=expense_id, user_id=current_user.id
    ).first()
    if not expense:
        return jsonify({"error": "Expense not found."}), 404

    data = request.get_json(silent=True) or {}
    error, payload = _validate(data)
    if error:
        return jsonify({"error": error}), 400

    for key, value in payload.items():
        setattr(expense, key, value)
    db.session.commit()
    return jsonify(expense.to_dict())


@expenses_bp.route("/<int:expense_id>", methods=["DELETE"])
@login_required
def delete_expense(expense_id):
    expense = Expense.query.filter_by(
        id=expense_id, user_id=current_user.id
    ).first()
    if not expense:
        return jsonify({"error": "Expense not found."}), 404

    db.session.delete(expense)
    db.session.commit()
    return jsonify({"message": "Deleted."}), 200


@expenses_bp.route("/summary", methods=["GET"])
@login_required
def summary():
    """Returns totals per category + grand total + monthly breakdown."""
    expenses = Expense.query.filter_by(user_id=current_user.id).all()

    by_category = {}
    by_month = {}
    total = Decimal("0.00")

    for e in expenses:
        amt = Decimal(e.amount)
        total += amt
        by_category[e.category] = by_category.get(e.category, Decimal("0")) + amt
        month_key = e.date.strftime("%Y-%m")
        by_month[month_key] = by_month.get(month_key, Decimal("0")) + amt

    return jsonify({
        "total": float(total),
        "count": len(expenses),
        "by_category": {k: float(v) for k, v in by_category.items()},
        "by_month": {k: float(v) for k, v in sorted(by_month.items())},
    })


def _validate(data):
    """Returns (error_message, payload) — one of them is None."""
    category = (data.get("category") or "").strip()
    description = (data.get("description") or "").strip()
    date_str = (data.get("date") or "").strip()
    amount_raw = data.get("amount")

    if category not in ALLOWED_CATEGORIES:
        return "Invalid category.", None

    try:
        amount = Decimal(str(amount_raw))
    except (InvalidOperation, TypeError, ValueError):
        return "Amount must be a number.", None

    if amount <= 0:
        return "Amount must be greater than zero.", None
    if amount > Decimal("1000000"):
        return "Amount is too large.", None

    try:
        date = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        return "Date must be in YYYY-MM-DD format.", None

    if len(description) > 255:
        return "Description is too long (max 255 chars).", None

    return None, {
        "amount": amount,
        "category": category,
        "description": description,
        "date": date,
    }