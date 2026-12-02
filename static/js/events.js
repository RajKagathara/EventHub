// static/js/events.js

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

  /* ============ SMOOTH SCROLLING (for in-page anchors) ============ */
  navLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      link.addEventListener('click', function (e) {
        const targetEl = document.querySelector(href);
        if (targetEl) {
          e.preventDefault();
          window.scrollTo({
            top: targetEl.offsetTop - 80,
            behavior: 'smooth'
          });
        }
      });
    }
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

  /* ============ ELEMENT REFERENCES ============ */
  const eventsGrid = document.getElementById('eventsGrid');
  const eventCards = Array.from(document.querySelectorAll('.event-card'));
  const resultCount = document.getElementById('resultCount');
  const resultCountToolbar = document.getElementById('resultCountToolbar');
  const noResults = document.getElementById('noResults');

  const filterForm = document.getElementById('filterForm');
  const filterSearch = document.getElementById('filterSearch');
  const filterCategory = document.getElementById('filterCategory');
  const filterCity = document.getElementById('filterCity');
  const filterDate = document.getElementById('filterDate');
  const filterPrice = document.getElementById('filterPrice');
  const clearFiltersBtn = document.getElementById('clearFilters');
  const sortSelect = document.getElementById('sortSelect');

  /* ============ HELPER: Check price range match ============ */
  function matchesPriceRange(price, rangeValue) {
    if (!rangeValue) return true;
    if (rangeValue === 'free') return price === 0;
    if (rangeValue === '2000+') return price > 2000;

    const [min, max] = rangeValue.split('-').map(Number);
    return price >= min && price <= max;
  }

  /* ============ FILTER LOGIC ============ */
  function applyFilters() {
    const searchTerm = filterSearch.value.trim().toLowerCase();
    const category = filterCategory.value;
    const city = filterCity.value;
    const date = filterDate.value;
    const priceRange = filterPrice.value;

    let visibleCount = 0;

    eventCards.forEach(function (card) {
      const title = card.querySelector('h3').textContent.toLowerCase();
      const cardCategory = card.dataset.category;
      const cardCity = card.dataset.city;
      const cardDate = card.dataset.date;
      const cardPrice = Number(card.dataset.price);

      const matchesSearch = !searchTerm || title.includes(searchTerm);
      const matchesCategory = !category || cardCategory === category;
      const matchesCity = !city || cardCity === city;
      const matchesDate = !date || cardDate === date;
      const matchesPrice = matchesPriceRange(cardPrice, priceRange);

      const isMatch = matchesSearch && matchesCategory && matchesCity && matchesDate && matchesPrice;

      card.classList.toggle('is-hidden', !isMatch);
      if (isMatch) visibleCount++;
    });

    resultCount.textContent = visibleCount;
    resultCountToolbar.textContent = visibleCount;
    noResults.hidden = visibleCount !== 0;
  }

  filterForm.addEventListener('submit', function (e) {
    e.preventDefault();
    applyFilters();
  });

  /* ============ CLEAR FILTERS ============ */
  clearFiltersBtn.addEventListener('click', function () {
    filterForm.reset();
    eventCards.forEach(function (card) {
      card.classList.remove('is-hidden');
    });
    resultCount.textContent = eventCards.length;
    resultCountToolbar.textContent = eventCards.length;
    noResults.hidden = true;
  });

  /* ============ SORTING LOGIC ============ */
  function sortEvents(criterion) {
    const sortedCards = [...eventCards];

    sortedCards.sort(function (a, b) {
      switch (criterion) {
        case 'latest':
          return new Date(b.dataset.date) - new Date(a.dataset.date);
        case 'oldest':
          return new Date(a.dataset.date) - new Date(b.dataset.date);
        case 'price-low':
          return Number(a.dataset.price) - Number(b.dataset.price);
        case 'price-high':
          return Number(b.dataset.price) - Number(a.dataset.price);
        case 'popular':
          return Number(b.dataset.popularity) - Number(a.dataset.popularity);
        default:
          return 0;
      }
    });

    sortedCards.forEach(function (card) {
      eventsGrid.appendChild(card);
    });
  }

  sortSelect.addEventListener('change', function () {
    sortEvents(this.value);
  });

  /* ============ GRID / LIST VIEW TOGGLE ============ */
  const viewToggleBtns = document.querySelectorAll('.view-toggle__btn');

  viewToggleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      viewToggleBtns.forEach(function (b) {
        b.classList.remove('active');
      });
      this.classList.add('active');

      const view = this.dataset.view;
      if (view === 'list') {
        eventsGrid.classList.add('list-view');
      } else {
        eventsGrid.classList.remove('list-view');
      }
    });
  });

  /* ============ PAGINATION (UI ONLY - Django backend will handle real data) ============ */
  const paginationBtns = document.querySelectorAll('.pagination__btn[data-page]');
  const prevPageBtn = document.getElementById('prevPage');
  const nextPageBtn = document.getElementById('nextPage');
  let currentPage = 1;
  const totalPages = paginationBtns.length;

  function updatePaginationUI() {
    paginationBtns.forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.page) === currentPage);
    });
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;

    const listingSection = document.getElementById('events');
    if (listingSection) {
      window.scrollTo({ top: listingSection.offsetTop - 100, behavior: 'smooth' });
    }
  }

  paginationBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentPage = Number(this.dataset.page);
      updatePaginationUI();
    });
  });

  prevPageBtn.addEventListener('click', function () {
    if (currentPage > 1) {
      currentPage--;
      updatePaginationUI();
    }
  });

  nextPageBtn.addEventListener('click', function () {
    if (currentPage < totalPages) {
      currentPage++;
      updatePaginationUI();
    }
  });

  /* ============ NEWSLETTER FORM (DEMO - NO BACKEND) ============ */
  const newsletterForm = document.getElementById('newsletterForm');

  newsletterForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const emailInput = this.querySelector('.newsletter__input');
    console.log('Newsletter subscription requested for:', emailInput.value);
    emailInput.value = '';
  });

});