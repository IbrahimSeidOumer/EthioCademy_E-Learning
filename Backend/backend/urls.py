from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('api/users/', include('users.urls')),
    path('api/chatbot/', include('chatbot.urls')),
    path('api/quiz/', include('quiz.urls')),
    path('api/live-sessions/', include('live_sessions.urls')),
    path('api/admin/', include('admin_panel.urls')),
    path('api/', include('Resources.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

