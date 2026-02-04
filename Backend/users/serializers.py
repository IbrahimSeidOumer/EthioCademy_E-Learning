from rest_framework import serializers
from .models import User, StudentProfile, TutorProfile, ParentProfile, ParentStudentLink, BookingRequest


class RegisterSerializer(serializers.ModelSerializer):
    # Student specific fields
    grade = serializers.CharField(required=False)
    stream = serializers.CharField(required=False)
    preferred_subjects = serializers.CharField(required=False)
    parent_email = serializers.EmailField(required=False)
    parent_phone = serializers.CharField(required=False)
    parent_address = serializers.CharField(required=False)

    # Tutor specific fields
    teaching_level = serializers.CharField(required=False)
    school_subjects = serializers.CharField(required=False)
    college_subjects = serializers.CharField(required=False)
    experience_years = serializers.CharField(required=False)
    education_level = serializers.CharField(required=False)
    education_certificate = serializers.FileField(required=False)
    resume = serializers.FileField(required=False)

    # Parent specific fields
    address = serializers.CharField(required=False)

    class Meta:
        model = User
        fields = (
            'email', 'password', 'role', 'first_name', 'last_name', 'phone',
            # Student fields
            'grade', 'stream', 'preferred_subjects', 'parent_email', 'parent_phone', 'parent_address',
            # Tutor fields
            'teaching_level', 'school_subjects', 'college_subjects', 'experience_years',
            'education_level', 'education_certificate', 'resume',
            # Parent fields
            'address'
        )
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        # Extract profile data
        role = validated_data.get('role')

        # Student profile data
        student_data = {}
        if role == 'student':
            student_fields = ['grade', 'stream', 'preferred_subjects', 'parent_email', 'parent_phone', 'parent_address']
            student_data = {field: validated_data.pop(field) for field in student_fields if field in validated_data}

        # Tutor profile data
        tutor_data = {}
        if role == 'tutor':
            tutor_fields = ['teaching_level', 'school_subjects', 'college_subjects', 'experience_years',
                          'education_level', 'education_certificate', 'resume']
            tutor_data = {field: validated_data.pop(field) for field in tutor_fields if field in validated_data}

        # Parent profile data
        parent_data = {}
        if role == 'parent':
            parent_fields = ['address']
            parent_data = {field: validated_data.pop(field) for field in parent_fields if field in validated_data}

        # Create user
        user = User.objects.create_user(**validated_data)

        # Create profile based on role
        try:
            if role == 'student':
                StudentProfile.objects.create(user=user, **student_data)
                print(f"Created student profile for {user.email}")
            elif role == 'tutor':
                print(f"Creating tutor profile for {user.email} with data: {tutor_data}")
                TutorProfile.objects.create(user=user, **tutor_data)
                print(f"Created tutor profile for {user.email}")
            elif role == 'parent':
                ParentProfile.objects.create(user=user, **parent_data)
                print(f"Created parent profile for {user.email}")
        except Exception as e:
            print(f"Error creating profile for {user.email}: {e}")
            # Don't fail the registration if profile creation fails
            pass

        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()


class UserProfileSerializer(serializers.ModelSerializer):
    student_profile = serializers.SerializerMethodField()
    tutor_profile = serializers.SerializerMethodField()
    parent_profile = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'phone', 'role', 'date_joined',
                 'is_active', 'student_profile', 'tutor_profile', 'parent_profile')

    def get_student_profile(self, obj):
        if obj.role == 'student' and hasattr(obj, 'student_profile'):
            return StudentProfileSerializer(obj.student_profile).data
        return None

    def get_tutor_profile(self, obj):
        if obj.role == 'tutor' and hasattr(obj, 'tutor_profile'):
            return TutorProfileSerializer(obj.tutor_profile).data
        return None

    def get_parent_profile(self, obj):
        if obj.role == 'parent' and hasattr(obj, 'parent_profile'):
            return ParentProfileSerializer(obj.parent_profile).data
        return None


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = '__all__'


class TutorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = TutorProfile
        fields = '__all__'


class ParentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParentProfile
        fields = '__all__'


class ParentStudentLinkSerializer(serializers.ModelSerializer):
    parent_details = serializers.SerializerMethodField()
    student_details = serializers.SerializerMethodField()

    class Meta:
        model = ParentStudentLink
        fields = ('id', 'parent', 'student', 'created_at', 'parent_details', 'student_details')

    def get_parent_details(self, obj):
        return {
            'id': obj.parent.id,
            'email': obj.parent.email,
            'first_name': obj.parent.first_name,
            'last_name': obj.parent.last_name,
            'phone': obj.parent.phone
        }

    def get_student_details(self, obj):
        return {
            'id': obj.student.id,
            'email': obj.student.email,
            'first_name': obj.student.first_name,
            'last_name': obj.student.last_name,
            'phone': obj.student.phone
        }


class LinkParentSerializer(serializers.Serializer):
    student_id = serializers.IntegerField()

    def validate_student_id(self, value):
        try:
            student = User.objects.get(id=value, role='student')
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError("Student not found or invalid role.")


class BookingRequestSerializer(serializers.ModelSerializer):
    student_details = serializers.SerializerMethodField()
    tutor_details = serializers.SerializerMethodField()

    class Meta:
        model = BookingRequest
        fields = [
            'id', 'student', 'tutor', 'subject', 'grade_level', 'session_type',
            'start_date', 'duration', 'location', 'status', 'created_at', 'updated_at',
            'student_details', 'tutor_details'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_student_details(self, obj):
        return {
            'id': obj.student.id,
            'email': obj.student.email,
            'first_name': obj.student.first_name,
            'last_name': obj.student.last_name
        }

    def get_tutor_details(self, obj):
        return {
            'id': obj.tutor.id,
            'email': obj.tutor.email,
            'first_name': obj.tutor.first_name,
            'last_name': obj.tutor.last_name
        }


class BookingRequestCreateSerializer(serializers.ModelSerializer):
    tutor = serializers.IntegerField()

    class Meta:
        model = BookingRequest
        fields = [
            'tutor', 'subject', 'grade_level', 'session_type',
            'start_date', 'duration', 'location'
        ]

    def validate_tutor(self, value):
        try:
            tutor = User.objects.get(id=value, role='tutor')
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError("Tutor not found or invalid role.")

    def validate_start_date(self, value):
        from django.utils import timezone
        if value < timezone.now():
            raise serializers.ValidationError("Start date cannot be in the past.")
        return value
