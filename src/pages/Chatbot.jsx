import {
  ArrowRight,
  Bot,
  FileCheck2,
  RotateCcw,
  Send,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createWelcomeMessage, generateChatReply } from '../utils/chatbot.js'
import { formatTime } from '../utils/format.js'

const CAPABILITIES = [
  'Describe a concern to see which campus team fits best.',
  'Enter a request ID (CC-XXXXXX) to check status and updates.',
  'Ask about any of the 12 university support departments.',
  'Ask how requests, attachments, priorities or privacy work.',
]

export default function Chatbot({
  user,
  requests,
  messages,
  onMessagesChange,
  onGetSupport,
  onNavigate,
  onOpenRequest,
  onTrack,
}) {
  const [input, setInput] = useState('')
  const endRef = useRef(null)
  const isStaff = user?.role === 'staff'

  useEffect(() => {
    if (messages.length === 0) {
      onMessagesChange([createWelcomeMessage(user, requests)])
    }
  }, [messages.length, user, requests, onMessagesChange])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages])

  function sendText(rawText) {
    const text = String(rawText || '').trim()
    if (!text) return

    const now = new Date().toISOString()
    const userMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      at: now,
      text,
    }

    const reply = generateChatReply({ message: text, user, requests })
    const botMessage = {
      id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'bot',
      at: new Date().toISOString(),
      ...reply,
    }

    onMessagesChange((previous) => [...previous, userMessage, botMessage])
    setInput('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendText(input)
  }

  function handleAction(action) {
    if (action.kind === 'assistant') {
      onGetSupport(action.payload || '')
      return
    }
    if (action.kind === 'navigate') {
      onNavigate(action.payload)
      return
    }
    if (action.kind === 'openRequest') {
      onOpenRequest(action.payload)
      return
    }
    if (action.kind === 'trackRequest') {
      onTrack(action.payload)
    }
  }

  function resetConversation() {
    onMessagesChange([createWelcomeMessage(user, requests)])
    setInput('')
  }

  return (
    <div className="page-shell">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[700px]">
          <p className="label">Support chatbot</p>
          <h1 className="mt-2 text-[32px] leading-tight text-teal-950 sm:text-[38px]">
            Ask Campus Connect
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Get quick answers about campus support teams, check a request ID or find where to start
            without leaving your browser.
          </p>
        </div>

        <button type="button" onClick={resetConversation} className="btn-quiet">
          <RotateCcw className="h-4 w-4" />
          New chat
        </button>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="card flex h-[640px] flex-col overflow-hidden" aria-label="Support chat">
          <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-white/60 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-teal-800 text-ivory">
                <Bot className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-sm font-semibold text-teal-950">Campus Connect Assistant</p>
                <p className="flex items-center gap-1.5 text-[11px] text-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
                  Local support guide · private to this browser
                </p>
              </div>
            </div>
            {!isStaff && (
              <button
                type="button"
                onClick={() => onGetSupport('')}
                className="inline-flex items-center gap-1.5 rounded-full border border-teal-800/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:border-teal-800 hover:bg-teal-800 hover:text-white"
              >
                Get Support
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
            {messages.map((item) => (
              <ChatBubble
                key={item.id}
                message={item}
                onSuggestion={sendText}
                onAction={handleAction}
              />
            ))}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-line/80 bg-white/75 px-4 py-3.5 sm:px-5"
          >
            <div className="flex items-center gap-2.5">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={
                  isStaff
                    ? 'Ask about queue summary, urgent cases, or a CC-XXXXXX ID...'
                    : 'Describe a concern, ask a question, or enter CC-XXXXXX...'
                }
                aria-label="Message Campus Connect chatbot"
                className="h-11 flex-1 rounded-full border border-line bg-white px-4 text-sm text-ink placeholder:text-muted/70 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/10"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="btn-primary h-11 px-5"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-teal-950">
              <FileCheck2 className="h-4 w-4 text-teal-700" />
              What I can help with
            </p>
            <ol className="mt-3 space-y-3 text-[13px] leading-relaxed text-muted">
              {CAPABILITIES.map((line, index) => (
                <li key={line} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ivory text-[10px] font-semibold text-teal-900">
                    {index + 1}
                  </span>
                  {line}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[26px] border border-line bg-white/70 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-teal-950">
              <UserRound className="h-4 w-4 text-teal-700" />
              {isStaff ? 'Recent queue items' : 'Quick request check'}
            </p>
            {requests.length === 0 ? (
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                No requests saved yet. Once a request is submitted, you can check its status right
                from here.
              </p>
            ) : (
              <div className="mt-3 space-y-1.5">
                {requests.slice(0, 3).map((request) => (
                  <button
                    key={request.id}
                    type="button"
                    onClick={() => sendText(`Check ${request.id}`)}
                    className="flex w-full items-center justify-between rounded-2xl border border-line/80 bg-ivory/70 px-3 py-2 text-left text-xs transition-colors hover:border-teal-800/30 hover:bg-white"
                  >
                    <span className="font-mono font-semibold text-teal-900">{request.id}</span>
                    <span className="text-muted">{request.status}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[26px] border border-[#E9C0C0] bg-[#FCEFEF] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7F2626]">
              <TriangleAlert className="h-4 w-4" />
              In immediate danger?
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-[#8C3A3A]">
              Contact your local emergency number or campus security now. Automated chat cannot
              handle an emergency.
            </p>
            {!isStaff && (
              <button
                type="button"
                onClick={() => onGetSupport('')}
                className="btn mt-3 h-9 w-full justify-center border border-[#D9A6A6] bg-white text-xs font-semibold text-[#8C3A3A] hover:bg-[#F9E4E4]"
              >
                Open Get Support
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function ChatBubble({ message, onSuggestion, onAction }) {
  const isUser = message.sender === 'user'
  const isUrgent = message.tone === 'urgent'

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-[22px] rounded-br-md bg-teal-800 px-4 py-3 text-sm leading-relaxed text-white shadow-soft">
          <p>{message.text}</p>
          <p className="mt-1 text-right text-[10px] text-white/65">{formatTime(message.at)}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2.5">
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          isUrgent ? 'bg-[#FBEAEA] text-[#9B2C2C]' : 'bg-mint text-teal-800'
        }`}
      >
        {isUrgent ? <TriangleAlert className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </span>

      <div className="min-w-0 max-w-[88%] space-y-2.5">
        <div
          className={`rounded-[22px] rounded-tl-md border px-4 py-3 text-sm leading-relaxed ${
            isUrgent
              ? 'border-[#E9C0C0] bg-[#FCEFEF] text-[#7F2626]'
              : 'border-line/80 bg-white/90 text-ink'
          }`}
        >
          <p>{message.text}</p>

          {message.card && (
            <div
              className={`mt-3 rounded-2xl border p-3.5 ${
                isUrgent
                  ? 'border-[#E9C0C0] bg-white/80 text-[#7F2626]'
                  : 'border-line bg-ivory/80 text-ink'
              }`}
            >
              {message.card.eyebrow && (
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {message.card.eyebrow}
                </p>
              )}
              <p className="mt-0.5 text-[14px] font-semibold text-teal-950">{message.card.title}</p>
              {message.card.subtitle && (
                <p className="mt-0.5 text-xs text-muted">{message.card.subtitle}</p>
              )}

              {message.card.details?.length > 0 && (
                <dl className="mt-2.5 space-y-1.5 border-t border-line/70 pt-2.5 text-xs">
                  {message.card.details.map((detail) => (
                    <div key={detail.label}>
                      <dt className="font-semibold text-ink/75">{detail.label}</dt>
                      <dd className="text-muted">{detail.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {message.card.bullets?.length > 0 && (
                <ul className="mt-2.5 space-y-1 border-t border-line/70 pt-2.5 text-xs text-ink/80">
                  {message.card.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-teal-700" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {message.actions?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {message.actions.map((action) => (
                <button
                  key={`${action.label}-${action.kind}`}
                  type="button"
                  onClick={() => onAction(action)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-teal-800/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:border-teal-800 hover:bg-teal-800 hover:text-white"
                >
                  {action.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          )}

          <p className="mt-1.5 text-[10px] text-muted">{formatTime(message.at)}</p>
        </div>

        {message.suggestions?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onSuggestion(suggestion)}
                className="chip border-line bg-white/80 text-ink/80 hover:border-teal-800/35 hover:bg-white hover:text-teal-900"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
