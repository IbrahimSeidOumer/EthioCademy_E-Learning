# live_sessions/serializers.py
from rest_framework import serializers
from .models import LiveSession


class LiveSessionSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source='instructor.get_full_name', read_only=True)
    instructor_email = serializers.EmailField(source='instructor.email', read_only=True)

    def validate_start_time(self, value):
        from django.utils import timezone
        if value < timezone.now():
            raise serializers.ValidationError("Start time cannot be in the past.")
        return value

    class Meta:
        model = LiveSession
        fields = [
            'id', 'title', 'course', 'instructor', 'instructor_name', 'instructor_email',
            'start_time', 'duration', 'students', 'platform',
            'meeting_id', 'join_url', 'webrtc_room_id',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'instructor', 'instructor_name', 'instructor_email', 'meeting_id', 'join_url', 'webrtc_room_id', 'created_at', 'updated_at']