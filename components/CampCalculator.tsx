
import React, { useState, useEffect, useCallback } from 'react';
import { TFunction } from '../types';
import { CAMP_PRICING } from '../constants/pricing';

interface CampCalculatorProps {
    t: TFunction;
    onProceed: (studentCount: number) => void;
    isFormVisible: boolean;
}

const CampCalculator: React.FC<CampCalculatorProps> = ({ t, onProceed, isFormVisible }) => {
    const [duration, setDuration] = useState('');
    const [status, setStatus] = useState<'member' | 'non-member'>('member');
    const [students, setStudents] = useState(1);
    const [totalPrice, setTotalPrice] = useState(0);

    const calculatePrice = useCallback(() => {
        if (!duration) return 0;
        const pricePerStudent = CAMP_PRICING[duration][status];
        return pricePerStudent * students;
    }, [duration, status, students]);
    
    useEffect(() => {
        setTotalPrice(calculatePrice());
    }, [duration, status, students, calculatePrice]);

    const canShowPrice = totalPrice > 0;

    return (
        <div role="tabpanel" className="space-y-12">
            <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2 pb-3 border-b-2 border-gray-300 dark:border-gray-700">{t('camp_calc_title')}</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4 mb-6">{t('camp_calc_desc')}</p>
            
            <div className="bg-stone-50 dark:bg-gray-800/50 rounded-xl p-6 md:p-8 shadow-md">
                <div className="mb-10">
                    <label htmlFor="camp-duration-select" className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('camp_duration_label')}</label>
                    <select id="camp-duration-select" value={duration} onChange={e => setDuration(e.target.value)} className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-base bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition">
                        <option value="">{t('select_duration_option')}</option>
                        <option value="daily">{t('duration_daily')}</option>
                        <option value="weekly">{t('duration_weekly')}</option>
                        <option value="summer">{t('duration_summer')}</option>
                    </select>
                </div>
                
                <div className="mb-10">
                    <label className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('student_status_label')}</label>
                     <div className="flex items-center gap-x-6">
                        <label className="flex items-center"><input type="radio" name="camp-student-status" value="member" checked={status === 'member'} onChange={() => setStatus('member')} className="mr-2 h-4 w-4 accent-brand-yellow" />{t('current_member')}</label>
                        <label className="flex items-center"><input type="radio" name="camp-student-status" value="non-member" checked={status === 'non-member'} onChange={() => setStatus('non-member')} className="mr-2 h-4 w-4 accent-brand-yellow" />{t('non_member')}</label>
                    </div>
                </div>

                <div className="mb-10">
                    <label htmlFor="camp-students-slider" className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('how_many_students_label')}</label>
                    <div className="flex items-center gap-6">
                        <input type="range" id="camp-students-slider" min="1" max="6" value={students} onChange={e => setStudents(Number(e.target.value))} className="w-full h-2.5 bg-gray-300 dark:bg-gray-600 rounded-full appearance-none cursor-pointer accent-brand-yellow"/>
                        <span className="font-montserrat font-semibold text-lg text-gray-800 dark:text-gray-200 min-w-[120px] text-center">{t('student_count', { count: students })}</span>
                    </div>
                </div>

                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${canShowPrice ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="bg-white dark:bg-gray-700 p-6 md:p-8 rounded-xl mt-8 border-l-8 border-brand-yellow">
                        <div className="flex justify-between items-center flex-wrap gap-4">
                            <span className="text-gray-800 dark:text-gray-200 font-semibold text-xl font-montserrat">{t('est_camp_total_label')}</span>
                            <span className="text-gray-900 dark:text-white font-bold text-3xl md:text-4xl font-montserrat">${totalPrice.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className={`mt-8 text-center ${canShowPrice && !isFormVisible ? '' : 'hidden'}`}>
                    <button onClick={() => onProceed(students)} className="bg-primary-red text-white font-bold py-4 px-12 rounded-lg text-lg hover:bg-red-800 transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                        {t('proceed_to_camp_reg_btn')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CampCalculator;
