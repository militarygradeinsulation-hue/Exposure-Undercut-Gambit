/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, ErrorInfo, ReactNode, useRef, useEffect } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Globe,
  DollarSign,
  Copy,
  Check,
  Download,
  Zap,
  BarChart3,
  Search,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Code,
  Layers,
  MessageSquare,
  Send,
  User,
  Sparkles,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  Share2
} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 max-w-xl mx-auto my-12 bg-neutral-900 border border-red-800/80 rounded-xl text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-white">Something went wrong while rendering</h2>
          <p className="text-xs text-neutral-400 font-mono bg-neutral-950 p-3 rounded text-left overflow-auto max-h-32">
            {this.state.error?.message || 'Unknown render error'}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs rounded-lg inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

interface VerifiedIssue {
  id: string;
  category: "Website SEO & Technical" | "Conversion & CTA" | "Tracking & Retargeting" | "LinkedIn & Omnichannel" | "Messaging & Positioning";
  severity: "Critical" | "Warning" | "Optimization";
  title: string;
  evidence: string;
  impactDesc: string;
  estimatedCostK: number;
  fixRecommendation: string;
  codeSnippet?: string;
}

interface WebsiteTelemetry {
  url: string;
  domain: string;
  reachable: boolean;
  statusCode?: number;
  responseTimeMs: number;
  isHttps: boolean;
  hasViewport: boolean;
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescLength: number;
  og: {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
  };
  twitter: {
    card?: string;
    title?: string;
    image?: string;
  };
  canonicalUrl?: string;
  h1: string[];
  h2: string[];
  images: {
    total: number;
    missingAlt: number;
    missingAltPercent: number;
    sampleMissing: string[];
  };
  ctas: {
    buttonsFound: number;
    sampleCtas: string[];
    hasPrimaryCta: boolean;
  };
  tracking: {
    hasLinkedinInsight: boolean;
    hasGoogleAnalytics: boolean;
    hasMetaPixel: boolean;
    detectedTools: string[];
  };
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    youtube?: string;
  };
  heroSnippet: string;
  discoveredCompanyName: string;
}

interface GroundingData {
  facts: string;
  sources: Array<{ title: string; uri: string }>;
  recentInitiatives: string[];
}

interface PostPillar {
  pillar: string;
  title: string;
  hook: string;
  body: string;
  full_post: string;
  format: string;
  cta: string;
  description: string;
}

interface AnalysisResults {
  company: string;
  website: WebsiteTelemetry;
  linkedin: {
    url: string;
    handle: string;
    reachable: boolean;
    headline?: string;
    followers?: number;
    hasFeatured?: boolean;
  };
  grounding: GroundingData;
  issues: VerifiedIssue[];
  total_issues: number;
  critical_issues: number;
  warning_issues: number;
  est_annual_loss: number;
  health_score: number;
  posts: PostPillar[];
  blogExpose: {
    title: string;
    outline: string[];
  };
  outreachSequence: Array<{ step: number; action: string; detail: string }>;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const SAMPLE_TARGETS = [
  { name: 'Linear', website: 'https://linear.app', linkedin: 'https://www.linkedin.com/company/linear-app' },
  { name: 'Cal.com', website: 'https://cal.com', linkedin: 'https://www.linkedin.com/company/cal-com' },
  { name: 'Supabase', website: 'https://supabase.com', linkedin: 'https://www.linkedin.com/company/supabase' },
  { name: 'Stripe', website: 'https://stripe.com', linkedin: 'https://www.linkedin.com/company/stripe' },
];

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}

