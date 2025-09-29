# Dynamic Square Integration Setup Guide

This guide explains how to integrate your WTD Cal app with Square's subscription services using dynamic variables and modifiers, eliminating the need to create hundreds of individual subscription plans.

## Overview

Instead of creating separate subscription plans for every combination (martial arts type × days per week × number of students × uniforms), we use Square's built-in features:

- **Base Services**: One service per martial arts program (Kenpo, MMA, Combo, etc.)
- **Variables**: For days per week, frequency, duration
- **Modifiers**: For extra students and uniform additions

## Required Square Setup

### 1. Create Base Subscription Services

Create these subscription services in your Square Dashboard:

#### Group Classes:
- **After-School Care Base Service**
  - Create variables for: 1 day, 2 days, 3 days, 4 days, unlimited
  - Add modifiers for: 
    - Extra student: $X.XX per month (recurring)
    - Child uniform: $49.99 one-time fee
    - Adult uniform: $59.99 one-time fee

- **Kenpo & Traditional Weapons Base Service**
  - Create variables for: 1 day, 2 days, 3 days, 4 days, unlimited
  - Add modifiers for: 
    - Extra student: $X.XX per month (recurring)
    - Child uniform: $49.99 one-time fee
    - Adult uniform: $59.99 one-time fee

- **MMA/BJJ/Kickboxing Base Service**
  - Create variables for: 1 day, 2 days, 3 days, 4 days, unlimited
  - Add modifiers for: extra student, child uniform, adult uniform

- **Kenpo + MMA Combo Base Service**
  - Create variables for: 1 day, 2 days, 3 days, 4 days, unlimited
  - Add modifiers for: extra student, child uniform, adult uniform

#### Private Classes:
- **Private Kenpo Lessons Base Service**
  - Create variables for: 1x per week, 2x per week
  - Add modifiers for: extra student, child uniform, adult uniform

- **Private MMA Lessons Base Service**
  - Create variables for: 1x per week, 2x per week
  - Add modifiers for: extra student, child uniform, adult uniform

#### Camp Programs:
- **Martial Arts Camps Base Service**
  - Create variables for: daily member, daily non-member, weekly member, weekly non-member, summer member, summer non-member
  - Add modifiers for: extra camper

### 2. Create Uniform Items (Optional)

If you prefer separate uniform items:
- **Child Uniform Item**
- **Adult Uniform Item**

### 3. Get Your IDs

For each service/item you create, collect these IDs:

#### Service IDs (Main identifiers):
```
ASC Base Service: service_xxxxxxxxx
Kenpo Base Service: service_xxxxxxxxx
MMA Base Service: service_xxxxxxxxx
Combo Base Service: service_xxxxxxxxx
Private Kenpo Service: service_xxxxxxxxx
Private MMA Service: service_xxxxxxxxx
Camp Service: service_xxxxxxxxx
```

#### Variation IDs (For different options within each service):
```
ASC 1 Day: variation_xxxxxxxxx
ASC 2 Days: variation_xxxxxxxxx
ASC 3 Days: variation_xxxxxxxxx
ASC 4 Days: variation_xxxxxxxxx
ASC Unlimited: variation_xxxxxxxxx

Kenpo 1 Day: variation_xxxxxxxxx
Kenpo 2 Days: variation_xxxxxxxxx
... (and so on for each service)
```

#### Modifier IDs (For add-ons):
```
ASC Extra Student: modifier_xxxxxxxxx
ASC Child Uniform: modifier_xxxxxxxxx
ASC Adult Uniform: modifier_xxxxxxxxx

Kenpo Extra Student: modifier_xxxxxxxxx
Kenpo Child Uniform: modifier_xxxxxxxxx
... (and so on for each service)
```

## Code Integration

### Step 1: Update the SQUARE_SERVICES object

Replace the placeholder IDs in `AppWithDynamicSquare.tsx` with your actual Square IDs:

```typescript
const SQUARE_SERVICES = {
    'asc': {
        serviceId: 'YOUR_ACTUAL_ASC_SERVICE_ID', // Replace with real ID
        name: 'After-School Care',
        type: 'subscription',
        hasUniformOption: true,
        variables: {
            'days_per_week': {
                '1': 'YOUR_ASC_1DAY_VARIATION_ID',      // Replace with real ID
                '2': 'YOUR_ASC_2DAY_VARIATION_ID',      // Replace with real ID
                '3': 'YOUR_ASC_3DAY_VARIATION_ID',      // Replace with real ID
                '4': 'YOUR_ASC_4DAY_VARIATION_ID',      // Replace with real ID
                'unlimited': 'YOUR_ASC_UNLIMITED_VARIATION_ID' // Replace with real ID
            }
        },
        modifiers: {
            'extra_student': 'YOUR_ASC_EXTRA_STUDENT_MODIFIER_ID',    // Replace with real ID
            'uniform_child': 'YOUR_ASC_CHILD_UNIFORM_MODIFIER_ID',    // Replace with real ID
            'uniform_adult': 'YOUR_ASC_ADULT_UNIFORM_MODIFIER_ID'     // Replace with real ID
        }
    },
    // ... repeat for all other services
};
```

