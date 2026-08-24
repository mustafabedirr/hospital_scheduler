from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from rest_framework.test import APIClient


User = get_user_model()


class LoginViewTests(TestCase):
    def test_accepts_email_address_as_login_identifier(self):
        User.objects.create_user(
            username="unit.manager",
            email="manager@example.com",
            password="correct-password",
        )

        response = APIClient().post(
            reverse("login"),
            {"username": "manager@example.com", "password": "correct-password"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["username"], "unit.manager")


class LocalCorsSettingsTests(SimpleTestCase):
    def test_allows_default_next_dev_ports_used_by_local_frontend(self):
        self.assertIn("http://localhost:3000", settings.CORS_ALLOWED_ORIGINS)
        self.assertIn("http://localhost:3001", settings.CORS_ALLOWED_ORIGINS)
