# live_sessions/models.py
from django.db import models
from django.conf import settings


class LiveSession(models.Model):
    title = models.CharField(max_length=255)
    course = models.CharField(max_length=100, blank=True)
    instructor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='live_sessions')
    start_time = models.DateTimeField()
    duration = models.PositiveIntegerField(help_text="Duration in minutes")
    students = models.TextField(blank=True, null=True)  # Optional JSON or comma-separated enrolled students

    # Platform choice
    PLATFORM_CHOICES = (
        ('webrtc', 'WebRTC (Peer-to-Peer)'),
        ('meet', 'Google Meet'),
    )
    platform = models.CharField(max_length=20, choices=PLATFORM_CHOICES, default='webrtc')

    # Common fields
    meeting_id = models.CharField(max_length=255, unique=True)  # e.g., session_abc123

    # WebRTC specific
    webrtc_room_id = models.CharField(max_length=255, blank=True, null=True, unique=True)

    # Google Meet specific
    join_url = models.URLField(max_length=500, blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-start_time']

    def __str__(self):
        return f"{self.title} ({self.get_platform_display()}) by {self.instructor}"