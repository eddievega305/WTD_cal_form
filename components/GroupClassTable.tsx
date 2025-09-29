
import React from 'react';
import { TFunction, Language } from '../types';
import { PRICING_DATA } from '../constants/pricing';
import { translations } from '../constants/translations';

interface GroupClassTableProps {
    t: TFunction;
    language: Language;
}

const GroupClassTable: React.FC<GroupClassTableProps> = ({ t, language }) => {
    const groupPrograms = ['asc', 'kenpo', 'mma', 'combo'];
    const days = ['1', '2', '3', '4', 'unlimited'];
    
    return (
        <div role="tabpanel">
            <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2 pb-3 border-b-2 border-gray-300 dark:border-gray-700">{t('group_class_title')}</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4 mb-6">{t('price_per_student_monthly')}</p>
            <div className="mt-4 mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-brand-yellow dark:border-yellow-500/30 rounded-r-lg">
                <h4 className="font-montserrat font-semibold text-gray-800 dark:text-yellow-300">{t('reg_uniform_fee_title')}</h4>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{t('reg_uniform_fee_desc')}</p>
            </div>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
                 <table className="w-full text-left min-w-[800px]">
                    <thead className="bg-gray-700 text-white font-montserrat">
                        <tr>
                            <th className="p-4 rounded-tl-lg">{t('table_header_plan')}</th>
                            {days.map(day => <th key={day} className="p-4 text-center">{t(`day_${day}` as any)}/Week</th>)}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {groupPrograms.map(key => {
                            const program = PRICING_DATA[key];
                            return (
                                <tr key={key} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="p-4 font-semibold">{translations[language][`program_${key}` as any]}</td>
                                    {days.map(day => (
                                        <td key={day} className="p-4 text-center">
                                            {program.prices && program.prices[day] ? `$${program.prices[day].toFixed(2)}` : '-'}
                                        </td>
                                    ))}
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default GroupClassTable;
