// Copied by hand from official pages. Re-check them and bump CHECKED every academic year.
export const CHECKED = '2026-12-23';

export const SOURCES = {
  dates: 'https://scholarships.gov.in/All-Scholarships',
  faq: 'https://scholarships.gov.in/public/FAQ/NSPInstituteFAQV1.7.pdf',
  sop: 'https://scholarships.gov.in/public/FAQ/NSP_SOP.pdf',
  officers: 'https://scholarships.gov.in/public/nodalOfficersList/grievance_redressal_officer1.pdf',
  grievance: 'https://nsp.gov.in/grievanceregistration/',
};

export const HELP = [
  'NSP helpdesk: 0120-6619540 (8 AM to 8 PM, except government holidays), helpdesk@nsp.gov.in',
  'PFMS (payment) helpdesk: 1800 118 111, helpdesk-pfms@gov.in',
];

// `deadline` is the key in SCHEMES that matters while the application sits at this stage.
export const STAGES = {
  not_submitted: {
    label: 'Not submitted yet', holder: 'You', deadline: 'student',
    meaning: 'Your application has not reached your institute.',
    next: 'Complete and submit it on the portal. Save proof of submission.',
  },
  at_institute: {
    label: 'Pending at institute (Level 1)', holder: 'Institute Nodal Officer', deadline: 'institute',
    meaning: 'Your institute has to verify, mark defective, or reject it.',
    next: 'Visit the Institute Nodal Officer with your application ID and documents. Ask them to act before the deadline.',
  },
  defective: {
    label: 'Marked defective', holder: 'You', deadline: 'defective',
    meaning: 'Something is missing or wrong. The application is back with you.',
    next: 'Read the reason on the portal, correct it and resubmit. Then tell your Institute Nodal Officer.',
  },
  at_district_state_ministry: {
    label: 'Verified by institute, pending at District/State/Ministry', holder: 'District, State or Ministry Nodal Officer', deadline: 'l2',
    meaning: 'Your institute has passed it on for the next level of verification.',
    next: 'Find your scheme officer in the official list and write to them with your application ID.',
  },
  payment: {
    label: 'Fully verified, money not received', holder: 'PFMS / Ministry',
    meaning: 'Account validation, duplicate checks and merit lists happen before payment.',
    next: 'Check payment status on PFMS and confirm your bank account is Aadhaar-seeded and active.',
  },
  rejected: {
    label: 'Rejected or marked fake', holder: 'No further processing',
    meaning: 'NSP says rejected or fake applications are not processed further.',
    next: 'Note the reason. If you believe it is a mistake, raise a grievance on the portal.',
  },
};

const d = (label, student, defective, institute, l2) => ({ label, student, defective, institute, l2 });
export const SCHEMES = {
  general: d('Most central schemes', '2026-12-31', '2027-01-15', '2027-01-15', '2027-01-31'),
  topclass_yasasvi_college: d('Top Class Education (SC), PM YASASVI (college)', '2026-12-11', '2027-01-15', '2027-01-15', '2027-01-31'),
  nmms: d('National Means Cum Merit', '2026-12-31', '2026-11-30', '2026-11-30', '2027-01-31'),
  disability_prematric: d('Pre Matric, Students with Disabilities', '2026-10-31', '2026-11-15', '2026-11-15', '2026-11-30'),
  labour_prematric: d('Pre Matric, Beedi/Cine/Mine workers', '2026-10-31', '2026-12-15', '2026-12-15', '2026-12-31'),
};

// Money not received. Messages are quoted from the PFMS remedies table; re-check them with the dates.
export const PAY_SOURCES = {
  pfmsRemedies: 'https://pfms.gov.in/SitePages/doc/PFMS_Validation_Payment_Rejection_Remedies.pdf',
  trackPayment: 'https://pfms.gov.in/SitePages/KnowYourPayment_Dw_NewNew.aspx',
  seedingStatus: 'https://myaadhaar.uidai.gov.in/',
  seedingForm: 'https://dbtbharat.gov.in/data/aadhaar-uidai/Aadhaar-seeding-process.pdf',
  successFaq: 'https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf',
  sop: SOURCES.sop,
  grievance: SOURCES.grievance,
};

