import traceback
from flask_mail import Mail, Message
from flask import current_app

mail = Mail()

def init_mail(app):
    mail.init_app(app)

def send_email(subject, recipients, body, html=None):
    """Send an email. Optionally provide an HTML body; plain text is always the fallback."""
    try:
        msg = Message(
            subject=subject,
            recipients=recipients,
            body=body,
            html=html,
            sender=current_app.config['MAIL_DEFAULT_SENDER']
        )
        mail.send(msg)
        print(f"[MAIL] ✅ Email sent successfully to {recipients} | Subject: '{subject}'")
        return True
    except Exception as e:
        print(f"[MAIL] ❌ Email sending failed to {recipients}: {e}")
        traceback.print_exc()
        return False

# ---------------------------------------------------------------------------
# Welcome Email
# ---------------------------------------------------------------------------
def send_welcome_email(user_email, user_name):
    subject = "Welcome to W.A.N.D. – Your Registration is Confirmed!"
    body = f"""Hello {user_name},

Thank you for registering with W.A.N.D. (Wand-Activated Neural Director)!

Your account has been successfully created and you are all set to begin
your magical journey.

What you can do with W.A.N.D.:
  ✦ Cast powerful system-control spells
  ✦ Monitor your system health in real-time
  ✦ Use Voice Mode to speak commands
  ✦ Track your spell history

If you have any questions, simply reply to this email.

Welcome to the order,
Team W.A.N.D.
Built by BrightLord Organization
"""
    html = f"""
<html>
<body style="margin:0;padding:0;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0d1a;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0"
             style="background:#1a1a2e;border-radius:16px;
                    border:1px solid #6c3fa0;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td align="center"
              style="background:linear-gradient(135deg,#2a1a4e 0%,#1a1a2e 100%);
                     padding:36px 32px 28px;">
            <div style="font-size:40px;margin-bottom:8px;">⚡</div>
            <h1 style="margin:0;font-size:26px;color:#b07aff;
                       letter-spacing:2px;">W.A.N.D.</h1>
            <p style="margin:6px 0 0;font-size:13px;color:#8866cc;
                      letter-spacing:1px;">WAND-ACTIVATED NEURAL DIRECTOR</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 36px;color:#e0d8f0;">
            <h2 style="margin:0 0 16px;font-size:20px;color:#d4b8ff;">
              Welcome, {user_name}! 🎉
            </h2>
            <p style="margin:0 0 14px;line-height:1.7;color:#c0b0e0;">
              Thank you for registering with <strong style="color:#b07aff;">W.A.N.D.</strong>
              Your account has been <strong style="color:#78ff78;">successfully created</strong>
              and you are all set to begin your magical journey.
            </p>
            <p style="margin:0 0 24px;line-height:1.7;color:#c0b0e0;">
              You can now log in and start casting powerful system spells,
              monitor your machine's health, and explore all that W.A.N.D. has to offer.
            </p>

            <!-- Feature highlights -->
            <table width="100%" cellpadding="0" cellspacing="0"
                   style="background:#12102a;border-radius:10px;
                          border:1px solid #3d2a6e;margin-bottom:28px;">
              <tr><td style="padding:20px 24px;">
                <p style="margin:0 0 14px;font-size:13px;font-weight:bold;
                           color:#b07aff;letter-spacing:1px;">WHAT YOU CAN DO WITH W.A.N.D.</p>
                <table cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding:5px 10px 5px 0;font-size:18px;">✦</td>
                    <td style="padding:5px 0;font-size:14px;color:#d0c0f0;">
                      Cast powerful <strong>system-control spells</strong>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:5px 10px 5px 0;font-size:18px;">✦</td>
                    <td style="padding:5px 0;font-size:14px;color:#d0c0f0;">
                      Monitor your <strong>system health</strong> in real-time
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:5px 10px 5px 0;font-size:18px;">✦</td>
                    <td style="padding:5px 0;font-size:14px;color:#d0c0f0;">
                      Use <strong>Voice Mode</strong> to speak commands
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:5px 10px 5px 0;font-size:18px;">✦</td>
                    <td style="padding:5px 0;font-size:14px;color:#d0c0f0;">
                      Track your full <strong>spell history</strong>
                    </td>
                  </tr>
                </table>
              </td></tr>
            </table>

            <!-- CTA button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center" style="padding-bottom:8px;">
                <a href="http://localhost:5173"
                   style="display:inline-block;padding:14px 40px;
                          background:linear-gradient(135deg,#7c3aed,#9f5fff);
                          color:#fff;text-decoration:none;border-radius:8px;
                          font-size:15px;font-weight:bold;letter-spacing:0.5px;">
                  ⚡ Launch W.A.N.D.
                </a>
              </td></tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center"
              style="padding:20px 32px;background:#0f0f1e;
                     border-top:1px solid #2e1f50;">
            <p style="margin:0;font-size:11px;color:#4a3a6a;">
              You received this email because you registered for a W.A.N.D. account.<br>
              Built with ✨ by <strong style="color:#6c3fa0;">BrightLord Organization</strong>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
"""
    return send_email(subject, [user_email], body, html)

