from django.db import models
from django.contrib.auth import get_user_model
import uuid

User = get_user_model()

class AIInteraction(models.Model):
    """Model to store all chatbot interactions"""
    
    # Primary identification
    interaction_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Interaction details
    interaction_type = models.CharField(max_length=50, choices=[
        ('question', 'Question'),
        ('clarification', 'Clarification'),
        ('resource_request', 'Resource Request'),
        ('general_chat', 'General Chat'),
        ('learning_assistance', 'Learning Assistance'),
    ], default='general_chat')
    
    # Content
    input_query = models.TextField(help_text="User's input query/message")
    response_summary = models.TextField(help_text="Bot's response summary")
    
    # Relationships
    target_student = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, 
                                     related_name='ai_interactions', help_text="Target student from users_user table")
    resource_id = models.CharField(max_length=255, null=True, blank=True,
                                  help_text="Related resource ID if applicable")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Additional metadata
    session_id = models.CharField(max_length=255, null=True, blank=True, help_text="Session ID for tracking")
    is_successful = models.BooleanField(default=True, help_text="Whether the interaction was successful")
    
    class Meta:
        db_table = 'chatbot_aiinteraction'
        ordering = ['-created_at']
        verbose_name = "AI Interaction"
        verbose_name_plural = "AI Interactions"
        indexes = [
            models.Index(fields=['target_student', 'created_at']),
            models.Index(fields=['interaction_type', 'created_at']),
            models.Index(fields=['session_id', 'created_at']),
            models.Index(fields=['resource_id']),
        ]
    
    def __str__(self):
        student_info = f"Student: {self.target_student.email}" if self.target_student else "Anonymous"
        return f"{self.interaction_type} - {student_info} - {self.created_at.strftime('%Y-%m-%d %H:%M')}"
    
    @property
    def short_query(self):
        """Return truncated version of input query for display"""
        return self.input_query[:50] + '...' if len(self.input_query) > 50 else self.input_query
    
    @property
    def short_response(self):
        """Return truncated version of response summary for display"""
        return self.response_summary[:50] + '...' if len(self.response_summary) > 50 else self.response_summary