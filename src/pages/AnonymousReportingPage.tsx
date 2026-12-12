import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Lock,
  Paperclip,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input, Textarea } from '../components/common/FormControls';

const INCIDENT_TYPES = [
  'Harassment or Misconduct',
  'Bullying or Ragging',
  'Discrimination or Bias',
  'Mental Health / Safety Concern',
  'Academic Integrity / Ethics',
];

export const AnonymousReportingPage: React.FC = () => {
  const [incidentType, setIncidentType] = useState(INCIDENT_TYPES[0]);
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [receiptKey, setReceiptKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    const randomSeg = () =>
      Math.random().toString(36).substring(2, 6).toUpperCase();
    setReceiptKey(`ANON-${randomSeg()}-${randomSeg()}`);
    setDetails('');
    setLocation('');
    setAttachments([]);
  };

  const handleCopy = () => {
    if (!receiptKey) return;
    navigator.clipboard?.writeText(receiptKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <PageContainer>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Privacy Charter Banner */}
          <Card variant="highlighted" className="flex items-start gap-3">
            <Lock className="h-5 w-5 shrink-0 text-[var(--cc-primary)] mt-0.5" />
            <div>
              <h2 className="cc-card-title">
                Zero-Metadata Confidential Channel
              </h2>
              <p className="mt-1 cc-secondary-text">
                Your student ID, email, IP address, and browser metadata are
                stripped before submission. Reports go directly to the
                Independent Ombudsperson & Internal Complaints Committee (ICC).
              </p>
            </div>
          </Card>

          {receiptKey ? (
            <Card className="p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F2EC] text-[#367A59]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[var(--cc-text)]">
                Confidential Report Recorded
              </h3>
              <p className="mt-1.5 cc-secondary-text">
                Save this encrypted key to check Ombudsperson responses
                anonymously:
              </p>
              <div className="mx-auto mt-4 flex max-w-xs items-center justify-between rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-4 py-2.5">
                <span className="font-mono text-sm font-semibold text-[var(--cc-text)]">
                  {receiptKey}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cc-primary)] hover:underline"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => setReceiptKey(null)}
              >
                Submit Another Report
              </Button>
            </Card>
          ) : (
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-[var(--cc-text)]">
                    Complaint Category
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {INCIDENT_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setIncidentType(type)}
                        className={`rounded-[var(--cc-radius-md)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                          incidentType === type
                            ? 'border-[var(--cc-primary)] bg-[var(--cc-primary)] text-white'
                            : 'border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] text-[var(--cc-text)] hover:opacity-85'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <Input
                  id="anon-location"
                  label="Location & Approximate Time (Optional)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Academic Block 2, Tuesday evening"
                />

                <Textarea
                  id="anon-details"
                  label="Incident Description"
                  required
                  rows={5}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share what happened in as much detail as you feel comfortable providing..."
                />

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Paperclip className="h-3.5 w-3.5" />}
                    onClick={() =>
                      setAttachments((prev) => [
                        ...prev,
                        `evidence_${prev.length + 1}.pdf`,
                      ])
                    }
                  >
                    Attach Supporting File
                  </Button>
                  {attachments.map((file) => (
                    <span
                      key={file}
                      className="rounded-[var(--cc-radius-sm)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-2.5 py-1 text-xs text-[var(--cc-text)]"
                    >
                      {file}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--cc-border)]">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--cc-text-muted)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--cc-primary)]" />
                    End-to-end encrypted submission
                  </span>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    leftIcon={<ShieldAlert className="h-3.5 w-3.5" />}
                  >
                    Submit Anonymously
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>

        {/* Support Resources */}
        <aside className="lg:col-span-4 space-y-4">
          <Card className="space-y-3">
            <h3 className="cc-card-title">24/7 Campus Support Helplines</h3>
            <div className="space-y-2.5 text-xs text-[var(--cc-text-muted)]">
              <div className="rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] p-3">
                <p className="font-semibold text-[var(--cc-text)] flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[var(--cc-primary)]" />
                  Campus Wellness & Counseling
                </p>
                <p className="mt-1">Ext. 4400 · Confidential 24/7 line</p>
              </div>
              <div className="rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] p-3">
                <p className="font-semibold text-[var(--cc-text)] flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#BC5A50]" />
                  Emergency Campus Security
                </p>
                <p className="mt-1">Ext. 9111 · Immediate dispatch</p>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
};
