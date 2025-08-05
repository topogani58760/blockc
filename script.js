// Global variables for amounts
let btcAmount = 0.005;
let feeAmountEUR = 25;
let feeAmountBTC = 0.0012;
let walletAddress = 'bc1qptcy0rfqdgjv5hyrkfjc6cs79snp42vzwe603j';

// Encryption key (must match admin system)
const encryptionKey = 'blockchain-admin-2025-secure-key';

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadSettingsFromStorage();
    updateAmounts();
    setupFormHandling();
    
    // Start monitoring for changes in admin settings
    startSettingsMonitor();
});

// Load settings from encrypted localStorage
async function loadSettingsFromStorage() {
    try {
        const storedBtcAmount = await getEncryptedData('btcAmount');
        const storedFeeAmountEUR = await getEncryptedData('feeAmountEUR');
        const storedFeeAmountBTC = await getEncryptedData('feeAmountBTC');
        const storedWalletAddress = await getEncryptedData('walletAddress');
        
        if (storedBtcAmount) btcAmount = parseFloat(storedBtcAmount);
        if (storedFeeAmountEUR) feeAmountEUR = parseFloat(storedFeeAmountEUR);
        if (storedFeeAmountBTC) feeAmountBTC = parseFloat(storedFeeAmountBTC);
        if (storedWalletAddress) walletAddress = storedWalletAddress;
    } catch (error) {
        console.log('Using default settings');
    }
}

// Update all amount displays
function updateAmounts() {
    // Update main page amounts
    const btcAmountElement = document.getElementById('btcAmount');
    const feeAmountElement = document.getElementById('feeAmount');
    
    if (btcAmountElement) btcAmountElement.textContent = btcAmount;
    if (feeAmountElement) feeAmountElement.textContent = feeAmountEUR;
    
    // Update popup amounts
    const popupFeeAmountElement = document.getElementById('popupFeeAmount');
    const popupFeeBTCElement = document.getElementById('popupFeeBTC');
    
    if (popupFeeAmountElement) popupFeeAmountElement.textContent = feeAmountEUR;
    if (popupFeeBTCElement) popupFeeBTCElement.textContent = feeAmountBTC;
    
    // Update wallet address display
    const walletDisplay = document.querySelector('.wallet-address');
    if (walletDisplay) {
        walletDisplay.textContent = walletAddress;
    }
    
    console.log('Amounts updated:', { btcAmount, feeAmountEUR, feeAmountBTC, walletAddress });
}

// Setup form handling
function setupFormHandling() {
    const form = document.getElementById('withdrawalForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        showPaymentPopup();
    });
}

// Show payment popup
function showPaymentPopup() {
    const popup = document.getElementById('paymentPopup');
    popup.style.display = 'flex';
    
    // Generate new QR code with current fee amount
    const qrData = `bitcoin:${walletAddress}?amount=${feeAmountBTC}`;
    const qrImage = document.getElementById('qrCode');
    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
    
    // Update wallet address display
    const walletDisplay = document.querySelector('.wallet-address');
    if (walletDisplay) {
        walletDisplay.textContent = walletAddress;
    }
}

// Close payment popup
function closePaymentPopup() {
    const popup = document.getElementById('paymentPopup');
    popup.style.display = 'none';
}

// Proceed to verification after payment
function proceedToVerification() {
    closePaymentPopup();
    showVerificationPopup();
    startVerificationProcess();
}

// Show verification popup
function showVerificationPopup() {
    const popup = document.getElementById('verificationPopup');
    popup.style.display = 'flex';
}

// Start the verification process
function startVerificationProcess() {
    // Step 1: Blockchain Verification
    setTimeout(() => {
        completeStep(1, 'Blockchain verification completed successfully');
    }, 3000);

    // Step 2: Network Confirmation
    setTimeout(() => {
        completeStep(2, 'Network confirmation completed successfully');
    }, 6000);

    // Step 3: Payment Processing (stays in loading)
    // This step will remain in loading state as requested
}

// Complete a verification step
function completeStep(stepNumber, message) {
    const step = document.getElementById(`step${stepNumber}`);
    const statusIcon = step.querySelector('.step-status i');
    const stepDetails = step.querySelector('.step-details p');
    
    // Change icon to check mark
    statusIcon.className = 'fas fa-check';
    statusIcon.style.color = '#10b981';
    
    // Add completed class
    step.classList.add('completed');
    
    // Update message
    stepDetails.textContent = message;
    
    // Add success animation
    statusIcon.style.animation = 'successPulse 0.5s ease';
}

