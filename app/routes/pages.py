from flask import Blueprint, render_template
from flask_login import login_required, current_user

pages_bp = Blueprint("pages", __name__)


@pages_bp.route("/")
def index():
    if current_user.is_authenticated:
        from flask import redirect, url_for
        return redirect(url_for("pages.dashboard"))
    from flask import redirect, url_for
    return redirect(url_for("auth.login"))


@pages_bp.route("/dashboard")
@login_required
def dashboard():
    return render_template("dashboard.html", user=current_user)