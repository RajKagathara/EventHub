from datetime import timedelta

from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from accounts.models import Profile
from events.models import Event
from .models import Booking


class BookingFlowTests(TestCase):
    def setUp(self):
        self.organizer = User.objects.create_user("organizer@example.com", password="testpass123")
        Profile.objects.create(user=self.organizer, phone="9999999999", role="organizer")
        self.attendee = User.objects.create_user("attendee@example.com", password="testpass123")
        Profile.objects.create(user=self.attendee, phone="8888888888", role="attendee")
        self.event = Event.objects.create(
            title="Music Night",
            category="Music",
            description="Live music.",
            venue="City Hall",
            city="Delhi",
            date=timezone.localdate() + timedelta(days=7),
            time="19:00",
            price="500.00",
            total_seats=10,
            available_seats=10,
            organizer="Organizer",
            organizer_user=self.organizer,
        )

    def test_booking_saves_details_and_prevents_duplicates(self):
        self.client.force_login(self.attendee)
        data = {
            "full_name": "Attendee User",
            "email": "attendee@example.com",
            "phone": "8888888888",
            "city": "Delhi",
            "notes": "Vegetarian meal",
            "ticket_quantity": 2,
        }

        response = self.client.post(reverse("booking", args=[self.event.id]), data)
        booking = Booking.objects.get()
        self.assertRedirects(response, reverse("booking_success", args=[booking.id]))
        self.assertEqual(booking.city, "Delhi")
        self.assertEqual(booking.notes, "Vegetarian meal")

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 8)

        response = self.client.post(reverse("booking", args=[self.event.id]), data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Booking.objects.count(), 1)

    def test_organizer_cannot_book_own_event(self):
        self.client.force_login(self.organizer)
        response = self.client.get(reverse("booking", args=[self.event.id]))

        self.assertRedirects(response, reverse("event_details", args=[self.event.id]))
        self.assertEqual(Booking.objects.count(), 0)
