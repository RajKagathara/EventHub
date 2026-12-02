// static/js/organizer.js
// Shared script for all Organizer Module pages.
// All actions are UI-only demos — no backend calls are made.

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

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('open');
    });

    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active');
        navMenu.classList.remove('open');
      });
    });
  }

  /* ============ FADE-IN ON SCROLL (Intersection Observer) ============ */
  const fadeElements = document.querySelectorAll('.fade-in');

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  fadeElements.forEach(function (el) {
    observer.observe(el);
  });

  /* ============================================================
     BANNER UPLOAD PREVIEW (Create / Edit Event)
     ============================================================ */
  const bannerUpload = document.getElementById('bannerUpload');

  if (bannerUpload) {
    const bannerPreview = document.getElementById('bannerPreview');
    const bannerPlaceholder = document.getElementById('bannerPlaceholder');
    const bannerCurrent = document.getElementById('bannerCurrent'); // only present on Edit page

    bannerUpload.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function (evt) {
        bannerPreview.src = evt.target.result;
        bannerPreview.hidden = false;
        if (bannerPlaceholder) bannerPlaceholder.hidden = true;
        if (bannerCurrent) bannerCurrent.hidden = true;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ============================================================
     EVENT FORM SUBMIT (Create / Edit Event)
     Tracks which button (Publish/Draft/Update) triggered submit
     ============================================================ */
  /* ============================================================
     EVENT FORM SUBMIT (Create Event)
     ============================================================ */

  const eventForm = document.getElementById('eventForm');

if (eventForm) {
  const formActionField = document.getElementById('formAction');
  const submitButtons = eventForm.querySelectorAll('button[data-action]');

  submitButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      formActionField.value = this.dataset.action;
    });
  });

  eventForm.addEventListener('submit', function (e) {
    if (!eventForm.checkValidity()) {
      e.preventDefault();
      eventForm.reportValidity();
      return;
    }

    // Django handles the form submission
  });
}

  /* ============================================================
     MANAGE EVENTS: Search + Status Filter
     ============================================================ */
  const eventSearch = document.getElementById('eventSearch');
  const statusFilter = document.getElementById('statusFilter');
  const eventsTable = document.getElementById('eventsTable');

  if (eventsTable) {
    const eventRows = Array.from(eventsTable.querySelectorAll('tbody tr'));
    const noEventsResult = document.getElementById('noEventsResult');

    function filterEventsTable() {
      const searchTerm = eventSearch.value.trim().toLowerCase();
      const status = statusFilter.value;
      let visibleCount = 0;

      eventRows.forEach(function (row) {
        const matchesSearch = !searchTerm || row.dataset.name.includes(searchTerm);
        const matchesStatus = !status || row.dataset.status === status;
        const isMatch = matchesSearch && matchesStatus;

        row.classList.toggle('is-hidden', !isMatch);
        if (isMatch) visibleCount++;
      });

      noEventsResult.hidden = visibleCount !== 0;
    }

    eventSearch.addEventListener('input', filterEventsTable);
    statusFilter.addEventListener('change', filterEventsTable);

    /* Delete Confirmation Modal */
    const deleteModal = document.getElementById('deleteModal');
    const cancelDelete = document.getElementById('cancelDelete');
    const confirmDelete = document.getElementById('confirmDelete');
    let rowPendingDelete = null;

    document.querySelectorAll('[data-delete-row]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        rowPendingDelete = this.closest('tr');
        deleteModal.dataset.deleteUrl = this.dataset.deleteUrl;
        deleteModal.hidden = false;
      });
    });

    if (cancelDelete) {
      cancelDelete.addEventListener('click', function () {
        rowPendingDelete = null;
        deleteModal.hidden = true;
      });
    }

    if (confirmDelete) {
      confirmDelete.addEventListener('click', function () {
        const deleteUrl = deleteModal.dataset.deleteUrl;
        const csrfInput = deleteModal.querySelector('[name=csrfmiddlewaretoken]');

        if (!deleteUrl || !rowPendingDelete) {
          deleteModal.hidden = true;
          return;
        }

        confirmDelete.disabled = true;

        fetch(deleteUrl, {
          method: 'POST',
          headers: {
            'X-CSRFToken': csrfInput ? csrfInput.value : '',
          },
        })
          .then(function (response) {
            if (response.ok) {
              rowPendingDelete.remove();
            } else {
              alert('Could not delete this event. Please try again.');
            }
          })
          .catch(function () {
            alert('Could not delete this event. Please check your connection and try again.');
          })
          .finally(function () {
            confirmDelete.disabled = false;
            deleteModal.hidden = true;
            rowPendingDelete = null;
          });
      });
    }

    // Close modal when clicking outside the box
    if (deleteModal) {
      deleteModal.addEventListener('click', function (e) {
        if (e.target === deleteModal) {
          deleteModal.hidden = true;
          rowPendingDelete = null;
        }
      });
    }
  }

  /* ============================================================
     VIEW BOOKINGS: Search + Event Filter + Payment Filter
     ============================================================ */
  const bookingSearch = document.getElementById('bookingSearch');
  const eventFilter = document.getElementById('eventFilter');
  const paymentFilter = document.getElementById('paymentFilter');
  const bookingsTable = document.getElementById('bookingsTable');

  if (bookingsTable) {
    const bookingRows = Array.from(bookingsTable.querySelectorAll('tbody tr'));
    const noBookingsResult = document.getElementById('noBookingsResult');

    function filterBookingsTable() {
      const searchTerm = bookingSearch.value.trim().toLowerCase();
      const eventName = eventFilter.value;
      const payment = paymentFilter.value;
      let visibleCount = 0;

      bookingRows.forEach(function (row) {
        const matchesSearch = !searchTerm || row.dataset.search.includes(searchTerm);
        const matchesEvent = !eventName || row.dataset.search.includes(eventName);
        const matchesPayment = !payment || row.dataset.payment === payment;
        const isMatch = matchesSearch && matchesEvent && matchesPayment;

        row.classList.toggle('is-hidden', !isMatch);
        if (isMatch) visibleCount++;
      });

      noBookingsResult.hidden = visibleCount !== 0;
    }

    bookingSearch.addEventListener('input', filterBookingsTable);
    eventFilter.addEventListener('change', filterBookingsTable);
    paymentFilter.addEventListener('change', filterBookingsTable);
  }

});