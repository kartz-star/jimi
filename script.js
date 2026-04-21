// Authentication System

// Hardcoded demo credentials (for testing)
const VALID_USERS = {
    'user': 'pass',
    'admin': 'admin',
    'test': 'test'
};

// Initialize test invitation codes if none exist
function initializeTestCodes() {
    const codes = localStorage.getItem('invitationCodes');
    if (!codes) {
        const testCodes = {
            'TEST1234': {
                creator: 'admin',
                createdAt: 'Initial Test Code',
                usedCount: 0,
                lastUsed: null
            },
            'ABC12345': {
                creator: 'user',
                createdAt: 'Initial Test Code',
                usedCount: 0,
                lastUsed: null
            }
        };
        localStorage.setItem('invitationCodes', JSON.stringify(testCodes));
    }
}

// Initialize test codes on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTestCodes);
} else {
    initializeTestCodes();
}

// Automatically mark the current user online when any page loads while authenticated
if (isAuthenticated()) {
    const currentUser = getCurrentUser();
    if (currentUser) {
        setUserOnline(currentUser);
    }
}

window.addEventListener('beforeunload', () => {
    const currentUser = getCurrentUser();
    if (currentUser) {
        setUserOffline(currentUser);
    }
});

// Get all registered users from localStorage
function getRegisteredUsers() {
    const users = localStorage.getItem('registeredUsers');
    return users ? JSON.parse(users) : {};
}

// Get all known users, including built-in demo users
function getAllUsers() {
    const registeredUsers = getRegisteredUsers();
    const allUsers = { ...registeredUsers };
    Object.keys(VALID_USERS).forEach((username) => {
        if (!allUsers[username]) {
            allUsers[username] = {
                email: `${username}@demo.local`,
                password: VALID_USERS[username],
                createdAt: 'Built-in user'
            };
        }
    });
    return allUsers;
}

function getUserStatuses() {
    const data = localStorage.getItem('userStatuses');
    return data ? JSON.parse(data) : {};
}

function setUserStatus(username, status) {
    const statuses = getUserStatuses();
    statuses[username] = {
        status,
        lastSeen: new Date().toISOString()
    };
    localStorage.setItem('userStatuses', JSON.stringify(statuses));
    return statuses[username];
}

function setUserOnline(username) {
    return setUserStatus(username, 'online');
}

function setUserOffline(username) {
    return setUserStatus(username, 'offline');
}

function getUserStatus(username) {
    const statuses = getUserStatuses();
    return statuses[username] || { status: 'offline', lastSeen: null };
}

function getUserMessages(username) {
    const stored = localStorage.getItem('userMessages');
    const messages = stored ? JSON.parse(stored) : {};
    return messages[username] || [];
}

function addUserMessage(username, message, sender = 'admin') {
    const stored = localStorage.getItem('userMessages');
    const messages = stored ? JSON.parse(stored) : {};
    const userMessages = messages[username] || [];
    const entry = {
        id: 'MSG' + Date.now(),
        sender,
        message,
        date: new Date().toISOString(),
        read: false
    };
    userMessages.unshift(entry);
    messages[username] = userMessages;
    localStorage.setItem('userMessages', JSON.stringify(messages));
    return entry;
}

function markUserMessagesRead(username) {
    const stored = localStorage.getItem('userMessages');
    if (!stored) return [];
    const messages = JSON.parse(stored);
    const userMessages = messages[username] || [];
    messages[username] = userMessages.map(msg => ({ ...msg, read: true }));
    localStorage.setItem('userMessages', JSON.stringify(messages));
    return messages[username];
}

// Save registered users to localStorage
function saveRegisteredUsers(users) {
    localStorage.setItem('registeredUsers', JSON.stringify(users));
}

// Get all invitation codes
function getInvitationCodes() {
    const codes = localStorage.getItem('invitationCodes');
    return codes ? JSON.parse(codes) : {};
}

// Save invitation codes
function saveInvitationCodes(codes) {
    localStorage.setItem('invitationCodes', JSON.stringify(codes));
}

