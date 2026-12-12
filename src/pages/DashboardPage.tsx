import React from 'react';
import { BookOpen, ClipboardList, FilePlus2 } from 'lucide-react';
import type { ComplaintFilter, NavId, SupportRequest } from '../types/navigation';
import { WelcomeBanner } from '../components/dashboard/WelcomeBanner';
import { StatisticsGrid } from '../components/dashboard/StatisticsGrid';
import { RecentRequests } from '../components/dashboard/RecentRequests';
import { PriorityAlerts } from '../components/dashboard/PriorityAlerts';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';

interface DashboardPageProps {
  requests: SupportRequest[];
  anonymousMode: boolean;
  onNavigate: (id: NavId) => void;
  onSelectRequest: (id: string) => void;
  onFilterComplaints: (filter: ComplaintFilter) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  requests,
  anonymousMode,
  onNavigate,
  onSelectRequest,
  onFilterComplaints,
}) => {
  const handleOpenCase = (id: string) => {
    onSelectRequest(id);
    onNavigate('my-complaints');
  };

  return (
    <PageContainer>
      <WelcomeBanner studentFirstName="Pranay" anonymousMode={anonymousMode} />

      <StatisticsGrid
        requests={requests}
        onFilterNavigate={(filter) => {
          onFilterComplaints(filter);
          onNavigate('my-complaints');
        }}
      />

      {/* Quick Actions Strip */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="primary"
          size="md"
          leftIcon={<FilePlus2 className="h-3.5 w-3.5" />}
          onClick={() => onNavigate('submit-request')}
        >
          Submit a Request
        </Button>
        <Button
          variant="outline"
          size="md"
          leftIcon={<ClipboardList className="h-3.5 w-3.5" />}
          onClick={() => {
            onFilterComplaints('All');
            onNavigate('my-complaints');
          }}
        >
          Track Complaints
        </Button>
        <Button
          variant="outline"
          size="md"
          leftIcon={<BookOpen className="h-3.5 w-3.5" />}
          onClick={() => onNavigate('knowledge-hub')}
        >
          Browse Knowledge Hub
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          <RecentRequests
            requests={requests}
            onViewAll={() => {
              onFilterComplaints('All');
              onNavigate('my-complaints');
            }}
            onSelectRequest={handleOpenCase}
            onSubmitNew={() => onNavigate('submit-request')}
          />
        </div>

        <div className="lg:col-span-4">
          <PriorityAlerts
            requests={requests}
            onReviewCase={handleOpenCase}
          />
        </div>
      </div>
    </PageContainer>
  );
};
