from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from .models import User, StudentProfile, TutorProfile, ParentProfile, ParentStudentLink, BookingRequest
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserProfileSerializer,
    ParentStudentLinkSerializer,
    LinkParentSerializer
)
from rest_framework import status


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Registered successfully",
                "user_id": user.id,
                "role": user.role
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = authenticate(
            email=serializer.validated_data['email'],
            password=serializer.validated_data['password']
        )

        if not user:
            return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

        refresh = RefreshToken.for_user(user)
        # Include tutor approval status if user is a tutor
        user_data = {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "role": user.role
        }

        if user.role == 'tutor' and hasattr(user, 'tutor_profile'):
            user_data["tutor_approval_status"] = user.tutor_profile.tutor_approval_status

        return Response({
            "message": "Login successful",
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": user_data
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({"message": "Logout successful"})
        except Exception as e:
            return Response({"error": "Invalid token"}, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        user = request.user
        allowed_fields = ['first_name', 'last_name', 'phone']

        for field in allowed_fields:
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()

        # Update profile data based on role
        if user.role == 'student' and hasattr(user, 'student_profile'):
            profile = user.student_profile
            profile_fields = ['grade', 'stream', 'preferred_subjects']
            for field in profile_fields:
                if field in request.data:
                    setattr(profile, field, request.data[field])
            profile.save()

        elif user.role == 'tutor' and hasattr(user, 'tutor_profile'):
            profile = user.tutor_profile
            profile_fields = ['teaching_level', 'school_subjects', 'college_subjects',
                            'experience_years', 'education_level']
            for field in profile_fields:
                if field in request.data:
                    setattr(profile, field, request.data[field])
            profile.save()

        elif user.role == 'parent' and hasattr(user, 'parent_profile'):
            profile = user.parent_profile
            if 'address' in request.data:
                profile.address = request.data['address']
            profile.save()

        serializer = UserProfileSerializer(user)
        return Response(serializer.data)


class StudentsView(APIView):
    def post(self, request):
        # This endpoint handles student registration with parent info
        data = request.data.copy()
        data['role'] = 'student'
        serializer = RegisterSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Student registered successfully",
                "user_id": user.id
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        students = User.objects.filter(role='student')
        data = []
        for student in students:
            student_data = {
                "id": student.id,
                "first_name": student.first_name,
                "last_name": student.last_name,
                "email": student.email,
                "phone": student.phone,
                "grade": None,
                "stream": None,
                "preferred_subjects": None
            }
            if hasattr(student, 'student_profile'):
                profile = student.student_profile
                student_data.update({
                    "grade": profile.grade,
                    "stream": profile.stream,
                    "preferred_subjects": profile.preferred_subjects
                })
            data.append(student_data)
        return Response(data)


class StudentMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'student':
            return Response({"error": "Access denied"}, status=status.HTTP_403_FORBIDDEN)

        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)


class TutorsView(APIView):
    def post(self, request):
        # This endpoint handles tutor registration
        data = request.data.copy()
        data['role'] = 'tutor'
        serializer = RegisterSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Tutor registered successfully",
                "user_id": user.id
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        tutors = User.objects.filter(role='tutor')
        data = []
        for tutor in tutors:
            tutor_data = {
                "id": tutor.id,
                "first_name": tutor.first_name,
                "last_name": tutor.last_name,
                "email": tutor.email,
                "phone": tutor.phone,
                "teaching_level": None,
                "subjects": None,
                "experience": None,
                "tutor_approval_status": None
            }
            if hasattr(tutor, 'tutor_profile'):
                profile = tutor.tutor_profile
                subjects = []
                if profile.school_subjects:
                    subjects.extend(profile.school_subjects.split(','))
                if profile.college_subjects:
                    subjects.extend(profile.college_subjects.split(','))

                tutor_data.update({
                    "teaching_level": profile.teaching_level,
                    "subjects": subjects,
                    "experience": profile.experience_years,
                    "tutor_approval_status": profile.tutor_approval_status
                })
            data.append(tutor_data)
        return Response(data)


class TutorStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'tutor':
            return Response({"error": "Access denied"}, status=status.HTTP_403_FORBIDDEN)

        if hasattr(request.user, 'tutor_profile'):
            return Response({
                "verified": request.user.tutor_profile.tutor_approval_status == 'approved'
            })
        return Response({"verified": False})


class AllTutorsView(APIView):
    def get(self, request):
        tutors = User.objects.filter(role='tutor')
        data = []
        for tutor in tutors:
            tutor_data = {
                "id": tutor.id,
                "first_name": tutor.first_name,
                "last_name": tutor.last_name,
                "email": tutor.email,
                "phone_number": tutor.phone,
                "qualifications": None,
                "experience": None,
                "subjects": None,
                "tutor_approval_status": None
            }
            if hasattr(tutor, 'tutor_profile'):
                profile = tutor.tutor_profile
                subjects = []
                if profile.school_subjects:
                    subjects.extend(profile.school_subjects.split(','))
                if profile.college_subjects:
                    subjects.extend(profile.college_subjects.split(','))

                tutor_data.update({
                    "qualifications": profile.education_level,
                    "experience": profile.experience_years,
                    "subjects": ', '.join(subjects),
                    "tutor_approval_status": profile.tutor_approval_status
                })
            data.append(tutor_data)
        return Response(data)


class ParentsView(APIView):
    def post(self, request):
        # This endpoint handles parent registration
        data = request.data.copy()
        data['role'] = 'parent'
        serializer = RegisterSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Parent registered successfully",
                "user_id": user.id
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LinkParentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != 'parent':
            return Response({"error": "Only parents can link students"}, status=status.HTTP_403_FORBIDDEN)

        serializer = LinkParentSerializer(data=request.data)
        if serializer.is_valid():
            student_id = serializer.validated_data['student_id']
            student = get_object_or_404(User, id=student_id, role='student')

            # Check if link already exists
            if ParentStudentLink.objects.filter(parent=request.user, student=student).exists():
                return Response({"error": "Parent already linked to this student"}, status=status.HTTP_400_BAD_REQUEST)

            link = ParentStudentLink.objects.create(parent=request.user, student=student)
            return Response({
                "message": "Parent linked to student successfully",
                "link_id": link.id
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UpdateProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        user = request.user
        allowed_fields = ['first_name', 'last_name', 'phone']

        for field in allowed_fields:
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()
        return Response({"message": "Profile updated"})


class LinkParentToStudentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ParentStudentLinkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Parent linked to student"})


class RoleBasedDashboard(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "dashboard": f"{request.user.role} dashboard"
        })


class BookingRequestListCreateView(APIView):
    """View for students to create booking requests and view their requests"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get all booking requests for the current student"""
        if request.user.role != 'student':
            return Response({"error": "Only students can view booking requests"}, status=403)

        bookings = BookingRequest.objects.filter(student=request.user).order_by('-created_at')
        serializer = BookingRequestSerializer(bookings, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Create a new booking request"""
        print(f"Booking request attempt - User: {request.user.email}, Role: {request.user.role}, Is authenticated: {request.user.is_authenticated}")
        if request.user.role != 'student':
            print(f"User role is '{request.user.role}', not 'student'. Denying booking request.")
            return Response({
                "error": f"Only students can create booking requests. Your role is: {request.user.role}",
                "user_role": request.user.role
            }, status=403)

        data = request.data.copy()
        data['student'] = request.user.id

        print(f"Final data for serializer: {data}")

        serializer = BookingRequestCreateSerializer(data=data)
        if serializer.is_valid():
            print("Serializer is valid, saving booking...")
            booking = serializer.save(student=request.user)
            response_serializer = BookingRequestSerializer(booking)
            print(f"Booking created successfully: {booking.id}")
            return Response(response_serializer.data, status=201)
        else:
            print(f"Serializer errors: {serializer.errors}")
            return Response(serializer.errors, status=400)


class TutorBookingRequestsView(APIView):
    """View for tutors to see and manage their booking requests"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get all booking requests for the current tutor"""
        if request.user.role != 'tutor':
            return Response({"error": "Only tutors can view booking requests"}, status=403)

        bookings = BookingRequest.objects.filter(tutor=request.user).order_by('-created_at')
        serializer = BookingRequestSerializer(bookings, many=True)
        return Response(serializer.data)

    def put(self, request, booking_id=None):
        """Approve or reject a booking request"""
        if request.user.role != 'tutor':
            return Response({"error": "Only tutors can manage booking requests"}, status=403)

        try:
            booking = BookingRequest.objects.get(id=booking_id, tutor=request.user)
        except BookingRequest.DoesNotExist:
            return Response({"error": "Booking request not found"}, status=404)

        action = request.data.get('action')
        if action not in ['approve', 'reject']:
            return Response({"error": "Invalid action. Use 'approve' or 'reject'"}, status=400)

        booking.status = 'approved' if action == 'approve' else 'rejected'
        booking.save()

        # If approved and session type is online, create a live session automatically
        live_session_data = None
        if action == 'approve' and booking.session_type == 'online':
            try:
                from live_sessions.models import LiveSession
                import uuid

                # Parse duration - handle formats like "2 hours", "60 minutes", or just "120"
                duration_minutes = 60  # default 1 hour
                duration_str = booking.duration.lower()
                if 'hour' in duration_str:
                    hours = int(duration_str.split(' ')[0])
                    duration_minutes = hours * 60
                elif 'minute' in duration_str:
                    duration_minutes = int(duration_str.split(' ')[0])
                else:
                    # Assume it's already in minutes
                    duration_minutes = int(booking.duration) or 60

                # Create live session
                live_session = LiveSession.objects.create(
                    title=f"{booking.subject} - Live Tutoring Session",
                    course=booking.subject,
                    instructor=request.user,
                    start_time=booking.start_date,
                    duration=duration_minutes,
                    students=f"{booking.student.first_name} {booking.student.last_name}",
                    platform='webrtc',
                    meeting_id=f"session_{str(uuid.uuid4())[:8]}",
                    webrtc_room_id=str(uuid.uuid4())
                )

                from live_sessions.serializers import LiveSessionSerializer
                live_session_data = LiveSessionSerializer(live_session).data

            except Exception as e:
                print(f"Failed to create live session: {e}")
                # Don't fail the booking approval if live session creation fails

        serializer = BookingRequestSerializer(booking)
        response_data = serializer.data

        if live_session_data:
            response_data['live_session'] = live_session_data

        return Response(response_data)
