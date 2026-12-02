// static/js/event-details.js

document.addEventListener('DOMContentLoaded', function () {

  /* ============ STICKY NAVBAR + SHADOW ON SCROLL ============ */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  /* ============ MOBILE HAMBURGER MENU ============ */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');

  hamburger.addEventListener('click', function () {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('open');
  });

  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      navMenu.classList.remove('open');
    });
  });

  /* ============ FADE-IN ON SCROLL (Intersection Observer) ============ */
  const fadeElements = document.querySelectorAll('.fade-in');

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  fadeElements.forEach(function (el) {
    observer.observe(el);
  });

  /* ============ SMOOTH SCROLLING (for in-page anchors, if any) ============ */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetEl = document.querySelector(this.getAttribute('href'));
      if (targetEl) {
        e.preventDefault();
        window.scrollTo({
          top: targetEl.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ============ BOOK NOW BUTTON ============ */
  // Django: pass the event id/slug forward via URL, e.g. `/booking/<slug>/`
  const bookNowBtn = document.getElementById('bookNowBtn');
  const eventDetail = document.getElementById('eventDetail');

  if (bookNowBtn && eventDetail) {
    bookNowBtn.addEventListener('click', function () {
      // Placeholder: store selected event id for the booking page to read (demo only, no backend)
      const eventId = eventDetail.dataset.eventId;
      console.log('Proceeding to booking for event:', eventId);
      // Navigation handled by the href on the anchor tag (event-details.html -> booking.html)
    });
  }

});