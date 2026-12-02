from django.db import models
from django.contrib.auth.models import User
CATEGORY_CHOICES = [
    ("Tech", "Tech"),
    ("Music", "Music"),
    ("Business", "Business"),
    ("Workshop", "Workshop"),
    ("Sports", "Sports"),
    ("Education", "Education"),
]
class Event(models.Model):
    title = models.CharField(max_length=200)
    category = models.CharField(
    max_length=50,
    choices=CATEGORY_CHOICES
    )
    description = models.TextField()
    agenda = models.TextField(blank=True)

    venue = models.CharField(max_length=200)
    city = models.CharField(max_length=100)

    date = models.DateField()
    time = models.TimeField()

    price = models.DecimalField(max_digits=8, decimal_places=2)
    total_seats = models.PositiveIntegerField()
    available_seats = models.PositiveIntegerField()
    
    STATUS_CHOICES = [
    ("published", "Published"),
    ("draft", "Draft"),
    ("completed", "Completed"),
    ("cancelled", "Cancelled"),
    ]

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="published"
    )

    organizer = models.CharField(max_length=150)

    organizer_user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="organized_events"
    )

    banner = models.ImageField(upload_to="events/", blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    
