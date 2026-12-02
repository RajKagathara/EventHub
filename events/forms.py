from django import forms
from django.utils import timezone

from .models import Event


CITY_CHOICES = [
    ("Ahmedabad", "Ahmedabad"),
    ("Mumbai", "Mumbai"),
    ("Bangalore", "Bangalore"),
    ("Delhi", "Delhi"),
    ("Pune", "Pune"),
    ("Hyderabad", "Hyderabad"),
]


class EventForm(forms.ModelForm):
    city = forms.ChoiceField(choices=CITY_CHOICES)

    class Meta:
        model = Event
        fields = [
            "title",
            "category",
            "description",
            "agenda",
            "venue",
            "city",
            "date",
            "time",
            "price",
            "total_seats",
            "banner",
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.pk and self.instance.city not in dict(CITY_CHOICES):
            self.fields["city"].choices = [
                (self.instance.city, self.instance.city),
                *CITY_CHOICES,
            ]

    def clean_date(self):
        date = self.cleaned_data["date"]
        if date < timezone.localdate():
            raise forms.ValidationError("Event date cannot be in the past.")
        return date

    def clean_price(self):
        price = self.cleaned_data["price"]
        if price < 0:
            raise forms.ValidationError("Price cannot be negative.")
        return price

    def clean_total_seats(self):
        total_seats = self.cleaned_data["total_seats"]
        if total_seats < 1:
            raise forms.ValidationError("Total seats must be at least 1.")
        return total_seats
