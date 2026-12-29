from django.urls import include, path
from . import views

urlpatterns = [
    path("", views.whiteboard, name="whiteboard"),
    path("signup/", views.signup, name="signup"),
    path("accounts/", include("django.contrib.auth.urls")),
]