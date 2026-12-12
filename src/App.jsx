import { GraduationCap, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import TopBar from './components/TopBar.jsx'
import RequestDetail from './components/RequestDetail.jsx'
import Login from './components/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Assistant from './pages/Assistant.jsx'
import MyRequests from './pages/MyRequests.jsx'
import Tracking from './pages/Tracking.jsx'
import Resources from './pages/Resources.jsx'
import Chatbot from './pages/Chatbot.jsx'
import Settings from './pages/Settings.jsx'
import Staff from './pages/Staff.jsx'
import {
  addAttachments,
  addInternalNote,
  addStudentUpdate,
  clearAllData,
  createRequest,
  findRecentDuplicate,
  listRequests,
  updateReferralStatus,
  updateStatus,
} from './services/store.js'
import {
  authenticate,
  endSession,
  getLastSeen,
  getPreferences,
  getSession,
  markNotificationsSeen,
  savePreferences,
  startSession,
} from './services/accounts.js'
import { buildNotifications, filterNotifications } from './utils/notifications.js'

export default function App() {
  const [session, setSession] = useState(() => getSession())
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('home')
  const [query, setQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [staffDepartment, setStaffDepartment] = useState('All')
  const [assistantSeed, setAssistantSeed] = useState('')
  const [assistantKey, setAssistantKey] = useState(0)
  const [focusId, setFocusId] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [preferences, setPreferences] = useState(() => (session ? getPreferences(session.id) : null))
  const [lastSeen, setLastSeen] = useState(() => (session ? getLastSeen(session.id) : 0))

  const refresh = useCallback(async () => {
    try {
      const list = await listRequests()
      setRequests(list)
    } catch (error) {
      console.warn('Campus Connect: requests could not be loaded.', error)
      setRequests([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!session) return
    setPreferences(getPreferences(session.id))
    setLastSeen(getLastSeen(session.id))
    setView(session.role === 'staff' ? 'staff' : 'home')
    setQuery('')
    setActiveId(null)
    setFocusId(null)
    setChatMessages([])
  }, [session])

  const visibleRequests = useMemo(
    () =>
      session?.role === 'student'
        ? requests.filter((request) => request.ownerId === session.id)
        : requests,
    [requests, session],
  )

  const activeRequest = useMemo(
    () => visibleRequests.find((request) => request.id === activeId) || null,
    [visibleRequests, activeId],
  )

  const notifications = useMemo(() => {
    const items = buildNotifications(visibleRequests)
    return filterNotifications(items, preferences)
  }, [visibleRequests, preferences])

  const unreadCount = useMemo(
    () => notifications.filter((item) => new Date(item.at).getTime() > lastSeen).length,
    [notifications, lastSeen],
  )

  const navigate = useCallback((next) => {
    setView(next)
    setSidebarOpen(false)
    setQuery('')
    setActiveId(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const openAssistant = useCallback(
    (seed = '') => {
      setAssistantSeed(seed)
      setAssistantKey((key) => key + 1)
      navigate('assistant')
    },
    [navigate],
  )

  const openRequest = useCallback(
    (requestOrId) => {
      const id = typeof requestOrId === 'string' ? requestOrId : requestOrId?.id
      if (!id) return
      const match = visibleRequests.find((request) => request.id === id)
      if (match) setActiveId(match.id)
    },
    [visibleRequests],
  )

  const markSeen = useCallback(() => {
    if (!session) return
    setLastSeen(markNotificationsSeen(session.id))
  }, [session])

  const updatePreference = useCallback(
    (patch) => {
      if (!session) return
      const next = savePreferences(session.id, { ...preferences, ...patch })
      setPreferences(next)
    },
    [session, preferences],
  )

  const handleLogin = useCallback(async (username, password, role) => {
    const account = authenticate(username, password, role)
    if (!account) {
      return {
        ok: false,
        error: `No ${role} account matches those details. Check the username and password.`,
      }
    }
    const active = startSession(account)
    setLoading(true)
    setSession(active)
    await refresh()
    return { ok: true }
  }, [refresh])

  const handleLogout = useCallback(() => {
    endSession()
    setSession(null)
    setRequests([])
    setPreferences(null)
    setLastSeen(0)
    setView('home')
    setQuery('')
    setActiveId(null)
    setChatMessages([])
    setLoading(true)
  }, [])

  const handleClearData = useCallback(async () => {
    try {
      await clearAllData()
    } catch (error) {
      console.warn('Campus Connect: local data could not be cleared.', error)
    }
    setRequests([])
    setPreferences(null)
    setLastSeen(0)
    endSession()
    setSession(null)
    setView('home')
    setActiveId(null)
    setChatMessages([])
    setLoading(true)
  }, [])

  const submitRequest = useCallback(
    async ({
      description,
      answers,
      result,
      humanRequested,
      files,
      filePermissions,
      anonymousMode: overrideAnonMode,
      anonymousUsername: overrideAnonUsername,
      selectedConcerns,
      categoryAnswers,
      overallImpact,
      referrals,
      documentPermissions,
    }) => {
      const effectiveAnonMode =
        typeof overrideAnonMode === 'boolean'
          ? overrideAnonMode
          : Boolean(preferences?.anonymousMode)
      const effectiveAnonUsername =
        overrideAnonUsername !== undefined
          ? overrideAnonUsername
          : preferences?.anonymousUsername || ''

      const duplicate = await findRecentDuplicate(session.id, description)
      if (duplicate) return { request: duplicate, duplicate: true }

      const request = await createRequest({
        owner: session,
        description,
        answers,
        result,
        humanRequested,
        anonymousMode: effectiveAnonMode,
        anonymousUsername: effectiveAnonUsername,
        selectedConcerns,
        categoryAnswers,
        overallImpact,
        referrals,
        documentPermissions,
      })

      let saved = request
      if (files?.length) {
        saved = (await addAttachments(request.id, files, filePermissions)) || request
      }
      await refresh()
      return { request: saved, duplicate: false }
    },
    [session, preferences, refresh],
  )

  const changeStatus = useCallback(
    async (id, status) => {
      const updated = await updateStatus(id, status, session.name)
      await refresh()
      return updated
    },
    [session, refresh],
  )

  const changeReferralStatus = useCallback(
    async (id, department, referralStatus) => {
      const actor = department ? `${department} (${session.name})` : session.name
      const updated = await updateReferralStatus(id, department, referralStatus, actor)
      await refresh()
      return updated
    },
    [session, refresh],
  )

  const studentUpdate = useCallback(
    async (id, text, department = '') => {
      const actor = department ? `${department} (${session.name})` : session.name
      const updated = await addStudentUpdate(id, text, actor, department)
      await refresh()
      return updated
    },
    [session, refresh],
  )

  const internalNote = useCallback(
    async (id, text, department = '') => {
      const actor = department ? `${department} (${session.name})` : session.name
      const updated = await addInternalNote(id, text, actor, department)
      await refresh()
      return updated
    },
    [session, refresh],
  )

  const trackRequest = useCallback(
    (request) => {
      navigate('tracking')
      setFocusId(request.id)
    },
    [navigate],
  )

  if (!session) {
    return <Login onLogin={handleLogin} />
  }

  const isStaff = session.role === 'staff'
  const currentView = isStaff && !['settings', 'chatbot'].includes(view) ? 'staff' : view
  const focusMode = currentView === 'assistant' && !isStaff

  return (
    <div className="min-h-screen bg-ivory">
      <Sidebar
        session={session}
        view={currentView}
        onNavigate={navigate}
        onGetSupport={openAssistant}
        onLogout={handleLogout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={focusMode}
      />

      <div className={focusMode ? '' : 'lg:pl-[272px]'}>
        <TopBar
          session={session}
          view={currentView}
          query={query}
          onQueryChange={setQuery}
          onMenu={() => setSidebarOpen(true)}
          onNavigate={navigate}
          notifications={notifications}
          unreadCount={unreadCount}
          showBadge={preferences?.showBadge !== false}
          anonymousMode={Boolean(preferences?.anonymousMode)}
          anonymousUsername={preferences?.anonymousUsername || ''}
          onUpdateAnonymous={updatePreference}
          onOpenRequest={openRequest}
          onMarkSeen={markSeen}
          onLogout={handleLogout}
        />

        <main className="relative px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-7">
          {loading ? (
            <div className="page-shell flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
              <p className="text-sm text-muted">Loading your workspace…</p>
            </div>
          ) : (
            <>
              {currentView === 'home' && !isStaff && (
                <Dashboard
                  user={session}
                  requests={visibleRequests}
                  notifications={notifications}
                  query={query}
                  onGetSupport={openAssistant}
                  onNavigate={navigate}
                  onOpenRequest={openRequest}
                />
              )}

              {currentView === 'assistant' && !isStaff && (
                <Assistant
                  key={assistantKey}
                  initialText={assistantSeed}
                  user={session}
                  anonymousMode={Boolean(preferences?.anonymousMode)}
                  anonymousUsername={preferences?.anonymousUsername || ''}
                  onUpdateAnonymous={updatePreference}
                  onSubmit={submitRequest}
                  onNavigate={navigate}
                  onTrack={trackRequest}
                />
              )}

              {currentView === 'requests' && !isStaff && (
                <MyRequests
                  requests={visibleRequests}
                  query={query}
                  onOpenRequest={openRequest}
                  onGetSupport={openAssistant}
                />
              )}

              {currentView === 'tracking' && !isStaff && (
                <Tracking
                  requests={visibleRequests}
                  focusId={focusId}
                  onOpenRequest={openRequest}
                  onGetSupport={openAssistant}
                  onNavigate={navigate}
                />
              )}

              {currentView === 'chatbot' && (
                <Chatbot
                  user={session}
                  requests={visibleRequests}
                  messages={chatMessages}
                  onMessagesChange={setChatMessages}
                  onGetSupport={openAssistant}
                  onNavigate={navigate}
                  onOpenRequest={openRequest}
                  onTrack={trackRequest}
                />
              )}

              {currentView === 'resources' && !isStaff && (
                <Resources query={query} onGetSupport={openAssistant} />
              )}

              {currentView === 'settings' && (
                <Settings
                  user={session}
                  preferences={preferences}
                  onPreferenceChange={updatePreference}
                  onClearData={handleClearData}
                  onLogout={handleLogout}
                />
              )}

              {currentView === 'staff' && isStaff && (
                <Staff
                  user={session}
                  requests={visibleRequests}
                  department={staffDepartment}
                  onDepartmentChange={setStaffDepartment}
                  onStatusChange={changeStatus}
                  onReferralStatusChange={changeReferralStatus}
                  onOpenRequest={openRequest}
                />
              )}
            </>
          )}

          {!loading && !isStaff && currentView === 'home' && (
            <footer className="page-shell mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-4 text-[11px] text-muted">
              <p className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5" />
                Campus Connect · Student support
              </p>
              <p>Requests are stored in this browser and linked to your account.</p>
            </footer>
          )}
        </main>
      </div>

      <RequestDetail
        request={activeRequest}
        role={session.role}
        staffDepartment={isStaff ? staffDepartment : 'All'}
        onClose={() => setActiveId(null)}
        onStatusChange={isStaff ? changeStatus : undefined}
        onReferralStatusChange={isStaff ? changeReferralStatus : undefined}
        onStudentUpdate={isStaff ? studentUpdate : undefined}
        onInternalNote={isStaff ? internalNote : undefined}
      />
    </div>
  )
}
