// Square Subscription Links Database
// Generated via Comet Browser automation

const SQUARE_SUBSCRIPTION_LINKS = {
    // Group Classes - Kenpo
    'kenpo_1day_1student_no_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/abcd1234',
    'kenpo_1day_1student_child_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/abcd1235',
    'kenpo_1day_1student_adult_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/abcd1236',
    'kenpo_1day_2students_no_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/abcd1237',
    'kenpo_1day_2students_child_uniforms': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/abcd1238',
    'kenpo_1day_2students_mixed_uniforms': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/abcd1239',
    // ... continue for all combinations
    
    // Group Classes - MMA
    'mma_1day_1student_no_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/efgh1234',
    'mma_1day_1student_child_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/efgh1235',
    // ... continue for all combinations
    
    // Private Classes
    'private_kenpo_1x_1student_no_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/ijkl1234',
    'private_kenpo_1x_1student_child_uniform': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/ijkl1235',
    // ... continue for all combinations
    
    // Camps
    'camp_daily_member_1camper': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/mnop1234',
    'camp_daily_member_2campers': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/mnop1235',
    // ... continue for all combinations
};

// Link selection function
export const getSquareCheckoutLink = (planData: any, formData: any) => {
    // Build the key based on customer selections
    let linkKey = '';
    
    if (planData.type === 'group') {
        // Example: 'kenpo_3days_2students_child_uniforms'
        linkKey = `${planData.program}_${planData.days}day_${planData.studentCount}student`;
        
        // Add uniform specification
        if (formData.uniformsNeeded) {
            const uniformTypes = formData.students.map(s => s.type).sort();
            if (uniformTypes.every(t => t === 'child')) {
                linkKey += '_child_uniforms';
            } else if (uniformTypes.every(t => t === 'adult')) {
                linkKey += '_adult_uniforms';
            } else {
                linkKey += '_mixed_uniforms';
            }
        } else {
            linkKey += '_no_uniform';
        }
    } else if (planData.type === 'private') {
        // Example: 'private_kenpo_2x_1student_adult_uniform'
        const frequency = planData.program.includes('_2') ? '2x' : '1x';
        linkKey = `private_${planData.program.replace('_1', '').replace('_2', '')}_${frequency}_${planData.studentCount}student`;
        
        if (formData.uniformsNeeded) {
            linkKey += formData.students[0].type === 'adult' ? '_adult_uniform' : '_child_uniform';
        } else {
            linkKey += '_no_uniform';
        }
    } else if (planData.type === 'camp') {
        // Example: 'camp_weekly_member_3campers'
        linkKey = `camp_${planData.duration}_${planData.membershipType}_${planData.studentCount}camper`;
        if (planData.studentCount > 1) linkKey += 's';
    }
    
    // Return the pre-generated link
    const checkoutLink = SQUARE_SUBSCRIPTION_LINKS[linkKey];
    
    if (!checkoutLink) {
        console.error('No checkout link found for:', linkKey);
        console.log('Available keys:', Object.keys(SQUARE_SUBSCRIPTION_LINKS));
        return null;
    }
    
    // Optionally append customer data as URL parameters for pre-filling
    const url = new URL(checkoutLink);
    if (formData.firstName && formData.lastName) {
        url.searchParams.append('prefill_buyer_name', `${formData.firstName} ${formData.lastName}`);
    }
    if (formData.email) {
        url.searchParams.append('prefill_buyer_email', formData.email);
    }
    
    return url.toString();
};

// Helper function to generate all possible combinations for Comet Browser automation
export const generateAllCombinations = () => {
    const programs = ['kenpo', 'mma', 'combo', 'asc'];
    const days = ['1day', '2days', '3days', '4days', 'unlimited'];
    const studentCounts = [1, 2, 3, 4]; // Adjust based on your max
    const uniformOptions = ['no_uniform', 'child_uniform', 'adult_uniform', 'child_uniforms', 'adult_uniforms', 'mixed_uniforms'];
    
    const combinations = [];
    
    // Generate group class combinations
    programs.forEach(program => {
        days.forEach(day => {
            studentCounts.forEach(count => {
                uniformOptions.forEach(uniform => {
                    // Skip invalid combinations
                    if (count === 1 && uniform.includes('uniforms')) return;
                    if (count > 1 && uniform.endsWith('_uniform') && !uniform.includes('uniforms')) return;
                    
                    combinations.push(`${program}_${day}_${count}student${count > 1 ? 's' : ''}_${uniform}`);
                });
            });
        });
    });
    
    // Generate private class combinations
    ['kenpo', 'mma'].forEach(program => {
        ['1x', '2x'].forEach(frequency => {
            [1, 2].forEach(count => {
                ['no_uniform', 'child_uniform', 'adult_uniform'].forEach(uniform => {
                    combinations.push(`private_${program}_${frequency}_${count}student${count > 1 ? 's' : ''}_${uniform}`);
                });
            });
        });
    });
    
    // Generate camp combinations
    ['daily', 'weekly', 'summer'].forEach(duration => {
        ['member', 'non_member'].forEach(membership => {
            [1, 2, 3, 4, 5].forEach(count => {
                combinations.push(`camp_${duration}_${membership}_${count}camper${count > 1 ? 's' : ''}`);
            });
        });
    });
    
    return combinations;
};

// Export list for Comet Browser automation script
console.log('Total combinations needed:', generateAllCombinations().length);
console.log('Combinations:', generateAllCombinations());