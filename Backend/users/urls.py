from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    ProfileView,
    StudentsView,
    StudentMeView,
    TutorsView,
    TutorStatusView,
    AllTutorsView,
    ParentsView,
    LinkParentView,
    UpdateProfileView,
    LinkParentToStudentView,
    RoleBasedDashboard,
    BookingRequestListCreateView,
    TutorBookingRequestsView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('profile/update/', UpdateProfileView.as_view(), name='profile-update'),
    path('students/', StudentsView.as_view(), name='students'),
    path('students/me/', StudentMeView.as_view(), name='student-me'),
    path('tutors/', TutorsView.as_view(), name='tutors'),
    path('tutors/status/', TutorStatusView.as_view(), name='tutor-status'),
    path('all-tutors/', AllTutorsView.as_view(), name='all-tutors'),
    path('parents/', ParentsView.as_view(), name='parents'),
    path('parents/link-student/', LinkParentView.as_view(), name='link-parent-student'),
    path('link-parent/', LinkParentToStudentView.as_view(), name='link-parent'),
    path('dashboard/', RoleBasedDashboard.as_view(), name='dashboard'),
    path('booking-requests/', BookingRequestListCreateView.as_view(), name='booking-requests'),
    path('tutor/booking-requests/', TutorBookingRequestsView.as_view(), name='tutor-booking-requests'),
    path('tutor/booking-requests/<int:booking_id>/', TutorBookingRequestsView.as_view(), name='tutor-booking-request-detail'),
]
