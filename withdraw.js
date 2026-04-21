document.addEventListener('DOMContentLoaded', () => {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const withdrawForm = document.getElementById('withdrawForm');
    const quickBtn = withdrawForm?.querySelector('.quick-btn');
    const savedAddressBtn = withdrawForm?.querySelector('.saved-address-btn');
    const currentUser = getCurrentUser();
    let userBalance = 0;

    // Load user balance
    function loadUserBalance() {
        if (currentUser) {
            const wallet = getUserWallet(currentUser);
            userBalance = wallet.balance;
            document.getElementById('withdrawBalance').innerHTML = `${userBalance.toFixed(2)} <span>USDT</span>`;
            document.getElementById('availableBalance').textContent = `Available: ${userBalance.toFixed(2)} USDT`;
        }
    }

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Hide all tabs and show selected
            document.querySelectorAll('.withdraw-form, #withdrawHistory').forEach(section => {
                section.style.display = 'none';
            });

            if (tabName === 'withdraw') {
                document.querySelector('.withdraw-form').style.display = 'block';
            } else if (tabName === 'history') {
                if (!document.getElementById('withdrawHistory')) {
                    const historySection = document.createElement('section');
                    historySection.id = 'withdrawHistory';
                    historySection.innerHTML = '<div id="withdrawHistoryList"><p style="text-align: center; padding: 20px; color: #999;">No withdrawal history yet.</p></div>';
                    withdrawForm.parentElement.appendChild(historySection);
                }
                document.getElementById('withdrawHistory').style.display = 'block';
            }
        });
    });

    // All balance button
    if (quickBtn) {
        quickBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const amountInput = document.getElementById('withdrawAmount');
            amountInput.value = userBalance.toFixed(2);
            amountInput.focus();
        });
    }

    // Use saved address button
    if (savedAddressBtn) {
        savedAddressBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Mock saved address
            const addressInput = withdrawForm.querySelector('.address-input');
            addressInput.value = 'TQmJLhYZyHLNBJxG9UnZLzrEH4WrLYMqjS';
        });
    }

    // Form submission
    if (withdrawForm) {
        withdrawForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const amount = document.getElementById('withdrawAmount').value;
            const walletAddress = withdrawForm.querySelector('.address-input').value;
            const password = withdrawForm.querySelector('input[type="password"]').value;

            if (!amount || !walletAddress || !password) {
                alert('Please fill in all fields');
                return;
            }

            if (parseFloat(amount) < 50) {
                alert('Minimum withdrawal amount is 50 USDT');
                return;
            }

            if (parseFloat(amount) > userBalance) {
                alert('Insufficient balance. Available: ' + userBalance.toFixed(2) + ' USDT');
                return;
            }

            if (walletAddress.length < 10) {
                alert('Please enter a valid wallet address');
                return;
            }

            const submitBtn = withdrawForm.querySelector('.submit-btn');
            submitBtn.textContent = 'Processing...';
            submitBtn.disabled = true;

            setTimeout(() => {
                alert(`Withdrawal of ${amount} USDT to ${walletAddress.substring(0, 10)}... submitted successfully!\n\nYou will receive your withdrawal within 1-24 hours after approval.`);
                withdrawForm.reset();
                submitBtn.textContent = 'Submit Withdrawal Request';
                submitBtn.disabled = false;
            }, 1200);
        });
    }

    // Load balance on page load
    loadUserBalance();
});