import React, { useState, useEffect, useCallback, useRef } from 'react';
import { translations } from './constants/translations';
import { Language, Theme } from './types';
import Header from './components/Header';
import TuitionCalculator from './components/TuitionCalculator';
import PricingGuide from './components/PricingGuide';
import RegistrationForm from './components/RegistrationForm';
import CampRegistrationForm from './components/CampRegistrationForm';

// Square plan mapping - you'll need to replace these with your actual Square plan IDs
const SQUARE_PLANS = {
    // Group Classes
    'asc': {
        '1': 'asc-1-plan-id',
        '2': 'asc-2-plan-id', 
        '3': 'asc-3-plan-id',
        '4': 'asc-4-plan-id',
        'unlimited': 'asc-unlimited-plan-id'
    },
    'kenpo': {
        '1': 'kenpo-1-plan-id',
        '2': 'kenpo-2-plan-id',
        '3': 'kenpo-3-plan-id', 
        '4': 'kenpo-4-plan-id',
        'unlimited': 'kenpo-unlimited-plan-id'
    },
    'mma': {
        '1': 'mma-1-plan-id',
        '2': 'mma-2-plan-id',
        '3': 'mma-3-plan-id',
        '4': 'mma-4-plan-id', 
        'unlimited': 'mma-unlimited-plan-id'
    },
    'combo': {
        '1': 'combo-1-plan-id',
        '2': 'combo-2-plan-id',
        '3': 'combo-3-plan-id',
        '4': 'combo-4-plan-id',
        'unlimited': 'combo-unlimited-plan-id'
    },
    // Private Classes  
    'private_kenpo_1': 'private-kenpo-1-plan-id',
    'private_mma_1': 'private-mma-1-plan-id',
    'private_kenpo_2': 'private-kenpo-2-plan-id',
    'private_mma_2': 'private-mma-2-plan-id',
    // Camps
    'camp_daily_member': 'camp-daily-member-plan-id',
    'camp_daily_non_member': 'camp-daily-non-member-plan-id',
    'camp_weekly_member': 'camp-weekly-member-plan-id',
    'camp_weekly_non_member': 'camp-weekly-non-member-plan-id',
    'camp_summer_member': 'camp-summer-member-plan-id',
    'camp_summer_non_member': 'camp-summer-non-member-plan-id'
};

// Google Sheets configuration
const GOOGLE_SHEETS_CONFIG = {
    // You'll need to replace this with your Google Apps Script Web App URL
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
        
        // Update height when content changes
        const observer = new MutationObserver(updateHeight);
        observer.observe(document.body, { 
            childList: true, 
            subtree: true, 
            attributes: true 
        });
        
        // Initial height update
        setTimeout(updateHeight, 100);
        
        return () => observer.disconnect();
    }, [showRegForm, showCampRegForm]);
    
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

    // Navigate to Square subscription
    const navigateToSquare = (formData: any) => {
        let squarePlanId = null;
        
        if (selectedPlan) {
            if (selectedPlan.type === 'group') {
                squarePlanId = SQUARE_PLANS[selectedPlan.program]?.[selectedPlan.days];
            } else if (selectedPlan.type === 'private') {
                squarePlanId = SQUARE_PLANS[selectedPlan.program];
            } else if (selectedPlan.type === 'camp') {
                const campKey = `camp_${selectedPlan.duration}_${selectedPlan.membershipType}`;
                squarePlanId = SQUARE_PLANS[campKey];
            }
        }

        const squareData = {
            planId: squarePlanId,
            customerData: formData,
            planDetails: selectedPlan
        };

        // If embedded in Wix, send message to parent
        if (window.WixEmbed) {
            window.WixEmbed.goToSquare(squareData);
        } else {
            // Direct navigation for testing
            const squareUrl = `https://checkout.square.site/merchant/YOUR_MERCHANT_ID/checkout/${squarePlanId}`;
            window.open(squareUrl, '_blank');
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