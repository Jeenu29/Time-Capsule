from django.core.mail import send_mail
from django.conf import settings

def send_otp_email(email, otp):
    subject = "Your Time Capsule OTP"
    message = f"Your OTP is {otp}. It will expire soon."
    from_email = settings.EMAIL_HOST_USER
    send_mail(subject, message, from_email, [email])
