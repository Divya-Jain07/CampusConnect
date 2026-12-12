import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Loader2,
  Mic,
  Paperclip,
  Sparkles,
  Square,
  Upload,
} from 'lucide-react';
import type { NavId, SupportRequest, UrgencyLevel } from '../types/navigation';
import { analyzeRequestTriage } from '../services/groqAi';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input, Select, Textarea } from '../components/common/FormControls';

interface SubmitRequestPageProps {
  onSubmitRequest: (req: SupportRequest) => void;
  onNavigate: (id: NavId) => void;
  onNotify?: (msg: string) => void;
}

const DEPARTMENTS = [
  'Auto-assign via Smart Triage',
  'Financial Aid Office',
  'Academic Affairs & Controller of Exams',
  'Library Services',
  'Campus IT Services',
  'Hostel & Dining Administration',
  'Office of the Registrar',
];

export const SubmitRequestPage: React.FC<SubmitRequestPageProps> = ({
  onSubmitRequest,
  onNavigate,
  onNotify,
}) => {
  const [inputMode, setInputMode] = useState<'text' | 'voice' | 'document'>('text');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDept, setSelectedDept] = useState(DEPARTMENTS[0]);
  const [selectedPriority, setSelectedPriority] = useState<'Auto' | UrgencyLevel>('Auto');
  const [recording, setRecording] = useState(false);
  const [voiceRecorded, setVoiceRecorded] = useState(false);
  const [files, setFiles] = useState<string[]>(['supporting_document.pdf']);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});

  const [aiPreview, setAiPreview] = useState<{
    category: string;
    department: string;
    urgency: UrgencyLevel;
    confidence: number;
    rationale: string;
  }>({
    category: 'General Student Support',
    department: 'Student Support Desk',
    urgency: 'Medium',
    confidence: 92,
    rationale: 'Enter a subject and description for live AI classification.',
  });
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const combinedLength = title.trim().length + description.trim().length;
    if (combinedLength < 20) return;

    const timer = setTimeout(async () => {
      setAnalyzing(true);
      try {
        const result = await analyzeRequestTriage(title, description);
        setAiPreview(result);
      } catch {
        // Keep current preview silently
      } finally {
        setAnalyzing(false);
      }
    }, 750);

    return () => clearTimeout(timer);
  }, [title, description]);

  const handleToggleRecording = () => {
    if (recording) {
      setRecording(false);
      setVoiceRecorded(true);
      if (!description) {
        setDescription(
          'Voice transcript: My hostel room water heater in Block B-204 has stopped working since yesterday evening.'
        );
      }
      if (!title) {
        setTitle('Hostel Block B-204 Water Heater Repair');
      }
    } else {
      setRecording(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; description?: string } = {};
    if (title.trim().length < 5) {
      nextErrors.title = 'Please enter a clear subject (at least 5 characters).';
    }
    if (description.trim().length < 15) {
      nextErrors.description = 'Please provide more detail (at least 15 characters).';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const finalDept =
      selectedDept === DEPARTMENTS[0] ? aiPreview.department : selectedDept;
    const finalUrgency =
      selectedPriority === 'Auto' ? aiPreview.urgency : selectedPriority;

    const newId = `REQ-${Math.floor(7500 + Math.random() * 450)}`;
    const newRequest: SupportRequest = {
      id: newId,
      title: title.trim(),
      description: description.trim(),
      category: aiPreview.category,
      department: finalDept,
      urgency: finalUrgency,
      status: 'AI Triaged',
      submittedAt: 'Just now',
      updatedAt: 'Just now',
      slaRemaining: finalUrgency === 'Critical' ? '4h 00m' : '24h 00m',
      aiConfidence: aiPreview.confidence,
      aiExplanation: aiPreview.rationale,
      studentName: 'Pranay Burgalkar',
      studentId: 'CS22B1042',
      attachments: files,
      timeline: [
        {
          step: 'Submitted',
          time: 'Just now',
          detail: `Submitted via ${inputMode.toUpperCase()} channel`,
          completed: true,
        },
        {
          step: 'AI Triaged',
          time: 'Just now',
          detail: `Categorized as ${aiPreview.category} · Routed to ${finalDept}`,
          completed: true,
        },
        {
          step: 'Resolved',
          time: 'Pending',
          detail: 'Awaiting department review',
          completed: false,
        },
      ],
      messages: [
        {
          sender: 'AI Triage Engine',
          role: 'AI Triage',
          time: 'Just now',
          text: `${aiPreview.rationale} Routed to ${finalDept} (${aiPreview.confidence}% confidence).`,
        },
      ],
    };

    onSubmitRequest(newRequest);
    onNotify?.(`Request ${newId} submitted and routed to ${finalDept}`);
    setSubmittedId(newId);
    setTitle('');
    setDescription('');
    setVoiceRecorded(false);
  };

  if (submittedId) {
    return (
      <PageContainer>
        <Card className="mx-auto max-w-xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F2EC] text-[#367A59]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[var(--cc-text)]">
            Request {submittedId} Submitted
          </h2>
          <p className="mt-2 cc-body-text text-[var(--cc-text-muted)]">
            Smart Triage has categorized your request and routed it to{' '}
            <span className="font-medium text-[var(--cc-text)]">
              {selectedDept === DEPARTMENTS[0]
                ? aiPreview.department
                : selectedDept}
            </span>
            .
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => {
                setSubmittedId(null);
                onNavigate('my-complaints');
              }}
            >
              Track in My Complaints
            </Button>
            <Button variant="outline" onClick={() => setSubmittedId(null)}>
              Submit Another
            </Button>
          </div>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      breadcrumbs={[
        { label: 'Dashboard', onClick: () => onNavigate('dashboard') },
        { label: 'Submit a Request' },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-8 p-6">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Section 1: Submission Channel */}
            <div className="space-y-3 border-b border-[var(--cc-border)] pb-5">
              <p className="cc-label">1. Submission Channel</p>
              <div className="grid grid-cols-3 gap-2 rounded-[var(--cc-radius-md)] bg-[var(--cc-surface-subtle)] p-1">
                {[
                  { id: 'text', label: 'Text Form', icon: FileText },
                  { id: 'voice', label: 'Voice Note', icon: Mic },
                  { id: 'document', label: 'Document Upload', icon: Paperclip },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const active = inputMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        setInputMode(mode.id as 'text' | 'voice' | 'document')
                      }
                      className={`flex items-center justify-center gap-2 rounded-[var(--cc-radius-sm)] py-2 text-xs font-medium transition-all ${
                        active
                          ? 'bg-[var(--cc-card-bg)] text-[var(--cc-primary)] shadow-[var(--cc-shadow-xs)]'
                          : 'text-[var(--cc-text-muted)] hover:text-[var(--cc-text)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              {inputMode === 'voice' && (
                <div className="rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[var(--cc-text)]">
                      {recording
                        ? 'Recording voice note...'
                        : voiceRecorded
                        ? 'Voice note transcribed & ready'
                        : 'Record a voice complaint (auto-transcribed)'}
                    </p>
                    <p className="cc-caption">
                      Supports English, Hindi, and regional campus dialects
                    </p>
                  </div>
                  <Button
                    variant={recording ? 'danger' : 'primary'}
                    size="sm"
                    leftIcon={
                      recording ? (
                        <Square className="h-3.5 w-3.5" />
                      ) : (
                        <Mic className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={handleToggleRecording}
                  >
                    {recording ? 'Stop' : 'Start Recording'}
                  </Button>
                </div>
              )}

              {inputMode === 'document' && (
                <div className="rounded-[var(--cc-radius-md)] border border-dashed border-[var(--cc-border)] bg-[var(--cc-surface-subtle)]/70 p-5 text-center">
                  <Upload className="mx-auto h-5 w-5 text-[var(--cc-primary)]" />
                  <p className="mt-2 text-xs font-medium text-[var(--cc-text)]">
                    Upload fee receipts, medical certificates, or screenshots
                  </p>
                  <p className="mt-0.5 cc-caption">
                    PDF, PNG, JPG up to 10 MB
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() =>
                      setFiles((prev) => [
                        ...prev,
                        `attachment_${prev.length + 1}.pdf`,
                      ])
                    }
                  >
                    + Attach Sample Document
                  </Button>
                </div>
              )}
            </div>

            {/* Section 2: Request Details */}
            <div className="space-y-4 border-b border-[var(--cc-border)] pb-5">
              <p className="cc-label">2. Request Details</p>

              <Input
                id="req-title"
                label="Subject / Summary"
                required
                value={title}
                error={errors.title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Scholarship tuition credit not reflected before deadline"
              />

              <Textarea
                id="req-desc"
                label="Detailed Description"
                required
                rows={5}
                value={description}
                error={errors.description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide relevant dates, course codes, hostel block, or steps already taken..."
              />

              {files.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {files.map((file) => (
                    <span
                      key={file}
                      className="inline-flex items-center gap-1.5 rounded-[var(--cc-radius-sm)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-2.5 py-1 text-xs text-[var(--cc-text)]"
                    >
                      <Paperclip className="h-3 w-3 text-[var(--cc-text-muted)]" />
                      {file}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Section 3: Routing & Priority */}
            <div className="space-y-4">
              <p className="cc-label">3. Department & Priority</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  id="req-dept"
                  label="Target Department"
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>

                <Select
                  id="req-priority"
                  label="Priority Level"
                  value={selectedPriority}
                  onChange={(e) =>
                    setSelectedPriority(e.target.value as 'Auto' | UrgencyLevel)
                  }
                >
                  <option value="Auto">Auto-detect via Smart Triage</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Informational">Informational</option>
                  <option value="Low">Low</option>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[var(--cc-border)] pt-4">
              <Button
                variant="ghost"
                onClick={() => onNavigate('dashboard')}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="lg">
                Submit Support Request
              </Button>
            </div>
          </form>
        </Card>

        {/* Live AI Pre-Triage Preview */}
        <aside className="lg:col-span-4 space-y-4">
          <Card variant="highlighted">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[var(--cc-primary)]">
                <Sparkles className="h-4 w-4" />
                <h3 className="cc-card-title">Live Smart Triage</h3>
              </div>
              {analyzing && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--cc-primary)]" />
              )}
            </div>
            <p className="mt-1.5 cc-secondary-text">{aiPreview.rationale}</p>

            <dl className="mt-4 space-y-2.5 border-t border-[var(--cc-border)] pt-4 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--cc-text-muted)]">Category</dt>
                <dd className="font-medium text-[var(--cc-text)] text-right">
                  {aiPreview.category}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--cc-text-muted)]">Suggested Dept</dt>
                <dd className="font-medium text-[var(--cc-primary)] text-right">
                  {aiPreview.department}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--cc-text-muted)]">Urgency</dt>
                <dd className="font-semibold text-[var(--cc-text)]">
                  {aiPreview.urgency}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--cc-text-muted)]">Confidence</dt>
                <dd className="font-medium text-[var(--cc-text)]">
                  {aiPreview.confidence}%
                </dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
};
