from django.contrib.auth.forms import AuthenticationForm, UserCreationForm

from .models import User


class EmailSignUpForm(UserCreationForm):
    class Meta:
        model = User
        fields = ("email",)

    def clean_email(self):
        return self.cleaned_data["email"].lower()


class EmailLoginForm(AuthenticationForm):
    def clean_username(self):
        return self.cleaned_data["username"].lower()
