from django.urls import include, path

urlpatterns = [
    path("api/", include("encaminhar.urls")),
    path("api/", include("assinaturas.urls")),
]
