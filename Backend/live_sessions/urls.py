# live_sessions/urls.py
from django.urls import path
from .views import SessionCreateAPIView, StudentSessionListAPIView, CreateWebRTCRoomView

urlpatterns = [
    path('create/', SessionCreateAPIView.as_view(), name='session-create'),
    path('list/', StudentSessionListAPIView.as_view(), name='session-list'),
    path('create-room/', CreateWebRTCRoomView.as_view(), name='create-webrtc-room'),
]