# ---------------------------------------------------------------------------
# Contact / Feedback Email (to admin)
# ---------------------------------------------------------------------------
def send_contact_email(name, email, message, rating):
    subject = f"[W.A.N.D. Feedback] New {rating}/5 ★ submission from {name}"
    body = f"""New Feedback Received

Name   : {name}
Email  : {email}
Rating : {rating}/5
Message:
{message}
"""
    stars = "★" * int(rating) + "☆" * (5 - int(rating))
    html = f"""
<html><body style="font-family:Arial,sans-serif;background:#0d0d1a;color:#e8e8f0;padding:30px;">
  <div style="max-width:520px;margin:auto;background:#1a1a2e;border-radius:12px;
              border:1px solid #6c3fa0;padding:32px;">
    <h2 style="color:#b07aff;">📬 New Feedback – W.A.N.D.</h2>
    <table style="width:100%;border-collapse:collapse;">
      <tr><td style="padding:6px;"><strong>Name</strong></td>
          <td style="padding:6px;">{name}</td></tr>
      <tr><td style="padding:6px;"><strong>Email</strong></td>
          <td style="padding:6px;"><a href="mailto:{email}" style="color:#b07aff;">{email}</a></td></tr>
      <tr><td style="padding:6px;"><strong>Rating</strong></td>
          <td style="padding:6px;font-size:18px;color:#f5c518;">{stars} ({rating}/5)</td></tr>
    </table>
    <p style="margin-top:16px;"><strong>Message:</strong></p>
    <blockquote style="border-left:3px solid #6c3fa0;margin-left:0;padding-left:16px;
                       color:#ccc;">{message}</blockquote>
  </div>
</body></html>
"""
    # Send to both admin and the user who submitted the feedback
    recipients = [current_app.config['ADMIN_EMAIL'], email]
    return send_email(subject, recipients, body, html)

# ---------------------------------------------------------------------------
# OTP Email (password recovery)
# ---------------------------------------------------------------------------
def send_otp_email(email, otp):
    subject = "W.A.N.D. Password Reset – Your OTP Code"
    body = f"""Your OTP for password reset is: {otp}

This OTP is valid for 5 minutes.
Do NOT share this code with anyone.

If you did not request a password reset, please ignore this email.

Team W.A.N.D.
"""
    html = f"""
<html><body style="font-family:Arial,sans-serif;background:#0d0d1a;color:#e8e8f0;padding:30px;">
  <div style="max-width:480px;margin:auto;background:#1a1a2e;border-radius:12px;
              border:1px solid #6c3fa0;padding:32px;text-align:center;">
    <h2 style="color:#b07aff;">🔐 Password Reset OTP</h2>
    <p>Use the code below to reset your W.A.N.D. account password.</p>
    <div style="font-size:42px;font-weight:bold;letter-spacing:12px;
                color:#fff;background:#2a1f3d;padding:20px 30px;
                border-radius:10px;margin:24px 0;">{otp}</div>
    <p style="color:#aaa;font-size:13px;">⏱ Valid for <strong>5 minutes</strong> only.</p>
    <p style="color:#aaa;font-size:13px;">Do NOT share this code with anyone.</p>
    <hr style="border-color:#6c3fa0;margin-top:24px;">
    <p style="font-size:11px;color:#555;">If you did not request a password reset, ignore this email.</p>
  </div>
</body></html>
"""
    return send_email(subject, [email], body, html)
