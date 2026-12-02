from datetime import timedelta

from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from accounts.models import Profile
from .models import Event


class EventFlowTests(TestCase):
    def setUp(self):
        self.organizer = User.objects.create_user(
            username="organizer@example.com",
            email="organizer@example.com",
            password="testpass123",
            first_name="Organizer",
        )
        Profile.objects.create(user=self.organizer, phone="9999999999", role="organizer")

    def test_organizer_can_create_event_with_agenda(self):
        self.client.force_login(self.organizer)
        response = self.client.post(reverse("create_event"), {
            "title": "Python Meetup",
            "category": "Tech",
            "description": "A local Python meetup.",
            "agenda": "Registration\nTalks\nNetworking",
            "venue": "Community Hall",
            "city": "Mumbai",
            "date": timezone.localdate() + timedelta(days=7),
            "time": "10:00",
            "price": "250.00",
            "total_seats": "50",
            "action": "publish",
        })

        event = Event.objects.get(title="Python Meetup")
        self.assertRedirects(response, reverse("manage-events"))
        self.assertEqual(event.agenda, "Registration\nTalks\nNetworking")
        self.assertEqual(event.available_seats, 50)
        self.assertEqual(event.organizer_user, self.organizer)

    def test_draft_event_is_only_visible_to_its_organizer(self):
        event = Event.objects.create(
            title="Draft Event",
            category="Tech",
            description="Not public yet.",
            venue="Community Hall",
            city="Mumbai",
            date=timezone.localdate() + timedelta(days=7),
            time="10:00",
            price="0",
            total_seats=10,
            available_seats=10,
            status="draft",
            organizer="Organizer",
            organizer_user=self.organizer,
        )

        response = self.client.get(reverse("event_details", args=[event.id]))
        self.assertRedirects(response, reverse("events"))

        self.client.force_login(self.organizer)
        response = self.client.get(reverse("event_details", args=[event.id]))
        self.assertEqual(response.status_code, 200)
