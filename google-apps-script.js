/**
 * Google Apps Script for WTD Martial Arts Registration Form
 * This script receives form data from your Wix-embedded app and adds it to Google Sheets
 * 
 * Setup Instructions:
 * 1. Go to script.google.com
 * 2. Create a new project
 * 3. Replace the default code with this script
 * 4. Save and deploy as a web app with execute permissions set to "Anyone"
 * 5. Copy the web app URL and use it in your app configuration
 */

// Configuration - Update these with your Google Sheets details
const SHEET_ID = '1glSpbNwRm_6uqkNj50Cd59yPG5y33i9h7-Gwk_EN5Lc'; // Your actual Google Sheet ID
const MEMBERSHIP_SHEET_NAME = 'Membership Registrations';
const CAMP_SHEET_NAME = 'Camp Registrations';

/**
 * Main function to handle POST requests from the Wix app
 */
function doPost(e) {
  try {
    let postData;
    
    // Handle both JSON and form-encoded data
    if (e.postData && e.postData.type === 'application/json') {
      postData = JSON.parse(e.postData.contents);
    } else {
      // Handle form-encoded data
      const params = e.parameter || {};
      if (params.data) {
        postData = JSON.parse(params.data);
      } else {
        postData = params;
      }
    }
    
    const action = postData.action || 'addRegistration';
    const data = postData.data || postData;
    
    Logger.log('Received request:', { action, data });
    
    switch (action) {
      case 'addRegistration':
        return handleRegistration(data);
      case 'test':
        return ContentService
          .createTextOutput(JSON.stringify({ success: true, message: 'Google Apps Script is working! Connection successful.' }))
          .setMimeType(ContentService.MimeType.JSON);
      default:
        throw new Error('Unknown action: ' + action);
    }
  } catch (error) {
    Logger.log('Error in doPost:', error);
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle registration form submissions
 */
function handleRegistration(data) {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    const sheetName = data.formType === 'camp' ? CAMP_SHEET_NAME : MEMBERSHIP_SHEET_NAME;
    
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    // Create sheet if it doesn't exist
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      setupSheetHeaders(sheet, data.formType);
    }
    
    // Add data row
    if (data.formType === 'camp') {
      addCampRegistration(sheet, data);
    } else {
      addMembershipRegistration(sheet, data);
    }
    
    Logger.log('Successfully added registration to sheet:', sheetName);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: true, 
        message: 'Registration saved successfully',
        sheetName: sheetName,
        timestamp: data.timestamp 
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('Error in handleRegistration:', error);
    throw error;
  }
}

/**
 * Setup headers for membership registration sheet
 */
