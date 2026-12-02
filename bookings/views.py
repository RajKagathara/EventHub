from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.conf import settings
from django.db import transaction
from .models import Booking
from events.models import Event
from .forms import BookingForm, CITY_CHOICES
from accounts.models import Profile


@login_required
def booking(request, id):

    event = get_object_or_404(Event, id=id, status="published")

    if event.organizer_user_id == request.user.id:
        messages.error(request, "You cannot book an event that you created.")
        return redirect("event_details", id=event.id)

    if request.method == "POST":
        form = BookingForm(request.POST)
        if form.is_valid():
            with transaction.atomic():
                event = Event.objects.select_for_update().get(id=id, status="published")

                if Booking.objects.filter(user=request.user, event=event).exists():
                    form.add_error(None, "You have already booked this event.")
                elif event.available_seats < form.cleaned_data["ticket_quantity"]:
                    form.add_error(None, "Not enough seats are available for this booking.")
                else:
                    tickets = form.cleaned_data["ticket_quantity"]
                    total_amount = (event.price * tickets) + settings.BOOKING_PLATFORM_FEE

                    booking = Booking.objects.create(
                        user=request.user,
                        event=event,
                        full_name=form.cleaned_data["full_name"],
                        email=form.cleaned_data["email"],
                        phone=form.cleaned_data["phone"],
                        city=form.cleaned_data["city"],
                        notes=form.cleaned_data["notes"],
                        number_of_tickets=tickets,
                        total_amount=total_amount,
                    )

                    event.available_seats -= tickets
                    event.save(update_fields=["available_seats"])
                    return redirect("booking_success", booking.id)

        messages.error(request, "Please correct the errors in your booking.")
    else:
        profile, _ = Profile.objects.get_or_create(
            user=request.user,
            defaults={"phone": "", "role": "attendee"},
        )
        form = BookingForm(initial={
            "full_name": request.user.get_full_name() or request.user.username,
            "email": request.user.email,
            "phone": profile.phone,
        })

    return render(request, "booking.html", {
        "event": event,
        "form": form,
        "platform_fee": settings.BOOKING_PLATFORM_FEE,
    })


@login_required
def booking_success(request, id):
    booking = get_object_or_404(Booking, id=id, user=request.user)
    return render(request, "booking-success.html", {
        "booking": booking
    })


@login_required
def my_bookings(request):

    bookings = Booking.objects.filter(
        user=request.user
    ).order_by("-booking_date")

    return render(
        request,
        "my-bookings.html",
        {
            "bookings": bookings
        }
    )
