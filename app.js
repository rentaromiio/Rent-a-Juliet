// ============================================
// MAIN APPLICATION
// ============================================

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  // Initialize all features
  initRouting();
  initHeader();
  initMobileMenu();
  initForms();
  initScrollAnimations();
  initFooterYear();
  initSmoothScroll();
}

// ============================================
// ROUTING SYSTEM
// ============================================

function initRouting() {
  // Get all navigation links
  const navLinks = document.querySelectorAll('a[href^="#"]');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      navigateToPage(targetId);
    });
  });

  // Handle initial page load
  const hash = window.location.hash.substring(1) || 'home';
  navigateToPage(hash);
  
  // Handle browser back/forward
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(1) || 'home';
    navigateToPage(hash);
  });
}

function navigateToPage(pageId) {
  // Hide all pages
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => {
    page.classList.remove('active');
  });

  // Show target page
  const targetPage = document.getElementById(pageId);
  if (targetPage) {
    targetPage.classList.add('active');
    
    // Scroll to top
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    
    // Update active nav link
    updateActiveNavLink(pageId);
    
    // Update URL hash
    window.history.pushState(null, '', `#${pageId}`);
  } else {
    // If page not found, show home
    navigateToPage('home');
  }
}

function updateActiveNavLink(pageId) {
  // Remove active class from all nav links
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  navLinks.forEach(link => {
    link.classList.remove('active');
  });

  // Add active class to current page link
  const currentLink = document.querySelector(`a[href="#${pageId}"]`);
  if (currentLink) {
    currentLink.classList.add('active');
  }
}

// ============================================
// HEADER SCROLL EFFECT
// ============================================

function initHeader() {
  const header = document.getElementById('header');
  
  function handleScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Check on load
}

// ============================================
// MOBILE MENU
// ============================================

function initMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
      
      // Animate hamburger icon
      const spans = mobileMenuBtn.querySelectorAll('span');
      if (mobileMenu.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Close menu when clicking on a link
    const mobileNavLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        const spans = mobileMenuBtn.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        mobileMenu.classList.remove('active');
        const spans = mobileMenuBtn.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  }
}

// ============================================
// FORM HANDLING
// ============================================

function initForms() {
  // Booking Form
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', handleBookingSubmit);
  }

  // Contact Form
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', handleContactSubmit);
  }
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  
  // Check if terms are accepted
  const termsAgree = document.getElementById('termsAgree');
  const termsError = document.getElementById('termsError');
  
  if (!termsAgree.checked) {
    termsError.style.display = 'block';
    termsAgree.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }
  
  termsError.style.display = 'none';
  
  const formData = new FormData(e.target);
  const data = {
    name: formData.get('fullName'),
    age: formData.get('age'),
    phone: formData.get('phone'),
    city: formData.get('city'),
    juliet: formData.get('juliet'),
    date: formData.get('date'),
    time: formData.get('time'),
    location: formData.get('location'),
    purpose: formData.get('purpose'),
    termsAgreed: true,
    status: 'pending',
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    // Save to Firestore
    await db.collection('bookings').add(data);
    
    // Show confirmation
    const formContainer = document.getElementById('bookingFormContainer');
    const confirmation = document.getElementById('bookingConfirmation');
    
    if (formContainer && confirmation) {
      formContainer.style.display = 'none';
      confirmation.style.display = 'block';
      
      // Scroll to confirmation
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Reset form
    e.target.reset();
    
  } catch (error) {
    console.error('Error saving booking:', error);
    alert('There was an error submitting your booking. Please try again.');
  }
}

async function handleContactSubmit(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const data = {
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    // Save to Firestore
    await db.collection('messages').add(data);
    
    // Show confirmation
    const formContainer = document.getElementById('contactFormContainer');
    const confirmation = document.getElementById('contactConfirmation');
    
    if (formContainer && confirmation) {
      formContainer.style.display = 'none';
      confirmation.style.display = 'block';
      
      // Scroll to confirmation
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Reset form
    e.target.reset();
    
  } catch (error) {
    console.error('Error saving message:', error);
    alert('There was an error sending your message. Please try again.');
  }
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function initScrollAnimations() {
  // Use Intersection Observer for fade-in animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  // Observe all fade-in elements
  const fadeElements = document.querySelectorAll('.fade-in');
  fadeElements.forEach(el => {
    el.classList.add('fade-in-on-scroll');
    observer.observe(el);
  });
}

// ============================================
// SMOOTH SCROLL
// ============================================

function initSmoothScroll() {
  // Handle anchor links within the same page
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#' || href === '#home') {
        return; // Let routing handle it
      }
      
      const target = document.querySelector(href);
      if (target && target.id !== 'home') {
        e.preventDefault();
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ============================================
// FOOTER YEAR
// ============================================

function initFooterYear() {
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
  
  const termsYearElement = document.getElementById('termsYear');
  if (termsYearElement) {
    termsYearElement.textContent = new Date().getFullYear();
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Debounce function for performance
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle function for scroll events
function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// ============================================
// PAGE-SPECIFIC INITIALIZATIONS
// ============================================

// Initialize page-specific features when page becomes active
function initPageFeatures(pageId) {
  switch(pageId) {
    case 'book':
      // Set minimum date to today for date input
      const dateInput = document.getElementById('date');
      if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
      }
      break;
    default:
      break;
  }
}

// Update routing to call page-specific init
const originalNavigateToPage = navigateToPage;
navigateToPage = function(pageId) {
  originalNavigateToPage(pageId);
  initPageFeatures(pageId);
};

