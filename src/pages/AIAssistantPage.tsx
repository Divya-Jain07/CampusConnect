import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Paperclip,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import type { NavId } from '../types/navigation';
import { askStudentAssistant } from '../services/groqAi';
import { maskPiiInText } from '../utils/privacyMask';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  attachment?: string;
  suggestion?: {
    department: string;
    urgency: string;
    policyRef: string;
  };
}

interface ConversationThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const SUGGESTED_PROMPTS = [
  'My scholarship is approved but tuition still shows a pending balance.',
  'Two of my mid-semester exams are scheduled at the exact same time.',
  'How do I apply for medical leave during finals week?',
  'Hostel Block C Wi-Fi has been dropping every 10 minutes.',
];

export const AIAssistantPage: React.FC<{
  anonymousMode: boolean;
  onNavigate: (id: NavId) => void;
}> = ({ anonymousMode, onNavigate }) => {
  const createWelcomeMessage = (): ChatMessage => ({
    id: 'welcome',
    role: 'assistant',
    text: `Hello ${
      anonymousMode ? 'Student' : 'Pranay'
    }. Describe your academic, financial, hostel, or campus concern in plain language. I will surface relevant university policies and route your case to the right department if needed.`,
  });

  const [threads, setThreads] = useState<ConversationThread[]>([
    {
      id: 'thread-1',
      title: 'Current Support Session',
      updatedAt: 'Active',
      messages: [createWelcomeMessage()],
    },
    {
      id: 'thread-2',
      title: 'Scholarship Fee Hold Inquiry',
      updatedAt: 'Yesterday',
      messages: [
        {
          id: 't2-u1',
          role: 'user',
          text: 'How do I request a fee deferment while my scholarship is processing?',
        },
        {
          id: 't2-a1',
          role: 'assistant',
          text: 'Under Policy KB-102, submitting your scholarship approval letter triggers an automatic 14-day late-fee hold while the bursar reconciles the batch.',
          suggestion: {
            department: 'Financial Aid Office',
            urgency: 'Critical',
            policyRef: 'KB-102 • Scholarship Renewal',
          },
        },
      ],
    },
  ]);

  const [activeThreadId, setActiveThreadId] = useState('thread-1');
  const [input, setInput] = useState('');
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const handleNewThread = () => {
    const id = `thread-${Date.now()}`;
    const newThread: ConversationThread = {
      id,
      title: 'New Support Session',
      updatedAt: 'Just now',
      messages: [createWelcomeMessage()],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(id);
  };

  const handleClearActive = () => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: [createWelcomeMessage()] }
          : t
      )
    );
  };

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
      attachment: attachedFile ?? undefined,
    };

    const updatedMessages = [...activeThread.messages, userMsg];
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              title:
                t.messages.length <= 1
                  ? content.slice(0, 34) + (content.length > 34 ? '…' : '')
                  : t.title,
              updatedAt: 'Just now',
              messages: updatedMessages,
            }
          : t
      )
    );

    if (!text) setInput('');
    setAttachedFile(null);
    setIsLoading(true);

    try {
      const history = updatedMessages.map((m) => ({
        role: m.role,
        content: m.text,
      }));
      const aiResult = await askStudentAssistant(history);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `a-${Date.now()}`,
                    role: 'assistant',
                    text: aiResult.reply,
                    suggestion: aiResult.suggestion,
                  },
                ],
              }
            : t
        )
      );
    } catch {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `err-${Date.now()}`,
                    role: 'assistant',
                    text: 'I could not reach the live AI service right now. Please try again or submit a ticket directly via Submit a Request.',
                  },
                ],
              }
            : t
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Conversation History Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <Card variant="compact" className="space-y-3">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              leftIcon={<MessageSquarePlus className="h-3.5 w-3.5" />}
              onClick={handleNewThread}
            >
              New Conversation
            </Button>

            <div className="space-y-1 pt-1">
              <p className="cc-label px-1">Recent Sessions</p>
              {threads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveThreadId(t.id)}
                  className={`w-full rounded-[var(--cc-radius-md)] px-3 py-2 text-left transition-colors ${
                    t.id === activeThread.id
                      ? 'bg-[var(--cc-accent-bg)] text-[var(--cc-primary)]'
                      : 'text-[var(--cc-text-muted)] hover:bg-[var(--cc-surface-subtle)] hover:text-[var(--cc-text)]'
                  }`}
                >
                  <p className="truncate text-xs font-semibold">{t.title}</p>
                  <p className="text-[10px] opacity-75">{t.updatedAt}</p>
                </button>
              ))}
            </div>
          </Card>

          <Card variant="compact" className="space-y-2.5">
            <p className="cc-label">Suggested Questions</p>
            <div className="space-y-1.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSend(prompt)}
                  className="w-full rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)]/70 p-2.5 text-left text-xs text-[var(--cc-text)] hover:border-[var(--cc-primary)]/40 disabled:opacity-50 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </Card>
        </aside>

        {/* Messaging Workspace */}
        <Card
          variant="default"
          className="lg:col-span-9 flex h-[calc(100vh-11.5rem)] min-h-[540px] flex-col p-0 overflow-hidden"
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-[var(--cc-border)] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[var(--cc-radius-md)] bg-[var(--cc-accent-bg)] text-[var(--cc-primary)]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="cc-card-title">CampusConnect AI Assistant</h2>
                <p className="cc-caption">
                  Policy-grounded answers & automatic department routing
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="success">Live AI</Badge>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={handleClearActive}
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {activeThread.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--cc-radius-md)] bg-[var(--cc-primary)] text-white">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[78%] rounded-[var(--cc-radius-lg)] px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[var(--cc-primary)] text-white'
                      : 'border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)]/70 text-[var(--cc-text)]'
                  }`}
                >
                  {msg.attachment && (
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded bg-white/15 px-2 py-0.5 text-[11px]">
                      <Paperclip className="h-3 w-3" />
                      {msg.attachment}
                    </div>
                  )}
                  <p>{maskPiiInText(msg.text, anonymousMode)}</p>

                  {msg.suggestion && (
                    <div className="mt-3 rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-card-bg)] p-3 text-xs">
                      <div className="flex items-center justify-between text-[var(--cc-primary)] font-semibold">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Recommended Routing
                        </span>
                        <span className="text-[11px] font-normal text-[var(--cc-text-muted)]">
                          {msg.suggestion.policyRef}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[var(--cc-text)]">
                        Department: <strong>{msg.suggestion.department}</strong>{' '}
                        · Urgency: <strong>{msg.suggestion.urgency}</strong>
                      </p>
                      <Button
                        variant="primary"
                        size="sm"
                        className="mt-2.5"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                        onClick={() => onNavigate('submit-request')}
                      >
                        Convert to Formal Request
                      </Button>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--cc-radius-md)] bg-[var(--cc-pine)] text-white">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--cc-radius-md)] bg-[var(--cc-primary)] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-[var(--cc-radius-lg)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-4 py-2.5 text-xs text-[var(--cc-text-muted)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--cc-primary)]" />
                  <span>Analyzing policy & routing...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-[var(--cc-border)] p-4 space-y-2"
          >
            {attachedFile && (
              <div className="inline-flex items-center gap-2 rounded-md border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-2.5 py-1 text-xs text-[var(--cc-text)]">
                <Paperclip className="h-3 w-3" />
                <span>{attachedFile}</span>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  className="text-[var(--cc-text-muted)] hover:text-[var(--cc-text)]"
                >
                  ×
                </button>
              </div>
            )}
            <div className="flex items-center gap-2 rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-3 py-2 focus-within:border-[var(--cc-primary)] focus-within:bg-[var(--cc-card-bg)] transition-colors">
              <button
                type="button"
                onClick={() => setAttachedFile('student_document.pdf')}
                title="Attach file"
                className="rounded-md p-1.5 text-[var(--cc-text-muted)] hover:bg-[var(--cc-card-bg)] hover:text-[var(--cc-text)] transition-colors"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your problem (e.g., exam clash, scholarship hold, hostel Wi-Fi)..."
                className="flex-1 bg-transparent text-sm text-[var(--cc-text)] placeholder-[var(--cc-text-muted)] focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!input.trim() || isLoading}
                rightIcon={<Send className="h-3.5 w-3.5" />}
              >
                Send
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageContainer>
  );
};
