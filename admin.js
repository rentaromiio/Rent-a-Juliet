// Admin Configuration
const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin123" // In a production environment, use Firebase Authentication instead
};

// DOM Elements
const loginPage = document.getElementById('loginPage');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const loginError = document.getElementById('loginError');
const bookingsList = document.getElementById('bookingsList');
const messagesList = document.getElementById('messagesList');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', () => {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  
  if (isLoggedIn === 'true') {
    showDashboard();
  } else {
    showLogin();
  }
});

// Login form submission
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      // Successful login
      localStorage.setItem('isLoggedIn', 'true');
      showDashboard();
    } else {
      // Failed login
      loginError.textContent = 'Invalid username or password';
    }
  });
}

// Logout button
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    showLogin();
  });
}

// Tab switching
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const tabId = tab.getAttribute('data-tab');
    
    // Update active tab
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    // Show corresponding content
    tabContents.forEach(content => {
      if (content.id === `${tabId}Tab`) {
        content.classList.add('active');
      } else {
        content.classList.remove('active');
      }
    });
    
    // Load data for the selected tab
    if (tabId === 'bookings') {
      loadBookings();
    } else if (tabId === 'messages') {
      loadMessages();
    }
  });
});

// Show login page
function showLogin() {
  if (loginPage) loginPage.style.display = 'block';
  if (dashboard) dashboard.style.display = 'none';
}

// Show dashboard
function showDashboard() {
  if (loginPage) loginPage.style.display = 'none';
  if (dashboard) dashboard.style.display = 'block';
  
  // Load initial data
  loadBookings();
}

// Load bookings from Firestore
function loadBookings() {
  if (!bookingsList) return;
  
  // Clear existing content
  bookingsList.innerHTML = '<tr><td colspan="8" class="loading">Loading bookings...</td></tr>';
  
  // Get bookings from Firestore
  db.collection('bookings').orderBy('timestamp', 'desc')
    .onSnapshot((snapshot) => {
      if (snapshot.empty) {
        bookingsList.innerHTML = '<tr><td colspan="8" class="no-data">No booking requests found</td></tr>';
        return;
      }
      
      let html = '';
      snapshot.forEach(doc => {
        const booking = doc.data();
        html += `
          <tr data-id="${doc.id}">
            <td>${booking.name || 'N/A'}</td>
            <td>${booking.email || 'N/A'}</td>
            <td>${booking.phone || 'N/A'}</td>
            <td>${booking.date || 'N/A'}</td>
            <td>${booking.time || 'N/A'}</td>
            <td>${booking.service || 'N/A'}</td>
            <td class="status-${booking.status || 'pending'}">${(booking.status || 'pending').toUpperCase()}</td>
            <td>
              ${booking.status !== 'confirmed' ? `
                <button class="action-btn btn-approve" onclick="updateBookingStatus('${doc.id}', 'confirmed')">
                  Approve
                </button>
              ` : ''}
              ${booking.status !== 'rejected' ? `
                <button class="action-btn btn-reject" onclick="updateBookingStatus('${doc.id}', 'rejected')">
                  Reject
                </button>
              ` : ''}
            </td>
          </tr>
        `;
      });
      
      bookingsList.innerHTML = html;
    }, (error) => {
      console.error('Error loading bookings:', error);
      bookingsList.innerHTML = '<tr><td colspan="8" class="error">Error loading bookings. Please try again.</td></tr>';
    });
}

// Load messages from Firestore
function loadMessages() {
  if (!messagesList) return;
  
  // Clear existing content
  messagesList.innerHTML = '<tr><td colspan="5" class="loading">Loading messages...</td></tr>';
  
  // Get messages from Firestore
  db.collection('messages').orderBy('timestamp', 'desc')
    .onSnapshot((snapshot) => {
      if (snapshot.empty) {
        messagesList.innerHTML = '<tr><td colspan="5" class="no-data">No messages found</td></tr>';
        return;
      }
      
      let html = '';
      snapshot.forEach(doc => {
        const message = doc.data();
        const date = message.timestamp ? new Date(message.timestamp.seconds * 1000).toLocaleString() : 'N/A';
        
        html += `
          <tr>
            <td>${message.name || 'N/A'}</td>
            <td>${message.email || 'N/A'}</td>
            <td>${message.subject || 'No Subject'}</td>
            <td>${(message.message || '').substring(0, 50)}${(message.message || '').length > 50 ? '...' : ''}</td>
            <td>${date}</td>
          </tr>
        `;
      });
      
      messagesList.innerHTML = html;
    }, (error) => {
      console.error('Error loading messages:', error);
      messagesList.innerHTML = '<tr><td colspan="5" class="error">Error loading messages. Please try again.</td></tr>';
    });
}

// Update booking status
function updateBookingStatus(bookingId, status) {
  if (!bookingId || !status) return;
  
  db.collection('bookings').doc(bookingId).update({
    status: status,
    updatedAt: new Date()
  })
  .then(() => {
    console.log(`Booking ${bookingId} updated to ${status}`);
  })
  .catch((error) => {
    console.error('Error updating booking:', error);
    alert('Error updating booking. Please try again.');
  });
}

// Make functions available globally for inline event handlers
window.updateBookingStatus = updateBookingStatus;
