import React, { useState, useEffect, useCallback, useRef } from 'react';
import { translations } from './constants/translations';
import { Language, Theme } from './types';
import Header from './components/Header';
import TuitionCalculator from './components/TuitionCalculator';
import PricingGuide from './components/PricingGuide';
import RegistrationForm from './components/RegistrationForm';
import CampRegistrationForm from './components/CampRegistrationForm';

// Your 8 Square Subscription Links
// Replace these with your actual Square checkout URLs
const SQUARE_SUBSCRIPTION_LINKS = {
    // Group Classes
    'kenpo': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/KENPO_LINK_ID',
    'mma': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/MMA_LINK_ID', 
    'combo': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/COMBO_LINK_ID',
    'asc': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/ASC_LINK_ID',
    
    // Private Classes  
    'private_kenpo': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/PRIVATE_KENPO_LINK_ID',
    'private_mma': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/PRIVATE_MMA_LINK_ID',
    
    // Camps
    'camp': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/CAMP_LINK_ID',
    
    // Other Services  
    'other_services': 'https://checkout.square.site/merchant/YOUR_MERCHANT/buy/OTHER_SERVICES_LINK_ID'
};

// Program mapping to link keys
const PROGRAM_TO_LINK_MAP = {
    'kenpo': {
        serviceId: 'your-kenpo-base-service-id',
        name: 'Kenpo & Traditional Weapons',
        type: 'subscription',
        hasUniformOption: true,
        variables: {
            'days_per_week': {
                '1': 'kenpo_days_1_variation_id',
                '2': 'kenpo_days_2_variation_id',
                '3': 'kenpo_days_3_variation_id',
                '4': 'kenpo_days_4_variation_id',
                'unlimited': 'kenpo_unlimited_variation_id'
            }
        },
        modifiers: {
            'extra_student': 'kenpo_extra_student_modifier_id',
            'uniform_child': 'kenpo_uniform_child_modifier_id',
            'uniform_adult': 'kenpo_uniform_adult_modifier_id'
        }
    },
    'mma': {
        serviceId: 'your-mma-base-service-id',
        name: 'MMA/BJJ/Kickboxing',
        type: 'subscription',
        hasUniformOption: true,
        variables: {
            'days_per_week': {
                '1': 'mma_days_1_variation_id',
                '2': 'mma_days_2_variation_id',
                '3': 'mma_days_3_variation_id',
                '4': 'mma_days_4_variation_id',
                'unlimited': 'mma_unlimited_variation_id'
            }
        },
        modifiers: {
            'extra_student': 'mma_extra_student_modifier_id',
            'uniform_child': 'mma_uniform_child_modifier_id',
            'uniform_adult': 'mma_uniform_adult_modifier_id'
        }
    },
    'combo': {
        serviceId: 'your-combo-base-service-id',
        name: 'Kenpo + MMA Combo',
        type: 'subscription',
        hasUniformOption: true,
        variables: {
            'days_per_week': {
                '1': 'combo_days_1_variation_id',
                '2': 'combo_days_2_variation_id',
                '3': 'combo_days_3_variation_id',
                '4': 'combo_days_4_variation_id',
                'unlimited': 'combo_unlimited_variation_id'
            }
        },
        modifiers: {
            'extra_student': 'combo_extra_student_modifier_id',
            'uniform_child': 'combo_uniform_child_modifier_id',
            'uniform_adult': 'combo_uniform_adult_modifier_id'
        }
    },
    // Private Classes - Base services with frequency variables
    'private_kenpo': {
        serviceId: 'your-private-kenpo-service-id',
        name: 'Private Kenpo Lessons',
        type: 'subscription',
        hasUniformOption: true,
        variables: {
            'frequency': {
                '1': 'private_kenpo_1x_variation_id',
                '2': 'private_kenpo_2x_variation_id'
            }
        },
        modifiers: {
            'extra_student': 'private_kenpo_extra_student_modifier_id',
            'uniform_child': 'private_kenpo_uniform_child_modifier_id',
            'uniform_adult': 'private_kenpo_uniform_adult_modifier_id'
        }
    },
    'private_mma': {
        serviceId: 'your-private-mma-service-id',
        name: 'Private MMA Lessons',
        type: 'subscription',
        hasUniformOption: true,
        variables: {
            'frequency': {
                '1': 'private_mma_1x_variation_id',
                '2': 'private_mma_2x_variation_id'
            }
        },
        modifiers: {
            'extra_student': 'private_mma_extra_student_modifier_id',
            'uniform_child': 'private_mma_uniform_child_modifier_id',
            'uniform_adult': 'private_mma_uniform_adult_modifier_id'
        }
    },
    // Camp Programs
    'camp': {
        serviceId: 'your-camp-base-service-id',
        name: 'Martial Arts Camps',
        type: 'one_time',
        hasUniformOption: false,
        variables: {
            'duration_membership': {
                'daily_member': 'camp_daily_member_variation_id',
                'daily_non_member': 'camp_daily_non_member_variation_id',
                'weekly_member': 'camp_weekly_member_variation_id',
                'weekly_non_member': 'camp_weekly_non_member_variation_id',
                'summer_member': 'camp_summer_member_variation_id',
                'summer_non_member': 'camp_summer_non_member_variation_id'
            }
        },
        modifiers: {
            'extra_camper': 'camp_extra_camper_modifier_id'
        }
    }
};

