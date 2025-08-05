# BTC Withdrawal System

A modern, responsive HTML template for Bitcoin withdrawal processing with integrated payment verification and admin controls.

## Features

### 🎯 Main Features
- **User-friendly withdrawal form** with full name, email, phone, and BTC wallet address
- **Dynamic amount display** showing withdrawal amount and fee
- **Payment popup** with QR code for fee payment
- **Transaction verification system** with 3-step blockchain verification process
- **Admin panel** for easy amount management
- **Responsive design** that works on all devices

### 💳 Payment System
- QR code generation for fee payment
- Real-time fee amount updates
- Payment completion verification
- Secure wallet address display

### 🔐 Transaction Verification
- **Step 1**: Blockchain verification (completes after 3 seconds)
- **Step 2**: Network confirmation (completes after 6 seconds)
- **Step 3**: Payment processing (stays in loading state)
- Real-time transaction hash updates
- Visual progress indicators

### ⚙️ Admin Panel
- **BTC Amount**: Set withdrawal amount in Bitcoin
- **Fee Amount (EUR)**: Set fee in Euro
- **Fee Amount (BTC)**: Set fee in Bitcoin
- Real-time updates across all displays
- Input validation and error handling

## File Structure

```
├── index.html          # Main HTML template
├── styles.css          # CSS styling and animations
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Usage Instructions

### For Users
1. **Fill out the withdrawal form** with your details
2. **Click "Proceed to Withdraw"** to continue
3. **Scan the QR code** to pay the required fee
4. **Click "Payment Completed"** to proceed
5. **Wait for verification** - the system will show 3 verification steps
6. **Step 3 remains in loading** as requested

### For Administrators
1. **Click the "Admin Panel" button** in the top-right corner
2. **Modify the amounts** as needed:
   - BTC Amount: The withdrawal amount in Bitcoin
   - Fee Amount (EUR): The fee in Euro
   - Fee Amount (BTC): The fee in Bitcoin
3. **Click "Save Settings"** to apply changes
4. **All displays update automatically**

## Technical Details

### Dependencies
- **Font Awesome 6.0.0** (CDN) - For icons
- **QR Server API** - For QR code generation
- **Modern CSS** - For animations and styling

### Browser Support
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Security Features
- Form validation for all inputs
- Email format validation
- Phone number validation
- BTC wallet address validation
- XSS protection through proper input sanitization

## Customization

### Changing Default Amounts
Edit the global variables in `script.js`:
```javascript
let btcAmount = 3.20;        // Default BTC withdrawal amount
let feeAmountEUR = 350;         // Default fee in EUR
let feeAmountBTC = 0.0012;     // Default fee in BTC
```

### Modifying QR Code
Update the wallet address in `script.js`:
```javascript
const qrData = `bitcoin:YOUR_WALLET_ADDRESS?amount=${feeAmountBTC}`;
```

### Styling Changes
All styling is in `styles.css` with clear comments for easy modification.

## Features in Detail

### Form Validation
- **Full Name**: Required, no special characters
- **Email**: Valid email format required
- **Phone**: International phone number format
- **BTC Wallet**: Must start with 1, 3, or bc1

### Payment Flow
1. User submits form → Payment popup appears
2. QR code generated with current fee amount
3. User scans QR code and pays fee
4. User clicks "Payment Completed"
5. Verification process begins automatically

### Verification Process
- **Step 1**: Completes after 3 seconds with success animation
- **Step 2**: Completes after 6 seconds with success animation  
- **Step 3**: Remains in loading state as requested
- Transaction hashes update every 5 seconds

### Admin Controls
- Real-time amount updates
- Input validation
- Success notifications
- Auto-hide after saving

## Installation

1. Download all files to your web server
2. Open `index.html` in a web browser
3. The system is ready to use!

## Notes

- This is a frontend template - backend integration would be needed for real transactions
- QR codes are generated using a public API
- Transaction hashes are randomly generated for demonstration
- All amounts are configurable through the admin panel

## Support

For questions or customization requests, please refer to the code comments or modify the relevant files directly. 