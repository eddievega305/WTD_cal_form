# Square Subscription Plans Configuration Guide

## Overview
This guide will help you set up Square subscription plans for your martial arts programs and integrate them with your Wix-embedded calculator.

## Step 1: Create Square Subscription Plans

### 1.1 Access Square Dashboard
1. Log into your Square Dashboard
2. Navigate to **Subscriptions** in the left menu
3. Click **Create Plan**

### 1.2 Create Plans for Each Program

#### Group Classes - After-School Care (ASC)
- **Plan Name**: ASC 1 Day/Week
- **Price**: $120/month
- **Billing Frequency**: Monthly
- **Plan ID**: Copy this ID for configuration

Create similar plans for:
- ASC 2 Days/Week ($200/month)
- ASC 3 Days/Week ($260/month)
- ASC 4 Days/Week ($300/month)
- ASC Unlimited ($350/month)

#### Group Classes - Kenpo & Traditional Weapons
- **Plan Name**: Kenpo 1 Day/Week
- **Price**: $85/month
- **Billing Frequency**: Monthly

Create similar plans for:
- Kenpo 2 Days/Week ($130/month)
- Kenpo 3 Days/Week ($155/month)
- Kenpo 4 Days/Week ($200/month)
- Kenpo Unlimited ($250/month)

#### Group Classes - MMA/BJJ/Kickboxing
- **Plan Name**: MMA 1 Day/Week
- **Price**: $85/month
- **Billing Frequency**: Monthly

Create similar plans for:
- MMA 2 Days/Week ($130/month)
- MMA 3 Days/Week ($155/month)
- MMA 4 Days/Week ($200/month)
- MMA Unlimited ($250/month)

#### Combo Classes - Kenpo + MMA
- **Plan Name**: Combo 1 Day/Week
- **Price**: $127.50/month
- **Billing Frequency**: Monthly

Create similar plans for:
- Combo 2 Days/Week ($195/month)
- Combo 3 Days/Week ($232.50/month)
- Combo 4 Days/Week ($300/month)
- Combo Unlimited ($375/month)

#### Private Classes
- **Plan Name**: Private Kenpo 1x/Week (1 Student)
- **Price**: $160/month
- **Billing Frequency**: Monthly

Create plans for:
- Private Kenpo 2x/Week (1 Student) ($320/month)
- Private MMA 1x/Week (1 Student) ($160/month)
- Private MMA 2x/Week (1 Student) ($320/month)

*Note: For additional students in private classes, you may need to create custom pricing or handle this through manual adjustment.*

#### Camp Programs
- **Plan Name**: Daily Camp - Member
- **Price**: $70/day
- **Billing Frequency**: One-time or Daily

Create plans for:
- Daily Camp - Non-Member ($80/day)
- Weekly Camp - Member ($175/week)
- Weekly Camp - Non-Member ($200/week)
- Summer Camp - Member ($1500/summer)
- Summer Camp - Non-Member ($1700/summer)

## Step 2: Configure Plan IDs in Your App

### 2.1 Update AppWithIntegrations.tsx
Replace the placeholder plan IDs in the `SQUARE_PLANS` object with your actual Square plan IDs:

```typescript
const SQUARE_PLANS = {
    // Group Classes
    'asc': {
        '1': 'your-asc-1-plan-id',
        '2': 'your-asc-2-plan-id',
        '3': 'your-asc-3-plan-id',
        '4': 'your-asc-4-plan-id',
        'unlimited': 'your-asc-unlimited-plan-id'
    },
    'kenpo': {
        '1': 'your-kenpo-1-plan-id',
        '2': 'your-kenpo-2-plan-id',
        '3': 'your-kenpo-3-plan-id',
        '4': 'your-kenpo-4-plan-id',
        'unlimited': 'your-kenpo-unlimited-plan-id'
    },
    // ... continue for all programs
};
```

### 2.2 Update Your Square Merchant ID
In the `navigateToSquare` function, replace `YOUR_MERCHANT_ID` with your actual Square merchant ID.

## Step 3: Handle Multiple Students (Private Classes)

For private classes with multiple students, you have a few options:

### Option A: Create Multiple Plans
Create separate plans for each student count:
- Private Kenpo 1x/Week (2 Students) - $280/month
- Private Kenpo 1x/Week (3 Students) - $400/month

### Option B: Custom Pricing Adjustment
Redirect to a Square checkout with custom pricing calculated on-the-fly.

### Option C: Manual Processing
Use the base plan and add a note about additional students for manual adjustment.

## Step 4: Testing

### 4.1 Test Mode
1. Use Square's test mode initially
2. Create test plans with small amounts ($1-5)
3. Test the complete flow from form submission to payment

### 4.2 Production Setup
1. Switch to production mode in Square
2. Update plan IDs to production versions
3. Test with real small amounts

## Step 5: Wix Integration

### 5.1 Embed the App
1. In Wix Editor, add an HTML element or iframe
2. Use the generated `wix-embed.html` file
3. Set appropriate dimensions (width: 100%, height: auto)

### 5.2 Handle Square Redirects
Add this JavaScript to your Wix page to handle Square redirects:

```javascript
window.addEventListener('message', function(event) {
    if (event.data.type === 'navigateToSquare') {
        const planData = event.data.planData;
        const squareUrl = `https://checkout.square.site/merchant/YOUR_MERCHANT_ID/checkout/${planData.planId}`;
        window.open(squareUrl, '_blank');
    }
});
```

## Security Considerations

1. **API Keys**: Never expose Square API keys in client-side code
2. **Plan IDs**: Plan IDs are safe to include in client-side code
3. **Webhook Verification**: Consider setting up Square webhooks for payment confirmation
4. **Data Validation**: Always validate form data before processing

## Common Issues and Solutions

### Issue: Plan Not Found
- **Solution**: Verify plan IDs are correct and active in Square

### Issue: Redirect Not Working
- **Solution**: Check merchant ID and ensure proper URL formatting

### Issue: Multiple Student Pricing
- **Solution**: Implement custom pricing logic or create multiple plans

### Issue: Wix Iframe Sizing
- **Solution**: Use the auto-resize functionality in the embed code

## Next Steps

1. Set up all Square plans as listed above
2. Update the plan IDs in your configuration
3. Test the complete flow
4. Deploy to Wix
5. Monitor the Google Sheets for form submissions
6. Set up Square webhooks for payment confirmations (optional)