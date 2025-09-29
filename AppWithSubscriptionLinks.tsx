import React, { useState, useEffect, useCallback, useRef } from 'react';
import { translations } from './constants/translations';
import { Language, Theme } from './types';
import Header from './components/Header';
import TuitionCalculator from './components/TuitionCalculator';
import PricingGuide from './components/PricingGuide';
import RegistrationForm from './components/RegistrationForm';
import CampRegistrationForm from './components/CampRegistrationForm';

// Your 8 Square Subscription Links - Replace with your actual URLs
const SQUARE_SUBSCRIPTION_LINKS = {
    // Group Classes
    'kenpo': 'https://square.link/u/LJ6mvIEG',
    'mma': 'https://square.link/u/8hkhk0FG', 
    'combo': 'https://square.link/u/rZJ9xt4o',
    'asc': 'https://square.link/u/CxsMNPVO',
    
    // Private Classes  
    'private_kenpo_1W': 'https://square.link/u/kv3MmAAz',
    'private_mma_1W': 'https://square.link/u/0nmJmRt1',
    'private_kenpo_2W': 'https://square.link/u/Noe9DpNu',
    'private_mma_2W': 'https://square.link/u/1lReoAw9',
    
    // Camps & Other Services
    'camp': 'https://square.link/u/oJU9l1j1',
    'other_services': 'https://square.link/u/oJU9l1j1' // Using camp link for now - update if you have separate other services link
};

