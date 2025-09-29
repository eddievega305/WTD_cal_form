
import React from 'react';
import { Language } from '../types';

interface LanguageSwitcherProps {
    language: Language;
    setLanguage: React.Dispatch<React.SetStateAction<Language>>;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ language, setLanguage }) => {
    const commonBtnClasses = "px-3 py-1 rounded-full transition-colors";
    const activeBtnClasses = "bg-white text-gray-800";
    const inactiveBtnClasses = "text-white hover:bg-white/20";
    
    return (
        <div className="flex items-center text-sm font-semibold text-white bg-gray-600/50 rounded-full p-1">
            <button
                onClick={() => setLanguage('en')}
                className={`${commonBtnClasses} ${language === 'en' ? activeBtnClasses : inactiveBtnClasses}`}
            >
                EN
            </button>
            <button
                onClick={() => setLanguage('es')}
                className={`${commonBtnClasses} ${language === 'es' ? activeBtnClasses : inactiveBtnClasses}`}
            >
                ES
            </button>
        </div>
    );
};

export default LanguageSwitcher;
