from django.contrib.auth.models import User
from django.test import TestCase
from .models import Board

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

    class BoardPrivacyTests(TestCase):
        def test_cannot_open_or_change_someone_elses_board(self):
            owner = User.objects.create_user("owner", password="pass-for-test-42")
            other = User.objects.create_user("other", password="pass-for-test-42")
            board = Board.objects.create(owner=owner)
            self.client.force_login(other)
            url = f"/api/boards/{board.pk}/"

            self.assertEqual(self.client.get(url).status_code, 404)
            response = self.client.post(url, {"items": []}, content_type="application/json")
            self.assertEqual(response.status_code, 404)
