from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


class Resource(models.Model):
    RESOURCE_TYPES = (
        ('document', 'Document'),
        ('video', 'Video'),
        ('image', 'Image'),
        ('audio', 'Audio'),
        ('other', 'Other'),
    )

    SUBJECT_CHOICES = (
        ('math', 'Mathematics'),
        ('physics', 'Physics'),
        ('chemistry', 'Chemistry'),
        ('biology', 'Biology'),
        ('english', 'English'),
        ('history', 'History'),
        ('geography', 'Geography'),
        ('computer_science', 'Computer Science'),
        ('programming', 'Programming'),
        ('other', 'Other'),
    )

    GRADE_CHOICES = (
        ('grade_7', 'Grade 7'),
        ('grade_8', 'Grade 8'),
        ('grade_9', 'Grade 9'),
        ('grade_10', 'Grade 10'),
        ('grade_11', 'Grade 11'),
        ('grade_12', 'Grade 12'),
        ('college', 'College'),
        ('all', 'All Levels'),
    )

    title = models.CharField(max_length=255, help_text="Title of the resource")
    description = models.TextField(blank=True, null=True, help_text="Description of the resource")

    file = models.FileField(upload_to='resources/', help_text="Uploaded file")
    file_type = models.CharField(max_length=20, choices=RESOURCE_TYPES, help_text="Type of the resource file")

    subject = models.CharField(max_length=50, choices=SUBJECT_CHOICES, help_text="Subject category")
    grade_level = models.CharField(max_length=20, choices=GRADE_CHOICES, help_text="Target grade level")

    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploaded_resources')
    uploaded_at = models.DateTimeField(default=timezone.now)

    is_active = models.BooleanField(default=True, help_text="Whether the resource is active and available")

    # Optional metadata
    file_size = models.PositiveIntegerField(blank=True, null=True, help_text="File size in bytes")
    duration = models.DurationField(blank=True, null=True, help_text="Duration for videos/audio (HH:MM:SS)")

    class Meta:
        ordering = ['-uploaded_at']
        verbose_name = 'Resource'
        verbose_name_plural = 'Resources'

    def __str__(self):
        return f"{self.title} - {self.subject} ({self.grade_level})"

    def get_file_url(self):
        """Return the full URL of the uploaded file"""
        if self.file:
            return self.file.url
        return None

    def get_file_name(self):
        """Return just the filename from the file path"""
        if self.file:
            return self.file.name.split('/')[-1]
        return None



