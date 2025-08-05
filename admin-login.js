// Secure Admin Login System
class SecureAdminLogin {
    constructor() {
        this.encryptionKey = 'blockchain-admin-2025-secure-key';
        this.maxLoginAttempts = 3;
        this.lockoutDuration = 15 * 60 * 1000; // 15 minutes
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.init();
    }

    init() {
        this.checkSession();
        this.setupFormHandling();
        this.loadLoginAttempts();
    }

    // Check if user is already authenticated
    checkSession() {
        const sessionToken = this.getEncryptedData('adminSession');
        const sessionTime = this.getEncryptedData('sessionTime');
        
        if (sessionToken && sessionTime) {
            const currentTime = Date.now();
            const sessionAge = currentTime - parseInt(sessionTime);
            
            if (sessionAge < this.sessionTimeout) {
                // Valid session, redirect to admin panel
                this.redirectToAdmin();
            } else {
                // Session expired, clear it
                this.clearSession();
            }
        }
    }

    // Setup form handling
    setupFormHandling() {
        const form = document.getElementById('loginForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.authenticateUser();
        });
    }

    // Authenticate user
    async authenticateUser() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const securityKey = document.getElementById('securityKey').value;

        // Check for lockout
        if (this.isLockedOut()) {
            this.showNotification('Account temporarily locked. Please try again later.', 'error');
            return;
        }

        // Validate inputs
        if (!username || !password || !securityKey) {
            this.showNotification('Please fill in all fields.', 'error');
            return;
        }

        // Simulate authentication (in real app, this would be server-side)
        const isValid = await this.validateCredentials(username, password, securityKey);

        if (isValid) {
            this.createSession(username);
            this.resetLoginAttempts();
            this.showNotification('Authentication successful! Redirecting...', 'success');
            setTimeout(() => {
                this.redirectToAdmin();
            }, 1500);
        } else {
            this.incrementLoginAttempts();
            this.showNotification('Invalid credentials. Please try again.', 'error');
        }
    }

    // Validate credentials (simulated)
    async validateCredentials(username, password, securityKey) {
        // In a real application, this would be server-side validation
        // For demo purposes, using hardcoded credentials
        const validCredentials = {
            username: 'admin',
            password: 'blockchain2025',
            securityKey: '2FA-KEY-2025'
        };

        // Simulate server delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        return username === validCredentials.username &&
               password === validCredentials.password &&
               securityKey === validCredentials.securityKey;
    }

    // Create secure session
    createSession(username) {
        const sessionData = {
            username: username,
            loginTime: Date.now(),
            sessionId: this.generateSessionId()
        };

        this.setEncryptedData('adminSession', JSON.stringify(sessionData));
        this.setEncryptedData('sessionTime', Date.now().toString());
    }

    // Generate secure session ID
    generateSessionId() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let sessionId = '';
        for (let i = 0; i < 32; i++) {
            sessionId += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return sessionId;
    }

    // Redirect to admin panel
    redirectToAdmin() {
        window.location.href = 'admin.html';
    }

    // Clear session
    clearSession() {
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
    }

    // Load login attempts
    loadLoginAttempts() {
        const attempts = this.getEncryptedData('loginAttempts');
        const lockoutTime = this.getEncryptedData('lockoutTime');
        
        if (attempts && lockoutTime) {
            const currentTime = Date.now();
            const lockoutAge = currentTime - parseInt(lockoutTime);
            
            if (lockoutAge > this.lockoutDuration) {
                // Lockout expired, reset attempts
                this.resetLoginAttempts();
            }
        }
    }

    // Check if account is locked out
    isLockedOut() {
        const attempts = this.getEncryptedData('loginAttempts');
        const lockoutTime = this.getEncryptedData('lockoutTime');
        
        if (attempts && parseInt(attempts) >= this.maxLoginAttempts) {
            if (lockoutTime) {
                const currentTime = Date.now();
                const lockoutAge = currentTime - parseInt(lockoutTime);
                
                if (lockoutAge < this.lockoutDuration) {
                    const remainingTime = Math.ceil((this.lockoutDuration - lockoutAge) / 60000);
                    this.showNotification(`Account locked. Try again in ${remainingTime} minutes.`, 'error');
                    return true;
                } else {
                    // Lockout expired
                    this.resetLoginAttempts();
                }
            }
        }
        return false;
    }

    // Increment login attempts
    incrementLoginAttempts() {
        const currentAttempts = this.getEncryptedData('loginAttempts') || '0';
        const newAttempts = parseInt(currentAttempts) + 1;
        
        this.setEncryptedData('loginAttempts', newAttempts.toString());
        
        if (newAttempts >= this.maxLoginAttempts) {
            this.setEncryptedData('lockoutTime', Date.now().toString());
            this.showNotification('Too many failed attempts. Account locked for 15 minutes.', 'error');
        }
    }

    // Reset login attempts
    resetLoginAttempts() {
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lockoutTime');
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

        // Remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideUp 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 5000);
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

// Initialize secure login system
document.addEventListener('DOMContentLoaded', function() {
    const secureLogin = new SecureAdminLogin();
    secureLogin.addNotificationStyles();
}); 