import os
from flask import Flask
from mail_service import send_welcome_email, send_otp_email, send_contact_email, mail
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

def test_config():
    app = Flask(__name__)

    # Configure Flask-Mail
    app.config['MAIL_SERVER']         = os.environ.get('MAIL_SERVER', 'smtp.gmail.com')
    app.config['MAIL_PORT']           = int(os.environ.get('MAIL_PORT', 587))
    app.config['MAIL_USE_TLS']        = os.environ.get('MAIL_USE_TLS', 'True') == 'True'
    app.config['MAIL_USE_SSL']        = os.environ.get('MAIL_USE_SSL', 'False') == 'True'
    app.config['MAIL_USERNAME']       = os.environ.get('MAIL_USERNAME')
    app.config['MAIL_PASSWORD']       = os.environ.get('MAIL_PASSWORD')
    app.config['MAIL_DEFAULT_SENDER'] = os.environ.get('MAIL_DEFAULT_SENDER')
    app.config['ADMIN_EMAIL']         = os.environ.get('ADMIN_EMAIL')

    mail.init_app(app)

    recipient = os.environ.get('MAIL_USERNAME')

    with app.app_context():
        print(f"\n{'='*55}")
        print(f"  W.A.N.D. Mail Service Test")
        print(f"  SMTP : {app.config['MAIL_SERVER']}:{app.config['MAIL_PORT']}")
        print(f"  From : {app.config['MAIL_DEFAULT_SENDER']}")
        print(f"  To   : {recipient}")
        print(f"{'='*55}\n")

        # 1. Basic connectivity test
        print("[1/3] Sending basic test email...")
        ok = send_welcome_email(recipient, "Test User")
        print("  Result:", "SUCCESS ✅" if ok else "FAILED ❌")

        # 2. OTP email test
        print("[2/3] Sending OTP test email...")
        ok = send_otp_email(recipient, "123456")
        print("  Result:", "SUCCESS ✅" if ok else "FAILED ❌")

        # 3. Contact/feedback email test
        print("[3/3] Sending contact form test email...")
        ok = send_contact_email("Test User", recipient, "This is a mail service test.", 5)
        print("  Result:", "SUCCESS ✅" if ok else "FAILED ❌")

        print(f"\n{'='*55}")
        print("All tests complete. Check your inbox.")
        print(f"{'='*55}\n")

if __name__ == "__main__":
    pw = os.environ.get('MAIL_PASSWORD', '')
    if not pw or pw in ('YOUR_GMAIL_APP_PASSWORD', ''):
        print("\n[WARNING] MAIL_PASSWORD is not set or is still the placeholder.")
        print("  Open backend/.env and replace YOUR_GMAIL_APP_PASSWORD")
        print("  with a real 16-character Gmail App Password.")
        print("  Guide: https://support.google.com/accounts/answer/185833\n")
    else:
        test_config()
