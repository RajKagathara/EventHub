from django.contrib import admin
from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "city", "date", "price", "status", "organizer_user")
    list_filter = ("category", "status", "city", "date")
    search_fields = ("title", "venue", "city", "organizer")
