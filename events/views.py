from django.shortcuts import render, get_object_or_404, redirect
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Sum
from django.utils import timezone
from functools import wraps
from .models import Event, CATEGORY_CHOICES
from .forms import CITY_CHOICES, EventForm
from accounts.models import Profile
from bookings.models import Booking
from rest_framework.decorators import api_view

def organizer_required(view_func):
    """Only lets users with an 'organizer' profile role access the view."""
    @wraps(view_func)
    @login_required
    def wrapper(request, *args, **kwargs):
        profile, _ = Profile.objects.get_or_create(
            user=request.user,
            defaults={"phone": "", "role": "attendee"},
        )
        if profile.role != "organizer":
            messages.error(request, "You need an organizer account to access that page.")
            return redirect("home")
        return view_func(request, *args, **kwargs)
    return wrapper


def home(request):

    featured_events = Event.objects.filter(status="published").order_by("date", "time")[:6]

    return render(request, "index.html", {
        "featured_events": featured_events,
        "categories": CATEGORY_CHOICES,
    })


def events(request):

    events = Event.objects.filter(status="published")

    search = request.GET.get("search")
    category = request.GET.get("category")
    city = request.GET.get("city")
    date = request.GET.get("date")

    if search:
        events = events.filter(title__icontains=search)

    if category:
        events = events.filter(category=category)

    if city:
        events = events.filter(city=city)

    if date:
        events = events.filter(date=date)

    return render(request, "events.html", {
        "events": events,
        "event_count": events.count(),
        "categories": CATEGORY_CHOICES,
        "cities": CITY_CHOICES,
    })


def event_details(request, id):
    event = get_object_or_404(Event, id=id)

    is_owner = bool(event.organizer_user_id and event.organizer_user_id == request.user.id)
    if event.status != "published" and not (request.user.is_staff or is_owner):
        return redirect("events")

    organizer_event_count = Event.objects.filter(
        organizer_user=event.organizer_user,
        status="published",
    ).count() if event.organizer_user else 0

    return render(request, "event-details.html", {
        "event": event,
        "organizer_event_count": organizer_event_count,
        "is_organizer_owner": is_owner,
    })


@organizer_required
def create_event(request):

    if request.method == "POST":
        form = EventForm(request.POST, request.FILES)
        if form.is_valid():
            event = form.save(commit=False)
            event.available_seats = event.total_seats
            event.organizer = request.user.get_full_name() or request.user.username
            event.organizer_user = request.user
            event.status = "draft" if request.POST.get("action") == "draft" else "published"
            event.save()

            messages.success(request, "Event created successfully.")
            return redirect("manage-events")

        messages.error(request, "Please correct the errors in the event form.")
    else:
        form = EventForm()

    return render(request, "create-event.html", {"city_choices": CITY_CHOICES, "form": form})


@organizer_required
def organizer_dashboard(request):
    
    organizer_events = Event.objects.filter(organizer_user=request.user)

    total_events = organizer_events.count()

    organizer_bookings_qs = Booking.objects.filter(
        event__organizer_user=request.user
    ).select_related("event").order_by("-booking_date")

    total_bookings = organizer_bookings_qs.aggregate(
        total=Sum("number_of_tickets")
    )["total"] or 0

    total_revenue = organizer_bookings_qs.aggregate(
        total=Sum("total_amount")
    )["total"] or 0

    upcoming_events = organizer_events.filter(
        status="published",
        date__gte=timezone.localdate(),
    ).count()

    recent_bookings = organizer_bookings_qs[:5]
    recent_events = organizer_events.order_by("-created_at")[:5]

    context = {
        "first_name": request.user.first_name or request.user.username,
        "total_events": total_events,
        "total_bookings": total_bookings,
        "total_revenue": total_revenue,
        "upcoming_events": upcoming_events,
        "recent_bookings": recent_bookings,
        "recent_events": recent_events,
    }

    return render(request, "organizer-dashboard.html", context)


@organizer_required
def manage_events(request):

    organizer_events = Event.objects.filter(
        organizer_user=request.user
    ).order_by("-created_at")

    return render(request, "manage-events.html", {
        "organizer_events": organizer_events
    })


@organizer_required
def delete_event(request, id):

    event = get_object_or_404(Event, id=id, organizer_user=request.user)

    if request.method == "POST":
        event.delete()
        messages.success(request, "Event deleted.")
        return redirect("manage-events")

    return redirect("manage-events")


@organizer_required
def organizer_bookings(request):

    bookings = Booking.objects.filter(
        event__organizer_user=request.user
    ).select_related("event").order_by("-booking_date")

    organizer_events = Event.objects.filter(organizer_user=request.user)

    return render(request, "organizer-bookings.html", {
        "organizer_bookings": bookings,
        "organizer_events": organizer_events,
    })


@organizer_required
def edit_event(request, id):

    event = get_object_or_404(Event, id=id, organizer_user=request.user)

    if request.method == "POST":
        form = EventForm(request.POST, request.FILES, instance=event)
        if form.is_valid():
            updated_event = form.save(commit=False)
            booked_seats = event.total_seats - event.available_seats

            if updated_event.total_seats < booked_seats:
                form.add_error(
                    "total_seats",
                    f"Total seats cannot be lower than the {booked_seats} seats already booked.",
                )
            else:
                updated_event.available_seats = updated_event.total_seats - booked_seats
                updated_event.status = "draft" if request.POST.get("action") == "draft" else "published"
                updated_event.save()

                messages.success(request, "Event updated successfully.")
                return redirect("manage-events")

        messages.error(request, "Please correct the errors in the event form.")
    else:
        form = EventForm(instance=event)

    return render(request, "edit-event.html", {
        "event": event,
        "categories": CATEGORY_CHOICES,
        "city_choices": form.fields["city"].choices,
        "has_custom_city": False,
        "form": form,
    })
