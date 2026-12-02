// static/js/home.js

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

  // Close mobile menu when a link is clicked
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      navMenu.classList.remove('open');
    });
  });

  /* ============ SMOOTH SCROLLING ============ */
  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      const targetEl = document.querySelector(targetId);

      if (targetEl) {
        e.preventDefault();
        window.scrollTo({
          top: targetEl.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ============ ACTIVE NAV LINK HIGHLIGHTING ON SCROLL ============ */
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', function () {
    let current = '';

    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;

      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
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
  }, {
    threshold: 0.15
  });

  fadeElements.forEach(function (el) {
    observer.observe(el);
  });

  /* ============ SEARCH FORM SUBMISSION (DEMO) ============ */
  const searchForm = document.getElementById('searchForm');

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const query = document.getElementById('searchInput').value.trim();
    const category = document.getElementById('categorySelect').value;

    console.log('Searching for:', query, '| Category:', category);

    // Scroll to events section as a demo action
    const eventsSection = document.getElementById('events');
    if (eventsSection) {
      window.scrollTo({
        top: eventsSection.offsetTop - 80,
        behavior: 'smooth'
      });
    }
  });

});