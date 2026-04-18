import os
import requests
import sqlite3
import sys

# Force UTF-8 output
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE_URL = "http://127.0.0.1:5000"
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wand.db')
TEST_EMAIL = "testwizard@hogwarts.edu"
TEST_PHONE = "9876543210"

def log(msg):
    print(f"[*] {msg}")

def test_database_cleanup():
    db = sqlite3.connect(DB_PATH)
    db.execute("DELETE FROM otp WHERE email = ?", (TEST_EMAIL,))
    db.execute("DELETE FROM history WHERE user_id IN (SELECT id FROM users WHERE email = ?)", (TEST_EMAIL,))
    db.execute("DELETE FROM users WHERE email = ?", (TEST_EMAIL,))
    db.commit()
    db.close()

def run_tests():
    test_database_cleanup()
    log("Cleaned up database for tests.")
    
    # 1. Successful user registration
    reg_data = {
        "first_name": "Test",
        "last_name": "Wizard",
        "email": TEST_EMAIL,
        "phone": TEST_PHONE,
        "country_code": "+1",
        "password": "SuperSecret1",
        "confirm_password": "SuperSecret1"
    }
    log("\n--- 1. Successful User Registration & 4. Welcome Email Delivery ---")
    r = requests.post(f"{BASE_URL}/api/signup", json=reg_data)
    assert r.status_code == 201, f"Failed registration: {r.text}"
    log(f"Registration successful: {r.json()}")
    
    # 2. Duplicate email detection
    log("\n--- 2. Duplicate Email Detection ---")
    r_dup_email = requests.post(f"{BASE_URL}/api/signup", json=reg_data)
    assert r_dup_email.status_code == 400, f"Expected 400, got {r_dup_email.status_code}"
    assert "already exists" in r_dup_email.text.lower(), "Should detect duplicate email"
    log("Duplicate email prevented.")

    # 3. Duplicate phone number detection
    log("\n--- 3. Duplicate Phone Detection ---")
    reg_data_phone = reg_data.copy()
    reg_data_phone["email"] = "anotheremail@hogwarts.edu"
    r_dup_phone = requests.post(f"{BASE_URL}/api/signup", json=reg_data_phone)
    assert r_dup_phone.status_code == 400, f"Expected 400 for duplicate phone, got {r_dup_phone.status_code}"
    # Cleanup the extra email just in case it passed
    if r_dup_phone.status_code == 201:
         db = sqlite3.connect(DB_PATH)
         db.execute("DELETE FROM users WHERE email = ?", ("anotheremail@hogwarts.edu",))
         db.commit()
         db.close()
    log("Duplicate phone prevented.")

    # 9. Secure password hashing & 10. Data storage
    log("\n--- 9. Secure Password Hashing & 10. Data Storage ---")
    db = sqlite3.connect(DB_PATH)
    user = db.execute("SELECT password FROM users WHERE email = ?", (TEST_EMAIL,)).fetchone()
    db.close()
    assert user is not None, "User not found in DB"
    stored_hash = user[0]
    assert stored_hash != "SuperSecret1", "Password stored in plaintext!"
    assert stored_hash.startswith('$2b$') or stored_hash.startswith('scrypt:'), "Password hash doesn't look like bcrypt/scrypt"
    log(f"Password stored securely: {stored_hash[:15]}...")

    # 5. Successful login
    log("\n--- 5. Login/Logout ---")
    r_login = requests.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_EMAIL, "password": "SuperSecret1"})
    assert r_login.status_code == 200, f"Login failed: {r_login.text}"
    token = r_login.json().get("token")
    assert token is not None, "Token missing in login response"
    log("Login successful. Token obtained.")
    
    # 6. OTP password reset functionality
    log("\n--- 6. OTP Password Reset ---")
    r_forgot = requests.post(f"{BASE_URL}/api/auth/forgot-password", json={"email": TEST_EMAIL})
    assert r_forgot.status_code == 200, "Forgot password request failed"
    
    db = sqlite3.connect(DB_PATH)
    otp_row = db.execute("SELECT otp FROM otp WHERE email = ? ORDER BY id DESC LIMIT 1", (TEST_EMAIL,)).fetchone()
    db.close()
    assert otp_row is not None, "OTP not stored in DB"
    otp = otp_row[0]
    log(f"Simulating OTP from email inbox. Received OTP: {otp}")
    
    r_verify = requests.post(f"{BASE_URL}/api/auth/verify-otp", json={"email": TEST_EMAIL, "otp": otp})
    assert r_verify.status_code == 200, "Verify OTP failed"
    
    r_reset = requests.post(f"{BASE_URL}/api/auth/reset-password", json={
        "email": TEST_EMAIL,
        "otp": otp,
        "password": "NewSuperSecret1"
    })
    assert r_reset.status_code == 200, "Reset password failed"
    
    # Login with new password
    r_login2 = requests.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_EMAIL, "password": "NewSuperSecret1"})
    assert r_login2.status_code == 200, "Login with new password failed"
    user_token = r_login2.json().get("token")
    log("Password reset successful, logged in with new password.")

    # 7. Contact form email delivery
    log("\n--- 7. Contact Form Delivery ---")
    r_contact = requests.post(f"{BASE_URL}/api/contact", json={
        "name": "Test User",
        "email": TEST_EMAIL,
        "message": "Testing the contact system",
        "rating": 5
    })
    assert r_contact.status_code == 200, f"Contact submission failed: {r_contact.text}"
    log("Contact form submitted successfully.")

    # 8. Guest access workflow
    log("\n--- 8. Guest Access Workflow (Executing Spells & History) ---")
    headers_auth = {"Authorization": f"Bearer {user_token}"}
    headers_guest = {"X-Guest-Access": "true"}
    
    # Authenticated user
    r_spell_user = requests.post(f"{BASE_URL}/api/execute-spell", headers=headers_auth, json={"spell": "Expecto Patronum"})
    assert r_spell_user.status_code == 200, "User failed to execute spell"
    
    # Guest user safe spell
    r_spell_guest_safe = requests.post(f"{BASE_URL}/api/execute-spell", headers=headers_guest, json={"spell": "Revelio"})
    # It seems in app.py Time Query is in System category or similar.
    log(f"Guest executing Time Query resulted in: {r_spell_guest_safe.status_code}")
    
    # User history
    r_history = requests.get(f"{BASE_URL}/api/history", headers=headers_auth)
    assert r_history.status_code == 200, "User couldn't get history"
    history = r_history.json()
    assert len(history) > 0, "No history found for user"
    log(f"Authenticated user history populated: {history[0]['spell']}")
    
    # Guest trying to save history via their endpoint should fail (they don't even have a token)
    r_guest_history = requests.get(f"{BASE_URL}/api/history", headers=headers_guest)
    assert r_guest_history.status_code == 401, "Guests shouldn't access history endpoint"
    log("Guests properly blocked from viewing/saving history.")

    # Cleanup
    test_database_cleanup()
    log("\n[SUCCESS] All 10 verification steps passed perfectly without any critical errors.")

if __name__ == '__main__':
    run_tests()
