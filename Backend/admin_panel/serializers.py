from rest_framework import serializers
from users.models import User, TutorProfile
from Resources.models import Resource
from quiz.models import QuizQuestion
from .models import Notification


class AdminUserSerializer(serializers.ModelSerializer):
    """Serializer for user management in admin panel"""
    full_name = serializers.SerializerMethodField()
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    is_active_display = serializers.CharField(source='get_is_active_display', read_only=True)
    date_joined_formatted = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'role', 'role_display', 'is_active', 'is_active_display',
            'date_joined', 'date_joined_formatted'
        ]
        read_only_fields = ['id', 'date_joined', 'date_joined_formatted']

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()

    def get_date_joined_formatted(self, obj):
        return obj.date_joined.strftime('%Y-%m-%d %H:%M')


class AdminTutorSerializer(serializers.ModelSerializer):
    """Serializer for tutor verification in admin panel"""
    user_id = serializers.CharField(source='user.id', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)
    phone_number = serializers.CharField(source='user.phone', read_only=True)  # Alias for frontend compatibility
    full_name = serializers.SerializerMethodField()
    tutor_approval_status_display = serializers.CharField(source='get_tutor_approval_status_display', read_only=True)

    # Frontend-compatible field names
    experience = serializers.CharField(source='experience_years', read_only=True)
    subjects = serializers.SerializerMethodField()
    qualification = serializers.CharField(source='education_level', read_only=True)

    class Meta:
        model = TutorProfile
        fields = [
            'id', 'user_id', 'email', 'first_name', 'last_name', 'full_name', 'phone', 'phone_number',
            'teaching_level', 'school_subjects', 'college_subjects',
            'experience_years', 'experience', 'education_level', 'qualification', 'subjects',
            'tutor_approval_status', 'tutor_approval_status_display', 'resume', 'education_certificate'
        ]
        read_only_fields = ['id', 'user_id', 'email', 'first_name', 'last_name', 'phone', 'phone_number']

    def get_full_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip()

    def get_subjects(self, obj):
        subjects = []
        if obj.school_subjects:
            subjects.extend(obj.school_subjects.split(','))
        if obj.college_subjects:
            subjects.extend(obj.college_subjects.split(','))
        return ', '.join(subjects).strip()


class AdminResourceSerializer(serializers.ModelSerializer):
    """Serializer for resource management in admin panel"""
    uploaded_by_name = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()
    file_size_formatted = serializers.SerializerMethodField()
    uploaded_at_formatted = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id', 'title', 'description', 'file', 'file_type', 'subject',
            'grade_level', 'uploaded_by', 'uploaded_by_name', 'uploaded_at',
            'uploaded_at_formatted', 'is_active', 'file_size', 'file_size_formatted',
            'file_url', 'file_name'
        ]
        read_only_fields = ['uploaded_by', 'uploaded_at', 'uploaded_at_formatted']

    def get_uploaded_by_name(self, obj):
        if obj.uploaded_by:
            return f"{obj.uploaded_by.first_name} {obj.uploaded_by.last_name}".strip()
        return "Admin"

    def get_file_url(self, obj):
        return obj.get_file_url()

    def get_file_size_formatted(self, obj):
        if obj.file_size:
            # Convert bytes to human readable format
            for unit in ['B', 'KB', 'MB', 'GB']:
                if obj.file_size < 1024.0:
                    return ".1f"
                obj.file_size /= 1024.0
        return "0 B"

    def get_uploaded_at_formatted(self, obj):
        return obj.uploaded_at.strftime('%Y-%m-%d %H:%M')


class AdminResourceUploadSerializer(serializers.ModelSerializer):
    """Serializer for uploading resources in admin panel"""

    class Meta:
        model = Resource
        fields = ['title', 'description', 'file', 'subject', 'grade_level']

    def create(self, validated_data):
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)


class AdminNotificationSerializer(serializers.ModelSerializer):
    """Serializer for notifications in admin panel"""
    created_by_name = serializers.SerializerMethodField()
    created_at_formatted = serializers.SerializerMethodField()
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    target_role_display = serializers.CharField(source='get_target_role_display', read_only=True)

    class Meta:
        model = Notification
        fields = [
            'id', 'title', 'message', 'target_role', 'target_role_display',
            'priority', 'priority_display', 'created_by', 'created_by_name',
            'created_at', 'created_at_formatted', 'is_active'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'created_at_formatted']

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f"{obj.created_by.first_name} {obj.created_by.last_name}".strip()
        return "Admin"

    def get_created_at_formatted(self, obj):
        return obj.created_at.strftime('%Y-%m-%d %H:%M')


class AdminNotificationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating notifications"""

    class Meta:
        model = Notification
        fields = ['title', 'message', 'target_role', 'priority']

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class AdminUserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating users in admin panel"""
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'first_name', 'last_name', 'phone', 'role']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating users in admin panel"""

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'phone', 'is_active']
        extra_kwargs = {
            'is_active': {'required': False}
        }



