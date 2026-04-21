document.addEventListener('DOMContentLoaded', () => {
    const menuItems = document.querySelectorAll('.menu-item');
    const currentUser = getCurrentUser();

    // Load user profile information
    if (currentUser) {
        const wallet = getUserWallet(currentUser);
        
        // Calculate total commission earned from tasks
        const totalCommission = (wallet.deposits || []).reduce((sum, deposit) => {
            if (deposit.description && deposit.description.startsWith('Task reward')) {
                return sum + parseFloat(deposit.amount);
            }
            return sum;
        }, 0);
        
        document.getElementById('profileUsername').textContent = currentUser;
        document.getElementById('profileUserId').textContent = Math.floor(Math.random() * 999999);
        document.getElementById('profileWalletAmount').textContent = wallet.balance.toFixed(2) + ' USDT';
        document.getElementById('profileCommission').textContent = totalCommission.toFixed(2) + ' USDT';
    }

    // Add click feedback
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const href = item.getAttribute('href');
            if (!href || href === '#' || href.trim() === '') {
                e.preventDefault();
                console.log('Placeholder menu item clicked:', item.querySelector('.menu-label').textContent);
            }
        });
    });

    // Handle logout confirmation
    const logoutBtn = document.querySelector('[data-logout]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            // Optional: add confirmation dialog
            console.log('Logout initiated');
        });
    }
});