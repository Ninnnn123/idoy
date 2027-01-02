from django.urls import include, path
from . import views

urlpatterns = [
    path("", views.whiteboard, name="whiteboard"),
    path("signup/", views.signup, name="signup"),
    path("accounts/", include("django.contrib.auth.urls")),
    path("api/boards/", views.create_board, name="create_board"),
    path("api/boards/<int:pk>/", views.board_detail, name="board_detail"),
]