function setupMembershipHeaders(sheet) {
  const headers = [
    'Timestamp',
    'First Name',
    'Last Name', 
    'Email',
    'Phone',
    'Student Status',
    'Needs New Uniform',
    'Number of Students',
    'Student Types',
    'Guardian 2 Name',
    'Guardian 2 Phone',
    'Guardian 2 Email',
    'Guardian 2 Employer',
    'Guardian 2 Work Phone',
    'Doctor Name',
    'Doctor Phone',
    'How Heard About Us',
    'Pickup Authorization',
    'Additional Notes',
    'Signature',
    'Signature Date',
    'Selected Program',
    'Program Days',
    'Total Price',
    'Language',
    'Square Plan ID',
    // Student Details (will be expanded for multiple students)
    'Student 1 Name',
    'Student 1 Birthdate', 
    'Student 1 Age',
    'Student 1 Type',
    'Student 1 School/Bus Pickup',
    'Student 1 Grade',
    'Student 1 T-Shirt Size',
    'Student 1 Pants Size',
    'Student 1 Allergies'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

/**
 * Setup headers for camp registration sheet
 */
function setupCampHeaders(sheet) {
  const headers = [
    'Timestamp',
    'Parent First Name',
    'Parent Last Name',
    'Email',
    'Phone',
    'Number of Campers',
    'Camper Names',
    'Camper Ages',
    'Camp Type',
    'Duration',
    'Membership Type',
    'Total Price',
    'Emergency Contacts',
    'Medical Information',
    'Pickup Authorization', 
    'Additional Notes',
    'Signature',
    'Signature Date',
    'Language',
    'Square Plan ID'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

/**
 * Setup sheet headers based on form type
 */
function setupSheetHeaders(sheet, formType) {
  if (formType === 'camp') {
    setupCampHeaders(sheet);
  } else {
    setupMembershipHeaders(sheet);
  }
}

/**
 * Add membership registration data to sheet
 */
function addMembershipRegistration(sheet, data) {
  const selectedPlan = data.selectedPlan || {};
  
  const row = [
    data.timestamp || new Date().toISOString(),
    data.firstName || '',
    data.lastName || '',
    data.email || '',
    data.phone || '',
    data.studentStatus || '',
    data.needsNewUniform || '',
    data.students ? data.students.length : 0,
    data.students ? data.students.map(s => s.type).join(', ') : '',
    data.guardian2 ? data.guardian2.fullName : '',
    data.guardian2 ? data.guardian2.phone : '',
    data.guardian2 ? data.guardian2.email : '',
    data.guardian2 ? data.guardian2.employer : '',
    data.guardian2 ? data.guardian2.workPhone : '',
    data.medical ? data.medical.doctorName : '',
    data.medical ? data.medical.doctorPhone : '',
    data.howHeard || '',
    data.pickupAuth || '',
    data.anythingElse || '',
    data.signature || '',
    data.signatureDate || '',
    selectedPlan.programName || data.selectedPlan || '',
    selectedPlan.days || '',
    selectedPlan.totalPrice || '',
    data.language || 'en',
    selectedPlan.squarePlanId || '',
    // Student 1 details (if exists)
    data.students && data.students[0] ? data.students[0].name || '' : '',
    data.students && data.students[0] ? data.students[0].birthdate || '' : '',
    data.students && data.students[0] ? data.students[0].age || '' : '',
    data.students && data.students[0] ? data.students[0].type || '' : '',
    data.students && data.students[0] ? data.students[0].school || data.students[0].busPickup || '' : '',
    data.students && data.students[0] ? data.students[0].grade || '' : '',
    data.students && data.students[0] ? data.students[0].tshirt || '' : '',
    data.students && data.students[0] ? data.students[0].pants || '' : '',
    data.students && data.students[0] ? data.students[0].allergies || '' : ''
  ];
  
  sheet.appendRow(row);
}

/**
 * Add camp registration data to sheet
 */
function addCampRegistration(sheet, data) {
  const selectedPlan = data.selectedPlan || {};
  
  const row = [
    data.timestamp || new Date().toISOString(),
    data.parentFirstName || '',
    data.parentLastName || '',
    data.email || '',
    data.phone || '',
    data.campers ? data.campers.length : 0,
    data.campers ? data.campers.map(c => c.name).join(', ') : '',
    data.campers ? data.campers.map(c => c.age).join(', ') : '',
    selectedPlan.campType || '',
    selectedPlan.duration || '',
    selectedPlan.membershipType || '',
    selectedPlan.totalPrice || '',
    data.emergencyContacts || '',
    data.medicalInfo || '',
    data.pickupAuth || '',
    data.additionalNotes || '',
    data.signature || '',
    data.signatureDate || '',
    data.language || 'en',
    selectedPlan.squarePlanId || ''
  ];
  
  sheet.appendRow(row);
}

/**
 * Test function - can be called from the Apps Script editor
 */
function testScript() {
  const testData = {
    action: 'test'
  };
  
  const mockEvent = {
    postData: {
      contents: JSON.stringify(testData)
    }
  };
  
  const result = doPost(mockEvent);
  Logger.log('Test result:', result.getContent());
}

/**
 * Initialize the spreadsheet with proper sheets and headers
 */
function initializeSpreadsheet() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    
    // Create membership sheet
    let membershipSheet = spreadsheet.getSheetByName(MEMBERSHIP_SHEET_NAME);
    if (!membershipSheet) {
      membershipSheet = spreadsheet.insertSheet(MEMBERSHIP_SHEET_NAME);
      setupMembershipHeaders(membershipSheet);
    }
    
    // Create camp sheet
    let campSheet = spreadsheet.getSheetByName(CAMP_SHEET_NAME);
    if (!campSheet) {
      campSheet = spreadsheet.insertSheet(CAMP_SHEET_NAME);
      setupCampHeaders(campSheet);
    }
    
    Logger.log('Spreadsheet initialized successfully');
    
  } catch (error) {
    Logger.log('Error initializing spreadsheet:', error);
  }
}