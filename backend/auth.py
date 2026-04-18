import datetime
import random
import re
import os
from functools import wraps
from flask import request, jsonify, Blueprint
import jwt
from markupsafe import escape
from werkzeug.security import generate_password_hash, check_password_hash
from db import get_db
from mail_service import send_welcome_email, send_otp_email

auth_bp = Blueprint('auth', __name__)

SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'wand-secret-key-12345')

def is_valid_email(email):
    return re.match(r"[^@]+@[^@]+\.[^@]+", email)

def validate_password(password):
    # Minimum 8 characters, at least one letter and one number
    return len(password) >= 8 and any(c.isdigit() for c in password) and any(c.isalpha() for c in password)

def generate_otp():
    return str(random.randint(100000, 999999))

def generate_token(user_id):
    payload = {
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1),
        'iat': datetime.datetime.utcnow(),
        'sub': user_id
    }
    return jwt.encode(payload, SECRET_KEY, algorithm='HS256')

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            current_user_id = data['sub']
        except Exception as e:
            return jsonify({'message': 'Token is invalid!', 'error': str(e)}), 401
            
        return f(current_user_id, *args, **kwargs)
    
    return decorated



# --- Blueprint Routes ---

# ── /api/signup ──────────────────────────────────────────────────────────────
# Registered at prefix /api (see app.py), so this resolves to POST /api/signup
@auth_bp.route('/signup', methods=['POST'])
def signup():
    """
    Secure user registration endpoint.
    Accepts JSON: first_name, middle_name, last_name, email,
                  country_code, phone, password, confirm_password
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'message': 'Request body must be valid JSON'}), 400

    # ── Extract fields ────────────────────────────────────────────────────────
    first_name       = (data.get('first_name') or '').strip()
    middle_name      = (data.get('middle_name') or '').strip()
    last_name        = (data.get('last_name') or '').strip()
    email            = (data.get('email') or '').strip().lower()
    country_code     = (data.get('country_code') or '').strip()
    phone            = (data.get('phone') or '').strip()
    password         = data.get('password') or ''
    confirm_password = data.get('confirm_password') or ''

    # ── Required field validation ─────────────────────────────────────────────
    missing = [f for f, v in [
        ('first_name', first_name), ('last_name', last_name),
        ('email', email), ('country_code', country_code),
        ('phone', phone), ('password', password),
        ('confirm_password', confirm_password)
    ] if not v]
    if missing:
        return jsonify({'message': f'Missing required fields: {", ".join(missing)}'}), 400

    # ── Email format ──────────────────────────────────────────────────────────
    if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
        return jsonify({'message': 'Invalid email format'}), 400

    # ── Password confirmation ─────────────────────────────────────────────────
    if password != confirm_password:
        return jsonify({'message': 'Passwords do not match'}), 400

    # ── Password strength ─────────────────────────────────────────────────────
    if not validate_password(password):
        return jsonify({
            'message': 'Password must be at least 8 characters and contain both letters and numbers'
        }), 400

    # ── Sanitise inputs ───────────────────────────────────────────────────────
    fname_clean = escape(first_name)
    mname_clean = escape(middle_name)
    lname_clean = escape(last_name)
    cc_clean    = escape(country_code)
    phone_clean = escape(phone)
    # email already lowercased; escape for XSS safety
    email_clean = escape(email)

    # ── Hash password (werkzeug) ──────────────────────────────────────────────
    pw_hash = generate_password_hash(password)

    db = get_db()
    try:
        # Check email uniqueness
        existing_email = db.execute(
            'SELECT id FROM users WHERE email = ?', (email_clean,)
        ).fetchone()
        if existing_email:
            return jsonify({'message': 'User email already exists'}), 400

        # Check phone uniqueness
        existing_phone = db.execute(
            'SELECT id FROM users WHERE phone = ?', (phone_clean,)
        ).fetchone()
        if existing_phone:
            return jsonify({'message': 'Phone number already registered'}), 400

        # Insert new user
        cursor = db.cursor()
        cursor.execute(
            """INSERT INTO users
               (first_name, middle_name, last_name, email, phone, country_code, password)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (fname_clean, mname_clean, lname_clean, email_clean,
             phone_clean, cc_clean, pw_hash)
        )
        db.commit()
        user_id = cursor.lastrowid

    except Exception as e:
        return jsonify({'message': 'Registration failed due to a server error', 'error': str(e)}), 500
    finally:
        db.close()

    # Send welcome email (non-blocking best-effort)
    try:
        send_welcome_email(email_clean, fname_clean)
    except Exception:
        pass  # Don't fail registration if email sending fails

    # Generate JWT for immediate login after signup
    token = generate_token(user_id)

    return jsonify({
        'message': 'User registered successfully',
        'token': token,
        'user': {
            'id':         user_id,
            'first_name': first_name,
            'last_name':  last_name,
            'email':      email
        }
    }), 201

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    first_name    = data.get('first_name')
    middle_name   = data.get('middle_name', '')
    last_name     = data.get('last_name')
    email         = data.get('email')
    phone         = data.get('phone')
    country_code  = data.get('country_code')
    password      = data.get('password')

    if not first_name or not last_name or not email or not phone or not country_code or not password:
        return jsonify({'message': 'Missing required fields'}), 400

    if not is_valid_email(email):
        return jsonify({'message': 'Invalid email format'}), 400

    if not validate_password(password):
        return jsonify({'message': 'Password must be at least 8 characters long and contain both letters and numbers'}), 400

    fname_clean        = escape(first_name)
    mname_clean        = escape(middle_name)
    lname_clean        = escape(last_name)
    email_clean        = escape(email)
    phone_clean        = escape(phone)
    country_code_clean = escape(country_code)

    pw_hash = generate_password_hash(password)

    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute(
            """INSERT INTO users
               (first_name, middle_name, last_name, email, phone, country_code, password)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (fname_clean, mname_clean, lname_clean, email_clean,
             phone_clean, country_code_clean, pw_hash)
        )
        db.commit()
        user_id = cursor.lastrowid
    except Exception as e:
        return jsonify({'message': 'User already exists or database error', 'error': str(e)}), 400
    finally:
        db.close()

    # Send welcome email — isolated so errors never interrupt registration
    try:
        send_welcome_email(email_clean, fname_clean)
        print(f"[SIGNUP] ✅ Welcome email sent to {email_clean}")
    except Exception as mail_err:
        print(f"[SIGNUP] ⚠️ Welcome email failed (non-fatal): {mail_err}")

    token = generate_token(user_id)
    return jsonify({'token': token, 'user': {'id': user_id, 'first_name': first_name, 'email': email}}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    """
    POST /api/login  (also reachable via /api/auth/login)
    Validates email + password using werkzeug check_password_hash.
    Returns 'Login successful' on success or 'Invalid email or password' on failure.
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'message': 'Request body must be valid JSON'}), 400

    email    = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not email or not password:
        return jsonify({'message': 'Invalid email or password'}), 400

    db = get_db()
    try:
        user = db.execute(
            "SELECT * FROM users WHERE email = ?", (email,)
        ).fetchone()
    except Exception as e:
        return jsonify({'message': 'Server error during login', 'error': str(e)}), 500
    finally:
        db.close()

    # Validate password with werkzeug check_password_hash
    if user and check_password_hash(user['password'], password):
        token = generate_token(user['id'])
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'id':         user['id'],
                'first_name': user['first_name'],
                'last_name':  user['last_name'],
                'email':      user['email']
            }
        }), 200

    return jsonify({'message': 'Invalid email or password'}), 401

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data  = request.json
    email = data.get('email')

    if not email:
        return jsonify({'message': 'Email is required'}), 400

    db = get_db()
    try:
        user = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if not user:
            return jsonify({'message': 'If an account exists with this email, a token has been sent.'}), 200

        otp        = generate_otp()
        expires_at = (datetime.datetime.now() + datetime.timedelta(minutes=5)).strftime('%Y-%m-%d %H:%M:%S')

        db.execute("INSERT INTO otp (email, otp, expires_at) VALUES (?, ?, ?)", (email, otp, expires_at))
        db.commit()

        send_otp_email(email, otp)
    finally:
        db.close()

    return jsonify({'message': 'If an account exists with this email, a token has been sent.'}), 200

