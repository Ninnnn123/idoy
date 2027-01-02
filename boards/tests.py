from django.test import TestCase

from .models import Board, User

PASSWORD = "a-long-test-pass-42"


class AuthTests(TestCase):
    def test_signup_creates_user(self):
        response = self.client.post("/signup/", {
            "email": "Sam@Example.com",
            "password1": PASSWORD,
            "password2": PASSWORD,
        })
        self.assertRedirects(response, "/")
        self.assertTrue(User.objects.filter(email="sam@example.com").exists())

    def test_login_works(self):
        User.objects.create_user("sam@example.com", PASSWORD)
        response = self.client.post("/accounts/login/", {
            "username": "Sam@Example.com",
            "password": PASSWORD,
        })
        self.assertRedirects(response, "/")


class BoardPrivacyTests(TestCase):
    def test_cannot_open_or_change_someone_elses_board(self):
        owner = User.objects.create_user("owner@example.com", PASSWORD)
        other = User.objects.create_user("other@example.com", PASSWORD)
        board = Board.objects.create(owner=owner)
        self.client.force_login(other)
        url = f"/api/boards/{board.pk}/"

        self.assertEqual(self.client.get(url).status_code, 404)
        response = self.client.post(url, {"items": []}, content_type="application/json")
        self.assertEqual(response.status_code, 404)
