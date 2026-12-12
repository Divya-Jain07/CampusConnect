import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { PrivacyBanner } from './components/PrivacyBanner';
import { Toast, type ToastMessage } from './components/feedback/Toast';
import { INITIAL_REQUESTS, TRIAGE_QUEUE } from './data/mockData';
import type {
  ComplaintFilter,
  NavId,
  RequestStatus,
  SupportRequest,
} from './types/navigation';
import { DashboardPage } from './pages/DashboardPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { SubmitRequestPage } from './pages/SubmitRequestPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { SmartTriagePage } from './pages/SmartTriagePage';
import { DepartmentPortalPage } from './pages/DepartmentPortalPage';
import { AnonymousReportingPage } from './pages/AnonymousReportingPage';
import { KnowledgeHubPage } from './pages/KnowledgeHubPage';
import { AnalyticsInsightsPage } from './pages/AnalyticsInsightsPage';

export function App() {
  const [activeNav, setActiveNav] = useState<NavId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [requests, setRequests] = useState<SupportRequest[]>(INITIAL_REQUESTS);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string>(
    INITIAL_REQUESTS[0].id
  );
  const [complaintFilter, setComplaintFilter] =
    useState<ComplaintFilter>('All');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (title: string, tone: 'success' | 'info' = 'success') => {
    const id = String(Date.now());
    setToast({ id, title, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3000);
  };
  const [anonymousMode, setAnonymousMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('cc_anonymous_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('cc_anonymous_mode', String(anonymousMode));
    } catch {
      // Ignore storage errors
    }
    document.documentElement.setAttribute(
      'data-anonymous',
      anonymousMode ? 'true' : 'false'
    );
  }, [anonymousMode]);

  const pendingCount = requests.filter((r) => r.status !== 'Resolved').length;
  const triageCount = TRIAGE_QUEUE.filter((t) => !t.autoRouted).length;

  const handleSubmitRequest = (newReq: SupportRequest) => {
    setRequests((prev) => [newReq, ...prev]);
    setSelectedComplaintId(newReq.id);
    setComplaintFilter('All');
  };

  const handleAddReply = (requestId: string, text: string) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              updatedAt: 'Just now',
              messages: [
                ...req.messages,
                {
                  sender: 'Pranay Burgalkar',
                  role: 'Student',
                  time: 'Just now',
                  text,
                },
              ],
            }
          : req
      )
    );
  };

  const handleUpdateStatus = (
    requestId: string,
    status: RequestStatus,
    note?: string
  ) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const nextMessages = note
          ? [
              ...req.messages,
              {
                sender: req.department,
                role: 'Department' as const,
                time: 'Just now',
                text: note,
              },
            ]
          : req.messages;
        return {
          ...req,
          status,
          updatedAt: 'Just now',
          slaRemaining: status === 'Resolved' ? 'Met' : req.slaRemaining,
          messages: nextMessages,
        };
      })
    );
  };

  const renderPage = () => {
    switch (activeNav) {
      case 'dashboard':
        return (
          <DashboardPage
            requests={requests}
            anonymousMode={anonymousMode}
            onNavigate={setActiveNav}
            onSelectRequest={setSelectedComplaintId}
            onFilterComplaints={setComplaintFilter}
          />
        );
      case 'ai-assistant':
        return (
          <AIAssistantPage
            anonymousMode={anonymousMode}
            onNavigate={setActiveNav}
          />
        );
      case 'submit-request':
        return (
          <SubmitRequestPage
            onSubmitRequest={handleSubmitRequest}
            onNavigate={setActiveNav}
            onNotify={(msg) => showToast(msg)}
          />
        );
      case 'my-complaints':
        return (
          <MyComplaintsPage
            requests={requests}
            selectedId={selectedComplaintId}
            activeFilter={complaintFilter}
            anonymousMode={anonymousMode}
            onChangeFilter={setComplaintFilter}
            onSelectId={setSelectedComplaintId}
            onAddReply={handleAddReply}
          />
        );
      case 'smart-triage':
        return <SmartTriagePage anonymousMode={anonymousMode} />;
      case 'department-portal':
        return (
          <DepartmentPortalPage
            requests={requests}
            anonymousMode={anonymousMode}
            onUpdateStatus={handleUpdateStatus}
            onNotify={(msg) => showToast(msg)}
          />
        );
      case 'anonymous-reporting':
        return <AnonymousReportingPage />;
      case 'knowledge-hub':
        return <KnowledgeHubPage />;
      case 'analytics':
        return <AnalyticsInsightsPage onNotify={(msg) => showToast(msg)} />;
    }
  };

  return (
    <div
      data-anonymous={anonymousMode ? 'true' : 'false'}
      className="cc-theme-transition min-h-screen bg-[var(--cc-bg)] text-[var(--cc-text)]"
    >
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        pendingCount={pendingCount}
        triageCount={triageCount}
        anonymousMode={anonymousMode}
      />

      {/* Main Content Shell */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[280px]'
        }`}
      >
        <TopNavbar
          activeNav={activeNav}
          requests={requests}
          anonymousMode={anonymousMode}
          onToggleAnonymousMode={() => setAnonymousMode((prev) => !prev)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveNav}
          onSelectRequest={setSelectedComplaintId}
        />

        {anonymousMode && (
          <PrivacyBanner onTurnOff={() => setAnonymousMode(false)} />
        )}

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-6">
          {renderPage()}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
