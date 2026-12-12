import type { KnowledgeArticle, SupportRequest } from '../types/navigation';

export const INITIAL_REQUESTS: SupportRequest[] = [
  {
    id: 'REQ-7482',
    title: 'Merit Scholarship Disbursement Delayed for Fall Semester',
    description:
      'My National Merit Scholarship renewal was approved on Oct 12, but the tuition credit has not reflected on my student ledger ahead of the Nov 15 late-fee deadline.',
    category: 'Financial Aid & Scholarships',
    department: 'Financial Aid Office',
    assignedOfficer: 'Meera Nair',
    urgency: 'Critical',
    status: 'In Progress',
    submittedAt: '2 hours ago',
    updatedAt: '18 mins ago',
    slaRemaining: '3h 40m',
    aiConfidence: 97,
    aiExplanation:
      'Detected upcoming tuition late-fee deadline in attached ledger and matched Scholarship Renewal Policy KB-102. Auto-elevated to Critical.',
    studentName: 'Pranay Burgalkar',
    studentId: 'CS22B1042',
    attachments: ['scholarship_approval_letter.pdf', 'fee_ledger_oct.png'],
    timeline: [
      {
        step: 'Submitted',
        time: '10:15 AM',
        detail: 'Request submitted with 2 supporting documents',
        completed: true,
      },
      {
        step: 'AI Triaged',
        time: '10:15 AM',
        detail: 'Categorized as Financial Aid • Urgency: Critical (fee deadline detected)',
        completed: true,
      },
      {
        step: 'Assigned to Department',
        time: '10:17 AM',
        detail: 'Routed to Financial Aid Office (Officer: Meera Nair)',
        completed: true,
      },
      {
        step: 'In Progress',
        time: '11:40 AM',
        detail: 'Disbursement batch #FA-882 verification underway',
        completed: true,
      },
      {
        step: 'Resolved',
        time: 'Pending',
        detail: 'Awaiting ledger reconciliation confirmation',
        completed: false,
      },
    ],
    messages: [
      {
        sender: 'AI Triage Engine',
        role: 'AI Triage',
        time: '10:15 AM',
        text: 'Detected upcoming tuition deadline in attached ledger. Elevated priority to Critical and placed a temporary 7-day late-fee hold recommendation.',
      },
      {
        sender: 'Meera Nair',
        role: 'Department',
        time: '11:42 AM',
        text: 'Hi Pranay, we have verified your approval letter and flagged your account to pause any late fees while the bursar posts the credit today.',
      },
    ],
  },
  {
    id: 'REQ-7425',
    title: 'Exam Clash Between CS304 Algorithms and Elective Lab',
    description:
      'The mid-term schedule released yesterday places CS304 Theory and AI402 Lab at the exact same slot (Nov 18, 2:00 PM). Requesting alternate lab slot.',
    category: 'Examinations & Grading',
    department: 'Academic Affairs & Controller of Exams',
    assignedOfficer: 'Dr. R. Subramanian',
    urgency: 'High',
    status: 'Awaiting Student',
    submittedAt: 'Yesterday',
    updatedAt: '4 hours ago',
    slaRemaining: '1h 15m',
    aiConfidence: 95,
    aiExplanation:
      'Matched Examination Rule §4.2 (Timetable Clash) with high urgency due to proximity of Nov 18 exam date.',
    studentName: 'Pranay Burgalkar',
    studentId: 'CS22B1042',
    attachments: ['timetable_clash_screenshot.png'],
    timeline: [
      {
        step: 'Submitted',
        time: 'Yesterday, 3:10 PM',
        detail: 'Submitted via Web Portal',
        completed: true,
      },
      {
        step: 'AI Triaged',
        time: 'Yesterday, 3:10 PM',
        detail: 'Matched Exam Clash policy §4.2 • Routed to Controller of Exams',
        completed: true,
      },
      {
        step: 'In Progress',
        time: 'Today, 9:00 AM',
        detail: 'Alternate lab batch B2 identified on Nov 19, 10:00 AM',
        completed: true,
      },
      {
        step: 'Resolved',
        time: 'Pending',
        detail: 'Waiting for student slot confirmation',
        completed: false,
      },
    ],
    messages: [
      {
        sender: 'Dr. R. Subramanian',
        role: 'Department',
        time: 'Today, 9:05 AM',
        text: 'We can move your AI402 Lab evaluation to Batch B2 on Nov 19 at 10:00 AM. Please confirm if that works with your schedule.',
      },
    ],
  },
  {
    id: 'REQ-7420',
    title: 'Library Access & E-Resources Query',
    description:
      'Requesting off-campus IEEE Xplore and ACM Digital Library VPN credentials for capstone research literature review.',
    category: 'Library & Digital Access',
    department: 'Library Services',
    assignedOfficer: 'K. Deshmukh',
    urgency: 'Informational',
    status: 'AI Triaged',
    submittedAt: '6 hours ago',
    updatedAt: '6 hours ago',
    slaRemaining: '12h',
    aiConfidence: 96,
    aiExplanation:
      'Classified as Informational resource access query. Matched Policy LIB-VPN-02 for automatic credential provisioning.',
    studentName: 'Pranay Burgalkar',
    studentId: 'CS22B1042',
    timeline: [
      {
        step: 'Submitted',
        time: '6 hours ago',
        detail: 'Submitted online',
        completed: true,
      },
      {
        step: 'AI Triaged',
        time: '6 hours ago',
        detail: 'Routed to Library Services • Policy LIB-VPN-02',
        completed: true,
      },
      {
        step: 'Resolved',
        time: 'Pending',
        detail: 'VPN token activation queued',
        completed: false,
      },
    ],
    messages: [
      {
        sender: 'AI Triage Engine',
        role: 'AI Triage',
        time: '6 hours ago',
        text: 'Matched Library Remote Access Policy. Routed to Library Services with 12h informational SLA.',
      },
    ],
  },
  {
    id: 'REQ-7398',
    title: 'Official Transcript & Bonafide Certificate for Internship',
    description:
      'Need digitally signed bonafide certificate and consolidated grade card up to Semester 5 for summer research internship verification.',
    category: 'Registrar & Certificates',
    department: 'Office of the Registrar',
    assignedOfficer: 'Registrar Desk',
    urgency: 'Low',
    status: 'Resolved',
    submittedAt: '5 days ago',
    updatedAt: '3 days ago',
    slaRemaining: 'Met',
    aiConfidence: 99,
    aiExplanation:
      'Standard registrar document request; student enrollment verified automatically.',
    studentName: 'Pranay Burgalkar',
    studentId: 'CS22B1042',
    attachments: ['bonafide_signed_CS22B1042.pdf'],
    timeline: [
      {
        step: 'Submitted',
        time: '5 days ago',
        detail: 'Submitted online',
        completed: true,
      },
      {
        step: 'AI Triaged',
        time: '5 days ago',
        detail: 'Auto-verified student enrollment status',
        completed: true,
      },
      {
        step: 'Resolved',
        time: '3 days ago',
        detail: 'Digitally signed PDF issued to student vault',
        completed: true,
      },
    ],
    messages: [
      {
        sender: 'Registrar Desk',
        role: 'Department',
        time: '3 days ago',
        text: 'Your signed bonafide certificate and Sem 1–5 transcript have been attached to this ticket.',
      },
    ],
  },
];

