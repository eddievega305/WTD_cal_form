# Square API Dynamic Checkout Setup Guide

This guide explains how to use Square's API to dynamically create personalized subscription plans and checkout experiences based on customer form selections.

## Overview

Instead of pre-creating hundreds of subscription plans, this approach:

1. **Customer fills out form** with their specific needs
2. **App calculates pricing** using business logic
3. **Square API creates custom subscription plan** with exact configuration
4. **Customer gets personalized checkout** with uniforms as separate items
5. **Square handles payment and recurring billing**

## Benefits

✅ **Sells uniforms properly** - As separate purchasable items
✅ **Unlimited customization** - Any combination possible
✅ **Clean Square dashboard** - Only shows actual customer subscriptions
✅ **Perfect data capture** - All form info passes to Square
✅ **Professional experience** - Fully branded, customized checkout
✅ **Inventory tracking** - Can track uniform sales separately

## Required Square Setup

### Step 1: Get Square Developer Account

1. Go to [Square Developer Dashboard](https://developer.squareup.com/)
2. Create developer account
3. Create a new application
4. Get your credentials:
   - **Application ID**: `sq0idp-xxxxxxxx`
   - **Access Token**: `EAAAxxxxxxxxx` (Sandbox) or `EAAAxxxxxxxxx` (Production)
   - **Merchant ID**: Your location ID

### Step 2: Configure API Permissions

Ensure your Square app has these permissions:
- ✅ **ORDERS_WRITE** - Create checkout orders
- ✅ **ITEMS_WRITE** - Create subscription plans and uniform items
- ✅ **PAYMENTS_WRITE** - Process payments
- ✅ **SUBSCRIPTIONS_WRITE** - Manage recurring billing

### Step 3: Set Up Webhook Endpoints (Optional)

For advanced tracking, set up webhooks for:
- `payment.created` - When payment is successful
- `subscription.created` - When subscription starts
- `subscription.updated` - When subscription changes

## Code Configuration

### Update Square Credentials

Replace these values in `AppWithSquareAPI.tsx`:

```typescript
const SQUARE_CONFIG = {
    applicationId: 'sq0idp-YOUR_APP_ID',           // From Square Developer Dashboard
    accessToken: 'EAAAEXXXXXXXXX',                 // Sandbox or Production token
    merchantId: 'YOUR_LOCATION_ID',                // Your Square location ID
    environment: 'sandbox',                        // 'sandbox' for testing, 'production' for live
    baseApiUrl: 'https://connect.squareupsandbox.com', // Sandbox URL
    // For production: 'https://connect.squareup.com'
};
```

### Customize Pricing Logic

Adjust the base pricing in the `BASE_SUBSCRIPTION_PLANS` object:

```typescript
const BASE_SUBSCRIPTION_PLANS = {
    'kenpo': {
        name: 'Kenpo & Traditional Weapons',
        basePrice: 150,  // Your base price for 1 day per week
        priceMultipliers: {
            '1': 1.0,      // 1 day = base price
            '2': 1.6,      // 2 days = base price × 1.6
            '3': 2.0,      // 3 days = base price × 2.0
            '4': 2.3,      // 4 days = base price × 2.3
            'unlimited': 2.5 // Unlimited = base price × 2.5
        }
    },
    // ... configure for all your programs
};
```

### Set Uniform Prices

```typescript
const UNIFORM_PRICES = {
    child: 4999, // $49.99 in cents
    adult: 5999  // $59.99 in cents
};
```

## How the API Flow Works

### Step 1: Customer Completes Form
```
Customer selects:
- Program: Kenpo
- Days: 3 per week  
- Students: 2 (ages 8 and 35)
- Uniforms: Both need uniforms
```

### Step 2: App Calculates Pricing
```
Base: $150 × 2.0 (3 days) = $300/month
Extra student: $300 × 0.5 = $150/month
Total subscription: $450/month

Uniforms:
- Child uniform: $49.99 (one-time)
- Adult uniform: $59.99 (one-time)
```

### Step 3: API Creates Custom Plan
```javascript
// Creates subscription plan via Square API
POST /v2/catalog/batch-upsert
{
  subscription_plan_data: {
    name: "Kenpo & Traditional Weapons - 3 day(s)/week",
    phases: [{
      cadence: "MONTHLY",
      recurring_price_money: {
        amount: 45000, // $450.00 in cents
        currency: "USD"
      }
    }]
  }
}

// Creates uniform items
{
  item_data: {
    name: "Child Martial Arts Uniform - Johnny",
    base_price_money: {
      amount: 4999, // $49.99
      currency: "USD"
    }
  }
}
```

### Step 4: Creates Personalized Checkout
```javascript
POST /v2/online-checkout/payment-links
{
  pre_populated_data: {
    buyer_email: "parent@email.com",
    buyer_phone_number: "555-123-4567",
    buyer_address: {
      first_name: "Parent",
      last_name: "Name"
    }
  },
  checkout_options: {
    custom_fields: [
      {title: "Program", value: "Kenpo & Traditional Weapons"},
      {title: "Schedule", value: "3 day(s) per week"},
      {title: "Students", value: "Johnny Doe, Jane Doe"}
    ]
  },
  order: {
    line_items: [
      {catalog_object_id: "subscription_plan_id", quantity: "1"},
      {catalog_object_id: "child_uniform_id", quantity: "1"},
      {catalog_object_id: "adult_uniform_id", quantity: "1"}
    ]
  }
}
```

### Step 5: Customer Sees Perfect Checkout

The customer gets redirected to a Square checkout page with:
- ✅ **Their info pre-filled** (name, email, phone)
- ✅ **Exact subscription details** in custom fields
- ✅ **Monthly subscription**: $450.00/month
- ✅ **One-time uniforms**: $49.99 + $59.99
- ✅ **Professional Square branding**
- ✅ **Secure payment processing**

## Testing Process

### 1. Sandbox Testing

Use Square's sandbox environment:
```typescript
environment: 'sandbox',
baseApiUrl: 'https://connect.squareupsandbox.com',
accessToken: 'EAAAxxxxx_SANDBOX_TOKEN'
```

Test with sandbox credit cards:
- **Visa**: `4111 1111 1111 1111`
- **Mastercard**: `5105 1051 0510 5100`
- **Any CVV and future expiration date**

### 2. Test Scenarios

- [ ] Single student, basic program, no uniform
- [ ] Multiple students with different uniform needs
- [ ] Different programs and day combinations
- [ ] Form validation and error handling
- [ ] API failure graceful degradation
- [ ] Webhook processing (if implemented)

### 3. Production Deployment

When ready for live payments:
```typescript
environment: 'production',
baseApiUrl: 'https://connect.squareup.com',
accessToken: 'EAAAxxxxx_PRODUCTION_TOKEN'
```

## Error Handling

The system includes comprehensive error handling:

### API Failures
```javascript
try {
  const checkoutData = await createCustomSubscriptionPlan(selectedPlan, formData);
  // Success path
} catch (error) {
  console.error('Checkout creation failed:', error);
  alert('There was an error creating your checkout. Please try again.');
}
```

### Fallback Options
- Log errors for debugging
- Show user-friendly error messages
- Option to contact support
- Graceful degradation to manual processing

## Square Dashboard Benefits

With this approach, your Square Dashboard shows:

✅ **Real customer subscriptions** (not test plans)
✅ **Detailed customer information** from forms
✅ **Separate uniform sales tracking**
✅ **Clean, organized recurring billing**
✅ **Custom fields with program details**

## Security Considerations

⚠️ **Important**: Never expose your access token in client-side code!

For production, you'll need:
1. **Backend API** to make Square API calls
2. **Secure token storage** on your server
3. **HTTPS encryption** for all API calls
4. **Input validation** on all form data

## Next Steps

1. **Get Square Developer Account** and credentials
2. **Test in sandbox** with the provided code
3. **Customize pricing logic** for your programs
4. **Set up backend API** for production security
5. **Configure webhooks** for advanced tracking
6. **Deploy to production** when testing is complete

This approach gives you the flexibility to sell uniforms properly while maintaining a professional, customized checkout experience for every customer!