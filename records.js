document.addEventListener('DOMContentLoaded', () => {
    requireAuth();

    const currentUser = getCurrentUser();
    const recordsList = document.getElementById('recordsList');
    const totalTransactions = document.getElementById('totalTransactions');
    const totalProfit = document.getElementById('totalProfit');
    const totalDeposits = document.getElementById('totalDeposits');
    const totalWithdrawals = document.getElementById('totalWithdrawals');
    const recordsBalance = document.getElementById('recordsBalance');

    if (!currentUser || !recordsList) {
        return;
    }

    const wallet = getUserWallet(currentUser);
    const transactions = getUserTransactions(currentUser);

    totalTransactions.textContent = transactions.length;
    const profitTotal = transactions
        .filter(tx => tx.type === 'deposit' && tx.description && tx.description.startsWith('Task reward'))
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    const depositTotal = transactions
        .filter(tx => tx.type === 'deposit')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    const withdrawalTotal = transactions
        .filter(tx => tx.type === 'withdrawal')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

    if (totalProfit) totalProfit.textContent = `${profitTotal.toFixed(2)} USDT`;
    totalDeposits.textContent = `${depositTotal.toFixed(2)} USDT`;
    totalWithdrawals.textContent = `${withdrawalTotal.toFixed(2)} USDT`;
    recordsBalance.textContent = `${wallet.balance.toFixed(2)} USDT`;

    if (transactions.length === 0) {
        recordsList.innerHTML = '<div class="records-empty">No transaction records yet. Start a task or make a deposit to see your history.</div>';
        return;
    }

    recordsList.innerHTML = transactions.map(tx => {
        const isProfit = tx.type === 'deposit' && tx.description && tx.description.startsWith('Task reward');
        const typeLabel = isProfit ? 'Profit' : tx.type === 'deposit' ? 'Deposit' : 'Withdrawal';
        const amountText = tx.type === 'deposit' ? `+${parseFloat(tx.amount).toFixed(2)} USDT` : `-${parseFloat(tx.amount).toFixed(2)} USDT`;
        const description = tx.description || (tx.type === 'deposit' ? 'Deposit' : 'Withdrawal');
        const date = new Date(tx.date);
        const dateText = isNaN(date.getTime()) ? tx.date : date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        return `
            <div class="record-item">
                <div class="record-info">
                    <span class="record-type ${tx.type}">${typeLabel}</span>
                    <span class="record-meta">${description} • ${dateText}</span>
                </div>
                <span class="record-amount ${tx.type}">${amountText}</span>
            </div>
        `;
    }).join('');
});
