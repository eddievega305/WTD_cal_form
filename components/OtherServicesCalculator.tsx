
import React, { useState, useEffect, useCallback } from 'react';
import { TFunction } from '../types';
import { OTHER_SERVICES_PRICING } from '../constants/pricing';

interface OtherServicesCalculatorProps {
    t: TFunction;
}

const OtherServicesCalculator: React.FC<OtherServicesCalculatorProps> = ({ t }) => {
    const [service, setService] = useState('');
    const [students, setStudents] = useState(1);
    const [totalPrice, setTotalPrice] = useState(0);

    const calculatePrice = useCallback(() => {
        if (!service) return 0;
        const pricePerStudent = OTHER_SERVICES_PRICING[service].price;
        return pricePerStudent * students;
    }, [service, students]);

    useEffect(() => {
        setTotalPrice(calculatePrice());
    }, [service, students, calculatePrice]);
    
    const canShowPrice = totalPrice > 0;

    return (
        <div role="tabpanel" className="space-y-12">
            <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2 pb-3 border-b-2 border-gray-300 dark:border-gray-700">{t('other_services_calc_title')}</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4 mb-6">{t('other_services_calc_desc')}</p>

            <div className="bg-stone-50 dark:bg-gray-800/50 rounded-xl p-6 md:p-8 shadow-md">
                <div className="mb-10">
                    <label htmlFor="service-select" className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('select_service_label')}</label>
                    <select id="service-select" value={service} onChange={e => setService(e.target.value)} className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-base bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition">
                        <option value="">{t('select_service_option')}</option>
                        {Object.keys(OTHER_SERVICES_PRICING).map(key => (
                           <option key={key} value={key}>{t(`service_${key}` as any)}</option>
                        ))}
                    </select>
                </div>

                <div className="mb-10">
                    <label htmlFor="service-students-slider" className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('how_many_students_label')}</label>
                    <div className="flex items-center gap-6">
                        <input type="range" id="service-students-slider" min="1" max="10" value={students} onChange={e => setStudents(Number(e.target.value))} className="w-full h-2.5 bg-gray-300 dark:bg-gray-600 rounded-full appearance-none cursor-pointer accent-brand-yellow"/>
                        <span className="font-montserrat font-semibold text-lg text-gray-800 dark:text-gray-200 min-w-[120px] text-center">{t('student_count', {count: students})}</span>
                    </div>
                </div>
                
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${canShowPrice ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="bg-white dark:bg-gray-700 p-6 md:p-8 rounded-xl mt-8 border-l-8 border-brand-yellow">
                        <div className="flex justify-between items-center flex-wrap gap-4">
                            <span className="text-gray-800 dark:text-gray-200 font-semibold text-xl font-montserrat">{t('est_total_label')}</span>
                            <span className="text-gray-900 dark:text-white font-bold text-3xl md:text-4xl font-montserrat">${totalPrice.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div>
                <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6 pb-3 border-b-2 border-gray-300 dark:border-gray-700">{t('reg_uniform_addons_title')}</h2>
                <div className="bg-white dark:bg-gray-800/50 rounded-lg shadow-md p-6 space-y-4">
                    <p className="dark:text-gray-300"><strong>{t('reg_fee_required')}</strong> {t('reg_fee_desc_addons')}</p>
                    <div>
                        <h3 className="font-semibold font-montserrat mb-2 dark:text-gray-200">{t('team_uniform_addons_title')}</h3>
                        <ul className="list-disc list-inside ml-4 space-y-1 dark:text-gray-400">
                            <li>{t('tournament_team_uniform')}: $80</li>
                            <li>{t('mma_team_uniform')}: $50</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OtherServicesCalculator;