// Generate unique invitation code
function generateInvitationCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Create invitation code for a user
function createInvitationCode(username) {
    const codes = getInvitationCodes();
    let code = generateInvitationCode();
    
    // Ensure code is unique
    while (codes[code]) {
        code = generateInvitationCode();
    }
    
    codes[code] = {
        creator: username,
        createdAt: new Date().toLocaleString(),
        usedCount: 0,
        lastUsed: null
    };
    
    saveInvitationCodes(codes);
    return code;
}

// Login with invitation code
function loginWithInvitationCode(invitationCode) {
    const codes = getInvitationCodes();
    
    if (!codes[invitationCode]) {
        return { success: false, message: 'Invalid invitation code.' };
    }
    
    // Generate a temporary username from the code
    const tempUsername = 'user_' + invitationCode.toLowerCase();
    const registeredUsers = getRegisteredUsers();
    
    // Create new user account if it doesn't exist
    if (!registeredUsers[tempUsername]) {
        registeredUsers[tempUsername] = {
            email: tempUsername + '@invite.com',
            password: invitationCode,
            invitationCode: invitationCode,
            createdAt: new Date().toLocaleString()
        };
        saveRegisteredUsers(registeredUsers);
        
        // Initialize wallet with $0 starting balance
        const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
        wallets[tempUsername] = {
            balance: 0,
            profit: 0,
            deposits: [],
            withdrawals: []
        };
        localStorage.setItem('userWallets', JSON.stringify(wallets));
    }
    
    // Update code usage
    codes[invitationCode].usedCount += 1;
    codes[invitationCode].lastUsed = new Date().toLocaleString();
    saveInvitationCodes(codes);
    
    // Login the user
    sessionStorage.setItem('authenticated', 'true');
    sessionStorage.setItem('currentUser', tempUsername);
    sessionStorage.setItem('invitationCode', invitationCode);
    setUserOnline(tempUsername);
    
    return { success: true, message: 'Logged in successfully!' };
}

// Get user's invitation code if logged in via code
function getUserInvitationCode() {
    return sessionStorage.getItem('invitationCode');
}

// Check if user is authenticated
function isAuthenticated() {
    return sessionStorage.getItem('authenticated') === 'true';
}

// Get current logged-in username
function getCurrentUser() {
    return sessionStorage.getItem('currentUser');
}

// Register new user
function register(username, email, password) {
    // Validate input
    if (!username || !email || !password) {
        return { success: false, message: 'All fields are required.' };
    }
    
    if (username.length < 3) {
        return { success: false, message: 'Username must be at least 3 characters long.' };
    }
    
    if (password.length < 4) {
        return { success: false, message: 'Password must be at least 4 characters long.' };
    }
    
    // Check if username already exists in demo users
    if (VALID_USERS[username]) {
        return { success: false, message: 'Username already exists. Please choose another.' };
    }
    
    // Check if username already exists in registered users
    const registeredUsers = getRegisteredUsers();
    if (registeredUsers[username]) {
        return { success: false, message: 'Username already exists. Please choose another.' };
    }
    
    // Register the new user
    registeredUsers[username] = {
        email: email,
        password: password,
        createdAt: new Date().toLocaleString()
    };
    
    saveRegisteredUsers(registeredUsers);
    
    // Initialize wallet with $0 starting balance
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    wallets[username] = {
        balance: 0,
        profit: 0,
        deposits: [],
        withdrawals: []
    };
    localStorage.setItem('userWallets', JSON.stringify(wallets));
    
    return { success: true, message: 'Account created successfully! You can now log in.' };
}

// Login function
function login(username, password) {
    // Check demo users first
    if (VALID_USERS[username] && VALID_USERS[username] === password) {
        sessionStorage.setItem('authenticated', 'true');
        sessionStorage.setItem('currentUser', username);
        setUserOnline(username);
        return true;
    }
    
    // Check registered users
    const registeredUsers = getRegisteredUsers();
    if (registeredUsers[username] && registeredUsers[username].password === password) {
        sessionStorage.setItem('authenticated', 'true');
        sessionStorage.setItem('currentUser', username);
        setUserOnline(username);
        return true;
    }
    
    return false;
}

// Logout function
function logout() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        setUserOffline(currentUser);
    }
    stopImpersonating();
    sessionStorage.removeItem('authenticated');
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Update admin password
function updateAdminPassword(newPassword) {
    VALID_USERS['admin'] = newPassword;
}

