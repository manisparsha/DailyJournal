// DOM Elements
const authView = document.getElementById('authView');
const journalView = document.getElementById('journalView');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showLogin = document.getElementById('showLogin');
const showRegister = document.getElementById('showRegister');
const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');
const currentUser = document.getElementById('currentUser');
const logoutBtn = document.getElementById('logoutBtn');

const journalEntry = document.getElementById('journalEntry');
const saveEntryBtn = document.getElementById('saveEntry');
const entriesContainer = document.getElementById('entriesContainer');
const toggleEntriesBtn = document.getElementById('toggleEntries');

let currentUsername = '';

// Event Listeners
document.addEventListener('DOMContentLoaded', initApp);
loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleRegister);
showLogin.addEventListener('click', showLoginForm);
showRegister.addEventListener('click', showRegisterForm);
logoutBtn.addEventListener('click', handleLogout);
saveEntryBtn.addEventListener('click', saveEntry);
toggleEntriesBtn.addEventListener('click', toggleEntries);

// Initialize App
function initApp() {
    // Check if user is already logged in
    const loggedInUser = localStorage.getItem('currentJournalUser');
    if (loggedInUser) {
        currentUsername = loggedInUser;
        showJournalView();
    } else {
        showAuthView();
    }
}

// Show Authentication View
function showAuthView() {
    authView.classList.remove('hidden');
    journalView.classList.add('hidden');
    loginMessage.textContent = '';
    registerMessage.textContent = '';
}

// Show Journal View
function showJournalView() {
    authView.classList.add('hidden');
    journalView.classList.remove('hidden');
    currentUser.textContent = `Welcome, ${currentUsername}!`;
    loadEntries();
}

// Show Login Form
function showLoginForm() {
    showLogin.classList.add('active');
    showRegister.classList.remove('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    loginMessage.textContent = '';
}

// Show Register Form
function showRegisterForm() {
    showRegister.classList.add('active');
    showLogin.classList.remove('active');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    registerMessage.textContent = '';
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showMessage(loginMessage, 'Please fill in all fields', 'error');
        return;
    }
    
    // Get users from localStorage
    const users = getUsers();
    
    // Check if user exists and password matches
    const user = users.find(u => u.username === username);
    if (!user) {
        showMessage(loginMessage, 'User not found', 'error');
        return;
    }
    
    if (user.password !== password) {
        showMessage(loginMessage, 'Incorrect password', 'error');
        return;
    }
    
    // Login successful
    currentUsername = username;
    localStorage.setItem('currentJournalUser', username);
    showMessage(loginMessage, 'Login successful!', 'success');
    
    // Small delay to show success message before switching views
    setTimeout(showJournalView, 1000);
}

// Handle Registration
function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!username || !email || !password || !confirmPassword) {
        showMessage(registerMessage, 'Please fill in all fields', 'error');
        return;
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
        showMessage(registerMessage, 'Please enter a valid email address', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage(registerMessage, 'Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 4) {
        showMessage(registerMessage, 'Password must be at least 4 characters', 'error');
        return;
    }
    
    // Get users from localStorage
    const users = getUsers();
    
    // Check if username is already taken
    if (users.some(u => u.username === username)) {
        showMessage(registerMessage, 'Username already taken', 'error');
        return;
    }
    
    // Check if email is already registered
    if (users.some(u => u.email === email)) {
        showMessage(registerMessage, 'Email already registered', 'error');
        return;
    }
    
    // Add new user
    users.push({
        username: username,
        email: email,
        password: password
    });
    
    // Save users to localStorage
    localStorage.setItem('journalUsers', JSON.stringify(users));
    
    showMessage(registerMessage, 'Registration successful! You can now login.', 'success');
    
    // Clear form and switch to login after delay
    document.getElementById('registerUsername').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('confirmPassword').value = '';
    
    setTimeout(() => {
        showLoginForm();
        showMessage(loginMessage, 'Account created! Please login.', 'success');
    }, 1500);
}

// Get Users from localStorage
function getUsers() {
    const usersJSON = localStorage.getItem('journalUsers');
    return usersJSON ? JSON.parse(usersJSON) : [];
}

// Handle Logout
function handleLogout() {
    currentUsername = '';
    localStorage.removeItem('currentJournalUser');
    showAuthView();
    
    // Clear login form
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
}

// Show Message
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = 'form-message ' + type;
}

// Journal Functions
// Load entries from localStorage
function loadEntries() {
    const entries = getEntriesFromStorage();
    
    // Sort entries by timestamp (newest first)
    entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Display entries
    renderEntries(entries);
}

// Get entries from localStorage for current user
function getEntriesFromStorage() {
    const userEntriesKey = `journalEntries_${currentUsername}`;
    const entriesJSON = localStorage.getItem(userEntriesKey);
    
    return entriesJSON ? JSON.parse(entriesJSON) : [];
}

// Save entry to localStorage
function saveEntry() {
    const entryText = journalEntry.value.trim();
    
    if (entryText === '') {
        alert('Please write something before saving.');
        return;
    }
    
    // Create entry object
    const entry = {
        id: Date.now().toString(), // Unique ID based on timestamp
        text: entryText,
        timestamp: new Date().toISOString()
    };
    
    // Get existing entries for current user
    const entries = getEntriesFromStorage();
    
    // Add new entry
    entries.push(entry);
    
    // Save to localStorage with user-specific key
    const userEntriesKey = `journalEntries_${currentUsername}`;
    localStorage.setItem(userEntriesKey, JSON.stringify(entries));
    
    // Clear textarea
    journalEntry.value = '';
    
    // Reload entries if they are currently visible
    if (!entriesContainer.classList.contains('hidden')) {
        loadEntries();
    }
}

// Render entries to the page
function renderEntries(entries) {
    if (entries.length === 0) {
        entriesContainer.innerHTML = '<p class="empty-state">No entries yet. Write your first journal entry!</p>';
        return;
    }
    
    // Clear container
    entriesContainer.innerHTML = '';
    
    // Create entry elements
    entries.forEach(entry => {
        const entryElement = document.createElement('div');
        entryElement.className = 'entry-card';
        
        // Format timestamp for display
        const formattedDate = formatDate(entry.timestamp);
        
        entryElement.innerHTML = `
            <div class="entry-timestamp">${formattedDate}</div>
            <div class="entry-text">${escapeHTML(entry.text)}</div>
            <button class="delete-btn" data-id="${entry.id}">Delete</button>
        `;
        
        entriesContainer.appendChild(entryElement);
    });
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', deleteEntry);
    });
}

// Delete entry
function deleteEntry(e) {
    const entryId = e.target.getAttribute('data-id');
    
    // Get existing entries for current user
    let entries = getEntriesFromStorage();
    
    // Filter out the entry to delete
    entries = entries.filter(entry => entry.id !== entryId);
    
    // Save to localStorage with user-specific key
    const userEntriesKey = `journalEntries_${currentUsername}`;
    localStorage.setItem(userEntriesKey, JSON.stringify(entries));
    
    // Reload entries
    loadEntries();
}

// Format date for display
function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString(); // This will format according to the user's locale
}

// Escape HTML to prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>"']/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[tag]));
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Toggle entries visibility
function toggleEntries() {
    if (entriesContainer.classList.contains('hidden')) {
        entriesContainer.classList.remove('hidden');
        toggleEntriesBtn.textContent = 'Hide Entries';
        // Load entries when showing
        loadEntries();
    } else {
        entriesContainer.classList.add('hidden');
        toggleEntriesBtn.textContent = 'Show Entries';
    }
}