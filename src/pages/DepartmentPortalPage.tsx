import React, { useState } from 'react';
import { Building2, CheckCircle2, Send, StickyNote } from 'lucide-react';
import type { RequestStatus, SupportRequest } from '../types/navigation';
import { PriorityBadge, StatusBadge } from '../components/StatusBadges';
import {
  maskPiiInText,
  maskStudentId,
  maskStudentName,
} from '../utils/privacyMask';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Select, Textarea } from '../components/common/FormControls';

interface DepartmentPortalPageProps {
  requests: SupportRequest[];
  anonymousMode: boolean;
  onUpdateStatus: (id: string, status: RequestStatus, note?: string) => void;
  onNotify?: (msg: string) => void;
}

const DEPARTMENTS = [
  'All Departments',
  'Financial Aid Office',
  'Academic Affairs & Controller of Exams',
  'Library Services',
  'Office of the Registrar',
];

const STAFF_MEMBERS = [
  'Meera Nair',
  'Dr. R. Subramanian',
  'K. Deshmukh',
  'Registrar Desk',
];

export const DepartmentPortalPage: React.FC<DepartmentPortalPageProps> = ({
  requests,
  anonymousMode,
  onUpdateStatus,
  onNotify,
}) => {
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [activeId, setActiveId] = useState(requests[0]?.id ?? '');
  const [responseText, setResponseText] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [staffOverride, setStaffOverride] = useState<Record<string, string>>({});

  const deptRequests = requests.filter(
    (r) => selectedDept === 'All Departments' || r.department === selectedDept
  );
  const active = deptRequests.find((r) => r.id === activeId) ?? deptRequests[0];

  const handleStatusChange = (status: RequestStatus) => {
    if (!active) return;
    onUpdateStatus(active.id, status, responseText.trim() || undefined);
    onNotify?.(`${active.id} updated to ${status}`);
    setResponseText('');
  };

  return (
    <PageContainer>
      {/* Department Filter Bar */}
      <Card variant="compact" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cc-text)]">
          <Building2 className="h-4 w-4 text-[var(--cc-primary)]" />
          <span>Department Queue</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setSelectedDept(dept)}
              className={`rounded-[var(--cc-radius-md)] px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedDept === dept
                  ? 'bg-[var(--cc-primary)] text-white'
                  : 'bg-[var(--cc-surface-subtle)] text-[var(--cc-text-muted)] hover:text-[var(--cc-text)]'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Assigned Queue */}
        <Card
          variant="default"
          className="lg:col-span-5 p-0 divide-y divide-[var(--cc-border)] overflow-hidden"
        >
          {deptRequests.map((req) => (
            <button
              key={req.id}
              type="button"
              onClick={() => setActiveId(req.id)}
              className={`w-full p-4 text-left transition-colors ${
                active?.id === req.id
                  ? 'bg-[var(--cc-accent-bg)]/80'
                  : 'hover:bg-[var(--cc-surface-subtle)]/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[var(--cc-text-muted)]">
                  {req.id} · {maskStudentId(req.studentId, anonymousMode)}
                </span>
                <PriorityBadge urgency={req.urgency} />
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[var(--cc-text)] line-clamp-1">
                {req.title}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs text-[var(--cc-text-muted)]">
                <span>{maskStudentName(req.studentName, anonymousMode)}</span>
                <StatusBadge status={req.status} />
              </div>
            </button>
          ))}
        </Card>

        {/* Resolution Workspace */}
        {active && (
          <Card variant="default" className="lg:col-span-7 p-6 space-y-5">
            <div className="border-b border-[var(--cc-border)] pb-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[var(--cc-primary)]">
                  {active.id} · {active.department}
                </span>
                <StatusBadge status={active.status} />
              </div>
              <h2 className="mt-2 text-base font-semibold text-[var(--cc-text)]">
                {active.title}
              </h2>
              <p className="mt-1 cc-secondary-text">
                Student: {maskStudentName(active.studentName, anonymousMode)} (
                {maskStudentId(active.studentId, anonymousMode)})
              </p>
              <p className="mt-3 cc-body-text">
                {maskPiiInText(active.description, anonymousMode)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                id="staff-assignee"
                label="Assigned Staff Officer"
                value={
                  staffOverride[active.id] ??
                  active.assignedOfficer ??
                  STAFF_MEMBERS[0]
                }
                onChange={(e) => {
                  setStaffOverride((prev) => ({
                    ...prev,
                    [active.id]: e.target.value,
                  }));
                  onNotify?.(`Assigned ${active.id} to ${e.target.value}`);
                }}
              >
                {STAFF_MEMBERS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>

              <div className="space-y-1.5">
                <label
                  htmlFor="internal-note"
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--cc-text)]"
                >
                  <StickyNote className="h-3.5 w-3.5 text-[var(--cc-text-muted)]" />
                  Internal Staff Note
                </label>
                <input
                  id="internal-note"
                  type="text"
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Private note (hidden from student)..."
                  className="cc-theme-transition w-full rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] px-3.5 py-2.5 text-sm text-[var(--cc-text)] placeholder-[var(--cc-text-muted)] focus:border-[var(--cc-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Textarea
                id="dept-response"
                label="Official Department Response"
                rows={4}
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Write a clear update or resolution note for the student..."
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange('In Progress')}
                  >
                    Mark In Progress
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange('Awaiting Student')}
                  >
                    Request Student Info
                  </Button>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={
                    responseText.trim() ? (
                      <Send className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )
                  }
                  onClick={() => handleStatusChange('Resolved')}
                >
                  Send & Mark Resolved
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </PageContainer>
  );
};