### Step 2: Update Square Configuration

```typescript
const SQUARE_CONFIG = {
    merchantId: 'YOUR_ACTUAL_MERCHANT_ID',     // Replace with your Square Merchant ID
    baseCheckoutUrl: 'https://checkout.square.site/merchant'
};
```

## Important: Modifier Types in Square

### Uniform Modifiers (One-time fees):
When creating uniform modifiers in Square:
1. Set as **"One-time fee"** not recurring
2. Price examples:
   - Child Uniform: $49.99 (charged once with first subscription payment)
   - Adult Uniform: $59.99 (charged once with first subscription payment)

### Extra Student Modifiers (Recurring fees):
When creating extra student modifiers:
1. Set as **"Recurring fee"** 
2. Price is added to monthly subscription cost
3. Example: Extra student = $X.XX per month

### Square Setup Steps:
1. Go to your Square Dashboard
2. Navigate to **Subscriptions** → **Services**
3. Create/edit your base service
4. Add **Variables** for different day options
5. Add **Modifiers**:
   - For uniforms: Select "One-time fee" and set price
   - For extra students: Select "Recurring fee" and set monthly amount

Example customer checkout:
```
Kenpo 3 Days/Week: $150.00/month
+ Extra Student: $75.00/month  
+ Child Uniform: $49.99 (one-time)
+ Adult Uniform: $59.99 (one-time)
─────────────────────────────────
First Payment: $334.98
Monthly After: $225.00
```

The `buildSquareCheckoutUrl` function will automatically:

1. **Select the correct base service** based on the chosen program
2. **Add the appropriate variation** based on days per week or frequency
3. **Add modifiers** for extra students (one modifier per extra student)
4. **Add uniform modifiers** for each student who needs a uniform
5. **Pre-fill customer information** from the registration form

Example generated URL:
```
https://checkout.square.site/merchant/YOUR_MERCHANT_ID/checkout/service_kenpo_base
?variation=variation_kenpo_3days
&modifier=modifier_kenpo_extra_student
&modifier=modifier_kenpo_child_uniform
&modifier=modifier_kenpo_adult_uniform
&prefill_buyer_name=John%20Doe
&prefill_buyer_email=john@example.com
&source=wix_website
&program=kenpo
```

## How It Works

### Scenario Example: Family with 2 kids wants Kenpo 3 days per week + uniforms

1. **App calculates pricing** using existing pricing logic
2. **User fills registration form** with family details
3. **System selects**: `SQUARE_SERVICES['kenpo']`
4. **Adds variation**: `variation_kenpo_3days` (for 3 days per week)
5. **Adds modifiers**: 
   - `modifier_kenpo_extra_student` (for second child)
   - `modifier_kenpo_child_uniform` (first child's uniform)
   - `modifier_kenpo_child_uniform` (second child's uniform)
6. **Pre-fills customer data** from registration form
7. **Redirects to Square** with dynamic checkout URL

### Benefits

✅ **Scalable**: Only need ~10 base services instead of hundreds of plans
✅ **Maintainable**: Price changes only require updating base service pricing
✅ **Flexible**: Easy to add new programs or modify existing ones
✅ **Dynamic**: Automatically handles any combination of students/uniforms
✅ **Data Rich**: Square receives detailed information about each subscription

### Square Dashboard Impact

In your Square Dashboard, you'll see:
- **Clear subscription tracking** with program type and options
- **Automatic recurring billing** for the correct amounts
- **Customer information** pre-filled from registration
- **Modifier details** showing exactly what each customer selected

## Testing Checklist

Before going live, test these scenarios:

- [ ] Single student, 1 day per week, no uniform
- [ ] Single student, unlimited days, with uniform
- [ ] 2 students, 3 days per week, both need uniforms
- [ ] Private lessons, 2x per week, 1 student
- [ ] Camp registration, multiple campers
- [ ] Form validation and error handling
- [ ] Google Sheets data collection
- [ ] Wix iframe integration

## Troubleshooting

### Common Issues:

1. **Invalid Service ID**: Check that all service IDs are correct in Square Dashboard
2. **Missing Variations**: Ensure all day/frequency variations are created in Square
3. **Modifier Errors**: Verify modifier IDs match exactly between code and Square
4. **Checkout Redirect Fails**: Confirm merchant ID and base URL are correct

### Debug Mode:

The system logs detailed information to console:
```javascript
console.log('Square checkout data:', squareData);
```

Check browser console for generated URLs and parameters.

## Support

If you need help with:
- Square service creation
- ID collection
- Testing scenarios
- Integration debugging

Just let me know and I can walk through any specific issues!