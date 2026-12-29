from django.shortcuts import render

# Create your views here.
def whiteboard(request):
    return render(request, "boards/whiteboard.html")