from django.contrib.auth.models import User
from django.test import TestCase

class AuthTests(TestCase):
    password = "a-long-test-pass-42"

    def test_signup_creates_user(self):
        response = self.client.post("/signup/", {
            "username": "sam",
            "password1": self.password,
            "password2": self.password,
        })
        self.assertRedirects(response, "/")
        self.assertTrue(User.objects.filter(username="sam").exists())

    def test_login_works(self):
        User.objects.create_user("sam", password=self.password)
        response = self.client.post("/accounts/login/", {
            "username": "sam",
            "password": self.password,
        })
        self.assertRedirects(response, "/")