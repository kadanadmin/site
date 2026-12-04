from django.urls import path

from encaminhar.views import EncaminharView

urlpatterns = [
    path("auth/<str:caminho>/", EncaminharView.as_view()),
]
