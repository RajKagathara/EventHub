from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("events/", views.events, name="events"),
    path("event/<int:id>/", views.event_details, name="event_details"),
    path("create-event/", views.create_event, name="create_event"),
    path("organizer-dashboard/",views.organizer_dashboard,name="organizer-dashboard"),
    path("manage-events/", views.manage_events, name="manage-events"),
    path("organizer-bookings/",views.organizer_bookings,name="organizer-bookings"),
    path("edit-event/<int:id>/", views.edit_event, name="edit_event"),
    path("delete-event/<int:id>/", views.delete_event, name="delete_event"),
]