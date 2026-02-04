from rest_framework import serializers
from .models import Resource


class ResourceSerializer(serializers.ModelSerializer):
    """Serializer for Resource model with all fields"""
    uploaded_by_name = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id', 'title', 'description', 'file', 'file_type', 'subject',
            'grade_level', 'uploaded_by', 'uploaded_by_name', 'uploaded_at',
            'is_active', 'file_size', 'duration', 'file_url', 'file_name'
        ]
        read_only_fields = ['uploaded_by', 'uploaded_at', 'uploaded_by_name', 'file_url', 'file_name']

    def get_uploaded_by_name(self, obj):
        """Return the full name of the user who uploaded the resource"""
        return f"{obj.uploaded_by.first_name} {obj.uploaded_by.last_name}".strip()

    def get_file_url(self, obj):
        """Return the full URL of the file"""
        return obj.get_file_url()

    def get_file_name(self, obj):
        """Return just the filename"""
        return obj.get_file_name()

    def create(self, validated_data):
        """Set the uploaded_by field to the current user"""
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)


class ResourceListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing resources"""
    uploaded_by_name = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id', 'title', 'description', 'file_type', 'subject',
            'grade_level', 'uploaded_by_name', 'uploaded_at',
            'is_active', 'file_size', 'file_url'
        ]

    def get_uploaded_by_name(self, obj):
        """Return the full name of the user who uploaded the resource"""
        return f"{obj.uploaded_by.first_name} {obj.uploaded_by.last_name}".strip()

    def get_file_url(self, obj):
        """Return the full URL of the file"""
        return obj.get_file_url()


class ResourceUploadSerializer(serializers.ModelSerializer):
    """Serializer specifically for uploading resources"""

    class Meta:
        model = Resource
        fields = [
            'title', 'description', 'file', 'subject', 'grade_level'
        ]

    def validate_file(self, value):
        """Validate file type and size"""
        if value:
            # Check file size (limit to 100MB)
            if value.size > 100 * 1024 * 1024:
                raise serializers.ValidationError("File size cannot exceed 100MB")

            # Determine file type based on extension
            file_name = value.name.lower()
            if file_name.endswith(('.pdf', '.doc', '.docx', '.txt')):
                file_type = 'document'
            elif file_name.endswith(('.mp4', '.avi', '.mov', '.flv')):
                file_type = 'video'
            elif file_name.endswith(('.jpg', '.jpeg', '.png', '.gif', '.bmp')):
                file_type = 'image'
            elif file_name.endswith(('.mp3', '.wav', '.aac')):
                file_type = 'audio'
            else:
                file_type = 'other'

            # Store file type in context for create method
            self.context['file_type'] = file_type

        return value

    def create(self, validated_data):
        """Create resource with determined file type"""
        file_type = getattr(self.context.get('file_type'), 'document')  # default to document
        validated_data['file_type'] = file_type
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)