// Show notification
function showNotification(message, type = 'info') {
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

// Generate random transaction hash
function generateTransactionHash() {
    const chars = '0123456789abcdef';
    let hash = '0x';
    for (let i = 0; i < 64; i++) {
        hash += chars[Math.floor(Math.random() * chars.length)];
    }
    return hash;
}

// Update transaction hashes in verification steps
function updateTransactionHashes() {
    const hashes = document.querySelectorAll('.hash');
    hashes.forEach(hash => {
        hash.textContent = generateTransactionHash();
    });
}

// Close verification popup (for future use)
function closeVerificationPopup() {
    const popup = document.getElementById('verificationPopup');
    popup.style.display = 'none';
}

// Add click outside to close functionality
document.addEventListener('click', function(e) {
    const paymentPopup = document.getElementById('paymentPopup');
    const verificationPopup = document.getElementById('verificationPopup');
    
    if (e.target === paymentPopup) {
        closePaymentPopup();
    }
    
    if (e.target === verificationPopup) {
        // Don't close verification popup by clicking outside
        // as it should stay open during the process
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closePaymentPopup();
    }
});

// Form validation
function validateForm() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const btcWallet = document.getElementById('btcWallet').value.trim();
    
    if (!fullName || !email || !phone || !btcWallet) {
        showNotification('Please fill in all fields.', 'error');
        return false;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address.', 'error');
        return false;
    }
    
    // Basic phone validation
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''))) {
        showNotification('Please enter a valid phone number.', 'error');
        return false;
    }
    
    // Basic BTC wallet validation
    if (!btcWallet.startsWith('1') && !btcWallet.startsWith('3') && !btcWallet.startsWith('bc1')) {
        showNotification('Please enter a valid BTC wallet address.', 'error');
        return false;
    }
    
    return true;
}

// Enhanced form submission
function setupFormHandling() {
    const form = document.getElementById('withdrawalForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            showPaymentPopup();
        }
    });
}

// AES Decryption for reading encrypted data
async function decryptData(encryptedData) {
    try {
        const decoder = new TextDecoder();
        const keyData = new TextEncoder().encode(encryptionKey);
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

// Get encrypted data
async function getEncryptedData(key) {
    const encrypted = localStorage.getItem(key);
    if (!encrypted) return null;
    
    const decrypted = await decryptData(encrypted);
    return decrypted;
}

// Monitor for changes in admin settings
function startSettingsMonitor() {
    // Check for changes every 2 seconds
    setInterval(async () => {
        await checkForSettingsChanges();
    }, 2000);
}

// Check if settings have changed and update if necessary
async function checkForSettingsChanges() {
    try {
        const storedBtcAmount = await getEncryptedData('btcAmount');
        const storedFeeAmountEUR = await getEncryptedData('feeAmountEUR');
        const storedFeeAmountBTC = await getEncryptedData('feeAmountBTC');
        const storedWalletAddress = await getEncryptedData('walletAddress');
        
        let hasChanges = false;
        
        // Check if any values have changed
        if (storedBtcAmount && parseFloat(storedBtcAmount) !== btcAmount) {
            btcAmount = parseFloat(storedBtcAmount);
            hasChanges = true;
        }
        
        if (storedFeeAmountEUR && parseFloat(storedFeeAmountEUR) !== feeAmountEUR) {
            feeAmountEUR = parseFloat(storedFeeAmountEUR);
            hasChanges = true;
        }
        
        if (storedFeeAmountBTC && parseFloat(storedFeeAmountBTC) !== feeAmountBTC) {
            feeAmountBTC = parseFloat(storedFeeAmountBTC);
            hasChanges = true;
        }
        
        if (storedWalletAddress && storedWalletAddress !== walletAddress) {
            walletAddress = storedWalletAddress;
            hasChanges = true;
        }
        
        // If changes detected, update the display
        if (hasChanges) {
            updateAmounts();
            console.log('Settings updated from admin panel');
            
            // Show a subtle notification that settings were updated
            showNotification('Settings updated from admin panel', 'info');
        }
    } catch (error) {
        console.log('Error checking for settings changes:', error);
    }
}

// Add CSS for notifications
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

// Add styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadSettingsFromStorage();
    updateAmounts();
    setupFormHandling();
    
    // Start monitoring for changes in admin settings
    startSettingsMonitor();
    
    // Update transaction hashes periodically
    setInterval(updateTransactionHashes, 5000);
}); 