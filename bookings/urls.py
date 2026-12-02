from django.urls import path
from . import views

urlpatterns = [
    path("<int:id>/", views.booking, name="booking"),
    path("success/<int:id>/", views.booking_success, name="booking_success"),
    path("my-bookings/", views.my_bookings, name="my_bookings"),
]