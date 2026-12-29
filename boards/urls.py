from django.urls import path
from . import views

urlpatterns = [path("", views.whiteboard, name="whiteboard")]