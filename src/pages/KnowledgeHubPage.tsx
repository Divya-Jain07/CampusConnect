import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Loader2,
  Mail,
  Phone,
  Search,
  Sparkles,
} from 'lucide-react';
import { KNOWLEDGE_ARTICLES } from '../data/mockData';
import type { KnowledgeArticle } from '../types/navigation';
import { synthesizeKnowledgeAnswer } from '../services/groqAi';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

const CATEGORIES: Array<'All' | KnowledgeArticle['category']> = [
  'All',
  'Academic Policies',
  'Scholarships & Aid',
  'Examination Rules',
  'Hostel & Campus',
  'Wellness & Conduct',
];

const DEPT_CONTACTS = [
  { dept: 'Financial Aid Office', email: 'finaid@university.edu', ext: '2140' },
  { dept: 'Controller of Exams', email: 'exams@university.edu', ext: '2210' },
  { dept: 'Campus IT Services', email: 'helpdesk@university.edu', ext: '3000' },
  { dept: 'Wellness & Counseling', email: 'wellness@university.edu', ext: '4400' },
];

export const KnowledgeHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] =
    useState<'All' | KnowledgeArticle['category']>('All');
  const [expandedId, setExpandedId] = useState<string>('KB-101');
  const [aiSynthesis, setAiSynthesis] = useState<string>('');
  const [synthesizing, setSynthesizing] = useState(false);

  const filtered = KNOWLEDGE_ARTICLES.filter((art) => {
    const matchesCat = category === 'All' || art.category === category;
    const matchesQuery =
      !query.trim() ||
      art.title.toLowerCase().includes(query.toLowerCase()) ||
      art.summary.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  useEffect(() => {
    const q = query.trim();
    if (q.length < 4) {
      setAiSynthesis('');
      return;
    }

    const timer = setTimeout(async () => {
      setSynthesizing(true);
      try {
        const answer = await synthesizeKnowledgeAnswer(q);
        setAiSynthesis(answer);
      } catch {
        setAiSynthesis('');
      } finally {
        setSynthesizing(false);
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <PageContainer>
      {/* Editorial Search & Category Filter */}
      <Card className="p-5 space-y-4">
        <div className="cc-theme-transition flex items-center gap-2.5 rounded-[var(--cc-radius-md)] border border-[var(--cc-border)] bg-[var(--cc-surface-subtle)] px-4 py-3 focus-within:border-[var(--cc-primary)] focus-within:bg-[var(--cc-card-bg)]">
          <Search className="h-4 w-4 text-[var(--cc-text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search university policies, scholarship rules, exam rescheduling, or hostel SLAs..."
            className="flex-1 bg-transparent text-sm text-[var(--cc-text)] placeholder-[var(--cc-text-muted)] focus:outline-none"
          />
          <Badge variant="success">
            <Sparkles className="h-3 w-3" />
            AI Semantic Search
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-[var(--cc-radius-md)] px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-[var(--cc-primary)] text-white'
                  : 'bg-[var(--cc-surface-subtle)] text-[var(--cc-text-muted)] hover:text-[var(--cc-text)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* AI Policy Synthesis */}
      {(synthesizing || aiSynthesis) && query.trim().length >= 4 && (
        <Card variant="highlighted">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cc-primary)]">
            {synthesizing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>AI Policy Synthesis</span>
          </div>
          <p className="mt-2 cc-body-text">
            {synthesizing ? 'Synthesizing policy answer...' : aiSynthesis}
          </p>
        </Card>
      )}

      {/* Main Content Grid: Editorial Articles + Department Directory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <Card variant="default" className="lg:col-span-8 p-0 divide-y divide-[var(--cc-border)] overflow-hidden">
          {filtered.map((art) => {
            const isOpen = expandedId === art.id;
            return (
              <div key={art.id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : art.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-[var(--cc-surface-subtle)]/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 cc-caption">
                      <span className="font-mono font-semibold text-[var(--cc-primary)]">
                        {art.id}
                      </span>
                      <span>·</span>
                      <span>{art.category}</span>
                      <span>·</span>
                      <span>{art.updatedAt}</span>
                      <span>·</span>
                      <span>{art.readTime}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--cc-text)]">
                      {art.title}
                    </h3>
                    <p className="cc-secondary-text">{art.summary}</p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--cc-text-muted)] transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-[var(--cc-border)] bg-[var(--cc-surface-subtle)]/50 px-5 py-4 space-y-2.5">
                    {art.content.map((para, idx) => (
                      <p
                        key={idx}
                        className="text-xs text-[var(--cc-text)] leading-relaxed flex items-start gap-2"
                      >
                        <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--cc-primary)] mt-0.5" />
                        <span>{para}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </Card>

        <aside className="lg:col-span-4 space-y-4">
          <Card className="space-y-3">
            <h3 className="cc-card-title">Department Contact Directory</h3>
            <div className="divide-y divide-[var(--cc-border)]">
              {DEPT_CONTACTS.map((c) => (
                <div key={c.dept} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="text-xs font-semibold text-[var(--cc-text)]">
                    {c.dept}
                  </p>
                  <div className="mt-1 flex items-center justify-between cc-caption">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {c.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      Ext. {c.ext}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
};
