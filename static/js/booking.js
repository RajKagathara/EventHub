// static/js/booking.js
// Shared script for the Booking page and the Booking Success page.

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

  /* ============================================================
     BOOKING PAGE LOGIC (only runs if #booking exists on this page)
     ============================================================ */
  const bookingSection = document.getElementById('booking');

  if (bookingSection) {
    const unitPrice = Number(bookingSection.dataset.unitPrice) || 0;
    const PLATFORM_FEE = Number(bookingSection.dataset.platformFee) || 0;

    const qtyInput = document.getElementById('ticketQty');
    const qtyMinus = document.getElementById('qtyMinus');
    const qtyPlus = document.getElementById('qtyPlus');

    const summaryUnitPrice = document.getElementById('summaryUnitPrice');
    const summaryQty = document.getElementById('summaryQty');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryFee = document.getElementById('summaryFee');
    const summaryTotal = document.getElementById('summaryTotal');

    const bookingForm = document.getElementById('bookingForm');

    /* Format a number as Indian Rupees */
    function formatCurrency(amount) {
      return '₹' + amount.toLocaleString('en-IN');
    }

    /* Recalculate and update the price summary panel */
    function updateSummary() {
      const qty = Math.max(1, Math.min(10, Number(qtyInput.value) || 1));
      qtyInput.value = qty;

      const subtotal = unitPrice * qty;
      const total = subtotal + PLATFORM_FEE;

      summaryUnitPrice.textContent = formatCurrency(unitPrice);
      summaryQty.textContent = qty;
      summarySubtotal.textContent = formatCurrency(subtotal);
      summaryFee.textContent = formatCurrency(PLATFORM_FEE);
      summaryTotal.textContent = formatCurrency(total);
    }

    /* Quantity stepper controls */
    qtyMinus.addEventListener('click', function () {
      qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
      updateSummary();
    });

    qtyPlus.addEventListener('click', function () {
      qtyInput.value = Math.min(10, Number(qtyInput.value) + 1);
      updateSummary();
    });

    // Initialize summary on page load
    updateSummary();

    /* ============ FORM SUBMISSION ============ */
    bookingForm.addEventListener('submit', function (e) {
      if (!bookingForm.checkValidity()) {
        e.preventDefault();
        bookingForm.reportValidity();
      }
    });
  }

  /* ============================================================
     BOOKING SUCCESS PAGE LOGIC
     ============================================================ */
});