const BANK = 'The Branch Manager, [BANK AND BRANCH]';
const NODAL = 'The Institute Nodal Officer, [INSTITUTE NAME]';
const ONCE = 'If the portal lets you correct bank details, check every digit first: NSP allows it only once, and only when PFMS could not validate the account.';
const ASK_NODAL = 'Otherwise take the correct details to your Institute Nodal Officer and ask how to get them to the department that runs your scheme.';

export const PAYMENT = {
  not_seeded: {
    label: 'Aadhaar is not linked to the bank for DBT',
    messages: ['Aadhaar Number is not seeded in NPCI', 'UID is Disable for DBT', 'UID NEVER ENABLE FOR DBT', 'Aadhaar de-seeded.'],
    why: 'Scholarship money goes to the account your Aadhaar is seeded with for DBT. Right now PFMS finds none. Linking Aadhaar for KYC is not the same as this.',
    steps: ['Go to your bank branch with Aadhaar and passbook.', 'Submit the Aadhaar seeding consent form and ask them to update the NPCI mapper.', 'Keep the acknowledgement slip.', 'Later, check Bank Seeding Status on myAadhaar.'],
    to: BANK,
    ask: 'Please seed my Aadhaar with this account for DBT and update the NPCI mapper.',
  },
  bad_account: {
    label: 'Bank account is invalid, closed or blocked',
    messages: ['Rejected by Bank, as per Bank Account Number is Invalid.', 'Rejected by Bank, Account No does not exist in Bank', 'Rejected by Bank, Account status is closed.', 'Blocked Account', 'Bank currently inactive & merged with another bank.', 'Account number is marked as Invalid in PFMS.', 'UID is Disable for DBT and account is closed.'],
    why: 'PFMS cannot pay into this account. The department needs a working one.',
    steps: ['Ask your bank which account of yours is open and working, or open one.', 'Get it seeded with Aadhaar for DBT.', ONCE, ASK_NODAL],
    to: NODAL,
    ask: 'Please help me send my working bank account details to the scheme department. I will attach a passbook copy.',
  },
  bad_ifsc: {
    label: 'IFSC or branch details are wrong',
    messages: ['Invalid IFSC Code.', 'IFSC Code is invalid.', 'Bank Name and IFSC Code are not related to each other'],
    why: 'The branch code does not match the bank. Codes can change when banks merge.',
    steps: ['Ask your bank for the current IFSC and get a passbook or cheque copy showing it.', ONCE, ASK_NODAL],
    to: NODAL,
    ask: 'Please help me send the correct IFSC and branch details to the scheme department. I will attach proof from my bank.',
  },
  kyc: {
    label: 'Bank KYC needs updating',
    messages: ['Invalid Account', 'Invalid Account, Validation Pending Since Last 6 Month from Bank'],
    why: 'The bank has not confirmed the account to PFMS. It asks you to update KYC.',
    steps: ['Go to your bank branch with Aadhaar and passbook.', 'Ask them to update KYC on this account.', 'Keep proof, then tell your Institute Nodal Officer it is done.'],
    to: BANK,
    ask: 'PFMS could not validate my account. Please update the KYC on it.',
  },
  bad_aadhaar: {
    label: 'Aadhaar details are wrong or cancelled',
    messages: ['UID is CANCELLED BY UIDAI', 'AADHAAR Number should be of 12 digits and must pass the algorithm provided by UIDAI.', 'UID And Account Both Are Invalid', 'Both Account and Aadhaar are invalid.'],
    why: 'The department has Aadhaar details it cannot use. If the message names the account too, both need correcting.',
    steps: ['Check your Aadhaar status with UIDAI.', 'Take your correct Aadhaar, and passbook if the account is named, to your Institute Nodal Officer.', 'Ask how to get them to the department that runs your scheme.'],
    to: NODAL,
    ask: 'Please help me send my correct Aadhaar and bank details to the scheme department.',
  },
  success_not_seen: {
    label: 'PFMS says Success, but I see no money',
    messages: ['Payment success'],
    why: 'The money usually went to the account that was seeded with your Aadhaar on the payment day. That may not be the one you are looking at.',
    steps: ['Check every bank account you hold, including old ones.', 'Check Bank Seeding Status on myAadhaar to see which bank is seeded.', 'If it is still missing, give that bank the payment date and reference shown on PFMS.'],
    to: BANK,
    ask: 'PFMS shows my scholarship payment as Success with reference [PFMS REFERENCE] dated [DATE]. Please trace the credit.',
  },
};
