from django.urls import include, path
from . import views
from django.contrib.auth.views import LoginView
from .forms import EmailLoginForm

urlpatterns = [
    path("", views.whiteboard, name="whiteboard"),
    path("signup/", views.signup, name="signup"),
    path("accounts/login/", LoginView.as_view(form_class=EmailLoginForm), name="login"),
    path("accounts/", include("django.contrib.auth.urls")),
    path("api/boards/", views.create_board, name="create_board"),
    path("api/boards/<int:pk>/", views.board_detail, name="board_detail"),
]