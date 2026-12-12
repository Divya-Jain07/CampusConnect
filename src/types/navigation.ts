export type NavId =
  | 'dashboard'
  | 'ai-assistant'
  | 'submit-request'
  | 'my-complaints'
  | 'smart-triage'
  | 'department-portal'
  | 'anonymous-reporting'
  | 'knowledge-hub'
  | 'analytics';

export type RequestStatus =
  | 'Submitted'
  | 'AI Triaged'
  | 'In Progress'
  | 'Awaiting Student'
  | 'Resolved';

export type UrgencyLevel =
  | 'Critical'
  | 'High'
  | 'Medium'
  | 'Informational'
  | 'Low';

export type ComplaintFilter =
  | 'All'
  | 'Pending'
  | 'Priority'
  | RequestStatus;

export interface SupportRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  department: string;
  assignedOfficer?: string;
  urgency: UrgencyLevel;
  status: RequestStatus;
  submittedAt: string;
  updatedAt: string;
  slaRemaining: string;
  aiConfidence: number;
  aiExplanation?: string;
  studentName: string;
  studentId: string;
  attachments?: string[];
  timeline: {
    step: string;
    time: string;
    detail: string;
    completed: boolean;
  }[];
  messages: {
    sender: string;
    role: 'Student' | 'Department' | 'AI Triage';
    time: string;
    text: string;
  }[];
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category:
    | 'Academic Policies'
    | 'Scholarships & Aid'
    | 'Hostel & Campus'
    | 'Examination Rules'
    | 'Wellness & Conduct';
  summary: string;
  updatedAt: string;
  readTime: string;
  content: string[];
}
