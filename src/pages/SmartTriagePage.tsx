import React, { useState } from 'react';
import { Check, GitBranch, ShieldCheck, Sparkles } from 'lucide-react';
import { TRIAGE_QUEUE } from '../data/mockData';
import { PriorityBadge } from '../components/StatusBadges';
import { maskStudentId, maskStudentName } from '../utils/privacyMask';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

const DEPT_OPTIONS = [
  'Academic Affairs + Dean of Students',
  'Financial Aid Office',
  'Hostel & Dining Administration',
  'Campus IT Services',
  'Office of the Registrar',
];

export const SmartTriagePage: React.FC<{ anonymousMode: boolean }> = ({
  anonymousMode,
}) => {
  const [queue, setQueue] = useState(TRIAGE_QUEUE);

  const handleApproveRouting = (id: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, autoRouted: true } : item))
    );
  };

  const handleReassignDept = (id: string, dept: string) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, suggestedDept: dept } : item
      )
    );
  };

  return (
    <PageContainer>
      {/* Engine Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="cc-secondary-text font-medium">
            AI Classification Accuracy
          </p>
          <p className="cc-metric-value mt-2">96.4%</p>
          <p className="mt-1 text-[11px] font-medium text-[#367A59]">
            +1.8% vs last semester
          </p>
        </Card>
        <Card>
          <p className="cc-secondary-text font-medium">
            Auto-Routed Without Manual Touch
          </p>
          <p className="cc-metric-value mt-2">88.2%</p>
          <p className="mt-1 cc-caption">Median triage latency: 1.4s</p>
        </Card>
        <Card>
          <p className="cc-secondary-text font-medium">Active Routing Rules</p>
          <p className="cc-metric-value mt-2">24 Rules</p>
          <p className="mt-1 cc-caption">Across 7 campus departments</p>
        </Card>
      </div>

      {/* Live Triage Workflow List */}
      <Card variant="default" className="p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--cc-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <GitBranch className="h-4 w-4 text-[var(--cc-primary)]" />
            <div>
              <h2 className="cc-section-title">
                Intelligent Triage & Routing Queue
              </h2>
              <p className="cc-secondary-text">
                NLP categorization, urgency signal extraction, and manual
                reassignment controls
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[var(--cc-border)]">
          {queue.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--cc-text-muted)]">
                    {item.id}
                  </span>
                  <PriorityBadge urgency={item.urgency} />
                  <Badge variant="success">
                    <Sparkles className="h-3 w-3" />
                    {item.confidence}% confidence
                  </Badge>
                </div>

                <p className="text-sm font-semibold text-[var(--cc-text)]">
                  {item.subject}
                </p>
                <p className="cc-secondary-text">
                  Student:{' '}
                  {anonymousMode
                    ? `${maskStudentName(item.student, true)} (${maskStudentId(
                        item.student,
                        true
                      )})`
                    : item.student}{' '}
                  · Category:{' '}
                  <span className="font-medium text-[var(--cc-text)]">
                    {item.detectedCategory}
                  </span>
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.signals.map((sig) => (
                    <span
                      key={sig}
                      className="rounded-[var(--cc-radius-sm)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--cc-text-muted)]"
                    >
                      {sig}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
                <select
                  aria-label={`Assign department for ${item.id}`}
                  value={item.suggestedDept}
                  onChange={(e) => handleReassignDept(item.id, e.target.value)}
                  className="rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] px-3 py-1.5 text-xs text-[var(--cc-text)] focus:border-[var(--cc-primary)] focus:outline-none"
                >
                  {DEPT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                {item.autoRouted ? (
                  <Badge variant="success" className="px-3 py-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Routed to Department
                  </Badge>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Check className="h-3.5 w-3.5" />}
                    onClick={() => handleApproveRouting(item.id)}
                  >
                    Approve & Route Now
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </PageContainer>
  );
};
