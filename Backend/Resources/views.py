from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Resource
from .serializers import ResourceSerializer, ResourceListSerializer, ResourceUploadSerializer


class ResourceListView(APIView):
    """List all resources with filtering capabilities"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get list of resources with optional filtering"""
        # Get query parameters for filtering
        subject = request.query_params.get('subject', None)
        grade_level = request.query_params.get('grade_level', None)
        file_type = request.query_params.get('file_type', None)
        search = request.query_params.get('search', None)

        # Start with active resources
        resources = Resource.objects.filter(is_active=True)

        # Apply filters
        if subject:
            resources = resources.filter(subject=subject)
        if grade_level:
            resources = resources.filter(grade_level=grade_level)
        if file_type:
            resources = resources.filter(file_type=file_type)
        if search:
            resources = resources.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(subject__icontains=search)
            )

        # Serialize and return
        serializer = ResourceListSerializer(resources, many=True)
        return Response({
            'count': resources.count(),
            'results': serializer.data
        })

    def post(self, request):
        """Upload a new resource"""
        serializer = ResourceUploadSerializer(data=request.data, context={'request': request})

        if serializer.is_valid():
            resource = serializer.save()
            # Return the full resource data
            response_serializer = ResourceSerializer(resource)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ResourceDetailView(APIView):
    """Get, update, or delete a specific resource"""
    permission_classes = [IsAuthenticated]

    def get(self, request, resource_id):
        """Get details of a specific resource"""
        resource = get_object_or_404(Resource, id=resource_id, is_active=True)
        serializer = ResourceSerializer(resource)
        return Response(serializer.data)

    def put(self, request, resource_id):
        """Update a resource (only by uploader or admin)"""
        resource = get_object_or_404(Resource, id=resource_id)

        # Check permissions - only uploader or admin can update
        if request.user != resource.uploaded_by and not request.user.is_staff:
            return Response(
                {'error': 'You do not have permission to update this resource'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ResourceSerializer(resource, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, resource_id):
        """Delete a resource (only by uploader or admin)"""
        resource = get_object_or_404(Resource, id=resource_id)

        # Check permissions - only uploader or admin can delete
        if request.user != resource.uploaded_by and not request.user.is_staff:
            return Response(
                {'error': 'You do not have permission to delete this resource'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Soft delete - mark as inactive instead of actually deleting
        resource.is_active = False
        resource.save()

        return Response(
            {'message': 'Resource deleted successfully'},
            status=status.HTTP_204_NO_CONTENT
        )


class ResourceUploadView(APIView):
    """Alternative upload endpoint for better organization"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """Upload a new resource"""
        serializer = ResourceUploadSerializer(data=request.data, context={'request': request})

        if serializer.is_valid():
            resource = serializer.save()
            response_serializer = ResourceSerializer(resource)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ResourceSubjectsView(APIView):
    """Get available subjects and grade levels for filtering"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get filter options"""
        subjects = Resource.objects.values_list('subject', flat=True).distinct()
        grade_levels = Resource.objects.values_list('grade_level', flat=True).distinct()
        file_types = Resource.objects.values_list('file_type', flat=True).distinct()

        return Response({
            'subjects': list(subjects),
            'grade_levels': list(grade_levels),
            'file_types': list(file_types)
        })



