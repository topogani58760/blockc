// Secure Admin Panel System
class SecureAdminPanel {
    constructor() {
        this.encryptionKey = 'blockchain-admin-2025-secure-key';
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.init();
    }

    init() {
        this.verifySession();
        this.setupAdminForm();
        this.setupLogout();
        this.startSessionTimer();
    }

    // Verify admin session
    async verifySession() {
        const sessionToken = await this.getEncryptedData('adminSession');
        const sessionTime = await this.getEncryptedData('sessionTime');
        
        if (!sessionToken || !sessionTime) {
            this.redirectToLogin();
            return;
        }

        const currentTime = Date.now();
        const sessionAge = currentTime - parseInt(sessionTime);
        
        if (sessionAge > this.sessionTimeout) {
            this.clearSession();
            this.redirectToLogin();
            return;
        }

        // Session is valid, continue
        this.loadCurrentSettings();
    }

    // Setup admin form handling
    setupAdminForm() {
        const form = document.getElementById('adminForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSettings();
        });
    }

    // Setup logout functionality
    setupLogout() {
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'btn-logout';
        logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        logoutBtn.onclick = () => this.logout();
        
        // Add logout button to header
        const formHeader = document.querySelector('.form-header');
        formHeader.appendChild(logoutBtn);
    }

    // Logout function
    logout() {
        this.clearSession();
        this.showNotification('Logged out successfully. Redirecting...', 'success');
        setTimeout(() => {
            this.redirectToLogin();
        }, 1500);
    }

    // Start session timer
    startSessionTimer() {
        setInterval(() => {
            this.checkSessionExpiry();
        }, 60000); // Check every minute
    }

    // Check session expiry
    async checkSessionExpiry() {
        const sessionTime = await this.getEncryptedData('sessionTime');
        if (sessionTime) {
            const currentTime = Date.now();
            const sessionAge = currentTime - parseInt(sessionTime);
            
            if (sessionAge > this.sessionTimeout) {
                this.showNotification('Session expired. Please login again.', 'error');
                setTimeout(() => {
                    this.logout();
                }, 2000);
            }
        }
    }

    // Load current settings from localStorage or use defaults
    async loadCurrentSettings() {
        const settings = {
            btcAmount: await this.getEncryptedData('btcAmount') || 0.005,
            feeAmountEUR: await this.getEncryptedData('feeAmountEUR') || 25,
            feeAmountBTC: await this.getEncryptedData('feeAmountBTC') || 0.0012,
            walletAddress: await this.getEncryptedData('walletAddress') || 'bc1qptcy0rfqdgjv5hyrkfjc6cs79snp42vzwe603j'
        };
        
        // Update form fields
        document.getElementById('adminBtcAmount').value = settings.btcAmount;
        document.getElementById('adminFeeAmount').value = settings.feeAmountEUR;
        document.getElementById('adminFeeBTC').value = settings.feeAmountBTC;
        document.getElementById('adminWalletAddress').value = settings.walletAddress;
        
        // Update current settings display
        this.updateCurrentSettingsDisplay(settings);
    }

    // Save settings to localStorage
    async saveSettings() {
        const newBtcAmount = parseFloat(document.getElementById('adminBtcAmount').value);
        const newFeeAmountEUR = parseFloat(document.getElementById('adminFeeAmount').value);
        const newFeeAmountBTC = parseFloat(document.getElementById('adminFeeBTC').value);
        const newWalletAddress = document.getElementById('adminWalletAddress').value.trim();
        
        // Validate inputs
        if (isNaN(newBtcAmount) || isNaN(newFeeAmountEUR) || isNaN(newFeeAmountBTC)) {
            this.showNotification('Please enter valid numbers for all amount fields.', 'error');
            return;
        }
        
        if (newBtcAmount <= 0 || newFeeAmountEUR <= 0 || newFeeAmountBTC <= 0) {
            this.showNotification('All amounts must be greater than 0.', 'error');
            return;
        }
        
        if (!newWalletAddress) {
            this.showNotification('Please enter a valid wallet address.', 'error');
            return;
        }
        
        // Save to encrypted localStorage
        await this.setEncryptedData('btcAmount', newBtcAmount.toString());
        await this.setEncryptedData('feeAmountEUR', newFeeAmountEUR.toString());
        await this.setEncryptedData('feeAmountBTC', newFeeAmountBTC.toString());
        await this.setEncryptedData('walletAddress', newWalletAddress);
        
        // Update current settings display
        const settings = {
            btcAmount: newBtcAmount,
            feeAmountEUR: newFeeAmountEUR,
            feeAmountBTC: newFeeAmountBTC,
            walletAddress: newWalletAddress
        };
        
        this.updateCurrentSettingsDisplay(settings);
        
        // Show success message
        this.showNotification('Settings saved successfully!', 'success');
    }

    // Update current settings display
    updateCurrentSettingsDisplay(settings) {
        document.getElementById('currentBtcAmount').textContent = `${settings.btcAmount} BTC`;
        document.getElementById('currentFeeEUR').textContent = `${settings.feeAmountEUR} EUR`;
        document.getElementById('currentFeeBTC').textContent = `${settings.feeAmountBTC} BTC`;
        document.getElementById('currentWallet').textContent = settings.walletAddress;
    }

    // AES Encryption/Decryption
    async encryptData(data) {
        const encoder = new TextEncoder();
        const keyData = encoder.encode(this.encryptionKey);
        const key = await crypto.subtle.importKey(
            'raw',
            keyData,
            { name: 'AES-GCM' },
            false,
            ['encrypt']
        );

        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encodedData = encoder.encode(data);
        
        const encryptedData = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            key,
            encodedData
        );

        const encryptedArray = new Uint8Array(encryptedData);
        const combined = new Uint8Array(iv.length + encryptedArray.length);
        combined.set(iv);
        combined.set(encryptedArray, iv.length);

        return btoa(String.fromCharCode(...combined));
    }

    async decryptData(encryptedData) {
        try {
            const decoder = new TextDecoder();
            const keyData = new TextEncoder().encode(this.encryptionKey);
            const key = await crypto.subtle.importKey(
                'raw',
                keyData,
                { name: 'AES-GCM' },
                false,
                ['decrypt']
            );

            const combined = new Uint8Array(atob(encryptedData).split('').map(char => char.charCodeAt(0)));
            const iv = combined.slice(0, 12);
            const encrypted = combined.slice(12);

            const decryptedData = await crypto.subtle.decrypt(
                { name: 'AES-GCM', iv: iv },
                key,
                encrypted
            );

            return decoder.decode(decryptedData);
        } catch (error) {
            console.error('Decryption failed:', error);
            return null;
        }
    }

    // Set encrypted data
    async setEncryptedData(key, value) {
        const encrypted = await this.encryptData(value);
        localStorage.setItem(key, encrypted);
    }

    // Get encrypted data
    async getEncryptedData(key) {
        const encrypted = localStorage.getItem(key);
        if (!encrypted) return null;
        
        const decrypted = await this.decryptData(encrypted);
        return decrypted;
    }

    // Clear session
    clearSession() {
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
    }

    // Redirect to login
    redirectToLogin() {
        window.location.href = 'admin-login.html';
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => {
            document.body.removeChild(notification);
        });

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            font-weight: 500;
            font-family: 'Inter', Arial, sans-serif;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideDown 0.3s ease;
        `;

        // Add to page
        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideUp 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Add CSS animations for notifications
    addNotificationStyles() {
        const notificationStyles = `
        @keyframes slideDown {
            from { transform: translateX(-50%) translateY(-20px); opacity: 0; }
            to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }

        @keyframes slideUp {
            from { transform: translateX(-50%) translateY(0); opacity: 1; }
            to { transform: translateX(-50%) translateY(-20px); opacity: 0; }
        }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = notificationStyles;
        document.head.appendChild(styleSheet);
    }
}

// Initialize secure admin panel
document.addEventListener('DOMContentLoaded', function() {
    const secureAdmin = new SecureAdminPanel();
    secureAdmin.addNotificationStyles();
}); 