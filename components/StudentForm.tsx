
import React from 'react';
import { TFunction } from '../types';

interface StudentFormProps {
    index: number;
    t: TFunction;
    idPrefix?: string;
    type: 'child' | 'adult';
    onTypeChange: (index: number, type: 'child' | 'adult') => void;
    showStudentTypeToggle?: boolean;
    showUniformFields: boolean;
    onBirthdateChange?: (value: string) => void;
    showBusPickup?: boolean;
    onCopyParentInfo?: (studentIndex: number) => void;
}

const StudentForm: React.FC<StudentFormProps> = ({ 
    index, 
    t, 
    idPrefix = '', 
    type,
    onTypeChange,
    showStudentTypeToggle = true,
    showUniformFields,
    onBirthdateChange,
    showBusPickup = false,
    onCopyParentInfo
}) => {
    const i = index;
    const isChild = type === 'child';
    const adultSizeOptions = ['Adult S', 'Adult M', 'Adult L', 'Adult XL'];
    const childSizeOptions = ['Youth XS', 'Youth S', 'Youth M', 'Youth L', 'Youth XL'];
    
    const commonBtnClasses = "student-type-btn text-sm font-semibold py-2 px-4 rounded-lg border-2 transition-all duration-200";
    const activeBtnClasses = "active bg-gray-800 dark:bg-brand-yellow text-white dark:text-gray-900 border-gray-900 dark:border-brand-yellow transform -translate-y-0.5 shadow-md";
    const inactiveBtnClasses = "bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600";

    return (
        <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200">{t('student_form_title', {count: i+1})}</h3>
                <div className="flex gap-2 items-center">
                    {showStudentTypeToggle && (
                        <div className="flex gap-2">
                            <button type="button" onClick={() => onTypeChange(i, 'child')} className={`${commonBtnClasses} ${isChild ? activeBtnClasses : inactiveBtnClasses}`}>{t('child')}</button>
                            <button type="button" onClick={() => onTypeChange(i, 'adult')} className={`${commonBtnClasses} ${!isChild ? activeBtnClasses : inactiveBtnClasses}`}>{t('adult')}</button>
                        </div>
                    )}
                    {/* Copy Parent Info Button - only show for adults and if callback is provided */}
                    {!isChild && onCopyParentInfo && (
                        <button 
                            type="button" 
                            onClick={() => onCopyParentInfo(i)}
                            className="ml-4 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors duration-200 border border-blue-300 dark:border-blue-700"
                            title={t('copy_parent_info_desc')}
                        >
                            📋 {t('copy_parent_info_btn')}
                        </button>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <InputField label={t('student_name_label')} id={`${idPrefix}student-${i}-name`} />
                <InputField label={t('student_nickname_label')} id={`${idPrefix}student-${i}-nickname`} />
                <InputField label={t('student_birthdate_label')} id={`${idPrefix}student-${i}-birthdate`} type="date" onChange={onBirthdateChange} />
                <InputField label={t('student_age_label')} id={`${idPrefix}student-${i}-age`} type="number" />
                
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">{t('student_gender_label')}</label>
                    <div className="mt-2 flex items-center gap-x-6">
                        <label className="flex items-center"><input type="radio" name={`${idPrefix}student-${i}-gender`} value="male" className="mr-2 h-4 w-4 accent-brand-yellow"/>{t('male')}</label>
                        <label className="flex items-center"><input type="radio" name={`${idPrefix}student-${i}-gender`} value="female" className="mr-2 h-4 w-4 accent-brand-yellow"/>{t('female')}</label>
                        <label className="flex items-center"><input type="radio" name={`${idPrefix}student-${i}-gender`} value="other" className="mr-2 h-4 w-4 accent-brand-yellow"/>{t('other')}</label>
                    </div>
                </div>

                <div className={`student-child-field ${isChild ? '' : 'hidden'} md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6`}>
                    {/* Only show Student's School field if bus pickup is NOT shown */}
                    {!showBusPickup && (
                        <InputField label={t('student_school_label')} id={`${idPrefix}student-${i}-school`} />
                    )}
                    <InputField label={t('student_grade_label')} id={`${idPrefix}student-${i}-grade`} />
                </div>

                {/* Bus Pickup Dropdown - only show if showBusPickup is true and it's a child */}
                {showBusPickup && isChild && (
                    <div className="md:col-span-2">
                        <SelectField label={t('bus_pickup_label')} id={`${idPrefix}student-${i}-bus-pickup`}>
                            <option value="">{t('select_school_option')}</option>
                            <option value="mater-grove">{t('school_mater_grove')}</option>
                            <option value="gw-carver">{t('school_gw_carver')}</option>
                            <option value="coconut-grove-elem">{t('school_coconut_grove_elem')}</option>
                            <option value="coral-gables-high">{t('school_coral_gables_high')}</option>
                            <option value="silver-bluff">{t('school_silver_bluff')}</option>
                            <option value="frances-tucker">{t('school_frances_tucker')}</option>
                            <option value="primer">{t('school_primer')}</option>
                            <option value="montessori">{t('school_montessori')}</option>
                            <option value="vanguard">{t('school_vanguard')}</option>
                        </SelectField>
                    </div>
                )}
                
                {showUniformFields && (
                    <>
                        <SelectField label={t('student_tshirt_label')} id={`${idPrefix}student-${i}-tshirt`}>
                            <option>Select a size...</option>
                            {isChild && childSizeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                            {adultSizeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                        </SelectField>
                        <SelectField label={t('student_pants_label')} id={`${idPrefix}student-${i}-pants`}>
                            <option>Select a size...</option>
                            {isChild && childSizeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                            {adultSizeOptions.map(s => <option key={s} value={s}>{s}</option>)}
                        </SelectField>
                    </>
                )}

                <div className="md:col-span-2">
                    <TextareaField label={t('student_allergies_label')} id={`${idPrefix}student-${i}-allergies`} />
                </div>
            </div>
        </div>
    );
};

// Helper components for form fields
const InputField: React.FC<{ label: string, id: string, type?: string, onChange?: (value: string) => void }> = ({ label, id, type = 'text', onChange }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">{label}</label>
        <input 
            type={type} 
            name={id} 
            id={id} 
            onChange={onChange ? (e) => onChange(e.target.value) : undefined}
            className="block w-full rounded-md border-0 p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow sm:text-sm sm:leading-6" 
        />
    </div>
);

const SelectField: React.FC<{ label: string, id: string, children: React.ReactNode }> = ({ label, id, children }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">{label}</label>
        <select id={id} name={id} className="block w-full rounded-md border-0 p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 focus:ring-2 focus:ring-inset focus:ring-brand-yellow">
            {children}
        </select>
    </div>
);

const TextareaField: React.FC<{ label: string, id: string }> = ({ label, id }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">{label}</label>
        <textarea name={id} id={id} rows={3} className="block w-full rounded-md border-0 p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow sm:text-sm sm:leading-6"></textarea>
    </div>
);

export default StudentForm;