function MainApp() {
  const [websiteUrl, setWebsiteUrl] = useState('https://linear.app');
  const [linkedinUrl, setLinkedinUrl] = useState('https://www.linkedin.com/company/linear-app');
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'issues' | 'telemetry' | 'posts' | 'blog' | 'outreach' | 'chat'>('issues');
  const [copiedIndex, setCopiedIndex] = useState<number | string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');

  // Multi-turn chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "I am your Contrarian B2B Growth Auditor. Once you scan a website and LinkedIn URL, I will analyze the live HTML code, missing tracking pixels, and SEO gaps to give you exact code fixes and aggressive outreach hooks."
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const runLiveScan = async (targetWeb: string, targetLi: string) => {
    if (!targetWeb.trim() && !targetLi.trim()) {
      setErrorMsg("Please provide at least a Website URL or LinkedIn URL to scan.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteUrl: targetWeb.trim(),
          linkedinUrl: targetLi.trim()
        }),
      });
      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || "Failed to scan target");
      }
      setResults(data);
      // Reset chat context with fresh audit intro
      setChatMessages([
        {
          role: 'model',
          text: `Scan complete for ${data.company} (${data.website?.domain || 'target'}). I uncovered ${data.total_issues} verified issues totaling an estimated $${data.est_annual_loss}K annual revenue leakage. What would you like to explore or fix first?`
        }
      ]);
    } catch (e: any) {
      console.error('Scan Error:', e);
      setErrorMsg(e.message || "An error occurred during scanning. Please verify the URL.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: number | string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedIndex(id);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const exportCSV = () => {
    if (!results) return;
    try {
      const headers = ["Company", "Category", "Severity", "Issue Title", "Live Evidence", "Annual Loss ($K)", "Fix Recommendation"];
      const rows = (results.issues || []).map(i => [
        `"${(results.company || '').replace(/"/g, '""')}"`,
        `"${(i.category || '').replace(/"/g, '""')}"`,
        `"${(i.severity || '').replace(/"/g, '""')}"`,
        `"${(i.title || '').replace(/"/g, '""')}"`,
        `"${(i.evidence || '').replace(/"/g, '""')}"`,
        `"$${i.estimatedCostK || 0}K"`,
        `"${(i.fixRecommendation || '').replace(/"/g, '""')}"`
      ]);

      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${(results.company || 'target').toLowerCase()}_verified_audit.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('CSV Export Error:', err);
    }
  };

  const sendChatMessage = async (overrideText?: string) => {
    const textToSend = overrideText || inputMessage;
    if (!textToSend.trim() || chatLoading) return;

    const updated = [...chatMessages, { role: 'user' as const, text: textToSend.trim() }];
    setChatMessages(updated);
    if (!overrideText) setInputMessage('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated,
          auditContext: results
        })
      });
      const data = await res.json();
      if (data.text) {
        setChatMessages([...updated, { role: 'model', text: data.text }]);
      } else {
        setChatMessages([...updated, { role: 'model', text: data.error || 'Failed to generate response.' }]);
      }
    } catch (err: any) {
      setChatMessages([...updated, { role: 'model', text: `Error: ${err.message || 'Unable to connect to auditor.'}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  const filteredIssues = results?.issues ? results.issues.filter(i => {
    if (filterCategory === 'All') return true;
    return i.category === filterCategory;
  }) : [];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans antialiased selection:bg-amber-500 selection:text-neutral-950">
      {/* Top Navbar */}
      <header className="border-b border-neutral-800 bg-neutral-900/60 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center font-black text-neutral-950 text-lg shadow-lg shadow-amber-500/20">
              ⚡
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white text-base">Exposure Undercut Gambit</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-bold tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                Real-World Scanner v3.0
              </span>
            </div>
          </div>
          {results && (
            <div className="flex items-center gap-3">
              <button
                onClick={exportCSV}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export Audit CSV</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero & Scanner Inputs */}
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl space-y-3 mb-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5" />
              Live DOM Code Inspection + Google Search Grounding
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Scan Real Websites & LinkedIn Profiles for <span className="text-amber-400">Un-Fabricated</span> Revenue Leaks
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              No generic fluff or made-up statistics. We scrape the live HTML DOM for missing OpenGraph tags, uncaptioned images, conflicting H1s, and missing LinkedIn Insight retargeting pixels—then ground findings with real Google Search data.
            </p>
          </div>

          {/* Dual Input Form */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  Website URL (Inspects Live HTML Code)
                </label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runLiveScan(websiteUrl, linkedinUrl)}
                  placeholder="e.g. https://linear.app or stripe.com"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                  <Share2 className="w-3.5 h-3.5 text-amber-400" />
                  LinkedIn URL / Company Profile
                </label>
                <input
                  type="text"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runLiveScan(websiteUrl, linkedinUrl)}
                  placeholder="e.g. https://www.linkedin.com/company/linear-app"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm font-mono"
                />
              </div>
            </div>

            {/* Submit & Sample Targets */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-neutral-500 font-medium">Quick Test:</span>
                {SAMPLE_TARGETS.map((target) => (
                  <button
                    key={target.name}
                    type="button"
                    onClick={() => {
                      setWebsiteUrl(target.website);
                      setLinkedinUrl(target.linkedin);
                      runLiveScan(target.website, target.linkedin);
                    }}
                    className="text-xs px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-md border border-neutral-700 transition"
                  >
                    {target.name}
                  </button>
                ))}
              </div>

              <button
                onClick={() => runLiveScan(websiteUrl, linkedinUrl)}
                disabled={loading}
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-neutral-950" />
                    <span>Scraping Live HTML & Grounding...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Run Deep Live Audit</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/60 border border-red-800/80 rounded-xl text-xs text-red-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </section>

        {/* RESULTS SECTION */}
        {results && (
          <div className="space-y-6">
            {/* KPI Metrics Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 relative overflow-hidden">
                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1">Target Scanned</div>
                <div className="text-xl font-bold text-white truncate">{results.company}</div>
                <div className="text-xs text-neutral-500 mt-2 truncate flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  {results.website?.domain || 'Web verified'}
                </div>
              </div>

              <div className="bg-neutral-900 border border-red-900/40 rounded-xl p-5 relative overflow-hidden">
                <div className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-1 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" />
                  Est. Annual Leakage
                </div>
                <div className="text-3xl font-extrabold text-red-500">
                  ${results.est_annual_loss}K<span className="text-xs font-normal text-red-400/70">/yr</span>
                </div>
                <div className="text-xs text-neutral-400 mt-2">
                  Across {results.total_issues} verified code & conversion gaps
                </div>
              </div>

              <div className="bg-neutral-900 border border-amber-900/40 rounded-xl p-5 relative overflow-hidden">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Code & SEO Gaps
                </div>
                <div className="text-3xl font-extrabold text-amber-400">
                  {results.critical_issues} <span className="text-sm font-bold text-red-400">Critical</span>
                  <span className="text-xs text-neutral-400 font-normal ml-2">/ {results.warning_issues} Warnings</span>
                </div>
                <div className="text-xs text-neutral-500 mt-2">
                  DOM verified in {results.website?.responseTimeMs || 0}ms
                </div>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 relative overflow-hidden">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" />
                  Infrastructure Score
                </div>
                <div className="text-3xl font-extrabold text-emerald-400">
                  {results.health_score}<span className="text-sm text-neutral-500 font-normal">/100</span>
                </div>
                <div className="text-xs text-neutral-500 mt-2">
                  {results.website?.tracking?.hasLinkedinInsight ? "Retargeting active" : "0% LinkedIn Retargeting"}
                </div>
              </div>
            </div>

            {/* Live Search Grounding Alert Bar (Showing real citations) */}
            {results.grounding?.sources && results.grounding.sources.length > 0 && (
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-neutral-300 font-medium">
                    Google Search Grounding Verified Sources for <strong className="text-white">{results.company}</strong>:
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {results.grounding.sources.slice(0, 4).map((src, i) => (
                    <a
                      key={i}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-950 border border-neutral-800 hover:border-amber-500/50 rounded text-amber-400 hover:text-amber-300 transition"
                    >
                      <span className="max-w-[140px] truncate">{src.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Tab Navigation */}
            <div className="border-b border-neutral-800 flex items-center gap-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('issues')}
                className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  activeTab === 'issues'
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                Verified Issues ({results.total_issues})
              </button>

              <button
                onClick={() => setActiveTab('telemetry')}
                className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  activeTab === 'telemetry'
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Code className="w-4 h-4" />
                Live DOM Code Telemetry
              </button>

              <button
                onClick={() => setActiveTab('posts')}
                className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  activeTab === 'posts'
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Zap className="w-4 h-4" />
                Contrarian Content Arsenal (4 Pillars)
              </button>

              <button
                onClick={() => setActiveTab('blog')}
                className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  activeTab === 'blog'
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                Exposé Teardown Article
              </button>

              <button
                onClick={() => setActiveTab('outreach')}
                className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  activeTab === 'outreach'
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                7-Touch Outreach Sequence
              </button>

              <button
                onClick={() => setActiveTab('chat')}
                className={`py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                  activeTab === 'chat'
                    ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Audit AI Strategist Chat
              </button>
            </div>

            {/* TAB 1: VERIFIED ISSUES (Not Made Up) */}
            {activeTab === 'issues' && (
              <div className="space-y-4">
                {/* Category Filter */}
                <div className="flex items-center justify-between gap-4 flex-wrap bg-neutral-900 border border-neutral-800 p-3 rounded-xl">
                  <div className="text-xs text-neutral-400 font-medium">Filter by Category:</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {['All', 'Tracking & Retargeting', 'Website SEO & Technical', 'Conversion & CTA', 'Messaging & Positioning', 'LinkedIn & Omnichannel'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition ${
                          filterCategory === cat
                            ? 'bg-amber-500 text-neutral-950 border-amber-500'
                            : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Issues List */}
                <div className="space-y-4">
                  {filteredIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 hover:border-neutral-700 transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wide border ${
                              issue.severity === 'Critical'
                                ? 'bg-red-500/10 text-red-400 border-red-500/30'
                                : issue.severity === 'Warning'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            }`}
                          >
                            {issue.severity}
                          </span>
                          <span className="text-xs font-semibold text-neutral-400 bg-neutral-950 border border-neutral-800 px-2 py-0.5 rounded">
                            {issue.category}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-red-400 flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          Est. Leakage: ${issue.estimatedCostK}K/year
                        </div>
                      </div>

                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">{issue.title}</h3>
                        <p className="text-xs text-neutral-400 leading-relaxed">{issue.impactDesc}</p>
                      </div>

                      {/* Raw Verified Evidence Box */}
                      <div className="bg-neutral-950 border border-neutral-800/90 rounded-lg p-3 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                          <Code className="w-3.5 h-3.5 text-amber-400" />
                          Live DOM Evidence:
                        </div>
                        <div className="text-xs font-mono text-neutral-300 break-all">{issue.evidence}</div>
                      </div>

                      {/* Fix Recommendation */}
                      <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-lg p-3 space-y-1 text-xs">
                        <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Recommended Fix:
                        </div>
                        <p className="text-emerald-200/90 leading-relaxed">{issue.fixRecommendation}</p>
                      </div>

                      {/* Optional Code Snippet */}
                      {issue.codeSnippet && (
                        <div className="relative">
                          <pre className="text-xs font-mono bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-neutral-300 overflow-x-auto">
                            {issue.codeSnippet}
                          </pre>
                          <button
                            onClick={() => handleCopy(issue.codeSnippet!, issue.id)}
                            className="absolute top-2 right-2 px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-semibold rounded border border-neutral-700 flex items-center gap-1"
                          >
                            {copiedIndex === issue.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            {copiedIndex === issue.id ? 'Copied' : 'Copy Code'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}

                  {filteredIssues.length === 0 && (
                    <div className="text-center py-12 bg-neutral-900 border border-neutral-800 rounded-xl text-neutral-400 text-sm">
                      No issues found in this category.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: LIVE DOM CODE TELEMETRY */}
            {activeTab === 'telemetry' && (
              <div className="space-y-6">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Code className="w-5 h-5 text-amber-400" />
                        Scraped DOM Tree & Server Response
                      </h2>
                      <p className="text-xs text-neutral-400">
                        Raw verified elements extracted from {results.website?.url}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded">
                        <Clock className="w-3.5 h-3.5" />
                        {results.website?.responseTimeMs}ms TTFB
                      </span>
                      <span className="flex items-center gap-1 text-neutral-300 font-mono bg-neutral-950 border border-neutral-800 px-2.5 py-1 rounded">
                        Status: {results.website?.statusCode || 200}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Column 1: Core Meta Tags */}
                    <div className="space-y-4">
                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">Page Title (&lt;title&gt;)</div>
                        <div className="text-sm font-semibold text-white">{results.website?.title || 'None'}</div>
                        <div className="text-xs text-neutral-500">{results.website?.titleLength || 0} characters</div>
                      </div>

                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">Meta Description</div>
                        <div className="text-sm text-neutral-300">{results.website?.metaDescription || 'MISSING'}</div>
                        <div className="text-xs text-neutral-500">{results.website?.metaDescLength || 0} characters (ideal: 120-160)</div>
                      </div>

                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">H1 Headings ({results.website?.h1?.length || 0})</div>
                        {results.website?.h1 && results.website.h1.length > 0 ? (
                          <div className="space-y-1">
                            {results.website.h1.map((h, i) => (
                              <div key={i} className="text-xs font-mono text-neutral-300 bg-neutral-900 p-2 rounded border border-neutral-800">
                                {h}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-red-400 font-semibold">No &lt;h1&gt; tags found on page.</div>
                        )}
                      </div>
                    </div>

                    {/* Column 2: Tracking & Social Tags */}
                    <div className="space-y-4">
                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">Tracking Scripts Detected</div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs p-2 rounded bg-neutral-900 border border-neutral-800">
                            <span className="font-semibold text-neutral-300">LinkedIn Insight Tag (Retargeting)</span>
                            {results.website?.tracking?.hasLinkedinInsight ? (
                              <span className="text-emerald-400 flex items-center gap-1 font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Present</span>
                            ) : (
                              <span className="text-red-400 flex items-center gap-1 font-bold"><XCircle className="w-3.5 h-3.5" /> MISSING</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between text-xs p-2 rounded bg-neutral-900 border border-neutral-800">
                            <span className="font-semibold text-neutral-300">Google Analytics / GTM</span>
                            {results.website?.tracking?.hasGoogleAnalytics ? (
                              <span className="text-emerald-400 flex items-center gap-1 font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Present</span>
                            ) : (
                              <span className="text-neutral-500">Not detected</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between text-xs p-2 rounded bg-neutral-900 border border-neutral-800">
                            <span className="font-semibold text-neutral-300">Meta Pixel</span>
                            {results.website?.tracking?.hasMetaPixel ? (
                              <span className="text-emerald-400 flex items-center gap-1 font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Present</span>
                            ) : (
                              <span className="text-neutral-500">Not detected</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">Open Graph Social Preview Tags</div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between py-1 border-b border-neutral-900">
                            <span className="text-neutral-400">og:title</span>
                            <span className="text-white truncate max-w-[200px]">{results.website?.og?.title || 'None'}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-neutral-900">
                            <span className="text-neutral-400">og:image</span>
                            <span className={results.website?.og?.image ? "text-emerald-400" : "text-red-400"}>
                              {results.website?.og?.image ? "Specified" : "MISSING"}
                            </span>
                          </div>
                          <div className="flex justify-between py-1">
                            <span className="text-neutral-400">Canonical Tag</span>
                            <span className="text-white truncate max-w-[200px]">{results.website?.canonicalUrl || 'None'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">Images & Accessibility</div>
                        <div className="text-xs text-neutral-300">
                          {results.website?.images?.total || 0} total images found. {results.website?.images?.missingAlt || 0} images ({results.website?.images?.missingAltPercent || 0}%) missing alt attributes.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CONTRARIAN POST ARSENAL */}
            {activeTab === 'posts' && (
              <div className="space-y-6">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                  <div className="max-w-3xl mb-6">
                    <h2 className="text-xl font-bold text-white mb-1">
                      Data-Grounded Contrarian LinkedIn Arsenal
                    </h2>
                    <p className="text-xs text-neutral-400">
                      These 4 pillars exploit the verified technical and messaging leaks uncovered from {results.company}&apos;s live scan. Copy and publish to provoke high-intent outbound responses.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(results.posts || []).map((post, idx) => (
                      <div
                        key={idx}
                        className="bg-neutral-950 border border-neutral-800 rounded-xl p-6 flex flex-col justify-between hover:border-neutral-700 transition shadow-lg space-y-4"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded">
                              Pillar {idx + 1}: {post.title}
                            </span>
                            <span className="text-xs font-medium text-neutral-400 bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded">
                              {post.format}
                            </span>
                          </div>

                          <div className="text-base font-bold text-white mb-2 leading-snug">
                            {post.hook}
                          </div>

                          <div className="text-xs text-neutral-300 font-mono whitespace-pre-wrap bg-neutral-900/60 border border-neutral-800/80 p-3.5 rounded-lg mb-3">
                            {post.body}
                          </div>

                          <div className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
                            <ChevronRight className="w-3.5 h-3.5" />
                            CTA Trigger: {post.cta}
                          </div>
                        </div>

                        <button
                          onClick={() => handleCopy(post.full_post, idx)}
                          className="w-full py-2.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copied Full Post Copy</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Ready-to-Post Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: BLOG EXPOSÉ ARTICLE */}
            {activeTab === 'blog' && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 sm:p-8 space-y-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                    Long-Form Teardown Article Title
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white bg-neutral-950 border border-neutral-800 p-5 rounded-xl">
                    {results.blogExpose?.title}
                  </h3>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                    Verified Outline (Citing Live Code Findings)
                  </div>
                  <div className="space-y-3">
                    {(results.blogExpose?.outline || []).map((point, idx) => (
                      <div key={idx} className="bg-neutral-950 border border-neutral-800 p-4 rounded-xl text-sm text-neutral-200 font-medium flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(`${results.blogExpose?.title}\n\nOutline:\n${(results.blogExpose?.outline || []).join('\n')}`, 'blog')}
                  className="py-3 px-5 bg-neutral-950 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition"
                >
                  {copiedIndex === 'blog' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedIndex === 'blog' ? 'Copied Teardown Outline' : 'Copy Article Structure'}
                </button>
              </div>
            )}

            {/* TAB 5: 7-TOUCH OUTREACH SEQUENCE */}
            {activeTab === 'outreach' && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">
                    7-Touch Account-Based Outbound Sequence
                  </h2>
                  <p className="text-xs text-neutral-400">
                    A synchronized multi-channel cadence leveraging the specific code proof uncovered during the scan.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(results.outreachSequence || []).map((step) => (
                    <div key={step.step} className="bg-neutral-950 border border-neutral-800 p-5 rounded-xl space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold flex items-center justify-center">
                          {step.step}
                        </span>
                        <span className="text-sm font-bold text-white">{step.action}</span>
                      </div>
                      <p className="text-xs text-neutral-300 font-mono pl-8">{step.detail}</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleCopy(
                    results.outreachSequence.map(s => `Step ${s.step} [${s.action}]: ${s.detail}`).join('\n\n'),
                    'outreach'
                  )}
                  className="py-3 px-5 bg-neutral-950 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition"
                >
                  {copiedIndex === 'outreach' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedIndex === 'outreach' ? 'Copied 7-Step Cadence' : 'Copy 7-Step Sequence'}
                </button>
              </div>
            )}

            {/* TAB 6: MULTI-TURN AUDIT CHATBOT */}
            {activeTab === 'chat' && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4">
                <div className="border-b border-neutral-800 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Contrarian Audit Strategist (Powered by Gemini 3.8 Flash)
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Ask technical questions, generate tailored carousel slides, or request custom outreach scripts based on the scan data.
                    </p>
                  </div>
                </div>

                {/* Quick Prompts */}
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  <span className="text-[11px] text-neutral-500 uppercase font-bold shrink-0">Try:</span>
                  {[
                    "How do I fix the missing LinkedIn Insight tag?",
                    "Rewrite hero H1 to convert B2B buyers",
                    "Write an outreach email calling out our competitor's SEO flaw",
                    "Draft a 5-slide LinkedIn carousel on our biggest finding"
                  ].map((chip) => (
                    <button
                      key={chip}
                      onClick={() => sendChatMessage(chip)}
                      className="text-xs px-3 py-1 bg-neutral-950 border border-neutral-800 hover:border-amber-500/50 text-neutral-300 rounded-lg whitespace-nowrap transition cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Chat Message Thread */}
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 h-[420px] overflow-y-auto space-y-4">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.role === 'model' && (
                        <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          ⚡
                        </div>
                      )}
                      <div
                        className={`max-w-[85%] rounded-xl p-3.5 text-xs leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'user'
                            ? 'bg-amber-500 text-neutral-950 font-medium'
                            : 'bg-neutral-900 border border-neutral-800 text-neutral-200'
                        }`}
                      >
                        {msg.text}
                      </div>
                      {msg.role === 'user' && (
                        <div className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex gap-3 items-center text-xs text-neutral-400">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold text-xs">
                        ⚡
                      </div>
                      <span className="flex items-center gap-1.5 font-medium">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                        Auditor analyzing scan findings...
                      </span>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input Bar */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Ask for custom carousel scripts, code fixes, or competitor analysis..."
                    className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  <button
                    onClick={() => sendChatMessage()}
                    disabled={chatLoading || !inputMessage.trim()}
                    className="px-5 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-neutral-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
