from django.db import models
from django.conf import settings
from django.utils import timezone


class Notification(models.Model):
    PRIORITY_CHOICES = (
        ('normal', 'Normal'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    )

    TARGET_ROLE_CHOICES = (
        ('all', 'All Users'),
        ('student', 'Students Only'),
        ('tutor', 'Tutors Only'),
        ('parent', 'Parents Only'),
    )

    title = models.CharField(max_length=255)
    message = models.TextField()
    target_role = models.CharField(max_length=20, choices=TARGET_ROLE_CHOICES, default='all')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='normal')
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} - {self.target_role}"
