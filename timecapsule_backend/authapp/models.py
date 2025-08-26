from django.db import models
import random
from django.contrib.auth.models import User
from django.utils import timezone

def generate_otp():
    return str(random.randint(100000, 999999))

class EmailOTP(models.Model):
    email = models.EmailField(unique=True)
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.otp:
            self.otp = generate_otp()
        super().save(*args, **kwargs)

class Capsule(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    letter = models.TextField(blank=True)
    unlock_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_locked(self):
        from django.utils import timezone
        return self.unlock_at > timezone.now()

    def __str__(self):
        return self.title

class CapsuleFile(models.Model):
    capsule = models.ForeignKey(Capsule, related_name='files', on_delete=models.CASCADE)
    file = models.FileField(upload_to='capsules/files/')

    def __str__(self):
        return self.file.name
