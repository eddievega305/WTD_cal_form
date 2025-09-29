
import React from 'react';
import { TFunction } from '../types';
import StudentForm from './StudentForm';
import Waivers from './Waivers';

interface CampRegistrationFormProps {
    t: TFunction;
    studentCount: number;
}

const CampRegistrationForm: React.FC<CampRegistrationFormProps> = ({ t, studentCount }) => {
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Camp form submitted!");
    };
    
    return (
        <section className="mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 md:p-12 shadow-lg">
                <h2 className="font-montserrat text-center text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">{t('camp_reg_form_title')}</h2>
                <p className="text-center text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10">{t('camp_reg_form_desc')}</p>
        
                <form onSubmit={handleSubmit} className="space-y-12">
                    {/* Contact Info */}
                    <div className="border-b border-gray-300 dark:border-gray-700 pb-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('contact_info_title')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('first_name_label')} id="camp-pg1-first-name" />
                            <InputField label={t('last_name_label')} id="camp-pg1-last-name" />
                            <InputField label={t('email_label')} id="camp-pg1-email" type="email" />
                            <InputField label={t('phone_number_label')} id="camp-pg1-phone" type="tel" />
                        </div>
                    </div>

                    {/* Student Forms */}
                    <div className="space-y-12">
                        {Array.from({ length: studentCount }).map((_, i) => (
                            <StudentForm 
                                key={i} 
                                index={i} 
                                t={t}
                                idPrefix="camp-"
                                type="child" // Camp is always for children
                                onTypeChange={() => {}} // No type change for camp form
                                showStudentTypeToggle={false}
                                showUniformFields={false}
                            />
                        ))}
                    </div>

                    <Waivers t={t} idPrefix="camp-" />

                    {/* Signature */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('signature_title')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('signature_label')} id="camp-signature" />
                            <InputField label={t('date_label')} id="camp-signature-date" type="date" />
                        </div>
                    </div>
                    
                    <div className="mt-12 text-center">
                        <button type="submit" className="bg-primary-red text-white font-bold py-4 px-12 rounded-lg text-lg hover:bg-red-800 transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">{t('submit_camp_reg_btn')}</button>
                    </div>
                </form>
            </div>
        </section>
    );
};

const InputField: React.FC<{ label: string, id: string, type?: string }> = ({ label, id, type = 'text' }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">{label}</label>
        <input type={type} name={id} id={id} className="block w-full rounded-md border-0 p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow sm:text-sm sm:leading-6" />
    </div>
);

export default CampRegistrationForm;