// Program mapping - maps calculator selections to your Square links
const PROGRAM_TO_LINK_MAP = {
    // Group classes
    'kenpo': 'kenpo',
    'mma': 'mma', 
    'combo': 'combo',
    'asc': 'asc',
    
    // Private lessons - Updated to match your 1W/2W format
    'private_kenpo_1': 'private_kenpo_1W',
    'private_kenpo_2': 'private_kenpo_2W',
    'private_mma_1': 'private_mma_1W',
    'private_mma_2': 'private_mma_2W',
    
    // Camps
    'camp_daily': 'camp',
    'camp_weekly': 'camp', 
    'camp_summer': 'camp',
    
    // Other services
    'birthday_parties': 'other_services',
    'workshops': 'other_services',
    'testing': 'other_services'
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
    const [isProcessing, setIsProcessing] = useState(false);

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

    // Select the correct Square subscription link based on plan selection
    const getSquareCheckoutLink = (planData: any, formData: any) => {
        // Get base link from program selection
        const linkKey = PROGRAM_TO_LINK_MAP[planData.program];
        const baseUrl = SQUARE_SUBSCRIPTION_LINKS[linkKey];
        
        if (!baseUrl) {
            console.error('No Square link found for program:', planData.program);
            console.log('Available programs:', Object.keys(PROGRAM_TO_LINK_MAP));
            return null;
        }

        // Build URL with customer data for pre-filling
        try {
            const checkoutUrl = new URL(baseUrl);
            
            // Add customer information as URL parameters for Square pre-filling
            if (formData.firstName && formData.lastName) {
                checkoutUrl.searchParams.append('prefill_buyer_name', `${formData.firstName} ${formData.lastName}`);
            }
            
            if (formData.email) {
                checkoutUrl.searchParams.append('prefill_buyer_email', formData.email);
            }
            
            if (formData.phone) {
                checkoutUrl.searchParams.append('prefill_buyer_phone', formData.phone);
            }

            // Add plan details as reference data
            checkoutUrl.searchParams.append('source', 'wtd_calculator');
            checkoutUrl.searchParams.append('program', planData.program);
            checkoutUrl.searchParams.append('student_count', planData.studentCount?.toString() || '1');
            
            // Add days/frequency info if available
            if (planData.days) {
                checkoutUrl.searchParams.append('days_per_week', planData.days);
            }
            if (planData.duration) {
                checkoutUrl.searchParams.append('camp_duration', planData.duration);
            }
            
            // Add uniform information
            if (formData.uniformsNeeded) {
                const uniformDetails = formData.students?.map((student: any, index: number) => {
                    if (student.needsUniform) {
                        return `${student.firstName}:${student.type}`;
                    }
                    return null;
                }).filter(Boolean).join(',');
                
                if (uniformDetails) {
                    checkoutUrl.searchParams.append('uniforms_needed', uniformDetails);
                }
            }
            
            return checkoutUrl.toString();
            
        } catch (error) {
            console.error('Error building checkout URL:', error);
            return baseUrl; // Fallback to base URL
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

    // Send registration data to Google Sheets
    const sendToGoogleSheets = async (formData: any, planType: 'membership' | 'camp') => {
        try {
            const registrationData = {
                // Timestamp
                timestamp: new Date().toISOString(),
                submissionDate: new Date().toLocaleDateString(),
                submissionTime: new Date().toLocaleTimeString(),
                
                // Plan Details
                planType: planType,
                program: selectedPlan?.program || 'unknown',
                programName: selectedPlan?.programName || '',
                days: selectedPlan?.days || '',
                duration: selectedPlan?.duration || '',
                studentCount: selectedPlan?.studentCount || 1,
                totalPrice: selectedPlan?.totalPrice || 0,
                
                // Primary Contact
                firstName: formData.firstName || '',
                lastName: formData.lastName || '', 
                email: formData.email || '',
                phone: formData.phone || '',
                address: formData.address || '',
                city: formData.city || '',
                state: formData.state || '',
                zipCode: formData.zipCode || '',
                
                // Students Information
                studentsData: JSON.stringify(formData.students || []),
                uniformsNeeded: formData.uniformsNeeded || false,
                
                // Emergency Contacts
                emergencyContact1: formData.emergencyContact1 || '',
                emergencyPhone1: formData.emergencyPhone1 || '',
                emergencyContact2: formData.emergencyContact2 || '',
                emergencyPhone2: formData.emergencyPhone2 || '',
                
                // Medical Information
                medicalInfo: formData.medicalInfo || '',
                allergies: formData.allergies || '',
                medications: formData.medications || '',
                
                // Additional Information  
                hearAboutUs: formData.hearAboutUs || '',
                specialRequests: formData.specialRequests || '',
                language: language,
                
                // Square Information
                squareLink: SQUARE_SUBSCRIPTION_LINKS[PROGRAM_TO_LINK_MAP[selectedPlan?.program]] || '',
                
                // Waivers & Agreements
                waiverSigned: formData.waiverSigned || false,
                photoConsent: formData.photoConsent || false
            };

            console.log('Sending to Google Sheets:', registrationData);

            const response = await fetch(GOOGLE_SHEETS_CONFIG.scriptUrl, {
                method: 'POST',
                mode: 'no-cors', // Required for Google Apps Script
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'addRegistration',
                    data: registrationData
                })
            });
            
            console.log('Google Sheets response sent successfully');
            return true;
            
        } catch (error) {
            console.error('Error sending to Google Sheets:', error);
            return false;
        }
    };

    // Handle form submission and redirect to Square checkout
    const handleFormSubmit = async (formData: any, planType: 'membership' | 'camp') => {
        if (!selectedPlan) {
            alert('No plan selected. Please refresh and try again.');
            return;
        }

        setIsProcessing(true);

        try {
            // 1. Send registration data to Google Sheets
            console.log('Saving registration data...');
            const sheetsSuccess = await sendToGoogleSheets(formData, planType);
            
            if (!sheetsSuccess) {
                console.warn('Google Sheets save may have failed, but continuing with checkout...');
            }

            // 2. Get the appropriate Square checkout link
            console.log('Building Square checkout URL...');
            const checkoutUrl = getSquareCheckoutLink(selectedPlan, formData);
            
            if (!checkoutUrl) {
                throw new Error('Could not generate checkout URL');
            }

            console.log('Checkout URL generated:', checkoutUrl);

            // 3. Prepare data for Wix parent or direct redirect
            const checkoutData = {
                checkoutUrl: checkoutUrl,
                customerData: formData,
                planDetails: selectedPlan,
                registrationData: {
                    program: selectedPlan.program,
                    studentCount: selectedPlan.studentCount,
                    totalPrice: selectedPlan.totalPrice,
                    uniformsNeeded: formData.uniformsNeeded
                }
            };

            // 4. Redirect to Square checkout
            if (window.WixEmbed) {
                // If embedded in Wix, send message to parent window
                console.log('Sending checkout data to Wix parent...');
                window.WixEmbed.goToSquare(checkoutData);
                
                // Also show success message in iframe
                alert(t('form_submitted_successfully') || 'Registration submitted! Redirecting to secure checkout...');
                
            } else {
                // Direct navigation for testing outside Wix
                console.log('Opening Square checkout in new window...');
                window.open(checkoutUrl, '_blank');
                
                // Show success message
                alert(t('form_submitted_successfully') || 'Registration submitted! Check the new window for checkout.');
            }

        } catch (error) {
            console.error('Form submission error:', error);
            alert(t('form_submission_error') || 'There was an error processing your registration. Please try again or contact us directly.');
            
        } finally {
            setIsProcessing(false);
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
                            isProcessing={isProcessing}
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
                            isProcessing={isProcessing}
                        />
                    </div>
                )}

                {isProcessing && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl">
                            <div className="flex items-center space-x-3">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                <span className="text-lg font-medium">
                                    {t('processing_registration') || 'Processing registration...'}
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