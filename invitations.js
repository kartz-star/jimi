document.addEventListener('DOMContentLoaded', () => {
    requireAuth();

    const currentUser = getCurrentUser();
    const generateCodeBtn = document.getElementById('generateCodeBtn');
    const codesListContainer = document.getElementById('codesListContainer');
    const currentUsernameEl = document.getElementById('currentUsername');
    const generatedCodeSection = document.getElementById('generatedCodeSection');
    const generatedCodeInput = document.getElementById('generatedCodeInput');
    const copyCodeBtn = document.getElementById('copyCodeBtn');

    // Display current username
    if (currentUsernameEl) {
        currentUsernameEl.textContent = currentUser;
    }

    // Generate new invitation code
    if (generateCodeBtn) {
        generateCodeBtn.addEventListener('click', () => {
            const code = createInvitationCode(currentUser);
            
            generatedCodeInput.value = code;
            generatedCodeSection.style.display = 'block';
            
            generateCodeBtn.textContent = '✓ Code Generated!';
            generateCodeBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
            
            setTimeout(() => {
                generateCodeBtn.textContent = '🔗 Generate New Code';
                generateCodeBtn.style.background = '';
            }, 2000);
            
            loadUserCodes();
        });
    }

    // Copy code button
    if (copyCodeBtn) {
        copyCodeBtn.addEventListener('click', () => {
            generatedCodeInput.select();
            document.execCommand('copy');
            
            const originalText = copyCodeBtn.textContent;
            copyCodeBtn.textContent = '✓ Copied!';
            
            setTimeout(() => {
                copyCodeBtn.textContent = originalText;
            }, 2000);
        });
    }

    // Load user's invitation codes
    function loadUserCodes() {
        const codes = getInvitationCodes();
        const userCodes = Object.entries(codes).filter(([code, data]) => data.creator === currentUser);

        if (userCodes.length === 0) {
            codesListContainer.innerHTML = `
                <div class="empty">
                    <p>No invitation codes yet. Generate your first code to get started!</p>
                </div>
            `;
            return;
        }

        codesListContainer.innerHTML = userCodes.map(([code, data]) => `
            <div class="code-item">
                <div class="code-item-header">
                    <span class="code-text">${code}</span>
                    <button class="copy-mini-btn" data-code="${code}" style="padding: 6px 12px; background: var(--accent-blue); color: white; border: none; border-radius: 6px; font-size: 0.75rem; cursor: pointer; font-weight: 600;">Copy</button>
                </div>
                <div class="code-meta">
                    <div class="code-stat">
                        <span>📅 Created:</span>
                        <span>${data.createdAt}</span>
                    </div>
                    <div class="code-stat">
                        <span>👥 Times Used:</span>
                        <span><strong>${data.usedCount}</strong></span>
                    </div>
                    ${data.lastUsed ? `
                    <div class="code-stat">
                        <span>🕐 Last Used:</span>
                        <span>${data.lastUsed}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `).join('');

        // Add event listeners to copy buttons
        document.querySelectorAll('.copy-mini-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const code = btn.getAttribute('data-code');
                const textarea = document.createElement('textarea');
                textarea.value = code;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                
                const originalText = btn.textContent;
                btn.textContent = '✓ Copied!';
                
                setTimeout(() => {
                    btn.textContent = originalText;
                }, 2000);
            });
        });
    }

    // Load codes on page load
    loadUserCodes();
});
