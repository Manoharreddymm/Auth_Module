import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.config.settings import settings

#this is the only place in the app that should send emails. all email content is generated here, and all emails are sent through the same SMTP server. this makes it easy to change the email provider or update the email templates in the future.
def send_email(to: str, subject: str, html: str):
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"]    = settings.SMTP_USERNAME
    msg["To"]      = to
    msg.attach(MIMEText(html, "html"))
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
        server.starttls()
        server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        server.sendmail(settings.SMTP_USERNAME, to, msg.as_string())


def send_verification_email(to: str, code: str):
    html = f"""
    <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px">
      <h2 style="color:#6c63ff">Verify your email</h2>
      <p>Enter this code in the app. Expires in 24 hours.</p>
      <div style="background:#1a1d27;border:2px solid #6c63ff;border-radius:12px;
                  padding:32px;text-align:center;margin:24px 0">
        <span style="font-size:3rem;font-weight:700;letter-spacing:16px;color:#fff">{code}</span>
      </div>
      <p style="color:#999;font-size:12px">If you did not create an account, ignore this email.</p>
    </div>
    """
    send_email(to, "Your AuthApp verification code", html)


def send_password_reset_email(to: str, code: str):
    html = f"""
    <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px">
      <h2 style="color:#6c63ff">Reset your password</h2>
      <p>Enter this code in the app. Expires in 30 minutes.</p>
      <div style="background:#1a1d27;border:2px solid #6c63ff;border-radius:12px;
                  padding:32px;text-align:center;margin:24px 0">
        <span style="font-size:3rem;font-weight:700;letter-spacing:16px;color:#fff">{code}</span>
      </div>
      <p style="color:#999;font-size:12px">If you did not request this, ignore this email.</p>
    </div>
    """
    send_email(to, "Your AuthApp password reset code", html)