export const TRIAGE_QUEUE = [
  {
    id: 'TRG-912',
    subject: 'Urgent: Medical leave extension for hospitalization during finals',
    student: 'Ananya Sharma (ME21B089)',
    detectedCategory: 'Academic & Medical Leave',
    suggestedDept: 'Academic Affairs + Dean of Students',
    urgency: 'Critical' as const,
    confidence: 98,
    signals: ['Keyword: hospitalization', 'Finals week proximity', 'Medical certificate attached'],
    autoRouted: false,
  },
  {
    id: 'TRG-913',
    subject: 'Dining hall allergen labeling missing at North Mess counter',
    student: 'Rohan Kulkarni (EE23B014)',
    detectedCategory: 'Campus Dining & Safety',
    suggestedDept: 'Hostel & Dining Administration',
    urgency: 'High' as const,
    confidence: 94,
    signals: ['Health/allergen risk', 'Location: North Mess'],
    autoRouted: true,
  },
  {
    id: 'TRG-914',
    subject: 'Requesting library remote VPN access for off-campus thesis work',
    student: 'Vikram Menon (CS20D003)',
    detectedCategory: 'IT & Library Access',
    suggestedDept: 'Campus IT Services',
    urgency: 'Low' as const,
    confidence: 96,
    signals: ['Standard access request', 'Policy match: LIB-VPN-02'],
    autoRouted: true,
  },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'KB-101',
    title: 'Medical Leave & Examination Rescheduling Policy',
    category: 'Examination Rules',
    summary:
      'Step-by-step guidelines for requesting make-up exams due to medical emergencies, including documentation windows and minimum attendance waivers.',
    updatedAt: 'Updated Oct 2026',
    readTime: '3 min read',
    content: [
      'Students hospitalized or experiencing acute medical emergencies during mid-semester or end-semester examinations may apply for a Make-Up Examination within 5 working days of discharge.',
      'Required documents: Official hospital discharge summary or campus health center endorsement, plus course instructor notification.',
      'Smart Triage automatically routes medical exam requests directly to the Controller of Exams with a 12-hour SLA.',
    ],
  },
  {
    id: 'KB-102',
    title: 'Scholarship Renewal & Fee Deferment Guidelines',
    category: 'Scholarships & Aid',
    summary:
      'How merit-cum-means scholarships are credited to student ledgers and how to request an automatic late-fee hold during disbursement processing.',
    updatedAt: 'Updated Nov 2026',
    readTime: '4 min read',
    content: [
      'Approved external and institutional scholarships are reconciled in bi-weekly bursar batches on the 1st and 15th of each month.',
      'If your tuition deadline falls before the scheduled disbursement batch, submit your approval letter via Submit a Request to trigger an automatic 14-day late-fee hold.',
    ],
  },
  {
    id: 'KB-103',
    title: 'Zero-Tolerance Anti-Harassment & Confidential Reporting Charter',
    category: 'Wellness & Conduct',
    summary:
      'Protections, anonymous reporting guarantees, and Internal Complaints Committee (ICC) escalation timelines for campus safety.',
    updatedAt: 'Updated Sep 2026',
    readTime: '5 min read',
    content: [
      'All reports submitted through Anonymous Reporting are stripped of IP addresses, device fingerprints, and student SSO identifiers.',
      'An encrypted tracking key is generated on your device so you can exchange follow-up messages with the Ombudsperson without revealing your identity.',
    ],
  },
  {
    id: 'KB-104',
    title: 'Hostel Maintenance SLA & Network Troubleshooting',
    category: 'Hostel & Campus',
    summary:
      'Expected resolution timelines for electrical, plumbing, and Eduroam Wi-Fi issues across residential blocks.',
    updatedAt: 'Updated Oct 2026',
    readTime: '2 min read',
    content: [
      'Urgent safety or power outages are resolved within 4 hours. Routine room maintenance carries a 24-hour SLA.',
      'Wi-Fi issues affecting multiple rooms on a floor are automatically clustered by Smart Triage into a single infrastructure incident.',
    ],
  },
  {
    id: 'KB-105',
    title: 'Credit Transfer & Course Drop/Add Deadlines',
    category: 'Academic Policies',
    summary:
      'Important academic calendar dates, faculty advisor approval workflows, and audit-to-credit conversion rules.',
    updatedAt: 'Updated Aug 2026',
    readTime: '3 min read',
    content: [
      'Course Add/Drop remains open for the first 10 instructional days of each semester via the Academic Portal.',
      'Late drops require Dean of Academics approval and carry a W (Withdrawn) notation on the transcript.',
    ],
  },
];
