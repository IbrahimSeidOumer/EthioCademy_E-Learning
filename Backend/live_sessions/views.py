# live_sessions/views.py
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Q
import uuid

from .models import LiveSession
from .serializers import LiveSessionSerializer
from .service import create_external_meeting
from admin_panel.models import Notification
from users.models import User


class SessionCreateAPIView(generics.CreateAPIView):
    queryset = LiveSession.objects.all()
    serializer_class = LiveSessionSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        print(f"Session creation request from user: {request.user.email}, role: {request.user.role}")
        print(f"Request data: {request.data}")

        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(f"Serializer errors: {serializer.errors}")
            return Response(serializer.errors, status=400)
        data = serializer.validated_data

        # Only tutors can create sessions
        if request.user.role != 'tutor':
            print(f"User {request.user.email} with role {request.user.role} tried to create session")
            return Response({"error": "Only tutors can create live sessions"}, status=403)

        platform = data.get('platform', 'webrtc')
        if platform not in ['webrtc', 'meet']:
            return Response({"error": "Invalid platform"}, status=400)

        webrtc_room_id = str(uuid.uuid4()) if platform == 'webrtc' else None
        meeting_id = f"session_{str(uuid.uuid4())[:8]}"
        join_url = None

        # Create Google Meet if selected
        if platform == 'meet':
            meet_result = create_external_meeting(
                title=data['title'],
                start_time=data['start_time'],
                duration=data['duration'],
                platform='meet'
            )
            if not meet_result.get('success', False) and settings.DEBUG is False:
                return Response({"error": "Failed to create Google Meet"}, status=400)

            join_url = meet_result['join_url']
            # Optionally override meeting_id with real Google one
            # meeting_id = meet_result['meeting_id']

        # Save session
        instance = serializer.save(
            instructor=request.user,
            platform=platform,
            meeting_id=meeting_id,
            join_url=join_url,
            webrtc_room_id=webrtc_room_id
        )

        # Bulk notification to all students
        students = User.objects.filter(role='student')
        notifications = [
            Notification(
                title=f"New Live Session: {instance.title}",
                message=f"Tutor {request.user.get_full_name()} scheduled '{instance.title}' on "
                        f"{instance.start_time.strftime('%b %d, %Y at %I:%M %p')}. "
                        f"Join via {instance.get_platform_display()}.",
                target_role='student',
                priority='high',
                created_by=request.user
            )
            for _ in students
        ]
        Notification.objects.bulk_create(notifications, ignore_conflicts=True)

        response_data = LiveSessionSerializer(instance).data
        response_data['message'] = f"{platform.capitalize()} session created successfully"

        return Response(response_data, status=status.HTTP_201_CREATED)


class StudentSessionListAPIView(generics.ListAPIView):
    serializer_class = LiveSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        now = timezone.now()
        # Return all upcoming sessions and sessions that started recently but are still ongoing
        return LiveSession.objects.filter(
            start_time__gte=now - timezone.timedelta(hours=1)  # Include sessions from last hour
        ).order_by('start_time')


class CreateWebRTCRoomView(generics.CreateAPIView):
    """Create a WebRTC room for video calls"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """Create a new WebRTC room"""
        room_id = str(uuid.uuid4())
        return Response({
            'room_id': room_id,
            'message': 'WebRTC room created successfully'
        })