// Create client account by admin
function createClientAccount(username, email, password, initialBalance = 0) {
    // Validate input
    if (!username || !email || !password) {
        return { success: false, message: 'All fields are required.' };
    }
    
    if (username.length < 3) {
        return { success: false, message: 'Username must be at least 3 characters long.' };
    }
    
    if (password.length < 4) {
        return { success: false, message: 'Password must be at least 4 characters long.' };
    }
    
    // Check if username already exists in demo users
    if (VALID_USERS[username]) {
        return { success: false, message: 'Username already exists. Please choose another.' };
    }
    
    // Check if username already exists in registered users
    const registeredUsers = getRegisteredUsers();
    if (registeredUsers[username]) {
        return { success: false, message: 'Username already exists. Please choose another.' };
    }
    
    // Create the new user account
    registeredUsers[username] = {
        email: email,
        password: password,
        createdAt: new Date().toLocaleString(),
        createdByAdmin: true
    };
    
    saveRegisteredUsers(registeredUsers);
    
    // Initialize wallet with specified starting balance
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    wallets[username] = {
        balance: parseFloat(initialBalance),
        profit: 0,
        deposits: [],
        withdrawals: []
    };
    localStorage.setItem('userWallets', JSON.stringify(wallets));
    
    return { success: true, message: `Client account "${username}" created successfully with ${initialBalance} USDT balance.` };
}

// Get or initialize user wallet
function getUserWallet(username) {
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    if (!wallets[username]) {
        wallets[username] = {
            balance: 0,
            profit: 0,
            deposits: [],
            withdrawals: []
        };
        localStorage.setItem('userWallets', JSON.stringify(wallets));
    }

    return wallets[username];
}



// Set user wallet
function setUserWallet(username, wallet) {
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    wallets[username] = wallet;
    localStorage.setItem('userWallets', JSON.stringify(wallets));
    return wallets[username];
}

// Update user wallet balance
function updateUserWallet(username, data) {
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    wallets[username] = { ...wallets[username], ...data };
    localStorage.setItem('userWallets', JSON.stringify(wallets));
    return wallets[username];
}

// Add deposit transaction
function addDeposit(username, amount, transactionId, description) {
    const wallet = getUserWallet(username);
    const deposit = {
        id: transactionId || 'TXN' + Date.now(),
        amount: parseFloat(amount),
        date: new Date().toLocaleString(),
        status: 'Completed',
        description: description || 'Deposit'
    };
    wallet.deposits.push(deposit);
    wallet.balance += parseFloat(amount);
    updateUserWallet(username, wallet);
    return deposit;
}

// Get or initialize task completion state for the current user
function getTaskCompletions(username) {
    const stored = JSON.parse(localStorage.getItem('taskCompletions') || '{}');
    return stored[username] || {};
}

function setTaskCompletions(username, completions) {
    const stored = JSON.parse(localStorage.getItem('taskCompletions') || '{}');
    stored[username] = completions;
    localStorage.setItem('taskCompletions', JSON.stringify(stored));
    return completions;
}

function setTaskRefreshAfterDeposit(username) {
    const flags = JSON.parse(localStorage.getItem('taskRefreshFlags') || '{}');
    flags[username] = true;
    localStorage.setItem('taskRefreshFlags', JSON.stringify(flags));
}

function getTaskRefreshAfterDeposit(username) {
    const flags = JSON.parse(localStorage.getItem('taskRefreshFlags') || '{}');
    return flags[username] || false;
}

function clearTaskRefreshAfterDeposit(username) {
    const flags = JSON.parse(localStorage.getItem('taskRefreshFlags') || '{}');
    if (flags[username]) {
        delete flags[username];
        localStorage.setItem('taskRefreshFlags', JSON.stringify(flags));
    }
}

