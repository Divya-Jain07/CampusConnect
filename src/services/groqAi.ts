import type { UrgencyLevel } from '../types/navigation';
import { KNOWLEDGE_ARTICLES } from '../data/mockData';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'openai/gpt-oss-20b';

function getApiKey(): string {
  return import.meta.env.VITE_GROQ_API_KEY ?? '';
}

async function callGroq(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  jsonMode = false
): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Missing VITE_GROQ_API_KEY');
  }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: 0.3,
      max_tokens: 1024,
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? '';
}

export interface AssistantReply {
  reply: string;
  suggestion?: {
    department: string;
    urgency: string;
    policyRef: string;
  };
}

export async function askStudentAssistant(
  history: { role: 'user' | 'assistant'; content: string }[]
): Promise<AssistantReply> {
  const kbContext = KNOWLEDGE_ARTICLES.map(
    (a) => `[${a.id}] ${a.title} (${a.category}): ${a.summary}`
  ).join('\n');

  const systemPrompt = `You are CampusConnect AI Student Assistant for a university Student Support & Intelligent Routing Platform.
Be concise, empathetic, accurate, and practical.
Available campus departments:
- Financial Aid Office
- Academic Affairs & Controller of Exams
- Campus IT Services
- Hostel & Dining Administration
- Office of the Registrar
- Student Wellness & Counseling
- Independent Ombudsperson / ICC (for harassment, bullying, discrimination)

Knowledge Hub Policies:
${kbContext}

Respond ONLY with valid JSON matching this schema:
{
  "reply": "Clear, helpful 2-4 sentence answer for the student.",
  "suggestion": {
    "department": "Best matching department name",
    "urgency": "Critical | High | Medium | Low",
    "policyRef": "Matching KB-xxx ID and short title, or 'General Support SLA'"
  }
}`;

  const raw = await callGroq(
    [{ role: 'system', content: systemPrompt }, ...history],
    true
  );

  const parsed = JSON.parse(raw) as AssistantReply;
  return {
    reply: parsed.reply || 'I have reviewed your request and prepared a routing recommendation.',
    suggestion: parsed.suggestion,
  };
}

export interface TriagePrediction {
  category: string;
  department: string;
  urgency: UrgencyLevel;
  confidence: number;
  rationale: string;
}

export async function analyzeRequestTriage(
  title: string,
  description: string
): Promise<TriagePrediction> {
  const systemPrompt = `You are the CampusConnect Smart Triage engine.
Classify the student support request and return ONLY valid JSON:
{
  "category": "Short category name (e.g., Financial Aid & Scholarships, Examinations & Grading, IT & Network Infrastructure, Hostel & Facilities, Registrar & Certificates, Wellness & Safety)",
  "department": "One of: Financial Aid Office, Academic Affairs & Controller of Exams, Campus IT Services, Hostel & Dining Administration, Office of the Registrar, Student Wellness & Counseling",
  "urgency": "Critical" | "High" | "Medium" | "Low",
  "confidence": number between 75 and 99,
  "rationale": "One short sentence explaining why"
}`;

  const raw = await callGroq(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Subject: ${title}\nDescription: ${description}`,
      },
    ],
    true
  );

  const parsed = JSON.parse(raw) as TriagePrediction;
  const validUrgencies: UrgencyLevel[] = ['Critical', 'High', 'Medium', 'Low'];
  const urgency: UrgencyLevel = validUrgencies.includes(parsed.urgency)
    ? parsed.urgency
    : 'Medium';

  return {
    category: parsed.category || 'General Student Support',
    department: parsed.department || 'Student Support Desk',
    urgency,
    confidence: Math.min(99, Math.max(70, Number(parsed.confidence) || 92)),
    rationale: parsed.rationale || 'Classified by CampusConnect AI Triage.',
  };
}

export async function synthesizeKnowledgeAnswer(query: string): Promise<string> {
  const kbContext = KNOWLEDGE_ARTICLES.map(
    (a) => `[${a.id}] ${a.title}: ${a.content.join(' ')}`
  ).join('\n\n');

  const raw = await callGroq([
    {
      role: 'system',
      content: `You are the CampusConnect Knowledge Hub AI synthesizer. Answer the student's search query in 2-3 crisp sentences grounded ONLY in the policies below, citing the relevant KB-xxx ID.\n\n${kbContext}`,
    },
    { role: 'user', content: query },
  ]);

  return raw.trim();
}
