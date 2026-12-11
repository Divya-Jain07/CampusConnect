/**
 * Campus Connect — shared support knowledge base.
 * Single source of truth for FAQs and the 12-department directory,
 * used by both the Resources page and the Campus Connect chatbot.
 */

export const FAQS = [
  {
    q: 'How do I submit a support request?',
    a: 'Open Get Support, answer the short safety check, describe what is happening, review the suggested category and department, then submit. You receive a request ID immediately.',
    keywords: ['submit', 'create', 'new request', 'how to apply', 'send request', 'get support', 'start'],
  },
  {
    q: 'How do I track my request?',
    a: 'Open Tracking. Search for the request ID or choose a request from the list. The page shows the current status, the department and every recorded update with its date and time.',
    keywords: ['track', 'tracking', 'follow', 'progress', 'where is my request'],
  },
  {
    q: 'Can I attach documents?',
    a: 'Yes. PDF, JPG, JPEG and PNG files up to 5 MB each, with a maximum of three documents per request. Documents are optional and can be removed before you submit.',
    keywords: ['attach', 'attachment', 'document', 'documents', 'file', 'files', 'pdf', 'upload', 'image', 'photo'],
  },
  {
    q: 'Who can see my request?',
    a: 'Your request is linked to your account and appears only in your student pages. Staff use the staff workspace. Internal staff notes are never shown to students.',
    keywords: ['who can see', 'privacy', 'private', 'internal note', 'staff note', 'confidential', 'other students', 'data', 'storage'],
  },
  {
    q: 'What do the priority levels mean?',
    a: 'Normal means a routine request. High means the issue needs prompt human review. Urgent means an immediate safety concern: get emergency help first, then submit a request so the team is alerted.',
    keywords: ['priority', 'normal', 'high', 'urgent', 'levels', 'mean'],
  },
  {
    q: 'What should I do in an emergency?',
    a: 'Contact your local emergency number or campus security immediately and go to the nearest staffed reception. Do not wait for a written request to be reviewed.',
    keywords: ['emergency', 'danger', 'urgent help', 'security', 'immediate'],
  },
  {
    q: 'Can I ask to speak to a person?',
    a: 'Yes. Use the Ask for a person action in the assistant. Your request is marked for prompt human review, and the support team can contact you through the details you provide.',
    keywords: ['person', 'human', 'speak to someone', 'talk to someone', 'real person', 'staff member'],
  },
]

export const DEPARTMENT_DIRECTORY = [
  {
    name: 'Academic Advising',
    role: 'Module choices, academic progress, study plans and attendance.',
    categoryKey: 'academic',
    tips: 'Bring your module list and any key deadlines. Raise attendance issues early before assessments begin.',
    aliases: ['academic advising', 'adviser', 'advisor', 'study plan'],
  },
  {
    name: 'Counselling Services',
    role: 'Confidential emotional and wellbeing support from qualified staff.',
    categoryKey: 'mental',
    tips: 'You do not need a diagnosis to ask for support. You can also ask for human support at any point.',
    aliases: ['counselling', 'counseling', 'counselling services', 'counselor', 'counsellor', 'therapist'],
  },
  {
    name: 'Financial Aid Office',
    role: 'Tuition, fees, scholarships, payment plans and hardship funding.',
    categoryKey: 'financial',
    tips: 'Keep fee statements or payment records handy and mention whether it affects your class attendance.',
    aliases: ['financial aid', 'financial aid office', 'bursar', 'fee office', 'scholarship office'],
  },
  {
    name: 'Career Services',
    role: 'CV reviews, internships, placements and interview preparation.',
    categoryKey: 'career',
    tips: 'You can request a CV or cover letter review, mock interviews, or internship placement advice.',
    aliases: ['career services', 'placement cell', 'career office'],
  },
  {
    name: 'Student Affairs',
    role: 'General student matters, complaints and coordination between teams.',
    categoryKey: 'personal',
    tips: 'Handles cross-team student concerns, complaints, discrimination/harassment reports, and personal matters.',
    aliases: ['student affairs', 'complaints'],
  },
  {
    name: 'Disability Support',
    role: 'Accessibility adjustments for study and assessment.',
    categoryKey: 'personal',
    tips: 'Request adjustments before assessment deadlines. Share documentation only if you are comfortable.',
    aliases: ['disability support', 'accessibility office', 'accommodations office'],
  },
  {
    name: 'Health Services',
    role: 'Physical health concerns and medical evidence for concessions.',
    categoryKey: 'personal',
    tips: 'Provides medical assessment and documentation needed for academic concessions.',
    aliases: ['health services', 'clinic', 'medical centre', 'medical center', 'infirmary'],
  },
  {
    name: 'Housing Office',
    role: 'Campus residences, room changes and tenancy questions.',
    categoryKey: 'accommodation',
    tips: 'Include notice-period dates and report urgent safety or shelter concerns right away.',
    aliases: ['housing office', 'hostel office', 'accommodation office', 'residence'],
  },
  {
    name: 'International Student Office',
    role: 'Visas, immigration requirements and exchange matters.',
    categoryKey: 'personal',
    tips: 'Supports visa questions, passports, work permits, I-20/CAS, and study-abroad exchanges.',
    aliases: ['international student office', 'visa office', 'immigration office'],
  },
  {
    name: 'Examination Cell',
    role: 'Exam schedules, results, re-marks and assessment rules.',
    categoryKey: 'academic',
    tips: 'Include your exam name, module code, and result or re-mark deadline.',
    aliases: ['examination cell', 'exam cell', 'exams office', 'controller of examinations'],
  },
  {
    name: 'Library Services',
    role: 'Books, journals, databases, referencing and study space.',
    categoryKey: 'academic',
    tips: 'Helps with referencing styles, e-resources, book access, and booking study spaces.',
    aliases: ['library services', 'library'],
  },
  {
    name: 'Student Support Centre',
    role: 'First point of contact when the right team is not clear.',
    categoryKey: 'general',
    tips: 'Describe what is happening in your own words and the team will route you to the right service.',
    aliases: ['student support centre', 'student support center', 'support centre', 'helpdesk'],
  },
]
