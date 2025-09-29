import React, { useState, useEffect, useCallback, useRef } from 'react';
import { translations } from './constants/translations';
import { Language, Theme } from './types';
import Header from './components/Header';
import TuitionCalculator from './components/TuitionCalculator';
import PricingGuide from './components/PricingGuide';
import RegistrationForm from './components/RegistrationForm';
import CampRegistrationForm from './components/CampRegistrationForm';

// Square API Configuration
const SQUARE_CONFIG = {
    applicationId: 'YOUR_SQUARE_APP_ID',
    accessToken: 'YOUR_SQUARE_ACCESS_TOKEN', // Sandbox or Production
    merchantId: 'YOUR_SQUARE_MERCHANT_ID',
    environment: 'sandbox', // or 'production'
    baseApiUrl: 'https://connect.squareupsandbox.com', // or https://connect.squareup.com for production
};

// Base subscription plans - we'll modify these dynamically
const BASE_SUBSCRIPTION_PLANS = {
    'kenpo': {
        name: 'Kenpo & Traditional Weapons',
        basePrice: 150, // 1 day base price
        priceMultipliers: {
            '1': 1.0,
            '2': 1.6,
            '3': 2.0,
            '4': 2.3,
            'unlimited': 2.5
        }
    },
    'mma': {
        name: 'MMA/BJJ/Kickboxing',
        basePrice: 150,
        priceMultipliers: {
            '1': 1.0,
            '2': 1.6,
            '3': 2.0,
            '4': 2.3,
            'unlimited': 2.5
        }
    },
    'combo': {
        name: 'Kenpo + MMA Combo',
        basePrice: 200,
        priceMultipliers: {
            '1': 1.0,
            '2': 1.6,
            '3': 2.0,
            '4': 2.3,
            'unlimited': 2.5
        }
    },
    'asc': {
        name: 'After-School Care',
        basePrice: 120,
        priceMultipliers: {
            '1': 1.0,
            '2': 1.6,
            '3': 2.0,
            '4': 2.3,
            'unlimited': 2.5
        }
    }
};

// Uniform pricing
const UNIFORM_PRICES = {
    child: 4999, // $49.99 in cents
    adult: 5999  // $59.99 in cents
};

// Google Sheets configuration
const GOOGLE_SHEETS_CONFIG = {
    scriptUrl: 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec',
    sheetId: 'YOUR_GOOGLE_SHEET_ID'
};