// Add reward for completing a task and credit it directly to the wallet
function addTaskReward(username, amount, taskName) {
    const wallet = getUserWallet(username);
    const deposit = {
        id: 'TASK' + Date.now(),
        amount: parseFloat(amount),
        date: new Date().toLocaleString(),
        status: 'Completed',
        description: `Task reward: ${taskName}`
    };
    wallet.deposits.push(deposit);
    wallet.profit = (wallet.profit || 0) + parseFloat(amount);
    wallet.balance += parseFloat(amount);
    updateUserWallet(username, wallet);
    return deposit;
}

// Get user transactions
function getUserTransactions(username) {
    const wallet = getUserWallet(username);
    const transactions = [
        ...wallet.deposits.map(d => ({ ...d, type: 'deposit' })),
        ...wallet.withdrawals.map(w => ({ ...w, type: 'withdrawal' }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
    return transactions;
}

function getUserTotalProfit(username) {
    const wallet = getUserWallet(username);
    const today = new Date().toDateString();
    return (wallet.deposits || []).reduce((sum, deposit) => {
        if (deposit.description && deposit.description.startsWith('Task reward') && new Date(deposit.date).toDateString() === today) {
            return sum + parseFloat(deposit.amount);
        }
        return sum;
    }, 0);
}

function getUserProfitForDate(username, dateString) {
    const wallet = getUserWallet(username);
    return (wallet.deposits || []).reduce((sum, deposit) => {
        if (deposit.description && deposit.description.startsWith('Task reward') && new Date(deposit.date).toDateString() === dateString) {
            return sum + parseFloat(deposit.amount);
        }
        return sum;
    }, 0);
}

// Bonus tracking functions
function hasClaimedBonus(username) {
    const bonusData = localStorage.getItem(`bonus_${username}`);
    return bonusData ? JSON.parse(bonusData).claimed : false;
}

function setUserBonusClaimed(username) {
    const bonusData = {
        claimed: true,
        claimedAt: new Date().toISOString()
    };
    localStorage.setItem(`bonus_${username}`, JSON.stringify(bonusData));
}

// Protect pages - redirect to login if not authenticated
function requireAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
    }
}

// Check if current user is admin
function isAdmin() {
    return getCurrentUser() === 'admin';
}

// Get all user wallets for admin
function getAllUserWallets() {
    return JSON.parse(localStorage.getItem('userWallets') || '{}');
}

// Admin add deposit to user
function adminAddDeposit(username, amount) {
    return addDeposit(username, amount);
}

// Admin add withdrawal to user
function adminAddWithdrawal(username, amount) {
    const wallet = getUserWallet(username);
    if (wallet.balance < amount) {
        return { success: false, message: 'Insufficient balance' };
    }
    const withdrawal = {
        id: 'TXN' + Date.now(),
        amount: parseFloat(amount),
        date: new Date().toLocaleString(),
        status: 'completed'
    };
    wallet.withdrawals.push(withdrawal);
    wallet.balance -= parseFloat(amount);
    updateUserWallet(username, wallet);
    return { success: true, withdrawal };
}

// Impersonate user (for admin)
function impersonateUser(username) {
    if (!isAdmin()) return false;
    sessionStorage.setItem('impersonating', 'true');
    sessionStorage.setItem('originalUser', 'admin');
    sessionStorage.setItem('currentUser', username);
    return true;
}

// Stop impersonating
function stopImpersonating() {
    if (sessionStorage.getItem('impersonating') === 'true') {
        sessionStorage.setItem('currentUser', sessionStorage.getItem('originalUser'));
        sessionStorage.removeItem('impersonating');
        sessionStorage.removeItem('originalUser');
    }
}

// Login Page Handler
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    
    if (form) {
        // If already logged in, redirect to home
        if (isAuthenticated()) {
            window.location.href = 'home.html';
            return;
        }
        
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const username = form.username.value.trim();
            const password = form.password.value.trim();
            const button = form.querySelector('button');
            const statusMessage = document.getElementById('statusMessage');
            const loginCard = document.getElementById('loginCard');

            if (!username || !password) {
                if (statusMessage) {
                    statusMessage.textContent = 'Please enter both username and password.';
                    statusMessage.style.opacity = '1';
                    statusMessage.style.color = '#ef4444';
                }
                if (loginCard) {
                    loginCard.classList.add('shake');
                    setTimeout(() => loginCard.classList.remove('shake'), 400);
                }
                return;
            }

            // Validate credentials
            if (!login(username, password)) {
                if (statusMessage) {
                    statusMessage.textContent = 'Invalid username or password.';
                    statusMessage.style.opacity = '1';
                    statusMessage.style.color = '#ef4444';
                }
                if (loginCard) {
                    loginCard.classList.add('shake');
                    setTimeout(() => loginCard.classList.remove('shake'), 400);
                }
                form.password.value = '';
                return;
            }

            // Successful login
            if (button) {
                button.disabled = true;
                button.textContent = 'Logging in...';
            }
            if (statusMessage) {
                statusMessage.textContent = 'Login successful!';
                statusMessage.style.opacity = '1';
                statusMessage.style.color = '#10b981';
            }

            setTimeout(() => {
                if (username === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'home.html';
                }
            }, 800);
        });

        // Handle invitation code login if present
        const invitationCodeInput = document.getElementById('invitationCodeInput');
        const invitationCodeBtn = document.getElementById('invitationCodeBtn');
        
        if (invitationCodeBtn && invitationCodeInput) {
            invitationCodeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const code = invitationCodeInput.value.trim().toUpperCase();
                const button = invitationCodeBtn;
                const statusMessage = document.getElementById('statusMessage');
                
                if (!code) {
                    if (statusMessage) {
                        statusMessage.textContent = 'Please enter an invitation code.';
                        statusMessage.style.opacity = '1';
                        statusMessage.style.color = '#ef4444';
                    }
                    return;
                }
                
                const result = loginWithInvitationCode(code);
                
                if (!result.success) {
                    if (statusMessage) {
                        statusMessage.textContent = result.message;
                        statusMessage.style.opacity = '1';
                        statusMessage.style.color = '#ef4444';
                    }
                    return;
                }
                
                if (button) {
                    button.disabled = true;
                    button.textContent = 'Logging in...';
                }
                if (statusMessage) {
                    statusMessage.textContent = result.message;
                    statusMessage.style.opacity = '1';
                    statusMessage.style.color = '#10b981';
                }
                
                setTimeout(() => {
                    window.location.href = 'home.html';
                }, 800);
            });
        }
    }

    // Attach logout to logout buttons
    const logoutButtons = document.querySelectorAll('[data-logout]');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    });

    // Signup Page Handler
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        // If already logged in, redirect to home
        if (isAuthenticated()) {
            window.location.href = 'home.html';
            return;
        }

        signupForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const username = document.getElementById('signupUsername').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value.trim();
            const confirmPassword = document.getElementById('signupConfirmPassword').value.trim();
            const button = signupForm.querySelector('button');
            const statusMessage = document.getElementById('statusMessage');
            const signupCard = document.getElementById('signupCard');

            // Validate passwords match
            if (password !== confirmPassword) {
                if (statusMessage) {
                    statusMessage.style.display = 'block';
                    statusMessage.textContent = 'Passwords do not match.';
                    statusMessage.style.opacity = '1';
                    statusMessage.style.color = '#ef4444';
                }
                if (signupCard) {
                    signupCard.classList.add('shake');
                    setTimeout(() => signupCard.classList.remove('shake'), 400);
                }
                document.getElementById('signupPassword').value = '';
                document.getElementById('signupConfirmPassword').value = '';
                return;
            }

            // Attempt registration
            const result = register(username, email, password);
            
            if (!result.success) {
                if (statusMessage) {
                    statusMessage.style.display = 'block';
                    statusMessage.textContent = result.message;
                    statusMessage.style.opacity = '1';
                    statusMessage.style.color = '#ef4444';
                }
                if (signupCard) {
                    signupCard.classList.add('shake');
                    setTimeout(() => signupCard.classList.remove('shake'), 400);
                }
                document.getElementById('signupPassword').value = '';
                document.getElementById('signupConfirmPassword').value = '';
                return;
            }

            // Successful registration
            if (button) {
                button.disabled = true;
                button.textContent = 'Creating Account...';
            }
            if (statusMessage) {
                statusMessage.style.display = 'block';
                statusMessage.textContent = result.message;
                statusMessage.style.opacity = '1';
                statusMessage.style.color = '#10b981';
            }

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        });
    }
});