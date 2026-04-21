document.addEventListener('DOMContentLoaded', () => {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const depositForm = document.getElementById('depositForm');
    const quickBtn = depositForm?.querySelector('.quick-btn');
    const currentUser = getCurrentUser();

    // Load and display user balance
    function loadUserBalance() {
        if (currentUser) {
            const wallet = getUserWallet(currentUser);
            const balanceElement = document.getElementById('userBalance');
            if (balanceElement) {
                balanceElement.innerHTML = `${wallet.balance.toFixed(2)} <span>USDT</span>`;
            }
            loadTransactionHistory();
        }
    }

    // Load and display deposit history
    function loadTransactionHistory() {
        if (currentUser) {
            const wallet = getUserWallet(currentUser);
            const historyContainer = document.getElementById('depositHistory');
            
            if (wallet.deposits.length === 0) {
                historyContainer.innerHTML = '<p style="text-align: center; padding: 20px; color: #999;">No deposit history yet. Make your first deposit!</p>';
                return;
            }

            let historyHTML = '';
            wallet.deposits.forEach(deposit => {
                historyHTML += `
                    <div class="transaction-item" style="padding: 12px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <p style="margin: 0; font-weight: 500;">Deposit</p>
                            <p style="margin: 4px 0 0 0; font-size: 12px; color: #999;">${deposit.date}</p>
                        </div>
                        <div style="text-align: right;">
                            <p style="margin: 0; font-weight: 600; color: #10b981;">+${deposit.amount.toFixed(2)} USDT</p>
                            <p style="margin: 4px 0 0 0; font-size: 12px; color: #10b981;">${deposit.status}</p>
                        </div>
                    </div>
                `;
            });
            historyContainer.innerHTML = historyHTML;
        }
    }

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Hide all tabs
            document.getElementById('depositTab').style.display = 'none';
            document.getElementById('historyTab').style.display = 'none';

            // Show selected tab
            if (tabName === 'deposit') {
                document.getElementById('depositTab').style.display = 'block';
            } else if (tabName === 'history') {
                document.getElementById('historyTab').style.display = 'block';
            }
        });
    });

    // Quick amount button
    if (quickBtn) {
        quickBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const amountInput = document.getElementById('depositAmount');
            amountInput.value = '100';
            amountInput.focus();
        });
    }

    // Form submission
    if (depositForm) {
        depositForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = document.getElementById('depositAmount').value;
            const password = document.getElementById('depositPassword').value;

            if (!amount || !password) {
                alert('Please fill in all fields');
                return;
            }

            if (parseFloat(amount) < 100) {
                alert('Minimum deposit amount is 100 USDT');
                return;
            }

            const submitBtn = depositForm.querySelector('.submit-btn');
            submitBtn.textContent = 'Processing...';
            submitBtn.disabled = true;

            setTimeout(() => {
                // Add deposit to user's wallet
                if (currentUser) {
                    const deposit = addDeposit(currentUser, amount);
                    setTaskRefreshAfterDeposit(currentUser);
                    alert(`Deposit of ${amount} USDT submitted successfully!\nTransaction ID: ${deposit.id}`);
                    loadUserBalance(); // Refresh balance and history
                }
                depositForm.reset();
                submitBtn.textContent = 'Submit';
                submitBtn.disabled = false;
            }, 1200);
        });
    }

    // Load balance on page load
    loadUserBalance();
});