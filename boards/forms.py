from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.core.validators import validate_email


class EmailSignUpForm(UserCreationForm):
    def clean_username(self):
        email = super().clean_username().lower()
        validate_email(email)
        return email

    def save(self, commit=True):
        self.instance.email = self.cleaned_data["username"]
        return super().save(commit)


class EmailLoginForm(AuthenticationForm):
    def clean_username(self):
        return self.cleaned_data["username"].lower()