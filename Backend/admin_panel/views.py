from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from users.models import User, TutorProfile
from Resources.models import Resource
from quiz.models import QuizQuestion
from .models import Notification
from .serializers import (
    AdminUserSerializer, AdminTutorSerializer, AdminResourceSerializer,
    AdminNotificationSerializer, AdminNotificationCreateSerializer,
    AdminUserCreateSerializer, AdminUserUpdateSerializer,
    AdminResourceUploadSerializer
)
from .permissions import IsAdmin


class AdminUsersView(APIView):
    """Admin view for user management"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        """Get all users"""
        users = User.objects.all().order_by('-date_joined')
        serializer = AdminUserSerializer(users, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Create a new user"""
        serializer = AdminUserCreateSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            response_serializer = AdminUserSerializer(user)
            return Response({
                "message": "User created successfully",
                "user": response_serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminUserDetailView(APIView):
    """Admin view for individual user management"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, user_id):
        """Update a user"""
        user = get_object_or_404(User, id=user_id)
        serializer = AdminUserUpdateSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            updated_user = serializer.save()
            response_serializer = AdminUserSerializer(updated_user)
            return Response({
                "message": "User updated successfully",
                "user": response_serializer.data
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, user_id):
        """Delete a user"""
        user = get_object_or_404(User, id=user_id)
        user.delete()
        return Response({
            "message": "User deleted successfully"
        }, status=status.HTTP_204_NO_CONTENT)


class AdminTutorsView(APIView):
    """Admin view for tutor management and verification"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        """Get all tutors with their profiles"""
        tutors = TutorProfile.objects.select_related('user').all()
        serializer = AdminTutorSerializer(tutors, many=True)
        return Response(serializer.data)


class AdminTutorVerifyView(APIView):
    """Admin view for tutor verification"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, tutor_id):
        """Verify or reject a tutor"""
        tutor_profile = get_object_or_404(TutorProfile, id=tutor_id)
        action = request.data.get('action', 'approve')

        if action == 'approve':
            tutor_profile.tutor_approval_status = 'approved'
            message = "Tutor approved successfully"
        elif action == 'reject':
            tutor_profile.tutor_approval_status = 'rejected'
            message = "Tutor rejected"
        else:
            return Response({
                "error": "Invalid action. Use 'approve' or 'reject'"
            }, status=status.HTTP_400_BAD_REQUEST)

        tutor_profile.save()

        serializer = AdminTutorSerializer(tutor_profile)
        return Response({
            "message": message,
            "tutor": serializer.data
        })


class AdminResourcesView(APIView):
    """Admin view for resource management"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        """Get all resources"""
        resources = Resource.objects.select_related('uploaded_by').all().order_by('-uploaded_at')
        serializer = AdminResourceSerializer(resources, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Upload a new resource"""
        serializer = AdminResourceUploadSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            resource = serializer.save()
            response_serializer = AdminResourceSerializer(resource)
            return Response({
                "message": "Resource uploaded successfully",
                "resource": response_serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminResourceDetailView(APIView):
    """Admin view for individual resource management"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def delete(self, request, resource_id):
        """Delete a resource"""
        resource = get_object_or_404(Resource, id=resource_id)
        resource.delete()
        return Response({
            "message": "Resource deleted successfully"
        }, status=status.HTTP_204_NO_CONTENT)


class AdminNotificationsView(APIView):
    """Admin view for notification management"""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        """Get all notifications"""
        notifications = Notification.objects.select_related('created_by').all().order_by('-created_at')
        serializer = AdminNotificationSerializer(notifications, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Create a new notification"""
        serializer = AdminNotificationCreateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            notification = serializer.save()
            response_serializer = AdminNotificationSerializer(notification)
            return Response({
                "message": "Notification created successfully",
                "notification": response_serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
