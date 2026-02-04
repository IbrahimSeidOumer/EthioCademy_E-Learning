from django.urls import path
from .views import (
    AdminUsersView,
    AdminUserDetailView,
    AdminTutorsView,
    AdminTutorVerifyView,
    AdminResourcesView,
    AdminResourceDetailView,
    AdminNotificationsView
)

urlpatterns = [
    # User management
    path("users/", AdminUsersView.as_view(), name="admin-users"),
    path("users/<int:user_id>/", AdminUserDetailView.as_view(), name="admin-user-detail"),

    # Tutor management
    path("tutors/", AdminTutorsView.as_view(), name="admin-tutors"),
    path("tutors/verify/<int:tutor_id>/", AdminTutorVerifyView.as_view(), name="admin-tutor-verify"),

    # Resource management
    path("resources/", AdminResourcesView.as_view(), name="admin-resources"),
    path("resources/<int:resource_id>/", AdminResourceDetailView.as_view(), name="admin-resource-detail"),

    # Notification management
    path("notifications/", AdminNotificationsView.as_view(), name="admin-notifications"),
]
