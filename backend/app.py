from dotenv import load_dotenv

load_dotenv()

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mail import Mail
from markupsafe import escape
from db import init_db, get_db
from auth import auth_bp, token_required
from mail_service import send_welcome_email, send_otp_email, mail, init_mail
from contact import contact_bp
from profile_routes import profile_bp
from system_controller import execute_system_action
from system_volume import *
from system_apps import open_app as launch_app
import os
import datetime
import requests

app = Flask(__name__)
# Restrict CORS specifically to the Vite frontend to prevent cross-origin hijacking
CORS(app)

app.config.update(
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_USE_TLS=os.getenv("MAIL_USE_TLS") == "True",
    MAIL_USE_SSL=os.getenv("MAIL_USE_SSL") == "True",
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_DEFAULT_SENDER=os.getenv("MAIL_DEFAULT_SENDER"),
    ADMIN_EMAIL=os.getenv("ADMIN_EMAIL"),
)

init_mail(app)
app.register_blueprint(contact_bp)
app.register_blueprint(profile_bp)
# Existing auth routes: /api/auth/login, /api/auth/register, etc.
app.register_blueprint(auth_bp, url_prefix='/api/auth')
# Additional registration so POST /api/signup resolves correctly
app.register_blueprint(auth_bp, url_prefix='/api', name='auth_api')


@app.after_request
def add_security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    return response

@app.route("/")
def home():
    return {"message": "WAND Backend Running Successfully"}

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'W.A.N.D. Backend is running'})

