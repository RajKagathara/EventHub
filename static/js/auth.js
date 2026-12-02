// static/js/auth.js
// Shared JavaScript for Login and Register pages.

document.addEventListener("DOMContentLoaded", function () {

  /* ============ STICKY NAVBAR ============ */
  const navbar = document.getElementById("navbar");

  if (navbar) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 20) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    });
  }


  /* ============ MOBILE MENU ============ */
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");

  if (hamburger && navMenu) {

    hamburger.addEventListener("click", function () {
      hamburger.classList.toggle("active");
      navMenu.classList.toggle("open");
    });

    document.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        hamburger.classList.remove("active");
        navMenu.classList.remove("open");
      });
    });
  }


  /* ============ FADE-IN ============ */
  const fadeElements = document.querySelectorAll(".fade-in");

  if (fadeElements.length > 0) {

    const observer = new IntersectionObserver(function (entries) {

      entries.forEach(function (entry) {

        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }

      });

    }, { threshold: 0.1 });

    fadeElements.forEach(function (element) {
      observer.observe(element);
    });
  }


  /* ============ SHOW / HIDE PASSWORD ============ */
  const passwordToggles = document.querySelectorAll(".password-toggle");

  passwordToggles.forEach(function (toggle) {

    toggle.addEventListener("click", function () {

      const targetId = this.dataset.target;
      const input = document.getElementById(targetId);
      const icon = this.querySelector(".password-toggle__icon");

      if (!input) {
        return;
      }

      if (input.type === "password") {

        input.type = "text";

        if (icon) {
          icon.textContent = "🙈";
        }

        this.setAttribute("aria-label", "Hide password");

      } else {

        input.type = "password";

        if (icon) {
          icon.textContent = "👁️";
        }

        this.setAttribute("aria-label", "Show password");
      }

    });

  });


  /* ============ LOGIN FORM ============ */

  const loginForm = document.getElementById("loginForm");

  if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

      const email = document.getElementById("loginEmail");
      const password = document.getElementById("loginPassword");

      if (!email || !password) {
        return;
      }

      if (email.value.trim() === "" || password.value.trim() === "") {

        event.preventDefault();

        alert("Please enter email and password.");
      }

      // If valid, DO NOT preventDefault().
      // The form will POST normally to Django.

    });

  }


  /* ============ REGISTER FORM ============ */

  const registerForm = document.getElementById("registerForm");

  if (registerForm) {

    registerForm.addEventListener("submit", function (event) {

      const fullName = document.getElementById("fullName");
      const email = document.getElementById("regEmail");
      const phone = document.getElementById("phone");
      const password = document.getElementById("regPassword");
      const confirmPassword = document.getElementById("confirmPassword");
      const agreeTerms = document.getElementById("agreeTerms");

      if (
        !fullName ||
        !email ||
        !phone ||
        !password ||
        !confirmPassword ||
        !agreeTerms
      ) {
        return;
      }


      if (
        fullName.value.trim() === "" ||
        email.value.trim() === "" ||
        phone.value.trim() === "" ||
        password.value === "" ||
        confirmPassword.value === ""
      ) {

        event.preventDefault();

        alert("Please fill all required fields.");

        return;
      }


      if (password.value.length < 8) {

        event.preventDefault();

        alert("Password must be at least 8 characters.");

        return;
      }


      if (password.value !== confirmPassword.value) {

        event.preventDefault();

        alert("Passwords do not match.");

        return;
      }


      if (!agreeTerms.checked) {

        event.preventDefault();

        alert("Please accept the Terms & Conditions.");

        return;
      }


      // Everything valid:
      // DO NOT preventDefault().
      // Django will receive the POST request.

    });

  }

});