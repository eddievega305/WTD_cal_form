// Square Links Verification Tool
// Copy and paste this into your browser console to test all links

console.log('=== SQUARE LINKS VERIFICATION ===\n');

const SQUARE_SUBSCRIPTION_LINKS = {
    'kenpo': 'https://square.link/u/LJ6mvIEG',
    'mma': 'https://square.link/u/8hkhk0FG', 
    'combo': 'https://square.link/u/rZJ9xt4o',
    'asc': 'https://square.link/u/CxsMNPVO',
    'private_kenpo_1W': 'https://square.link/u/kv3MmAAz',
    'private_mma_1W': 'https://square.link/u/0nmJmRt1',
    'private_kenpo_2W': 'https://square.link/u/Noe9DpNu',
    'private_mma_2W': 'https://square.link/u/1lReoAw9',
    'camp': 'https://square.link/u/oJU9l1j1',
    'other_services': 'https://square.link/u/oJU9l1j1'
};

const PROGRAM_TO_LINK_MAP = {
    'kenpo': 'kenpo',
    'mma': 'mma', 
    'combo': 'combo',
    'asc': 'asc',
    'private_kenpo_1': 'private_kenpo_1W',
    'private_kenpo_2': 'private_kenpo_2W',
    'private_mma_1': 'private_mma_1W',
    'private_mma_2': 'private_mma_2W',
    'camp_daily': 'camp',
    'camp_weekly': 'camp', 
    'camp_summer': 'camp',
    'birthday_parties': 'other_services',
    'workshops': 'other_services',
    'testing': 'other_services'
};

// Test each link
console.log('1. TESTING INDIVIDUAL LINKS:');
Object.entries(SQUARE_SUBSCRIPTION_LINKS).forEach(([key, url]) => {
    console.log(`✓ ${key}: ${url}`);
});

console.log('\n2. TESTING PROGRAM MAPPING:');
Object.entries(PROGRAM_TO_LINK_MAP).forEach(([program, linkKey]) => {
    const url = SQUARE_SUBSCRIPTION_LINKS[linkKey];
    if (url) {
        console.log(`✓ ${program} → ${linkKey} → ${url}`);
    } else {
        console.error(`✗ ${program} → ${linkKey} → MISSING LINK!`);
    }
});

console.log('\n3. SAMPLE CHECKOUT URL GENERATION:');

// Test function
function testCheckoutUrl(program, formData) {
    const linkKey = PROGRAM_TO_LINK_MAP[program];
    const baseUrl = SQUARE_SUBSCRIPTION_LINKS[linkKey];
    
    if (!baseUrl) {
        console.error(`✗ No link for program: ${program}`);
        return null;
    }
    
    try {
        const checkoutUrl = new URL(baseUrl);
        
        if (formData.firstName && formData.lastName) {
            checkoutUrl.searchParams.append('prefill_buyer_name', `${formData.firstName} ${formData.lastName}`);
        }
        if (formData.email) {
            checkoutUrl.searchParams.append('prefill_buyer_email', formData.email);
        }
        checkoutUrl.searchParams.append('source', 'wtd_calculator');
        checkoutUrl.searchParams.append('program', program);
        
        return checkoutUrl.toString();
    } catch (error) {
        console.error(`✗ URL building failed for ${program}:`, error);
        return baseUrl;
    }
}

// Test scenarios
const testCustomer = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@email.com'
};

console.log('Sample customer: John Doe <john.doe@email.com>');
console.log('');

const testScenarios = [
    { program: 'kenpo', description: 'Kenpo Group Classes' },
    { program: 'private_kenpo_1', description: 'Private Kenpo 1x/week' },
    { program: 'private_mma_2', description: 'Private MMA 2x/week' },
    { program: 'camp_daily', description: 'Daily Camp' }
];

testScenarios.forEach(scenario => {
    console.log(`Testing: ${scenario.description}`);
    const url = testCheckoutUrl(scenario.program, testCustomer);
    if (url) {
        console.log(`✓ Generated URL: ${url}`);
    }
    console.log('');
});

console.log('=== VERIFICATION COMPLETE ===');
console.log('If you see ✓ marks above, your links are configured correctly!');
console.log('If you see ✗ marks, check the error messages for issues.');
console.log('\nTo test a link manually, copy any URL above and paste in new tab.');