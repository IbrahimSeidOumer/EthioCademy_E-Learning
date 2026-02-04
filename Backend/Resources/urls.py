from django.urls import path
from .views import (
    ResourceListView,
    ResourceDetailView,
    ResourceUploadView,
    ResourceSubjectsView
)

urlpatterns = [
    path('resources/', ResourceListView.as_view(), name='resource-list'),
    path('resources/<int:resource_id>/', ResourceDetailView.as_view(), name='resource-detail'),
    path('resources/upload/', ResourceUploadView.as_view(), name='resource-upload'),
    path('resources/filters/', ResourceSubjectsView.as_view(), name='resource-filters'),
]