// Uniform items as separate Square items
const SQUARE_UNIFORM_ITEMS = {
    'child_uniform': 'your-child-uniform-item-id',
    'adult_uniform': 'your-adult-uniform-item-id'
};

// Square configuration
const SQUARE_CONFIG = {
    merchantId: 'YOUR_SQUARE_MERCHANT_ID',
    baseCheckoutUrl: 'https://checkout.square.site/merchant'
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
    
    // Build Square checkout URL with dynamic variables and modifiers
    const buildSquareCheckoutUrl = (planData: any, formData: any) => {
        const service = SQUARE_SERVICES[planData.program];
        if (!service) {
            console.error('Service not found:', planData.program);
            return null;
        }

        let checkoutUrl = `${SQUARE_CONFIG.baseCheckoutUrl}/${SQUARE_CONFIG.merchantId}/checkout/${service.serviceId}`;
        
        const params = new URLSearchParams();

        // Add variation based on program type
        if (planData.type === 'group' && service.variables.days_per_week) {
            const variationId = service.variables.days_per_week[planData.days];
            if (variationId) {
                params.append('variation', variationId);
            }
        } else if (planData.type === 'private' && service.variables.frequency) {
            const frequency = planData.program.includes('_1') ? '1' : '2';
            const variationId = service.variables.frequency[frequency];
            if (variationId) {
                params.append('variation', variationId);
            }
        } else if (planData.type === 'camp' && service.variables.duration_membership) {
            const campKey = `${planData.duration}_${planData.membershipType}`;
            const variationId = service.variables.duration_membership[campKey];
            if (variationId) {
                params.append('variation', variationId);
            }
        }

        // Add modifiers for extra students
        const extraStudents = planData.studentCount - 1;
        if (extraStudents > 0 && service.modifiers.extra_student) {
            for (let i = 0; i < extraStudents; i++) {
                params.append('modifier', service.modifiers.extra_student);
            }
        }

        // Add uniform modifiers if uniforms are needed
        if (formData.uniformsNeeded && service.hasUniformOption) {
            formData.students?.forEach((student: any) => {
                if (student.needsUniform) {
                    const uniformModifier = student.type === 'adult' 
                        ? service.modifiers.uniform_adult    // Adult uniform: $59.99 one-time
                        : service.modifiers.uniform_child;   // Child uniform: $49.99 one-time
                    
                    if (uniformModifier) {
                        params.append('modifier', uniformModifier);
                    }
                }
            });
        }

        // Add customer information
        if (formData.firstName && formData.lastName) {
            params.append('prefill_buyer_name', `${formData.firstName} ${formData.lastName}`);
        }
        if (formData.email) {
            params.append('prefill_buyer_email', formData.email);
        }

        // Add any additional metadata
        params.append('source', 'wix_website');
        params.append('program', planData.program);
        
        // Append parameters to URL
        if (params.toString()) {
            checkoutUrl += '?' + params.toString();
        }

        return checkoutUrl;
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
                        language: language,
                        squareServiceId: SQUARE_SERVICES[selectedPlan?.program]?.serviceId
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

    // Navigate to Square subscription with dynamic URL building
    const navigateToSquare = (formData: any) => {
        if (!selectedPlan) {
            console.error('No plan selected');
            return;
        }

        const checkoutUrl = buildSquareCheckoutUrl(selectedPlan, formData);
        
        if (!checkoutUrl) {
            console.error('Failed to build checkout URL');
            alert('Error: Could not create payment link. Please try again.');
            return;
        }

        const squareData = {
            checkoutUrl,
            serviceId: SQUARE_SERVICES[selectedPlan.program]?.serviceId,
            customerData: formData,
            planDetails: selectedPlan
        };

        console.log('Square checkout data:', squareData);

        // If embedded in Wix, send message to parent
        if (window.WixEmbed) {
            window.WixEmbed.goToSquare(squareData);
        } else {
            // Direct navigation for testing
            window.open(checkoutUrl, '_blank');
        }
    };

    // Handle form submission (both registration types)
    const handleFormSubmit = async (formData: any, planType: 'membership' | 'camp') => {
        try {
            // Send to Google Sheets
            const sheetsSuccess = await sendToGoogleSheets(formData);
            
            if (sheetsSuccess) {
                // If embedded in Wix, send data to parent
                if (window.WixEmbed) {
                    window.WixEmbed.sendFormData(formData, planType);
                }
                
                // Navigate to Square
                navigateToSquare(formData);
                
                // Show success message
                alert(t('form_submitted_successfully') || 'Form submitted successfully! Redirecting to payment...');
            } else {
                throw new Error('Failed to save data');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            alert(t('form_submission_error') || 'There was an error submitting your form. Please try again.');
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
                        />
                    </div>
                )}
            </main>
        </>
    );
};

export default App;