@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    data  = request.json
    email = data.get('email')
    otp   = data.get('otp')

    if not email or not otp:
        return jsonify({'message': 'Email and OTP are required'}), 400

    db = get_db()
    try:
        record = db.execute(
            "SELECT * FROM otp WHERE email = ? AND otp = ? AND expires_at > CURRENT_TIMESTAMP ORDER BY id DESC LIMIT 1",
            (email, otp)
        ).fetchone()
    finally:
        db.close()

    if record:
        return jsonify({'message': 'OTP verified successfully', 'status': 'valid'}), 200
    else:
        return jsonify({'message': 'Invalid or expired OTP', 'status': 'invalid'}), 400

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data         = request.json
    email        = data.get('email')
    otp          = data.get('otp')
    new_password = data.get('password')

    if not email or not otp or not new_password:
        return jsonify({'message': 'Missing required fields'}), 400

    db = get_db()
    try:
        record = db.execute(
            "SELECT * FROM otp WHERE email = ? AND otp = ? AND expires_at > CURRENT_TIMESTAMP ORDER BY id DESC LIMIT 1",
            (email, otp)
        ).fetchone()

        if not record:
            return jsonify({'message': 'Invalid or expired OTP'}), 400

        pw_hash = generate_password_hash(new_password)
        db.execute("UPDATE users SET password = ? WHERE email = ?", (pw_hash, email))
        db.execute("DELETE FROM otp WHERE email = ?", (email,))
        db.commit()
    finally:
        db.close()

    return jsonify({'message': 'Password reset successfully'}), 200
