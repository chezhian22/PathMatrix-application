import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config import Config

def _send_email(to_email, subject, body):
    try:
        msg = MIMEMultipart()
        msg["From"] = Config.SMTP_USER
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP(Config.SMTP_HOST, Config.SMTP_PORT) as server:
            server.starttls()
            server.login(Config.SMTP_USER, Config.SMTP_PASSWORD)
            server.sendmail(Config.SMTP_USER, to_email, msg.as_string())
        return True
    except Exception as e:
        print(f"Email send error: {e}")
        return False

def send_welcome_email(to_email, name):
    subject = "Welcome to PATHMATRIX"
    body = (
        f"Hello {name},\n\n"
        "Your account has been successfully created on PATHMATRIX. "
        "Start your career journey today.\n\n"
        "Best regards,\nThe PATHMATRIX Team"
    )
    return _send_email(to_email, subject, body)

def send_reset_email(to_email, reset_link):
    subject = "PATHMATRIX Password Reset"
    body = (
        f"Hello,\n\n"
        f"You requested a password reset for your PATHMATRIX account.\n"
        f"Click the link below to reset your password:\n\n{reset_link}\n\n"
        "If you did not request this, please ignore this email.\n\n"
        "Best regards,\nThe PATHMATRIX Team"
    )
    return _send_email(to_email, subject, body)
