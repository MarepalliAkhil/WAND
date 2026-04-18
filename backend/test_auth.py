import os
import requests
import sqlite3
import sys

# Force UTF-8 output on Windows to handle unicode symbols
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE_URL  = "http://127.0.0.1:5000"
DB_PATH   = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wand.db')
TEST_EMAIL = "harry@hogwarts.edu"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def cleanup_test_user():
    """Remove test user + their OTPs so the test can be re-run cleanly."""
    db = sqlite3.connect(DB_PATH)
    db.execute("DELETE FROM otp   WHERE email = ?", (TEST_EMAIL,))
    db.execute("DELETE FROM users WHERE email = ?", (TEST_EMAIL,))
    db.commit()
    db.close()

# ---------------------------------------------------------------------------
# Full auth flow
# ---------------------------------------------------------------------------

def test_auth_flow():
    # Pre-test cleanup (idempotent re-runs)
    cleanup_test_user()

    # 1. Register
    print("\n[1/6] Testing Registration...")
    reg_data = {
        "first_name": "Harry",
        "last_name":  "Potter",
        "email":      TEST_EMAIL,
        "phone":      "1234567890",
        "password":   "stupefy123"
    }
    r = requests.post(f"{BASE_URL}/api/auth/register", json=reg_data)
    print(f"  Status: {r.status_code} | Response: {r.json()}")
    assert r.status_code == 201, f"Registration failed: {r.text}"

    # 2. Login
    print("[2/6] Testing Login...")
    r = requests.post(f"{BASE_URL}/api/auth/login",
                      json={"email": TEST_EMAIL, "password": "stupefy123"})
    print(f"  Status: {r.status_code} | Response: {r.json()}")
    assert r.status_code == 200, f"Login failed: {r.text}"
    token = r.json().get("token")
    print(f"  Token: {token[:30]}...")

    # 3. Forgot Password (triggers OTP email)
    print("[3/6] Testing Forgot Password (OTP email)...")
    r = requests.post(f"{BASE_URL}/api/auth/forgot-password",
                      json={"email": TEST_EMAIL})
    print(f"  Status: {r.status_code} | Response: {r.json()}")
    assert r.status_code == 200, f"Forgot-password failed: {r.text}"

    # Read OTP directly from DB (simulates what arrives in inbox)
    db = sqlite3.connect(DB_PATH)
    row = db.execute(
        "SELECT otp FROM otp WHERE email = ? ORDER BY id DESC LIMIT 1",
        (TEST_EMAIL,)
    ).fetchone()
    db.close()
    assert row, "No OTP found in database after forgot-password request!"
    otp = row[0]
    print(f"  OTP extracted from DB: {otp}")

    # 4. Verify OTP
    print("[4/6] Testing Verify OTP...")
    r = requests.post(f"{BASE_URL}/api/auth/verify-otp",
                      json={"email": TEST_EMAIL, "otp": otp})
    print(f"  Status: {r.status_code} | Response: {r.json()}")
    assert r.status_code == 200, f"Verify-OTP failed: {r.text}"

    # 5. Reset Password
    print("[5/6] Testing Reset Password...")
    r = requests.post(f"{BASE_URL}/api/auth/reset-password",
                      json={"email": TEST_EMAIL, "otp": otp, "password": "new_magical_password1"})
    print(f"  Status: {r.status_code} | Response: {r.json()}")
    assert r.status_code == 200, f"Reset-password failed: {r.text}"

    # 6. Login with new password
    print("[6/6] Testing Login with new password...")
    r = requests.post(f"{BASE_URL}/api/auth/login",
                      json={"email": TEST_EMAIL, "password": "new_magical_password1"})
    print(f"  Status: {r.status_code} | Response: {r.json()}")
    assert r.status_code == 200, f"Login with new password failed: {r.text}"

    print("\n[PASS] All auth tests passed!")

    # Post-test cleanup
    cleanup_test_user()
    print("[CLEAN] Test user cleaned up from DB.\n")


if __name__ == "__main__":
    # Quick server reachability check before running tests
    try:
        requests.get(f"{BASE_URL}/api/health", timeout=3)
    except Exception:
        print("[ERROR] Cannot reach backend at http://127.0.0.1:5000")
        print("        Start the backend first:  python app.py")
        raise SystemExit(1)

    try:
        test_auth_flow()
    except AssertionError as e:
        print(f"\n[FAIL] Test FAILED: {e}")
    except Exception as e:
        import traceback
        print(f"\n[ERROR] Unexpected error: {e}")
        traceback.print_exc()
