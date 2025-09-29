
import React from 'react';
import { TFunction } from '../types';
import { PRICING_DATA } from '../constants/pricing';

interface PrivateClassTableProps {
    t: TFunction;
}

const PrivateClassTable: React.FC<PrivateClassTableProps> = ({ t }) => {
    const privatePrograms = ['private_mma_1', 'private_kenpo_1', 'private_mma_2', 'private_kenpo_2'];
    
    return (
        <div role="tabpanel" className="space-y-12">
            <div>
                <h2 className="font-montserrat text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2 pb-3 border-b-2 border-gray-300 dark:border-gray-700">{t('private_class_title')}</h2>
                <p className="text-gray-600 dark:text-gray-400 mt-4 mb-6">{t('private_class_desc')}</p>
                 <div className="mt-4 mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-brand-yellow dark:border-yellow-500/30 rounded-r-lg">
                    <h4 className="font-montserrat font-semibold text-gray-800 dark:text-yellow-300">{t('reg_uniform_fee_title')}</h4>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{t('reg_uniform_fee_desc')}</p>
                </div>
                <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <table className="w-full text-left">
                        <thead className="bg-gray-700 text-white font-montserrat">
                            <tr>
                                <th className="p-4 rounded-tl-lg">{t('table_header_plan')}</th>
                                <th className="p-4">{t('table_header_base_price')}</th>
                                <th className="p-4 rounded-tr-lg">{t('table_header_addl_student_price')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                             {privatePrograms.map(key => {
                                 const program = PRICING_DATA[key];
                                 return (
                                    <tr key={key} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="p-4 font-semibold">{t(`${key.replace('private_', 'private_')}_name_table` as any)}</td>
                                        <td className="p-4">${program.basePrice} / month</td>
                                        <td className="p-4">${program.additionalStudentPrice} / month</td>
                                    </tr>
                                 );
                             })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PrivateClassTable;