const App: React.FC = () => {
    const [theme, setTheme] = useState<Theme>(() => {
        const savedTheme = localStorage.getItem('theme');
        return (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches))
            ? 'dark'
            : 'light';
    });

    const [language, setLanguage] = useState<Language>(() => {
        const savedLang = localStorage.getItem('language');
        return (savedLang === 'es' || savedLang === 'en') ? savedLang : 'en';
    });
    
    const [numStudents, setNumStudents] = useState(1);
    const [showRegForm, setShowRegForm] = useState(false);
    const [showCampRegForm, setShowCampRegForm] = useState(false);
    const [campStudentCount, setCampStudentCount] = useState(1);
    const [selectedPlan, setSelectedPlan] = useState<any>(null);
    const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);

    const registrationFormRef = useRef<HTMLElement>(null);
    const campRegistrationFormRef = useRef<HTMLElement>(null);
    
    const t = useCallback((key: keyof typeof translations.en) => {
        return translations[language][key] || translations.en[key];
    }, [language]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    // Auto-resize for Wix iframe
    useEffect(() => {
        const updateHeight = () => {
            if (window.WixEmbed) {
                window.WixEmbed.updateHeight();
            }
        };
        
        const observer = new MutationObserver(updateHeight);
        observer.observe(document.body, { 
            childList: true, 
            subtree: true, 
            attributes: true 
        });
        
        setTimeout(updateHeight, 100);
        
        return () => observer.disconnect();
    }, [showRegForm, showCampRegForm]);

    // Create custom subscription plan via Square API
    const createCustomSubscriptionPlan = async (planData: any, formData: any) => {
        try {
            const basePlan = BASE_SUBSCRIPTION_PLANS[planData.program];
            const basePrice = basePlan.basePrice * basePlan.priceMultipliers[planData.days];
            
            // Calculate total subscription price
            let subscriptionPrice = basePrice * 100; // Convert to cents
            
            // Add extra student fees
            const extraStudents = planData.studentCount - 1;
            if (extraStudents > 0) {
                subscriptionPrice += (basePrice * 0.5 * extraStudents * 100); // 50% discount for additional students
            }

            // Prepare catalog items for the subscription
            const catalogItems = [];

            // Main subscription item
            const subscriptionItem = {
                type: 'SUBSCRIPTION_PLAN',
                id: `#subscription_${Date.now()}`,
                subscription_plan_data: {
                    name: `${basePlan.name} - ${planData.days} day(s)/week`,
                    phases: [
                        {
                            cadence: 'MONTHLY',
                            periods: undefined, // Ongoing subscription
                            recurring_price_money: {
                                amount: subscriptionPrice,
                                currency: 'USD'
                            }
                        }
                    ]
                }
            };
            catalogItems.push(subscriptionItem);

            // Add uniform items if needed
            const uniformItems = [];
            if (formData.uniformsNeeded && formData.students) {
                formData.students.forEach((student: any, index: number) => {
                    if (student.needsUniform) {
                        const uniformPrice = student.type === 'adult' ? UNIFORM_PRICES.adult : UNIFORM_PRICES.child;
                        const uniformItem = {
                            type: 'ITEM',
                            id: `#uniform_${student.type}_${index}_${Date.now()}`,
                            item_data: {
                                name: `${student.type === 'adult' ? 'Adult' : 'Child'} Martial Arts Uniform - ${student.firstName}`,
                                description: `Uniform for ${student.firstName} ${student.lastName}`,
                                base_price_money: {
                                    amount: uniformPrice,
                                    currency: 'USD'
                                }
                            }
                        };
                        catalogItems.push(uniformItem);
                        uniformItems.push(uniformItem.id);
                    }
                });
            }

            // Create catalog objects
            const catalogResponse = await fetch(`${SQUARE_CONFIG.baseApiUrl}/v2/catalog/batch-upsert`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${SQUARE_CONFIG.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    batches: [
                        {
                            objects: catalogItems
                        }
                    ]
                })
            });

            if (!catalogResponse.ok) {
                throw new Error('Failed to create catalog items');
            }

            const catalogResult = await catalogResponse.json();
            const createdSubscriptionId = catalogResult.objects?.find((obj: any) => obj.type === 'SUBSCRIPTION_PLAN')?.id;

            if (!createdSubscriptionId) {
                throw new Error('Failed to get subscription plan ID');
            }

            // Create checkout request
            const checkoutRequest = {
                ask_for_shipping_address: false,
                accepted_payment_methods: {
                    apple_pay: false,
                    google_pay: false
                },
                checkout_options: {
                    allow_tipping: false,
                    custom_fields: [
                        {
                            title: 'Program',
                            value: basePlan.name
                        },
                        {
                            title: 'Schedule',
                            value: `${planData.days} day(s) per week`
                        },
                        {
                            title: 'Students',
                            value: formData.students?.map((s: any) => `${s.firstName} ${s.lastName}`).join(', ') || ''
                        }
                    ]
                },
                pre_populated_data: {
                    buyer_email: formData.email,
                    buyer_phone_number: formData.phone,
                    buyer_address: {
                        first_name: formData.firstName,
                        last_name: formData.lastName
                    }
                },
                order: {
                    location_id: SQUARE_CONFIG.merchantId,
                    line_items: [
                        // Subscription line item
                        {
                            catalog_object_id: createdSubscriptionId,
                            quantity: '1'
                        },
                        // Uniform line items
                        ...uniformItems.map((uniformId: string) => ({
                            catalog_object_id: uniformId,
                            quantity: '1'
                        }))
                    ]
                }
            };

            // Create checkout
            const checkoutResponse = await fetch(`${SQUARE_CONFIG.baseApiUrl}/v2/online-checkout/payment-links`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${SQUARE_CONFIG.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(checkoutRequest)
            });

            if (!checkoutResponse.ok) {
                const errorData = await checkoutResponse.json();
                console.error('Checkout creation failed:', errorData);
                throw new Error('Failed to create checkout');
            }

            const checkoutResult = await checkoutResponse.json();
            return {
                checkoutUrl: checkoutResult.payment_link.url,
                subscriptionId: createdSubscriptionId,
                orderData: checkoutRequest
            };

        } catch (error) {
            console.error('Error creating custom subscription:', error);
            throw error;
        }
    };

    const handleProceedToReg = useCallback((studentCount: number, planData?: any) => {
        setNumStudents(studentCount);
        setSelectedPlan(planData);
        setShowRegForm(true);
        setShowCampRegForm(false);
        setTimeout(() => {
            registrationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (window.WixEmbed) {
                window.WixEmbed.updateHeight();
            }
        }, 100);
    }, []);
    
    const handleProceedToCampReg = useCallback((studentCount: number, planData?: any) => {
        setCampStudentCount(studentCount);
        setSelectedPlan(planData);
        setShowCampRegForm(true);
        setShowRegForm(false);
        setTimeout(() => {
            campRegistrationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (window.WixEmbed) {
                window.WixEmbed.updateHeight();
            }
        }, 100);
    }, []);

    // Send form data to Google Sheets
    const sendToGoogleSheets = async (formData: any) => {
        try {
            const response = await fetch(GOOGLE_SHEETS_CONFIG.scriptUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'addRegistration',
                    data: {
                        ...formData,
                        timestamp: new Date().toISOString(),
                        selectedPlan: selectedPlan,
                        language: language
                    }
                })
            });
            
            console.log('Data sent to Google Sheets successfully');
            return true;
        } catch (error) {
            console.error('Error sending to Google Sheets:', error);
            return false;
        }
    };

    // Handle form submission and create custom checkout
    const handleFormSubmit = async (formData: any, planType: 'membership' | 'camp') => {
        if (!selectedPlan) {
            alert('No plan selected. Please try again.');
            return;
        }

        setIsProcessingCheckout(true);

        try {
            // Send to Google Sheets first
            const sheetsSuccess = await sendToGoogleSheets(formData);
            
            if (!sheetsSuccess) {
                console.warn('Google Sheets save failed, but continuing with checkout...');
            }

            // Create custom subscription plan and checkout
            const checkoutData = await createCustomSubscriptionPlan(selectedPlan, formData);
            
            console.log('Custom checkout created:', checkoutData);

            // Redirect to Square checkout
            if (window.WixEmbed) {
                // If embedded in Wix, send message to parent
                window.WixEmbed.goToSquare({
                    checkoutUrl: checkoutData.checkoutUrl,
                    subscriptionId: checkoutData.subscriptionId,
                    customerData: formData,
                    planDetails: selectedPlan
                });
            } else {
                // Direct navigation for testing
                window.open(checkoutData.checkoutUrl, '_blank');
            }
            
            // Show success message
            alert(t('redirecting_to_payment') || 'Creating your custom subscription... Redirecting to payment!');

        } catch (error) {
            console.error('Form submission error:', error);
            alert(t('checkout_creation_error') || 'There was an error creating your checkout. Please try again or contact support.');
        } finally {
            setIsProcessingCheckout(false);
        }
    };

    return (
        <>
            <Header
                theme={theme}
                setTheme={setTheme}
                language={language}
                setLanguage={setLanguage}
                t={t}
            />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
                <TuitionCalculator
                    t={t}
                    onProceed={handleProceedToReg}
                    isFormVisible={showRegForm}
                />
                <PricingGuide 
                    t={t}
                    language={language}
                    onProceedToCampReg={handleProceedToCampReg}
                    isCampFormVisible={showCampRegForm}
                />
                
                {showRegForm && (
                    <div ref={registrationFormRef}>
                        <RegistrationForm 
                            t={t} 
                            studentCount={numStudents}
                            onSubmit={(formData) => handleFormSubmit(formData, 'membership')}
                            selectedPlan={selectedPlan}
                            isProcessing={isProcessingCheckout}
                        />
                    </div>
                )}
                
                {showCampRegForm && (
                     <div ref={campRegistrationFormRef}>
                        <CampRegistrationForm 
                            t={t} 
                            studentCount={campStudentCount}
                            onSubmit={(formData) => handleFormSubmit(formData, 'camp')}
                            selectedPlan={selectedPlan}
                            isProcessing={isProcessingCheckout}
                        />
                    </div>
                )}

                {isProcessingCheckout && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl">
                            <div className="flex items-center space-x-3">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                <span className="text-lg font-medium">
                                    {t('creating_checkout') || 'Creating your personalized checkout...'}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </>
    );
};

export default App;