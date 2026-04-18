from flask import Blueprint, request, jsonify
from db import get_db
from auth import token_required

profile_bp = Blueprint("profile", __name__)

@profile_bp.route("/api/profile", methods=["GET"])
@token_required
def get_profile(current_user_id):
    db = get_db()
    try:
        user = db.execute(
            "SELECT id, first_name, middle_name, last_name, email, phone FROM users WHERE id=?",
            (current_user_id,)
        ).fetchone()
        if not user:
            return jsonify({"message": "User not found"}), 404
        return jsonify(dict(user))
    finally:
        db.close()


@profile_bp.route("/api/profile", methods=["PUT"])
@token_required
def update_profile(current_user_id):
    data = request.json
    db = get_db()
    try:
        db.execute("""
            UPDATE users
            SET first_name=?, middle_name=?, last_name=?, phone=?
            WHERE id=?
        """, (
            data.get("first_name", ""),
            data.get("middle_name", ""),
            data.get("last_name", ""),
            data.get("phone", ""),
            current_user_id
        ))
        db.commit()
        return jsonify({"message": "Profile updated successfully"})
    except Exception as e:
        return jsonify({"message": "Failed to update profile", "error": str(e)}), 400
    finally:
        db.close()


@profile_bp.route("/api/profile", methods=["DELETE"])
@token_required
def delete_profile(current_user_id):
    db = get_db()
    try:
        db.execute("DELETE FROM users WHERE id=?", (current_user_id,))
        # Also clean up their history
        db.execute("DELETE FROM history WHERE user_id=?", (current_user_id,))
        db.commit()
        return jsonify({"message": "Account deleted successfully"})
    except Exception as e:
        return jsonify({"message": "Failed to delete account", "error": str(e)}), 400
    finally:
        db.close()
