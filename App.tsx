
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { translations } from './constants/translations';
import { Language, Theme } from './types';
import Header from './components/Header';
import TuitionCalculator from './components/TuitionCalculator';
import PricingGuide from './components/PricingGuide';
import RegistrationForm from './components/RegistrationForm';
import CampRegistrationForm from './components/CampRegistrationForm';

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
    
    const handleProceedToReg = useCallback((studentCount: number) => {
        setNumStudents(studentCount);
        setShowRegForm(true);
        setShowCampRegForm(false);
        setTimeout(() => {
            registrationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }, []);
    
    const handleProceedToCampReg = useCallback((studentCount: number) => {
        setCampStudentCount(studentCount);
        setShowCampRegForm(true);
        setShowRegForm(false);
        setTimeout(() => {
            campRegistrationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }, []);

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
                        <RegistrationForm t={t} studentCount={numStudents} />
                    </div>
                )}
                
                {showCampRegForm && (
                     <div ref={campRegistrationFormRef}>
                        <CampRegistrationForm t={t} studentCount={campStudentCount} />
                    </div>
                )}
            </main>
        </>
    );
};

export default App;
