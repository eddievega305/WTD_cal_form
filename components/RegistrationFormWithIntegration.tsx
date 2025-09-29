import React, { useState } from 'react';
import { TFunction } from '../types';
import StudentForm from './StudentForm';
import Waivers from './Waivers';

interface RegistrationFormProps {
    t: TFunction;
    studentCount: number;
    onSubmit?: (formData: any) => void;
    selectedPlan?: any;
}

const RegistrationFormWithIntegration: React.FC<RegistrationFormProps> = ({ 
    t, 
    studentCount, 
    onSubmit,
    selectedPlan 
}) => {
    const [isReturning, setIsReturning] = useState(false);
    const [studentTypes, setStudentTypes] = useState<('child' | 'adult')[]>(() => Array(studentCount).fill('child'));
    const [formData, setFormData] = useState<any>({});

    const handleStudentTypeChange = (index: number, type: 'child' | 'adult') => {
        const newTypes = [...studentTypes];
        newTypes[index] = type;
        setStudentTypes(newTypes);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Collect all form data
        const form = e.target as HTMLFormElement;
        const data = new FormData(form);
        
        const collectedData: any = {
            // Contact Info
            firstName: data.get('pg1-first-name'),
            lastName: data.get('pg1-last-name'),
            email: data.get('pg1-email'),
            phone: data.get('pg1-phone'),
            
            // Student Status
            studentStatus: isReturning ? 'returning' : 'first-time',
            needsNewUniform: data.get('new-uniform'),
            
            // Students data (collect from StudentForm components)
            students: Array.from({ length: studentCount }).map((_, i) => ({
                type: studentTypes[i],
                // Add student-specific data collection here
            })),
            
            // Guardian 2
            guardian2: {
                fullName: data.get('pg2-full-name'),
                phone: data.get('pg2-phone'),
                email: data.get('pg2-email'),
                employer: data.get('pg2-employer'),
                workPhone: data.get('pg2-work-phone'),
            },
            
            // Medical Info
            medical: {
                doctorName: data.get('doctor-name'),
                doctorPhone: data.get('doctor-phone'),
            },
            
            // Additional Questions
            howHeard: data.get('how-heard'),
            pickupAuth: data.get('pickup-auth'),
            anythingElse: data.get('anything-else'),
            
            // Signature
            signature: data.get('signature'),
            signatureDate: data.get('signature-date'),
            
            // Plan Information
            selectedPlan: selectedPlan,
            formType: 'membership'
        };
        
        console.log("Membership form data collected:", collectedData);
        
        if (onSubmit) {
            onSubmit(collectedData);
        }
    };
    
    return (
        <section className="mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 md:p-12 shadow-lg">
                <h2 className="font-montserrat text-center text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                    {t('membership_reg_form_title')}
                </h2>
                <p className="text-center text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10">
                    {t('membership_reg_form_desc')}
                </p>

                {/* Show selected plan info */}
                {selectedPlan && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-8 border border-blue-200 dark:border-blue-500/30">
                        <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">Selected Plan:</h3>
                        <p className="text-blue-700 dark:text-blue-400">
                            {selectedPlan.programName} - {selectedPlan.days} day(s)/week - ${selectedPlan.totalPrice}/month
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-12">
                    {/* Contact Info */}
                    <div className="border-b border-gray-300 dark:border-gray-700 pb-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                            {t('contact_info_title')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('first_name_label')} id="pg1-first-name" required />
                            <InputField label={t('last_name_label')} id="pg1-last-name" required />
                            <InputField label={t('email_label')} id="pg1-email" type="email" required />
                            <InputField label={t('phone_number_label')} id="pg1-phone" type="tel" required />
                        </div>
                    </div>
                    
                    {/* Student Status */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                         <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                             {t('student_status_label')}
                         </h3>
                         <div className="space-y-6">
                             <div className="flex items-center gap-x-6">
                                <label className="flex items-center">
                                    <input 
                                        type="radio" 
                                        name="student-status" 
                                        value="first-time" 
                                        checked={!isReturning} 
                                        onChange={() => setIsReturning(false)} 
                                        className="mr-2 h-4 w-4 accent-brand-yellow"
                                    />
                                    {t('first_time_student')}
                                </label>
                                <label className="flex items-center">
                                    <input 
                                        type="radio" 
                                        name="student-status" 
                                        value="returning" 
                                        checked={isReturning} 
                                        onChange={() => setIsReturning(true)} 
                                        className="mr-2 h-4 w-4 accent-brand-yellow"
                                    />
                                    {t('returning_student')}
                                </label>
                             </div>
                             <div className={`transition-all duration-300 ease-in-out bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-500/30 ${isReturning ? '' : 'hidden'}`}>
                                <label className="block text-sm font-medium leading-6 text-gray-900 dark:text-yellow-300 mb-2">
                                    {t('uniform_suggestion_text')}
                                </label>
                                <div className="flex items-center gap-x-6">
                                    <label className="flex items-center">
                                        <input type="radio" name="new-uniform" value="yes" className="mr-2 h-4 w-4 accent-brand-yellow"/>
                                        {t('yes')}
                                    </label>
                                    <label className="flex items-center">
                                        <input type="radio" name="new-uniform" value="no" className="mr-2 h-4 w-4 accent-brand-yellow"/>
                                        {t('no')}
                                    </label>
                                </div>
                             </div>
                         </div>
                    </div>

                    {/* Student Forms */}
                    <div className="space-y-12">
                        {Array.from({ length: studentCount }).map((_, i) => (
                            <StudentForm 
                                key={i} 
                                index={i} 
                                t={t}
                                type={studentTypes[i]}
                                onTypeChange={handleStudentTypeChange}
                                showUniformFields={true}
                            />
                        ))}
                    </div>

                    {/* Guardian 2 */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                            {t('parent_guardian_2_title')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('full_name_label')} id="pg2-full-name" />
                            <InputField label={t('cell_phone_label')} id="pg2-phone" type="tel" />
                            <div className="md:col-span-2">
                               <InputField label={t('email_label')} id="pg2-email" type="email" />
                            </div>
                             <InputField label={t('employer_label')} id="pg2-employer" />
                             <InputField label={t('work_phone_label')} id="pg2-work-phone" type="tel" />
                        </div>
                    </div>
                    
                    {/* Medical Info */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                            {t('general_medical_info_title')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                           <InputField label={t('doctor_name_label')} id="doctor-name" />
                           <InputField label={t('doctor_phone_label')} id="doctor-phone" type="tel" />
                        </div>
                    </div>

                    {/* Additional Questions */}
                     <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                            {t('additional_questions_title')}
                        </h3>
                        <div className="space-y-6">
                            <InputField label={t('how_heard_label')} id="how-heard" />
                            <TextareaField label={t('pickup_auth_label')} id="pickup-auth" />
                            <TextareaField label={t('anything_else_label')} id="anything-else" />
                        </div>
                    </div>
        
                    <Waivers t={t} idPrefix="" />
                    
                    {/* Signature */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
                            {t('signature_title')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('signature_label')} id="signature" required />
                            <InputField label={t('date_label')} id="signature-date" type="date" required />
                        </div>
                    </div>
        
                    <div className="mt-12 text-center">
                        <button 
                            type="submit" 
                            className="bg-primary-red text-white font-bold py-4 px-12 rounded-lg text-lg hover:bg-red-800 transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {t('submit_reg_btn')} & Continue to Payment
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
};

const InputField: React.FC<{ 
    label: string; 
    id: string; 
    type?: string; 
    required?: boolean; 
}> = ({ label, id, type = 'text', required = false }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input 
            type={type} 
            name={id} 
            id={id} 
            required={required}
            className="block w-full rounded-md border-0 p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow sm:text-sm sm:leading-6" 
        />
    </div>
);

const TextareaField: React.FC<{ label: string; id: string }> = ({ label, id }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-300">
            {label}
        </label>
        <textarea 
            name={id} 
            id={id} 
            rows={3} 
            className="block w-full rounded-md border-0 p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow sm:text-sm sm:leading-6"
        />
    </div>
);

export default RegistrationFormWithIntegration;