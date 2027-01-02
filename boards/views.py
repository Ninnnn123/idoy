import json

from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.http import HttpResponseBadRequest, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods
from .forms import EmailSignUpForm

from .models import Board


def whiteboard(request):
    saved = None
    if request.user.is_authenticated:
        board = Board.objects.filter(owner=request.user).order_by("-updated_at").first()
        saved = {"board": board_data(board) if board else None}
    return render(request, "boards/whiteboard.html", {"saved": saved})


def signup(request):
    form = UserCreationForm(request.POST or None)
    if form.is_valid():
        login(request, form.save())
        return redirect("whiteboard")
    return render(request, "registration/signup.html", {"form": form})


def board_data(board):
    return {"id": board.pk, "title": board.title, "items": board.items}


@login_required
@require_http_methods(["POST"])
def create_board(request):
    board = Board.objects.create(owner=request.user)
    return JsonResponse(board_data(board), status=201)


@login_required
@require_http_methods(["GET", "POST"])
def board_detail(request, pk):
    board = get_object_or_404(Board, pk=pk, owner=request.user)
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            items = data["items"]
            title = str(data.get("title", board.title)).strip()
        except (ValueError, KeyError, TypeError, AttributeError):
            return HttpResponseBadRequest("Invalid data")
        if not isinstance(items, list):
            return HttpResponseBadRequest("Invalid data")
        board.items = items
        board.title = title[:200] or "Untitled Board"
        board.save()
    return JsonResponse(board_data(board))