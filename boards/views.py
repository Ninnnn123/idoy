from django.contrib.auth import login
from django.contrib.auth.forms import UserCreationForm
from django.shortcuts import redirect, render

def whiteboard(request):
    return render(request, "boards/whiteboard.html")

def signup(request):
    form = UserCreationForm(request.POST or None)
    if form.is_valid():
        login(request, form.save())
        return redirect("whiteboard")
    return render(request, "registration/signup.html", {"form": form})