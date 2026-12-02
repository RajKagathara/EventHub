from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "event", "user", "full_name", "number_of_tickets", "total_amount", "booking_date")
    list_filter = ("booking_date", "event")
    search_fields = ("full_name", "email", "event__title", "user__username")
