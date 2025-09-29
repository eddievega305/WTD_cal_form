
import React, { useState } from 'react';
import { TFunction } from '../types';
import StudentForm from './StudentForm';
import Waivers from './Waivers';

interface RegistrationFormProps {
    t: TFunction;
    studentCount: number;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ t, studentCount }) => {
    const [isReturning, setIsReturning] = useState(false);
    const [studentTypes, setStudentTypes] = useState<('child' | 'adult')[]>(() => Array(studentCount).fill('child'));
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Check if After School Care is selected - use multiple methods
    const selectedProgram = window.localStorage.getItem('selectedProgram') || '';
    const currentUrl = window.location.href;
    const hasAfterSchoolInUrl = currentUrl.includes('after') || currentUrl.includes('asc');
    
    const isAfterSchoolCare = selectedProgram.toLowerCase().includes('after school') || 
                              selectedProgram.toLowerCase().includes('asc') ||
                              selectedProgram.toLowerCase().includes('after-school') ||
                              hasAfterSchoolInUrl;
    
    // Debug logging
    console.log('Selected Program:', selectedProgram);
    console.log('Is After School Care:', isAfterSchoolCare);
    
    // Always show bus pickup for child students (temporary for testing)
    const [showBusPickup, setShowBusPickup] = useState(true);

    // Helper to scroll to first error
    const scrollToError = (errorKey: string) => {
        const el = document.getElementById(errorKey);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            (el as HTMLElement).focus();
        }
    };

    // Validate required fields
    const validateForm = () => {
        const errors: { [key: string]: string } = {};
        // Contact info
        if (!(document.getElementById('pg1-first-name') as HTMLInputElement)?.value) errors['pg1-first-name'] = 'First name is required.';
        if (!(document.getElementById('pg1-last-name') as HTMLInputElement)?.value) errors['pg1-last-name'] = 'Last name is required.';
        if (!(document.getElementById('pg1-email') as HTMLInputElement)?.value) errors['pg1-email'] = 'Email is required.';
        // Student forms
        for (let i = 0; i < studentCount; i++) {
            if (!(document.getElementById(`student-${i}-name`) as HTMLInputElement)?.value) errors[`student-${i}-name`] = `Student ${i+1} name is required.`;
            if (!(document.getElementById(`student-${i}-birthdate`) as HTMLInputElement)?.value) errors[`student-${i}-birthdate`] = `Student ${i+1} birthdate is required.`;
        }
        // Signature
        if (!(document.getElementById('signature') as HTMLInputElement)?.value) errors['signature'] = 'Signature is required.';
        if (!(document.getElementById('signature-date') as HTMLInputElement)?.value) errors['signature-date'] = 'Signature date is required.';
        return errors;
    };

    // Automatic age calculation
    const handleBirthdateChange = (index: number, value: string) => {
        const birthdate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthdate.getFullYear();
        const m = today.getMonth() - birthdate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthdate.getDate())) {
            age--;
        }
        const ageInput = document.getElementById(`student-${index}-age`) as HTMLInputElement;
        if (ageInput) {
            ageInput.value = age > 0 ? String(age) : '';
        }
    };

    // Student type change handler
    const handleStudentTypeChange = (index: number, type: 'child' | 'adult') => {
        const newTypes = [...studentTypes];
        newTypes[index] = type;
        setStudentTypes(newTypes);
    };

    // Submit data to Google Sheets
    const testAirtable = async () => {
        const AIRTABLE_BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
        const AIRTABLE_TABLE_NAME = import.meta.env.VITE_AIRTABLE_TABLE_NAME;
        const AIRTABLE_API_KEY = import.meta.env.VITE_AIRTABLE_API_KEY;
        
        try {
            const response = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    "fields": {
                        "First Name": "Test",
                        "Last Name": "Connection",
                        "Email": "test@example.com",
                        "Phone": "555-0123"
                    }
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                alert('Test successful! Airtable connection is working. Record created with ID: ' + result.id);
            } else {
                const error = await response.text();
                alert('Test failed: ' + error);
            }
        } catch (error) {
            alert('Test failed: ' + error);
        }
    };

    const submitToAirtable = async (formData: any) => {
        const AIRTABLE_BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
        const AIRTABLE_TABLE_NAME = import.meta.env.VITE_AIRTABLE_TABLE_NAME;
        const AIRTABLE_API_KEY = import.meta.env.VITE_AIRTABLE_API_KEY;
        
        // Prepare the data for Airtable using exact field names
        const airtableData = {
            "fields": {
                "Timestamp": new Date().toISOString(),
                "First Name": formData.firstName || '',
                "Last Name": formData.lastName || '',
                "Email": formData.email || '',
                "Phone": formData.phone || '',
                "Number of Students": formData.students ? formData.students.length.toString() : '0',
                "Student 1 Name": formData.students && formData.students[0] ? formData.students[0].name || '' : '',
                "Student 1 Age": formData.students && formData.students[0] ? formData.students[0].age || '' : '',
                "Student 1 Type (Child/Adult)": formData.students && formData.students[0] ? formData.students[0].type || '' : '',
                "Student 1 Bus Pickup School": formData.students && formData.students[0] ? formData.students[0].busPickup || formData.students[0].school || '' : '',
                "Guardian 2 Name": formData.guardian2?.fullName || '',
                "Guardian 2 Phone": formData.guardian2?.phone || '',
                "Guardian 2 Email": formData.guardian2?.email || '',
                "Signature": formData.signature || '',
                "Signature Date": formData.signatureDate || '',
                "Selected Program": typeof formData.selectedPlan === 'object' ? formData.selectedPlan.programName : formData.selectedPlan || 'Walk-in Registration',
                "Total Price": typeof formData.selectedPlan === 'object' ? formData.selectedPlan.totalPrice : 'TBD'
            }
        };

        try {
            console.log('Submitting to Airtable:', airtableData);
            
            const response = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(airtableData)
            });
            
            if (response.ok) {
                const result = await response.json();
                console.log('Airtable submission successful:', result);
                return { success: true, message: 'Registration saved successfully', id: result.id };
            } else {
                const errorText = await response.text();
                console.error('Airtable submission failed:', errorText);
                throw new Error('Airtable submission failed: ' + errorText);
            }
        } catch (error) {
            console.error('Error submitting to Airtable:', error);
            // If it's a CORS error, still consider it might have succeeded
            if (error.message && error.message.includes('CORS')) {
                console.log('CORS error detected, submission may have succeeded');
                return { success: true, message: 'Registration submitted (CORS prevented confirmation)' };
            }
            throw error;
        }
    };

    // Copy parent information to a student
    const copyParentInfoToStudent = (studentIndex: number) => {
        // Get parent information from the main contact fields
        const parentFirstName = (document.getElementById('pg1-first-name') as HTMLInputElement)?.value;
        const parentLastName = (document.getElementById('pg1-last-name') as HTMLInputElement)?.value;
        const parentEmail = (document.getElementById('pg1-email') as HTMLInputElement)?.value;
        const parentPhone = (document.getElementById('pg1-phone') as HTMLInputElement)?.value;
        
        // Only copy if this is an adult student
        if (studentTypes[studentIndex] === 'adult') {
            const fullName = `${parentFirstName} ${parentLastName}`.trim();
            
            // Fill in the student information with parent data
            const studentNameField = document.getElementById(`student-${studentIndex}-name`) as HTMLInputElement;
            if (studentNameField && fullName) {
                studentNameField.value = fullName;
            }
            
            // Show confirmation
            alert(t('parent_info_copied'));
        } else {
            alert('This feature is only available for adult students.');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});
        const errors = validateForm();
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            scrollToError(Object.keys(errors)[0]);
            return;
        }
        setIsSubmitting(true);

        // Collect form data
        const formData: any = {};
        formData.firstName = (document.getElementById('pg1-first-name') as HTMLInputElement)?.value;
        formData.lastName = (document.getElementById('pg1-last-name') as HTMLInputElement)?.value;
        formData.email = (document.getElementById('pg1-email') as HTMLInputElement)?.value;
        formData.phone = (document.getElementById('pg1-phone') as HTMLInputElement)?.value;
        formData.students = [];
        for (let i = 0; i < studentCount; i++) {
            const busPickupValue = (document.getElementById(`student-${i}-bus-pickup`) as HTMLSelectElement)?.value || '';
            const regularSchoolValue = (document.getElementById(`student-${i}-school`) as HTMLInputElement)?.value || '';
            
            const studentData: any = {
                name: (document.getElementById(`student-${i}-name`) as HTMLInputElement)?.value,
                birthdate: (document.getElementById(`student-${i}-birthdate`) as HTMLInputElement)?.value,
                age: (document.getElementById(`student-${i}-age`) as HTMLInputElement)?.value,
                type: studentTypes[i],
                // Use bus pickup school if available, otherwise use regular school field
                school: busPickupValue ? busPickupValue : regularSchoolValue,
                grade: (document.getElementById(`student-${i}-grade`) as HTMLInputElement)?.value,
                busPickup: busPickupValue
            };
            formData.students.push(studentData);
        }
        formData.signature = (document.getElementById('signature') as HTMLInputElement)?.value;
        formData.signatureDate = (document.getElementById('signature-date') as HTMLInputElement)?.value;

    // Get actual plan selection from localStorage (set by calculator)
    // These should be set by the calculator step before registration
    try {
        const storedPlan = window.localStorage.getItem('selectedProgram');
        formData.selectedPlan = storedPlan ? JSON.parse(storedPlan) : { programName: 'Walk-in Registration', totalPrice: 'TBD' };
    } catch (e) {
        formData.selectedPlan = { programName: 'Walk-in Registration', totalPrice: 'TBD' };
    }
    formData.selectedStudentCount = window.localStorage.getItem('selectedStudentCount') || studentCount;
    formData.selectedUniform = window.localStorage.getItem('selectedUniform') || 'none';

        // Log the form data for debugging
        console.log('Form Data being submitted:', formData);
        
        // Show bus pickup data in alert (for debugging) - with safety check
        const busPickupInfo = formData.students && formData.students.length > 0 
            ? formData.students.map((student: any, index: number) => 
                `Student ${index + 1}: ${student.name || 'No name'} - Bus Pickup: ${student.busPickup || 'None selected'}`
              ).join('\n')
            : 'No students found';
        
        // Debug alert to see what data is being sent
        alert(`DEBUG: About to submit form\nBus Pickup Info:\n${busPickupInfo}\n\nFirst Name: ${formData.firstName}\nLast Name: ${formData.lastName}\nEmail: ${formData.email}`);

        // Submit to Airtable
        try {
            await submitToAirtable(formData);
            setIsSubmitting(false);
            alert(`Registration submitted successfully!\n\nThank you for registering with White Tiger & Dragon Martial Arts.`);
        } catch (error) {
            setIsSubmitting(false);
            console.error('Error submitting to Airtable:', error);
            alert(`Registration data collected!\n\nBus Pickup Info:\n${busPickupInfo}\n\nData has been prepared for Airtable submission.`);
        }
    };

    return (
        <section className="mt-8 sm:mt-10 md:mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 md:p-12 shadow-lg w-full max-w-3xl mx-auto">
                <h2 className="font-montserrat text-center text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">{t('membership_reg_form_title')}</h2>
                <p className="text-center text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8 sm:mb-10">{t('membership_reg_form_desc')}</p>
                
                {/* Walk-in Registration Notice */}
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4 mb-8">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-green-800 dark:text-green-200">
                                <strong>Walk-in Registration:</strong> Fill out this form to complete your electronic registration at White Tiger & Dragon Martial Arts.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-10 md:space-y-12">
                    {/* Contact Info */}
                    <div className="border-b border-gray-300 dark:border-gray-700 pb-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('contact_info_title')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('first_name_label')} id="pg1-first-name" error={formErrors['pg1-first-name']} />
                            <InputField label={t('last_name_label')} id="pg1-last-name" error={formErrors['pg1-last-name']} />
                            <InputField label={t('email_label')} id="pg1-email" type="email" error={formErrors['pg1-email']} />
                            <InputField label={t('phone_number_label')} id="pg1-phone" type="tel" />
                        </div>
                    </div>
                    
                    {/* Student Status */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                         <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('student_status_label')}</h3>
                         <div className="space-y-6">
                             <div className="flex items-center gap-x-8">
                                <label className="flex items-center cursor-pointer"><input type="radio" name="student-status" value="first-time" checked={!isReturning} onChange={() => setIsReturning(false)} className="mr-3 h-5 w-5 accent-brand-yellow touch-manipulation"/><span className="text-base">{t('first_time_student')}</span></label>
                                <label className="flex items-center cursor-pointer"><input type="radio" name="student-status" value="returning" checked={isReturning} onChange={() => setIsReturning(true)} className="mr-3 h-5 w-5 accent-brand-yellow touch-manipulation"/><span className="text-base">{t('returning_student')}</span></label>
                             </div>
                             <div className={`transition-all duration-300 ease-in-out bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-500/30 ${isReturning ? '' : 'hidden'}`}>
                                <label className="block text-sm font-medium leading-6 text-gray-900 dark:text-yellow-300 mb-2">{t('uniform_suggestion_text')}</label>
                                <div className="flex items-center gap-x-8">
                                    <label className="flex items-center cursor-pointer"><input type="radio" name="new-uniform" value="yes" className="mr-3 h-5 w-5 accent-brand-yellow touch-manipulation"/><span className="text-base">{t('yes')}</span></label>
                                    <label className="flex items-center cursor-pointer"><input type="radio" name="new-uniform" value="no" className="mr-3 h-5 w-5 accent-brand-yellow touch-manipulation"/><span className="text-base">{t('no')}</span></label>
                                </div>
                             </div>
                         </div>
                    </div>

                    {/* Student Forms */}
                    <div className="space-y-12">
                        {Array.from({ length: studentCount }).map((_, i) => (
                            <div key={i}>
                                <StudentForm 
                                    index={i} 
                                    t={t}
                                    type={studentTypes[i]}
                                    onTypeChange={handleStudentTypeChange}
                                    showUniformFields={true}
                                    onBirthdateChange={value => handleBirthdateChange(i, value)}
                                    showBusPickup={showBusPickup}
                                    onCopyParentInfo={copyParentInfoToStudent}
                                />
                                {formErrors[`student-${i}-name`] && <div className="text-red-600 text-sm mt-1">{formErrors[`student-${i}-name`]}</div>}
                                {formErrors[`student-${i}-birthdate`] && <div className="text-red-600 text-sm mt-1">{formErrors[`student-${i}-birthdate`]}</div>}
                            </div>
                        ))}
                    </div>

                    {/* Guardian 2 */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('parent_guardian_2_title')}</h3>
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
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('general_medical_info_title')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                           <InputField label={t('doctor_name_label')} id="doctor-name" />
                           <InputField label={t('doctor_phone_label')} id="doctor-phone" type="tel" />
                        </div>
                    </div>

                    {/* Additional Questions */}
                     <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('additional_questions_title')}</h3>
                        <div className="space-y-6">
                            <InputField label={t('how_heard_label')} id="how-heard" />
                            <TextareaField label={t('pickup_auth_label')} id="pickup-auth" />
                            <TextareaField label={t('anything_else_label')} id="anything-else" />
                        </div>
                    </div>
        
                    <Waivers t={t} idPrefix="" />
                    
                    {/* Signature */}
                    <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
                        <h3 className="font-montserrat text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">{t('signature_title')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InputField label={t('signature_label')} id="signature" error={formErrors['signature']} />
                            <InputField label={t('date_label')} id="signature-date" type="date" error={formErrors['signature-date']} />
                        </div>
                    </div>
        
                    <div className="mt-12 text-center">
                        <button 
                            type="button"
                            onClick={testAirtable}
                            className="bg-blue-600 text-white font-bold py-4 px-8 rounded-lg text-lg hover:bg-blue-700 transition-colors duration-300 shadow-lg mr-4 min-h-[50px] touch-manipulation"
                        >
                            Test Airtable Connection
                        </button>
                        <button 
                            type="submit" 
                            className="bg-primary-red text-white font-bold py-6 px-16 rounded-lg text-xl hover:bg-red-800 transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 min-h-[60px] touch-manipulation" 
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting...' : t('submit_reg_btn')}
                        </button>
                        {Object.keys(formErrors).length > 0 && (
                            <div className="text-red-600 text-lg mt-4 font-medium">Please fix the highlighted errors above.</div>
                        )}
                    </div>
                </form>
            </div>
        </section>
    );
};


const InputField: React.FC<{ label: string, id: string, type?: string, error?: string }> = ({ label, id, type = 'text', error }) => (
    <div className="mb-2 sm:mb-3">
        <label htmlFor={id} className="block text-sm sm:text-base font-medium leading-6 text-gray-900 dark:text-gray-300 mb-2">{label}</label>
        <input
            type={type}
            name={id}
            id={id}
            className={`block w-full rounded-md border-0 p-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow text-base leading-6 min-h-[50px] touch-manipulation ${error ? 'border-red-500 ring-red-500' : ''}`}
        />
        {error && <div className="text-red-600 text-sm sm:text-base mt-1 font-medium">{error}</div>}
    </div>
);

const TextareaField: React.FC<{ label: string, id: string }> = ({ label, id }) => (
    <div className="mb-2 sm:mb-3">
        <label htmlFor={id} className="block text-sm sm:text-base font-medium leading-6 text-gray-900 dark:text-gray-300 mb-2">{label}</label>
        <textarea
            name={id}
            id={id}
            rows={4}
            className="block w-full rounded-md border-0 p-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand-yellow text-base leading-6 touch-manipulation"
        ></textarea>
    </div>
);


export default RegistrationForm;
