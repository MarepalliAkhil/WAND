from flask import Blueprint, request, jsonify
from markupsafe import escape
from db import get_db
from mail_service import send_contact_email

contact_bp = Blueprint("contact", __name__)

@contact_bp.route("/api/contact", methods=["POST"])
def contact():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    message = data.get("message")
    rating = data.get("rating", 5)

    if not name or not email or not message:
        return jsonify({"message": "Missing required fields for missive"}), 400

    # Sanitize inputs via HTML escaping to prevent XSS
    name_clean = escape(name)
    email_clean = escape(email)
    message_clean = escape(message)

    try:
        # 1. Database Persistence
        with get_db() as db:
            db.execute(
                "INSERT INTO contact (name, email, message, rating) VALUES (?, ?, ?, ?)",
                (name_clean, email_clean, message_clean, rating)
            )
            db.commit()

        # 2. Email Transmission
        send_contact_email(name_clean, email_clean, message_clean, rating)

        return jsonify({"message": "Missive transmitted successfully"}), 200
    except Exception as e:
        return jsonify({"message": "Failed to store missive", "error": str(e)}), 500
