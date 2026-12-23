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
