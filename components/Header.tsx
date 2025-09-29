
import React from 'react';
import { TFunction, Theme, Language } from '../types';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';

interface HeaderProps {
    theme: Theme;
    setTheme: React.Dispatch<React.SetStateAction<Theme>>;
    language: Language;
    setLanguage: React.Dispatch<React.SetStateAction<Language>>;
    t: TFunction;
}

const Header: React.FC<HeaderProps> = ({ theme, setTheme, language, setLanguage, t }) => {
    return (
        <header className="bg-gradient-to-r from-brand-black to-gray-800 text-white p-8 border-b-4 border-brand-yellow mb-8 shadow-2xl relative">
            <div className="text-center">
                <h1 className="font-montserrat text-4xl md:text-5xl font-bold mb-2 text-brand-yellow">White Tiger & Dragon Martial Arts</h1>
                <p className="text-lg md:text-xl text-gray-300 font-light">{t('header_subtitle')}</p>
            </div>
            <div className="absolute top-4 right-4 flex flex-col items-end space-y-2">
                <LanguageSwitcher language={language} setLanguage={setLanguage} />
                <ThemeToggle theme={theme} setTheme={setTheme} />
            </div>
        </header>
    );
};

export default Header;
