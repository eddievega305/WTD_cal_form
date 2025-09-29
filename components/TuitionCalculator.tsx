
import React, { useState, useEffect, useCallback } from 'react';
import { TFunction } from '../types';
import { PRICING_DATA } from '../constants/pricing';

interface TuitionCalculatorProps {
    t: TFunction;
    onProceed: (studentCount: number) => void;
    isFormVisible: boolean;
}

const TuitionCalculator: React.FC<TuitionCalculatorProps> = ({ t, onProceed, isFormVisible }) => {
    const [program, setProgram] = useState('');
    const [days, setDays] = useState<string | null>(null);
    const [students, setStudents] = useState(1);
    const [totalPrice, setTotalPrice] = useState(0);

    const calculatePrice = useCallback(() => {
        if (!program) return 0;
        const programData = PRICING_DATA[program];
        if (programData.type === 'private') {
            return (programData.basePrice || 0) + ((programData.additionalStudentPrice || 0) * (students - 1));
        } else {
            if (!days || !programData.prices) return 0;
            return (programData.prices[days] || 0) * students;
        }
    }, [program, days, students]);
    
    useEffect(() => {
        setTotalPrice(calculatePrice());
    }, [program, days, students, calculatePrice]);
    
    const handleProgramChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newProgram = e.target.value;
        setProgram(newProgram);
        const programData = PRICING_DATA[newProgram];
        setDays((programData && programData.type === 'private') ? (newProgram.endsWith('_1') ? '1' : '2') : null);
    };

    const isProgramSelected = !!program;
    const programData = isProgramSelected ? PRICING_DATA[program] : null;
    const isPrivateProgram = isProgramSelected && programData?.type === 'private';
    const canShowPrice = totalPrice > 0 && (isPrivateProgram || days);

    const dayOptions = ['1', '2', '3', '4', 'unlimited'];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 md:p-12 shadow-lg mb-12">
            <h2 className="font-montserrat text-center text-3xl md:text-4xl font-bold text-primary-red mb-4">{t('tuition_quote_title')}</h2>
            <p className="text-center text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10">{t('tuition_quote_desc')}</p>

            <div className="mb-10">
                <label htmlFor="program-select" className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('program_type_label')}</label>
                <select id="program-select" value={program} onChange={handleProgramChange} className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-base bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition">
                    <option value="">{t('select_program_option')}</option>
                    {Object.keys(PRICING_DATA).map(key => (
                        <option key={key} value={key}>{t(`program_${key}` as any)}</option>
                    ))}
                </select>
            </div>
            
            <div className={`mb-10 ${isProgramSelected ? '' : 'hidden'}`}>
                <label className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('days_per_week_label')}</label>
                <div className="flex flex-wrap gap-3">
                    {dayOptions.map(day => {
                        const isActive = day === days;
                        const isDisabled = isPrivateProgram;
                        const activeClasses = 'bg-gray-800 dark:bg-brand-yellow text-white dark:text-gray-900 border-gray-900 dark:border-brand-yellow transform -translate-y-0.5 shadow-lg';
                        const inactiveClasses = 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:border-brand-yellow hover:text-yellow-600 dark:hover:border-brand-yellow';
                        const disabledClasses = 'bg-gray-200 dark:bg-gray-700/50 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-700 cursor-not-allowed';

                        return (
                            <button key={day} onClick={() => setDays(day)} disabled={isDisabled} className={`day-btn flex-grow py-4 px-2 rounded-lg font-montserrat text-base font-semibold text-gray-800 dark:text-gray-200 cursor-pointer transition-all duration-300 border-2 ${isActive ? activeClasses : ''} ${!isActive && !isDisabled ? inactiveClasses : ''} ${isDisabled ? disabledClasses : ''}`}>
                                {t(`day_${day}` as any)}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mb-10">
                <label htmlFor="students-slider" className="block font-montserrat font-semibold text-gray-800 dark:text-gray-200 mb-4 text-lg">{t('how_many_students_label')}</label>
                <div className="flex items-center gap-6">
                    <input type="range" id="students-slider" min="1" max="6" value={students} onChange={e => setStudents(Number(e.target.value))} className="w-full h-2.5 bg-gray-300 dark:bg-gray-600 rounded-full appearance-none cursor-pointer accent-brand-yellow"/>
                    <span className="font-montserrat font-semibold text-lg text-gray-800 dark:text-gray-200 min-w-[120px] text-center">{t('student_count', { count: students })}</span>
                </div>
            </div>

            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${canShowPrice ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="bg-gray-50 dark:bg-gray-700/50 p-6 md:p-8 rounded-xl mt-8 border-l-8 border-brand-yellow">
                    <div className="flex justify-between items-center flex-wrap gap-4">
                        <span className="text-gray-800 dark:text-gray-200 font-semibold text-xl font-montserrat">{t('est_monthly_tuition_label')}</span>
                        <span className="text-gray-900 dark:text-white font-bold text-3xl md:text-4xl font-montserrat">${totalPrice.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div className={`mt-8 text-center ${canShowPrice && !isFormVisible ? '' : 'hidden'}`}>
                <button onClick={() => onProceed(students)} className="bg-primary-red text-white font-bold py-4 px-12 rounded-lg text-lg hover:bg-red-800 transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                    {t('proceed_to_reg_btn')}
                </button>
            </div>
        </div>
    );
};

export default TuitionCalculator;
