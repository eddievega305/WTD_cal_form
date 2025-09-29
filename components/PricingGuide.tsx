
import React, { useState } from 'react';
import { TFunction, Language } from '../types';
import CampCalculator from './CampCalculator';
import OtherServicesCalculator from './OtherServicesCalculator';
import GroupClassTable from './GroupClassTable';
import PrivateClassTable from './PrivateClassTable';

type Tab = 'group' | 'private' | 'camp' | 'other';

interface PricingGuideProps {
    t: TFunction;
    language: Language;
    onProceedToCampReg: (studentCount: number) => void;
    isCampFormVisible: boolean;
}

const PricingGuide: React.FC<PricingGuideProps> = ({ t, language, onProceedToCampReg, isCampFormVisible }) => {
    const [activeTab, setActiveTab] = useState<Tab>('group');

    const TabButton: React.FC<{ tabId: Tab, labelKey: any }> = ({ tabId, labelKey }) => {
        const isActive = activeTab === tabId;
        const activeClasses = 'border-brand-yellow text-primary-red';
        const inactiveClasses = 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500';

        return (
            <button
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tabId)}
                className={`whitespace-nowrap py-4 px-3 border-b-2 font-montserrat font-semibold text-lg ${isActive ? activeClasses : inactiveClasses}`}
            >
                {t(labelKey)}
            </button>
        );
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 md:p-12 shadow-lg mt-12">
            <div className="mb-8 border-b border-gray-300 dark:border-gray-700">
                <nav className="-mb-px flex flex-wrap" aria-label="Tabs">
                    <TabButton tabId="group" labelKey="tab_group_classes" />
                    <TabButton tabId="private" labelKey="tab_private_classes" />
                    <TabButton tabId="camp" labelKey="tab_karate_camp" />
                    <TabButton tabId="other" labelKey="tab_other_services" />
                </nav>
            </div>

            <div>
                {activeTab === 'group' && <GroupClassTable t={t} language={language}/>}
                {activeTab === 'private' && <PrivateClassTable t={t} />}
                {activeTab === 'camp' && <CampCalculator t={t} onProceed={onProceedToCampReg} isFormVisible={isCampFormVisible} />}
                {activeTab === 'other' && <OtherServicesCalculator t={t} />}
            </div>
        </div>
    );
};

export default PricingGuide;