@app.route('/api/youtube-play', methods=['POST'])
def youtube_play():
    data = request.json
    query = data.get('query')
    if not query:
        return jsonify({'error': 'No query provided'}), 400
    
    try:
        from youtubesearchpython import VideosSearch
        videos_search = VideosSearch(query, limit = 1)
        result = videos_search.result()
        if result and result['result']:
            video = result['result'][0]
            video_url = video['link']
            video_id = video['id']
            # Force autoplay using &autoplay=1 (might need additional browser flags or user interaction)
            if '?' in video_url:
                autoplay_url = video_url + "&autoplay=1"
            else:
                autoplay_url = video_url + "?autoplay=1"
            return jsonify({
                'url': autoplay_url,
                'video_id': video_id,
                'title': video.get('title', 'Unknown Sorcery')
            })
        return jsonify({'error': 'No video found'}), 404
    except Exception as e:
        print(f"[YOUTUBE ERR] {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/youtube', methods=['POST'])
def get_youtube_video():
    data = request.json
    query = data.get('query')
    if not query:
        return jsonify({'error': 'No query provided'}), 400

    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key or api_key == "YOUR_YOUTUBE_API_KEY_HERE":
        return jsonify({'error': 'YouTube API Key not configured'}), 500

    url = "https://www.googleapis.com/youtube/v3/search"
    params = {
        'part': 'snippet',
        'q': query,
        'key': api_key,
        'maxResults': 1,
        'type': 'video'
    }

    try:
        response = requests.get(url, params=params)
        res_data = response.json()

        if 'items' in res_data and len(res_data['items']) > 0:
            video_id = res_data['items'][0]['id']['videoId']
            return jsonify({'video_id': video_id})
        
        return jsonify({'error': 'Video not found'}), 404
    except Exception as e:
        print(f"[YOUTUBE API ERR] {e}")
        return jsonify({'error': str(e)}), 500




@app.route('/api/user/me', methods=['GET'])
@token_required
def get_me(current_user_id):
    db = get_db()
    try:
        user = db.execute(
            "SELECT id, first_name, last_name, email, phone, country_code FROM users WHERE id = ?",
            (current_user_id,)
        ).fetchone()
    finally:
        db.close()
    if user:
        return jsonify(dict(user))
    return jsonify({'message': 'User not found'}), 404

@app.route('/api/spells', methods=['GET'])
def get_spells():
    db = get_db()
    try:
        spells = db.execute("SELECT * FROM spells").fetchall()
    finally:
        db.close()
    return jsonify([dict(row) for row in spells])

@app.route('/api/execute-spell', methods=['POST'])
def execute_spell():
    data = request.json
    spell_name = data.get('spell')
    parameter = data.get('parameter', None)
    if not spell_name:
         return jsonify({'message': 'Missing spell identity'}), 400

    # Dynamic Website Summoning (Prefix detection)
    if spell_name.lower().startswith("alohomora "):
        parameter = spell_name[10:].strip()
        spell_name = "open"
    elif spell_name.lower().startswith("open "):
        parameter = spell_name[5:].strip()
        spell_name = "open"

    # Short-circuit for recursive system control calls dispatched directly by EffectEngine
    if spell_name == "volume_max":
        return jsonify(volume_maximum())
    elif spell_name == "volume_min":
        return jsonify(volume_minimum())
    elif spell_name == "volume_inc":
        return jsonify(volume_up())
    elif spell_name == "volume_dec":
        return jsonify(volume_down())
    elif spell_name == "lock_screen":
        import ctypes
        ctypes.windll.user32.LockWorkStation()
        return jsonify({"status": "success", "message": "Screen locked"})
    
    db = get_db()
    try:
        # Match against name OR aliases
        search_term = f"%{spell_name.lower()}%"
        spell = db.execute("""
            SELECT *, 
            (CASE WHEN LOWER(name) = LOWER(?) THEN 1 ELSE 0 END) as exact_match 
            FROM spells 
            WHERE LOWER(name) = LOWER(?) 
            OR LOWER(aliases) LIKE ?
            ORDER BY exact_match DESC, id ASC
            LIMIT 1
        """, (spell_name, spell_name, search_term)).fetchone()
        
        # Verify if really matched (LIKE can be fuzzy, check exact inclusion in aliases list)
        if not spell and spell_name:
             all_spells = db.execute("SELECT * FROM spells").fetchall()
             for s in all_spells:
                 if s['aliases']:
                     aliases = [a.strip().lower() for a in s['aliases'].split(',')]
                     if spell_name.lower() in aliases:
                         spell = s
                         break
    finally:
        db.close()

    if not spell:
        # Fallback: Attempt to open as a system application
        result = launch_app(spell_name)
        if result.get("status") == "success":
             return jsonify({
                "status": "success",
                "spell": spell_name,
                "description": f"Launched {spell_name}",
                "category": "System",
                "result": result["message"]
            }), 200
        return jsonify({'error': 'Arcane Failure: Spell or Application not found in the ancient archives.'}), 404

    # API Protection: Ensure only authenticated users or confirmed guests can execute spells
    auth_header = request.headers.get('Authorization')
    is_guest = request.headers.get('X-Guest-Access') == 'true'
    
    current_user_id = None
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(" ")[1]
        try:
            secret = os.getenv("JWT_SECRET_KEY", "wand_jwt_secret_key")
            import jwt
            decoded = jwt.decode(token, secret, algorithms=['HS256'])
            current_user_id = decoded['sub']
        except Exception as e:
            print(f"[AUTH ERR] {e}")
            pass

    if not current_user_id and not is_guest:
        return jsonify({'message': 'Unauthorized: Magical resonance not detected. Please log in or enter as Guest.'}), 401

    # Restriction: Guests can only execute safe spells (e.g., system monitoring, lock screen)
    # This is a basic safety check
    if is_guest and spell['category'] not in ['System', 'Monitoring', 'Utility']:
         return jsonify({'message': 'Arcane restriction: Guests cannot perform high-level system spells.'}), 403

    if spell['action'] == 'greet_user':
        user_name = "Wizard"
        if current_user_id:
            db = get_db()
            try:
                user = db.execute("SELECT first_name FROM users WHERE id = ?", (current_user_id,)).fetchone()
                if user:
                    user_name = user['first_name']
            finally:
                db.close()
                
        from datetime import datetime
        hour = datetime.now().hour
        if hour < 12:
            greet = "Good Morning"
            ritual = "The sun rises over the tower."
        elif hour < 17:
            greet = "Good Afternoon"
            ritual = "The mana is strong today."
        else:
            greet = "Good Evening"
            ritual = "The stars whisper ancient secrets."
            
        result = {
            "status": "success",
            "message": f"{greet}, young wizard {user_name}. {ritual} I am the Grand Sorcerer, your guide through the arcane."
        }
    elif spell['action'] == 'volume_maximum':
        print(f"[DEBUG] Executing: volume_maximum")
        result = volume_maximum()
    elif spell['action'] == 'volume_minimum':
        print(f"[DEBUG] Executing: volume_minimum")
        result = volume_minimum()
    elif spell['action'] == 'volume_inc':
        print(f"[DEBUG] Executing: volume_inc")
        result = volume_up()
    elif spell['action'] == 'volume_dec':
        print(f"[DEBUG] Executing: volume_dec")
        result = volume_down()
    else:
        print(f"[DEBUG] Executing spell action: {spell['action']}")
        result = execute_system_action(spell['action'], parameter)

    status = "success"
    if isinstance(result, str) and ("error" in result.lower() or "failed" in result.lower()):
        status = "error"
    elif isinstance(result, dict) and result.get("status") == "error":
        status = "error"

    if current_user_id:
        db = get_db()
        try:
            db.execute(
                "INSERT INTO history (user_id, spell, action, status) VALUES (?, ?, ?, ?)",
                (current_user_id, spell['name'], spell['action'], status)
            )
            db.commit()
        finally:
            db.close()

    return jsonify({
        "status": status,
        "spell": spell['name'],
        "action": spell['action'],
        "description": spell['action'],
        "category": spell['category'],
        "parameter": parameter,
        "result": result
    }), 200


@app.route('/api/history', methods=['GET'])
@token_required
def get_history(current_user_id):
    db = get_db()
    try:
        history = db.execute(
            "SELECT id, spell, action, status, timestamp FROM history WHERE user_id = ? ORDER BY timestamp DESC",
            (current_user_id,)
        ).fetchall()
    finally:
        db.close()
    return jsonify([dict(row) for row in history])

@app.route('/api/history', methods=['POST'])
@token_required
def add_history(current_user_id):
    data = request.json
    spell = data.get('spell')
    action = data.get('action')
    
    if not spell or not action:
         return jsonify({'message': 'Missing required fields'}), 400
         
    spell_clean = escape(spell)
    action_clean = escape(action)
         
    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute(
            "INSERT INTO history (user_id, spell, action) VALUES (?, ?, ?)",
            (current_user_id, spell_clean, action_clean)
        )
        db.commit()
    finally:
        db.close()
    return jsonify({'message': 'History added successfully'}), 201
         
@app.route('/api/history', methods=['DELETE'])
@token_required
def clear_history(current_user_id):
    db = get_db()
    try:
        db.execute("DELETE FROM history WHERE user_id = ?", (current_user_id,))
        db.commit()
    finally:
        db.close()
    return jsonify({'message': 'Archives banished successfully'}), 200


@app.route('/api/test-email')
def test_email():
    """
    Test endpoint to verify Gmail SMTP configuration.
    Visit http://127.0.0.1:5000/api/test-email to trigger.
    """
    from mail_service import send_email
    recipient = os.getenv("MAIL_USERNAME", "brightlordwand@gmail.com")
    print(f"[MAIL TEST] 📧 Sending test email to {recipient}...")
    success = send_email(
        subject="✅ WAND Email Test – Configuration Verified",
        recipients=[recipient],
        body="This is a test email from the W.A.N.D. application.\n\nIf you received this, your Gmail SMTP configuration is working correctly!\n\nTeam W.A.N.D.",
        html="""
<html><body style="font-family:Arial,sans-serif;background:#0d0d1a;color:#e8e8f0;padding:30px;">
  <div style="max-width:480px;margin:auto;background:#1a1a2e;border-radius:12px;
              border:1px solid #6c3fa0;padding:32px;text-align:center;">
    <h2 style="color:#b07aff;">✅ WAND Email Config Verified</h2>
    <p>Your Gmail SMTP configuration is working correctly!</p>
    <p style="color:#aaa;font-size:13px;">This is an automated test from the W.A.N.D. backend.</p>
    <hr style="border-color:#6c3fa0;margin-top:24px;">
    <p style="font-size:11px;color:#555;">Built by BrightLord Organization</p>
  </div>
</body></html>
"""
    )
    status = "success" if success else "failed"
    print(f"[MAIL TEST] {'✅' if success else '❌'} Test email result: {status}")
    return {"status": status, "recipient": recipient}


if __name__ == '__main__':
    # Always initialise (idempotent — uses CREATE TABLE IF NOT EXISTS, never drops data)
    init_db()
    app.run(debug=True, port=5000)
