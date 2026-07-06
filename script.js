/* Main JavaScript for navigation, animations, theme, and form validation */
const header = document.getElementById('header');
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const themeToggle = document.getElementById('theme-toggle');
const backToTop = document.getElementById('back-to-top');
const typedText = document.getElementById('typed-text');
const skillCards = document.querySelectorAll('.skill-card');
const revealElements = document.querySelectorAll('.reveal');
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

const typingPhrases = ['Clean interfaces', 'Responsive design', 'Accessible websites', 'Fast performance'];
let typingIndex = 0;
let characterIndex = 0;
let typingDirection = 1;

// Sticky header and active section highlighting
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  header.classList.toggle('scrolled', scrollY > 20);
  backToTop.classList.toggle('show', scrollY > 450);

  document.querySelectorAll('section[id]').forEach((section) => {
    const sectionTop = section.offsetTop - 140;
    const sectionHeight = section.offsetHeight;
    const sectionId = section.getAttribute('id');

    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      document.querySelectorAll('.nav-link').forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`);
      });
    }
  });
});

// Mobile navigation toggle
navToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Smooth scrolling behavior for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    const targetId = anchor.getAttribute('href');

    if (targetId.length > 1) {
      event.preventDefault();
      document.querySelector(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Typing effect for hero section
function animateTyping() {
  const currentText = typingPhrases[typingIndex];
  typedText.textContent = currentText.slice(0, characterIndex);

  if (typingDirection === 1) {
    if (characterIndex < currentText.length) {
      characterIndex += 1;
      setTimeout(animateTyping, 120);
    } else {
      typingDirection = -1;
      setTimeout(animateTyping, 1400);
    }
  } else {
    if (characterIndex > 0) {
      characterIndex -= 1;
      setTimeout(animateTyping, 50);
    } else {
      typingDirection = 1;
      typingIndex = (typingIndex + 1) % typingPhrases.length;
      setTimeout(animateTyping, 400);
    }
  }
}
animateTyping();

// Reveal animations and progress bars when elements enter viewport
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.classList.contains('skill-card')) {
        const progress = entry.target.dataset.progress;
        const bar = entry.target.querySelector('.skill-progress');
        bar.style.width = `${progress}%`;
      }
    }
  });
}, { threshold: 0.2 });

revealElements.forEach((element) => revealObserver.observe(element));

// Theme toggle using localStorage
const currentTheme = localStorage.getItem('portfolio-theme') || 'light';
if (currentTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
}

function updateTheme() {
  const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('portfolio-theme', theme);
}

themeToggle.addEventListener('click', updateTheme);

// Back-to-top anchor
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Contact form validation
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const subject = form.subject.value.trim();
  const message = form.message.value.trim();
  let isValid = true;

  const setError = (fieldId, messageText) => {
    const errorMessage = document.getElementById(`${fieldId}-error`);
    errorMessage.textContent = messageText;
    isValid = false;
  };

  document.querySelectorAll('.error-message').forEach((message) => (message.textContent = ''));
  formStatus.textContent = '';

  if (!name) {
    setError('name', 'Please enter your name.');
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    setError('email', 'Please enter a valid email.');
  }

  if (!subject) {
    setError('subject', 'Please add a subject.');
  }

  if (!message || message.length < 15) {
    setError('message', 'Please provide a message with at least 15 characters.');
  }

  if (!isValid) {
    formStatus.textContent = 'Please fix the highlighted fields and try again.';
    formStatus.style.color = '#ef4444';
    return;
  }

  formStatus.textContent = 'Thank you — your message has been submitted successfully!';
  formStatus.style.color = 'var(--secondary)';
  form.reset();
});
