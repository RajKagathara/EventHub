from django.shortcuts import render, redirect
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.hashers import make_password
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.core.mail import send_mail
from django.urls import reverse

from .models import Profile


def register(request):

    if request.method == "POST":

        full_name = request.POST["full_name"]
        email = request.POST["email"]
        phone = request.POST["phone"]
        role = request.POST["role"]
        password = request.POST["password"]
        confirm_password = request.POST["confirm_password"]

        # Password check
        if password != confirm_password:
            return render(request, "register.html", {
                "error": "Passwords do not match."
            })

        # Email already exists
        if User.objects.filter(email=email).exists():
            return render(request, "register.html", {
                "error": "Email already registered."
            })

        # Create user
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password
        )

        user.first_name = full_name
        user.save()

        # Create profile
        Profile.objects.create(
            user=user,
            phone=phone,
            role=role
        )

        messages.success(request, "Account created successfully. Please login.")
        return redirect("login")

    return render(request, "register.html")


def user_login(request):

    if request.method == "POST":

        email = request.POST["email"]
        password = request.POST["password"]

        user = authenticate(
            request,
            username=email,
            password=password
        )

        if user is not None:

            login(request, user)

            return redirect("home")

        return render(request, "login.html", {
            "error": "Invalid email or password."
        })

    return render(request, "login.html")


def user_logout(request):
    logout(request)
    return redirect("home")


@login_required
def profile(request):

    profile, created = Profile.objects.get_or_create(
        user=request.user,
        defaults={
            "phone": "",
            "role": "attendee",
        }
    )

    context = {
        "profile": profile,
    }

    return render(request, "profile.html", context)


@login_required
def edit_profile(request):

    profile, created = Profile.objects.get_or_create(
        user=request.user,
        defaults={"phone": "", "role": "attendee"},
    )

    if request.method == "POST":

        full_name = request.POST.get("full_name", "").strip()
        phone = request.POST.get("phone", "").strip()

        request.user.first_name = full_name
        request.user.save()

        profile.phone = phone
        profile.save()

        messages.success(request, "Profile updated successfully.")
        return redirect("profile")

    return render(request, "edit-profile.html", {"profile": profile})


def forgot_password(request):

    if request.method == "POST":

        email = request.POST.get("email", "").strip()
        user = User.objects.filter(email=email).first()

        if user is not None:

            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)

            reset_path = reverse("reset_password", kwargs={"uidb64": uid, "token": token})
            reset_link = request.build_absolute_uri(reset_path)

            send_mail(
                subject="Reset your EventHub password",
                message=f"Click the link below to reset your password:\n\n{reset_link}\n\nIf you did not request this, you can ignore this email.",
                from_email=None,
                recipient_list=[email],
                fail_silently=True,
            )

        # Always show the same success state, whether or not the email exists,
        # so we don't leak which emails are registered.
        return render(request, "forgot-password.html", {
            "email_sent": True,
            "sent_email": email,
        })

    return render(request, "forgot-password.html")


def reset_password(request, uidb64, token):

    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        user = None

    valid_link = user is not None and default_token_generator.check_token(user, token)

    if not valid_link:
        return render(request, "reset-password.html", {"valid_link": False})

    if request.method == "POST":

        password = request.POST.get("password")
        confirm_password = request.POST.get("confirm_password")

        if not password or password != confirm_password:
            return render(request, "reset-password.html", {
                "valid_link": True,
                "error": "Passwords do not match.",
            })

        user.password = make_password(password)
        user.save()

        messages.success(request, "Password reset successfully. Please login.")
        return redirect("login")

    return render(request, "reset-password.html", {"valid_link": True})
