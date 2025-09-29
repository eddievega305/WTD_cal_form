# Quick Setup Guide for Your 8 Square Subscription Links

## Step 1: Replace Your Square Links

In `AppWithSubscriptionLinks.tsx`, find the `SQUARE_SUBSCRIPTION_LINKS` object and replace the placeholder URLs with your actual Square checkout links:

```typescript
const SQUARE_SUBSCRIPTION_LINKS = {
    // Replace these URLs with your actual Square checkout links:
    
    'kenpo': 'PASTE_YOUR_KENPO_LINK_HERE',
    'mma': 'PASTE_YOUR_MMA_LINK_HERE', 
    'combo': 'PASTE_YOUR_COMBO_LINK_HERE',
    'asc': 'PASTE_YOUR_ASC_LINK_HERE',
    'private_kenpo': 'PASTE_YOUR_PRIVATE_KENPO_LINK_HERE',
    'private_mma': 'PASTE_YOUR_PRIVATE_MMA_LINK_HERE',
    'camp': 'PASTE_YOUR_CAMP_LINK_HERE',
    'other_services': 'PASTE_YOUR_OTHER_SERVICES_LINK_HERE'
};
```

## Step 2: Update Google Sheets Configuration

Replace these with your Google Apps Script details:

```typescript
const GOOGLE_SHEETS_CONFIG = {
    scriptUrl: 'https://script.google.com/macros/s/YOUR_ACTUAL_SCRIPT_ID/exec',
    sheetId: 'YOUR_ACTUAL_GOOGLE_SHEET_ID'
};
```

## How It Works

### When a customer submits the form:

1. **Calculator Selection** → Customer chooses program (Kenpo, MMA, etc.), days, students
2. **Registration Form** → Customer fills out detailed information
3. **Automatic Link Selection** → System picks correct Square link based on program choice
4. **Form Data to Google Sheets** → Complete registration saved automatically
5. **Redirect to Square** → Customer goes to YOUR specific subscription checkout
6. **Pre-filled Checkout** → Customer info from form appears in Square checkout

### Example Flow:

```
Customer selects: Kenpo, 3 days/week, 2 students
↓
Fills registration form with family details
↓
System selects: SQUARE_SUBSCRIPTION_LINKS['kenpo']  
↓
Sends all form data to Google Sheets
↓
Redirects to: https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_KENPO_LINK
  └─ With customer name, email, phone pre-filled
  └─ Plus program details as reference data
```

## Program Mapping

The system automatically maps calculator choices to your Square links:

| Calculator Selection | Square Link Used |
|---------------------|------------------|
| Kenpo (any days) | `kenpo` link |
| MMA (any days) | `mma` link |
| Combo (any days) | `combo` link |
| After-School Care | `asc` link |
| Private Kenpo 1x or 2x | `private_kenpo` link |
| Private MMA 1x or 2x | `private_mma` link |
| Any camp program | `camp` link |
| Birthday parties, workshops | `other_services` link |

## What Gets Sent to Square

Your Square checkout will receive these URL parameters for pre-filling:

- ✅ **Customer Name**: `prefill_buyer_name=John Doe`
- ✅ **Email**: `prefill_buyer_email=john@email.com`
- ✅ **Phone**: `prefill_buyer_phone=555-123-4567`
- ✅ **Program Reference**: `program=kenpo`
- ✅ **Student Count**: `student_count=2`
- ✅ **Days Per Week**: `days_per_week=3`
- ✅ **Uniform Details**: `uniforms_needed=Johnny:child,Jane:adult`

## What Gets Saved to Google Sheets

Complete registration data including:

- ✅ **Timestamp & Date**
- ✅ **All customer contact info**
- ✅ **Student details & ages**
- ✅ **Program selection & pricing**
- ✅ **Medical info & emergency contacts**
- ✅ **Uniform requirements**
- ✅ **Waiver signatures**
- ✅ **Which Square link was used**

## Testing Steps

1. **Replace the 8 Square links** with your actual URLs
2. **Update Google Sheets config** with your script URL
3. **Test each program type**:
   - Try Kenpo group classes
   - Try MMA group classes
   - Try private lessons
   - Try camp registration
4. **Verify data flows**:
   - Check Google Sheets gets the form data
   - Check Square checkout has pre-filled customer info
   - Check correct link is selected for each program

## Quick Copy-Paste Template

```typescript
// Just copy your 8 Square links and paste here:
const SQUARE_SUBSCRIPTION_LINKS = {
    'kenpo': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_KENPO_ID',
    'mma': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_MMA_ID', 
    'combo': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_COMBO_ID',
    'asc': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_ASC_ID',
    'private_kenpo': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_PRIVATE_KENPO_ID',
    'private_mma': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_PRIVATE_MMA_ID',
    'camp': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_CAMP_ID',
    'other_services': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/YOUR_OTHER_ID'
};
```

That's it! Once you paste your links, the system will automatically route customers to the right subscription and save all their form data.