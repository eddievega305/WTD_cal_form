
import React, { useState } from 'react';
import { TFunction } from '../types';

interface WaiversProps {
    t: TFunction;
    idPrefix: string;
}

const WaiverItem: React.FC<{ id: string, labelKey: any, descKey: any, t: TFunction }> = ({ id, labelKey, descKey, t }) => (
    <div className="relative flex gap-x-3">
        <div className="flex h-6 items-center">
            <input id={id} type="checkbox" className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-brand-yellow focus:ring-brand-yellow" />
        </div>
        <div className="text-sm leading-6">
            <label htmlFor={id} className="font-medium text-gray-900 dark:text-gray-300">{t(labelKey)}</label>
            <p className="text-gray-500 dark:text-gray-400">{t(descKey)}</p>
        </div>
    </div>
);

const Waivers: React.FC<WaiversProps> = ({ t, idPrefix }) => {
    const [allSelected, setAllSelected] = useState(false);
    
    const waiverData = [
        { id: 'liability', labelKey: 'waiver_liability_label', descKey: 'waiver_liability_desc' },
        { id: 'medical', labelKey: 'waiver_medical_label', descKey: 'waiver_medical_desc' },
        { id: 'photo', labelKey: 'waiver_photo_label', descKey: 'waiver_photo_desc' },
        { id: 'pickup', labelKey: 'waiver_pickup_label', descKey: 'waiver_pickup_desc' },
        { id: 'payment', labelKey: 'waiver_payment_label', descKey: 'waiver_payment_desc' },
        { id: 'cancellation', labelKey: 'waiver_cancellation_label', descKey: 'waiver_cancellation_desc' },
        { id: 'holiday', labelKey: 'waiver_holiday_label', descKey: 'waiver_holiday_desc' },
        { id: 'rules', labelKey: 'waiver_rules_label', descKey: 'waiver_rules_desc' },
    ];

    const handleMasterCheckboxChange = (checked: boolean) => {
        setAllSelected(checked);
        // Update all individual waiver checkboxes
        waiverData.forEach(waiver => {
            const checkbox = document.getElementById(`${idPrefix}waiver-${waiver.id}`) as HTMLInputElement;
            if (checkbox) {
                checkbox.checked = checked;
            }
        });
    };
    
    return (
        <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
            <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('waivers_agreements_title')}</h3>
            
            {/* Master Checkbox */}
            <div className="mb-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                <div className="relative flex gap-x-3">
                    <div className="flex h-6 items-center">
                        <input 
                            id={`${idPrefix}master-waiver`} 
                            type="checkbox" 
                            checked={allSelected}
                            onChange={(e) => handleMasterCheckboxChange(e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500" 
                        />
                    </div>
                    <div className="text-sm leading-6">
                        <label htmlFor={`${idPrefix}master-waiver`} className="font-semibold text-blue-900 dark:text-blue-200">{t('master_waiver_label')}</label>
                        <p className="text-blue-700 dark:text-blue-300">{t('master_waiver_desc')}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {waiverData.map(item => (
                    <WaiverItem key={item.id} id={`${idPrefix}waiver-${item.id}`} labelKey={item.labelKey} descKey={item.descKey} t={t} />
                ))}
            </div>
        </div>
    );
};

export default Waivers;
