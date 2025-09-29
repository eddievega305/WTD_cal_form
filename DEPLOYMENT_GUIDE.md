# WTD Martial Arts Calculator - Wix Deployment Guide

## Overview
This guide will walk you through deploying your martial arts pricing calculator as an embeddable widget in Wix, with Square payment integration and Google Sheets data collection.

## Prerequisites
- Wix website with Editor access
- Square account with subscription capabilities
- Google account for Google Sheets and Apps Script
- Basic knowledge of HTML/JavaScript

## Step 1: Google Sheets Setup

### 1.1 Create Your Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it "WTD Martial Arts Registrations"
4. Copy the Sheet ID from the URL (the long string between `/d/` and `/edit`)

### 1.2 Deploy Google Apps Script
1. Go to [Google Apps Script](https://script.google.com)
2. Create a new project
3. Replace the default code with the content from `google-apps-script.js`
4. Update the `SHEET_ID` variable with your Google Sheet ID
5. Save the project (Ctrl+S)
6. Click **Deploy** > **New Deployment**
7. Choose **Web app** as the type
8. Set **Execute as**: Me
9. Set **Who has access**: Anyone
10. Click **Deploy**
11. Copy the Web App URL - you'll need this for the next step

### 1.3 Initialize the Spreadsheet
1. In the Apps Script editor, run the `initializeSpreadsheet()` function
2. Grant necessary permissions when prompted
3. Check your Google Sheet - it should now have "Membership Registrations" and "Camp Registrations" tabs

## Step 2: Square Integration Setup

### 2.1 Create Subscription Plans
Follow the detailed instructions in `SQUARE_SETUP_GUIDE.md` to create all necessary subscription plans in your Square Dashboard.

### 2.2 Gather Required Information
- Square Merchant ID
- All Plan IDs from created subscriptions

## Step 3: Configure the App

### 3.1 Update Configuration Files

#### Update `AppWithIntegrations.tsx`:
1. Replace `YOUR_SCRIPT_ID` in `GOOGLE_SHEETS_CONFIG.scriptUrl` with your Apps Script Web App URL
2. Replace `YOUR_GOOGLE_SHEET_ID` with your Google Sheet ID
3. Update all plan IDs in the `SQUARE_PLANS` object with your actual Square plan IDs
4. Replace `YOUR_MERCHANT_ID` with your Square merchant ID

#### Example configuration:
```typescript
const GOOGLE_SHEETS_CONFIG = {
    scriptUrl: 'https://script.google.com/macros/s/AKfycby...YOUR_ACTUAL_SCRIPT_URL.../exec',
    sheetId: 'your-actual-sheet-id'
};

const SQUARE_PLANS = {
    'asc': {
        '1': 'your-actual-asc-1-plan-id',
        // ... etc
    }
};
```

## Step 4: Build the Application

### 4.1 Install Dependencies
```bash
cd "c:\Users\eddie\OneDrive\Documents\WebDev\WTD_cal"
npm install
```

### 4.2 Build for Production
```bash
npm run build
```

### 4.3 Create Wix-Ready Files
After building, you'll need to create a single HTML file that can be embedded in Wix.

## Step 5: Embed in Wix

### 5.1 Prepare the Embed Code
1. Open your built application
2. Copy all the CSS and JavaScript into the `wix-embed.html` template
3. Replace the React imports with CDN versions (already done in template)

### 5.2 Add to Wix
1. Open your Wix Editor
2. Click **Add** (+) button
3. Go to **Embed** > **HTML iframe**
4. Paste your complete HTML code
5. Set the iframe settings:
   - **Width**: 100%
   - **Height**: 800px (will auto-resize)
   - **Responsive**: Yes

### 5.3 Add Message Handler to Wix Page
Add this code to your Wix page to handle Square redirects:

```javascript
// In Wix Editor: Page Settings > SEO > Add Custom Code > Body End

window.addEventListener('message', function(event) {
    // Handle iframe height changes
    if (event.data.type === 'resize') {
        const iframe = document.querySelector('iframe[src*="your-iframe-source"]');
        if (iframe) {
            iframe.style.height = event.data.height + 'px';
        }
    }
    
    // Handle Square payment redirects
    if (event.data.type === 'navigateToSquare') {
        const planData = event.data.planData;
        const squareUrl = `https://checkout.square.site/merchant/YOUR_MERCHANT_ID/checkout/${planData.planId}`;
        window.open(squareUrl, '_blank');
    }
    
    // Handle form data (optional - for additional processing)
    if (event.data.type === 'formSubmission') {
        console.log('Form submitted:', event.data);
        // Add any additional tracking or processing here
    }
});
```

## Step 6: Testing

### 6.1 Test Google Sheets Integration
1. Fill out a test form
2. Check your Google Sheets to ensure data is being added
3. Verify all fields are mapping correctly

### 6.2 Test Square Integration
1. Use Square's test mode initially
2. Complete a form and verify redirect to Square checkout
3. Test with different plan types

### 6.3 Test Wix Embedding
1. Preview your Wix page
2. Ensure the calculator loads properly
3. Test responsiveness on different devices
4. Verify iframe auto-resizing works

## Step 7: Go Live

### 7.1 Switch to Production
1. Update Square configuration to production mode
2. Replace test plan IDs with production plan IDs
3. Test one more time with small amounts

### 7.2 Monitor and Maintain
1. Regularly check Google Sheets for new registrations
2. Monitor Square for successful payments
3. Set up Google Sheets notifications for new submissions

## Troubleshooting

### Common Issues:

#### 1. Form Data Not Saving to Google Sheets
- **Check**: Apps Script permissions
- **Check**: Script URL in configuration
- **Check**: CORS settings (should be set to 'no-cors' mode)

#### 2. Square Redirect Not Working
- **Check**: Plan IDs are correct
- **Check**: Merchant ID is correct
- **Check**: Plans are active in Square

#### 3. Iframe Not Resizing in Wix
- **Check**: Message handler code is properly added to Wix page
- **Check**: Iframe selector in the message handler

#### 4. CSS/Styling Issues
- **Check**: Tailwind CSS is loading properly
- **Check**: Dark mode toggle functionality
- **Check**: Responsive design on mobile

### Debug Mode:
Add `console.log` statements to track data flow:
```javascript
console.log('Form data:', formData);
console.log('Square plan ID:', squarePlanId);
console.log('Google Sheets response:', response);
```

## Security Considerations

1. **Never expose Square API keys** in client-side code
2. **Validate all form data** before processing
3. **Use HTTPS** for all communications
4. **Regularly update dependencies** for security patches

## Maintenance

### Regular Tasks:
1. **Monthly**: Check Google Sheets for data quality
2. **Quarterly**: Review and update pricing if needed
3. **Yearly**: Update dependencies and security patches

### Updates:
To update pricing or add new programs:
1. Update `constants/pricing.ts`
2. Create corresponding Square plans
3. Update plan mappings in `AppWithIntegrations.tsx`
4. Rebuild and redeploy

## Support

### Logs and Monitoring:
- **Google Apps Script**: Check execution logs in Apps Script dashboard
- **Square**: Monitor payments in Square dashboard
- **Wix**: Use browser developer tools for JavaScript errors

### Backup:
- **Google Sheets**: Automatically backed up by Google
- **Code**: Keep in version control (Git)
- **Square Plans**: Document all plan IDs and settings

This completes your martial arts pricing calculator with full Wix embedding, Square payments, and Google Sheets integration!