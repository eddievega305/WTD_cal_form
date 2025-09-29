# Comet Browser Automation Guide for Square Links

This guide explains how to use Comet Browser to automatically generate all Square subscription checkout links for the WTD Cal app.

## Overview

Instead of building dynamic URLs, we'll have Comet Browser create every possible subscription combination and collect all the checkout links. This approach is more reliable and eliminates API complexity.

## Estimated Combinations

Based on your pricing structure:

### Group Classes:
- **4 programs** (Kenpo, MMA, Combo, ASC)
- **5 day options** (1, 2, 3, 4, unlimited days)
- **4 student counts** (1, 2, 3, 4 students)
- **6 uniform combinations** (none, child, adult, children, adults, mixed)

**Group Total: ~480 combinations**

### Private Classes:
- **2 programs** (Kenpo, MMA)  
- **2 frequencies** (1x, 2x per week)
- **2 student counts** (1, 2 students)
- **3 uniform options** (none, child, adult)

**Private Total: ~24 combinations**

### Camps:
- **3 durations** (daily, weekly, summer)
- **2 membership types** (member, non-member)
- **5 camper counts** (1, 2, 3, 4, 5 campers)

**Camp Total: ~30 combinations**

## **Grand Total: ~534 subscription links needed**

## Comet Browser Automation Steps

### Step 1: Setup Square Services Structure

First, organize your Square Dashboard with this naming convention:

```
Group Classes:
- Kenpo 1 Day (1 Student, No Uniform)
- Kenpo 1 Day (1 Student, Child Uniform) 
- Kenpo 1 Day (1 Student, Adult Uniform)
- Kenpo 1 Day (2 Students, No Uniforms)
- Kenpo 1 Day (2 Students, Child Uniforms)
- Kenpo 1 Day (2 Students, Adult Uniforms)
- Kenpo 1 Day (2 Students, Mixed Uniforms)
... continue pattern for all days and programs
```

### Step 2: Comet Browser Script

Create a Comet Browser automation that:

1. **Logs into Square Dashboard**
2. **Navigates to each subscription service**
3. **Copies the checkout link**
4. **Maps link to standardized key**
5. **Exports as JSON/CSV**

### Step 3: Export Format

The automation should generate output like:

```json
{
    "kenpo_1day_1student_no_uniform": "https://checkout.square.site/merchant/MLV0XXXX/buy/abcd1234",
    "kenpo_1day_1student_child_uniform": "https://checkout.square.site/merchant/MLV0XXXX/buy/abcd1235",
    "kenpo_1day_1student_adult_uniform": "https://checkout.square.site/merchant/MLV0XXXX/buy/abcd1236",
    "kenpo_1day_2students_no_uniform": "https://checkout.square.site/merchant/MLV0XXXX/buy/abcd1237",
    "mma_2days_1student_child_uniform": "https://checkout.square.site/merchant/MLV0XXXX/buy/efgh1234",
    "private_kenpo_1x_1student_no_uniform": "https://checkout.square.site/merchant/MLV0XXXX/buy/ijkl1234",
    "camp_weekly_member_3campers": "https://checkout.square.site/merchant/MLV0XXXX/buy/mnop1234"
}
```

### Step 4: Integration

Once you have all the links, we'll:

1. **Replace the SQUARE_SUBSCRIPTION_LINKS object** with your real data
2. **Test the link selection logic**
3. **Deploy the updated app**

## Naming Convention Reference

The key format for each link should follow this pattern:

### Group Classes:
`{program}_{days}_{studentCount}student(s)_{uniformType}`

Examples:
- `kenpo_3days_1student_child_uniform`
- `mma_unlimited_2students_mixed_uniforms`
- `combo_2days_1student_no_uniform`

### Private Classes:
`private_{program}_{frequency}_{studentCount}student(s)_{uniformType}`

Examples:
- `private_kenpo_2x_1student_adult_uniform`
- `private_mma_1x_2students_no_uniform`

### Camps:
`camp_{duration}_{membershipType}_{camperCount}camper(s)`

Examples:
- `camp_weekly_member_2campers`
- `camp_daily_non_member_1camper`

## Benefits of This Approach

✅ **Reliability**: Direct Square links, no API failures
✅ **Speed**: Instant checkout redirect
✅ **Flexibility**: Can use any Square features
✅ **Maintenance**: Easy to update individual links
✅ **Testing**: Each link can be verified before deployment
✅ **Scalability**: Easy to add new combinations

## Next Steps

1. **Run the combination generator** to see full list
2. **Set up your Square services** with clear naming
3. **Create Comet Browser automation** to collect links
4. **Export the link database**
5. **Integrate with the WTD Cal app**

Would you like me to help you set up the Comet Browser automation script, or do you want to start creating the Square services first?