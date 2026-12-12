import React, { useState } from 'react';
import {
  BarChart3,
  Clock,
  Download,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';

const WEEKLY_VOLUME = [
  { label: 'Mon', total: 42, resolved: 38 },
  { label: 'Tue', total: 56, resolved: 49 },
  { label: 'Wed', total: 64, resolved: 58 },
  { label: 'Thu', total: 48, resolved: 45 },
  { label: 'Fri', total: 52, resolved: 47 },
  { label: 'Sat', total: 24, resolved: 22 },
  { label: 'Sun', total: 19, resolved: 18 },
];

const DEPT_PERFORMANCE = [
  { dept: 'Financial Aid Office', cases: 142, avgTime: '11.4h', sla: '96%' },
  { dept: 'Academic Affairs & Exams', cases: 198, avgTime: '14.8h', sla: '94%' },
  { dept: 'Campus IT Services', cases: 234, avgTime: '8.2h', sla: '98%' },
  { dept: 'Hostel & Facilities', cases: 176, avgTime: '18.5h', sla: '91%' },
  { dept: 'Office of the Registrar', cases: 112, avgTime: '6.4h', sla: '99%' },
];

export const AnalyticsInsightsPage: React.FC<{
  onNotify?: (msg: string) => void;
}> = ({ onNotify }) => {
  const [range, setRange] = useState<'7d' | '30d' | 'semester'>('7d');
  const maxVol = Math.max(...WEEKLY_VOLUME.map((d) => d.total));

  const handleExportCsv = () => {
    const rows = [
      ['Department', 'Cases', 'Avg Resolution Time', 'SLA Compliance'],
      ...DEPT_PERFORMANCE.map((d) => [d.dept, String(d.cases), d.avgTime, d.sla]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusconnect-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Analytics report exported as CSV');
  };

  return (
    <PageContainer
      actions={
        <>
          <div className="flex rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-0.5">
            {(['7d', '30d', 'semester'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-[var(--cc-radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                  range === r
                    ? 'bg-[var(--cc-primary)] text-white'
                    : 'text-[var(--cc-text-muted)] hover:text-[var(--cc-text)]'
                }`}
              >
                {r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : 'Semester'}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </>
      }
    >
      {/* Top Insights KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between cc-secondary-text font-medium">
            <span>Mean Time to Resolution</span>
            <Clock className="h-4 w-4 text-[var(--cc-primary)]" />
          </div>
          <p className="cc-metric-value mt-2">11.9 hrs</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#367A59]">
            <TrendingDown className="h-3 w-3" /> 22% faster than last month
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between cc-secondary-text font-medium">
            <span>Overall SLA Compliance</span>
            <BarChart3 className="h-4 w-4 text-[var(--cc-primary)]" />
          </div>
          <p className="cc-metric-value mt-2">95.6%</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#367A59]">
            <TrendingUp className="h-3 w-3" /> +3.1% after AI routing
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between cc-secondary-text font-medium">
            <span>AI Self-Service Deflection</span>
            <BarChart3 className="h-4 w-4 text-[var(--cc-primary)]" />
          </div>
          <p className="cc-metric-value mt-2">41.2%</p>
          <p className="mt-1 cc-caption">
            Resolved via AI Assistant & Knowledge Hub
          </p>
        </Card>
      </div>

      {/* Charts & Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="cc-section-title">
                Request & Resolution Volume
              </h2>
              <p className="cc-secondary-text">
                Submitted vs resolved cases ({range})
              </p>
            </div>
            <div className="flex items-center gap-3 cc-caption">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#A9B9A7]" /> Total
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--cc-primary)]" />{' '}
                Resolved
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-3 pt-4">
            {WEEKLY_VOLUME.map((day) => {
              const totalPct = Math.round((day.total / maxVol) * 100);
              const resolvedPct = Math.round((day.resolved / maxVol) * 100);
              return (
                <div
                  key={day.label}
                  className="flex flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <div className="flex w-full max-w-[36px] items-end justify-center gap-1 h-full">
                    <div
                      style={{ height: `${totalPct}%` }}
                      className="w-3.5 rounded-t-sm bg-[#A9B9A7] transition-all"
                      title={`Total: ${day.total}`}
                    />
                    <div
                      style={{ height: `${resolvedPct}%` }}
                      className="w-3.5 rounded-t-sm bg-[var(--cc-primary)] transition-all"
                      title={`Resolved: ${day.resolved}`}
                    />
                  </div>
                  <span className="cc-caption font-medium">{day.label}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="cc-section-title">
            Department Resolution Performance
          </h2>
          <p className="cc-secondary-text">
            Semester volume, average turnaround, and SLA adherence
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--cc-border)] text-[var(--cc-text-muted)]">
                  <th className="py-2.5 font-medium">Department</th>
                  <th className="py-2.5 font-medium text-right">Cases</th>
                  <th className="py-2.5 font-medium text-right">Avg Time</th>
                  <th className="py-2.5 font-medium text-right">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cc-border)]">
                {DEPT_PERFORMANCE.map((row) => (
                  <tr
                    key={row.dept}
                    className="hover:bg-[var(--cc-surface-subtle)]/50 transition-colors"
                  >
                    <td className="py-3 font-medium text-[var(--cc-text)]">
                      {row.dept}
                    </td>
                    <td className="py-3 text-right text-[var(--cc-text-muted)]">
                      {row.cases}
                    </td>
                    <td className="py-3 text-right text-[var(--cc-text-muted)]">
                      {row.avgTime}
                    </td>
                    <td className="py-3 text-right font-semibold text-[var(--cc-primary)]">
                      {row.sla}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};
