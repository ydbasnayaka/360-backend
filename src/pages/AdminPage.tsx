import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Monitor,
  Newspaper,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { CmsAdminData } from '../types/cms';
import {
  type AdminAuthStatus,
  fetchAdminAuthStatus,
  fetchAdminCmsState,
  loginAdmin,
  logoutAdmin,
  setupInitialAdmin,
} from '../services/adminApi';
import { useCms } from '../context/CmsContext';
import { BrandWordmark360 } from '../components/BrandMarks';
import { AdminBrandsTab } from '../components/admin/AdminBrandsTab';
import { AdminNewsTab } from '../components/admin/AdminNewsTab';
import { AdminPagesTab } from '../components/admin/AdminPagesTab';
import { AdminClientsFeedbacksTab } from '../components/admin/AdminClientsFeedbacksTab';
import { AdminContactWhatsAppTab } from '../components/admin/AdminContactWhatsAppTab';
import { AdminEnquiriesTab } from '../components/admin/AdminEnquiriesTab';
import { AdminSeoTab } from '../components/admin/AdminSeoTab';
import { AdminWebPreviewTab } from '../components/admin/AdminWebPreviewTab';

type AdminTab =
  | 'overview'
  | 'preview'
  | 'brands'
  | 'news'
  | 'pages'
  | 'clients'
  | 'contact'
  | 'enquiries'
  | 'seo';

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'preview', label: 'Web Preview', icon: Monitor },
  { id: 'brands', label: 'Brands & Categories', icon: Building2 },
  { id: 'news', label: 'News & Categories', icon: Newspaper },
  { id: 'pages', label: 'Pages, Heroes & Stats', icon: LayoutTemplate },
  { id: 'clients', label: 'Clients & Feedbacks', icon: Users },
  { id: 'contact', label: 'Contact, Socials & WA', icon: MessageSquare },
  { id: 'enquiries', label: 'Enquiries & Excel', icon: Inbox },
  { id: 'seo', label: 'SEO & Link Paths', icon: Globe },
];

export const AdminPage: React.FC = () => {
  const { refreshCms } = useCms();

  // Session token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Auth form state
  const [email, setEmail] = useState('admin@360management.lk');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin workspace state
  const [adminData, setAdminData] = useState<CmsAdminData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [previewPath, setPreviewPath] = useState('/site');
  const [previewVersion, setPreviewVersion] = useState(1);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const notify = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    document.title = 'CMS Backend Portal | 360 Management';
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchAdminAuthStatus(null)
      .then((status) => {
        if (!mounted) return;
        setAuthStatus(status);
        if (status.adminEmail) setEmail(status.adminEmail);
      })
      .catch(() => {
        if (mounted) setAuthError('Unable to reach backend server.');
      })
      .finally(() => {
        if (mounted) setCheckingAuth(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const loadWorkspace = useCallback(
    async (activeToken: string) => {
      setLoadingData(true);
      try {
        const data = await fetchAdminCmsState(activeToken);
        setAdminData(data);
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Failed to load CMS data', 'error');
      } finally {
        setLoadingData(false);
      }
    },
    [notify]
  );

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authStatus?.needsFirstRunSetup) {
      if (password.length < 8) {
        setAuthError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const result = authStatus?.needsFirstRunSetup
        ? await setupInitialAdmin(email.trim(), password)
        : await loginAdmin(email.trim(), password);

      setToken(result.token);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus((prev) =>
        prev
          ? {
              ...prev,
              claimed: true,
              needsFirstRunSetup: false,
              authenticated: true,
              adminEmail: result.adminEmail,
            }
          : null
      );
      await loadWorkspace(result.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(token);
    setToken(null);
    setAdminData(null);
    const status = await fetchAdminAuthStatus(null).catch(() => null);
    if (status) setAuthStatus(status);
  };

  const syncPublicAfterUpdate = useCallback(() => {
    setPreviewVersion((v) => v + 1);
    void refreshCms();
  }, [refreshCms]);

  // 1. Loading Auth Status
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-[#E51B2A]" />
          <span>Connecting to 360 Management CMS...</span>
        </div>
      </div>
    );
  }

  // 2. Auth Gate (First-Run Setup OR Sign In)
  if (!token) {
    const isSetup = Boolean(authStatus?.needsFirstRunSetup);

    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <BrandWordmark360 tone="dark" size="sm" />
              <Link
                to="/site"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#E51B2A]"
              >
                Open Site
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
            <div className="pt-2 border-t border-slate-100 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E51B2A]">
                {isSetup ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" /> First-Time Admin Setup
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" /> CMS Backend Portal
                  </>
                )}
              </div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                {isSetup ? 'Create Your Admin Password' : 'Sign in to 360 Management CMS'}
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isSetup
                  ? 'Set your primary administrator email and password to unlock full control over brands, news, heroes, WhatsApp bubbles, SEO, and enquiries.'
                  : 'Enter your administrator credentials to manage website content, media, SEO, and client enquiries.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700"
              >
                {isSetup ? 'New Password (min. 8 characters)' : 'Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={isSetup ? 8 : 1}
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            {isSetup && (
              <div className="space-y-1">
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
            )}

            {authError && (
              <p
                role="alert"
                className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E51B2A] text-white text-sm font-semibold hover:bg-[#c81422] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSetup ? 'Claim Admin Account & Enter CMS' : 'Sign In'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 3. Authenticated Enterprise CMS Dashboard
  const newEnquiriesCount = (adminData?.enquiries || []).filter((e) => e.status === 'new').length;
  const activeBrandsCount = (adminData?.brands || []).filter((b) => b.isActive !== false).length;
  const publishedNewsCount = (adminData?.news || []).filter((n) => n.isPublished !== false).length;
  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Left Sidebar (260px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <BrandWordmark360 tone="dark" size="xs" />
        </div>

        <nav aria-label="CMS sections" className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'enquiries' && newEnquiriesCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-[#E51B2A] text-white' : 'bg-red-100 text-[#E51B2A]'
                    }`}
                  >
                    {newEnquiriesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2">
          <p className="text-[11px] text-slate-500 truncate">{authStatus?.adminEmail}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="w-[270px] h-full bg-white border-r border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between">
              <BrandWordmark360 tone="dark" size="xs" />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close admin menu"
                className="p-1.5 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                360 Management CMS
              </p>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {activeNav?.label || 'Overview'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-[#E51B2A] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Web Preview</span>
            </button>

            <a
              href="/site"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-slate-400"
            >
              <span>Open Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Toast Banner */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
              toast.tone === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-slate-900 border-slate-800 text-white'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                toast.tone === 'error' ? 'text-red-600' : 'text-emerald-400'
              }`}
            />
            <span>{toast.message}</span>
          </div>
        )}

        {/* Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          {loadingData || !adminData ? (
            <div className="py-20 flex items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#E51B2A]" />
              <span>Loading CMS workspace...</span>
            </div>
          ) : (
            <>
              {/* TAB: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* KPI Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('brands')}
                      className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#E51B2A]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Active Brands</p>
                      <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                        {activeBrandsCount}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {adminData.brandCategories.length} categories
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('news')}
                      className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#E51B2A]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Published News</p>
                      <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                        {publishedNewsCount}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {adminData.newsCategories.length} news categories
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('clients')}
                      className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#E51B2A]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Clients &amp; Feedbacks</p>
                      <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                        {adminData.clients.length} / {adminData.feedbacks.length}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">Logos &amp; testimonials</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#E51B2A]/60 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Enquiries</p>
                      <p className="mt-2 font-display text-3xl font-bold text-[#E51B2A] tabular-nums">
                        {adminData.enquiries.length}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                        {newEnquiriesCount} awaiting review
                      </p>
                    </button>
                  </div>

                  {/* Quick Actions Grid */}
                  <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                    <h2 className="text-sm font-bold text-slate-900">Quick Content Controls</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('pages')}
                        className="text-left p-4 rounded-lg border border-slate-200 hover:border-[#E51B2A] transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-bold text-slate-900">
                          Hero Images, Watch Story &amp; Red Stats Bar
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Edit every page hero banner/logo, Watch Our Story modal, and the 4-metric
                          red bar.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('contact')}
                        className="text-left p-4 rounded-lg border border-slate-200 hover:border-[#E51B2A] transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-bold text-slate-900">
                          WhatsApp Bubbles, Contact &amp; Socials
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Add WhatsApp bubble prompts, update address/email/phone, social links, and
                          site logos.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('seo')}
                        className="text-left p-4 rounded-lg border border-slate-200 hover:border-[#E51B2A] transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-bold text-slate-900">
                          SEO Meta &amp; Custom URL Paths
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Optimize meta titles, descriptions, OG share cards, custom paths, and
                          sitemap.xml.
                        </p>
                      </button>
                    </div>
                  </section>

                  {/* Recent Enquiries Preview */}
                  <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">Recent Enquiries</h2>
                        <p className="text-xs text-slate-500">
                          Latest submissions received from the website Enquiry form.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('enquiries')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        Manage &amp; Export Excel
                      </button>
                    </div>

                    {adminData.enquiries.length === 0 ? (
                      <p className="p-8 text-center text-xs text-slate-500">
                        No enquiries submitted yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {adminData.enquiries.slice(0, 5).map((enq) => (
                          <div
                            key={enq.id}
                            className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">
                                {enq.fullName}{' '}
                                <span className="font-normal text-slate-500">
                                  ({enq.companyName})
                                </span>
                              </p>
                              <p className="text-slate-500 truncate max-w-md">
                                {enq.interestedService} — {enq.corporateEmail}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] text-slate-400">
                              {enq.referenceId}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* TAB: EMBEDDED LIVE WEB PREVIEW */}
              {activeTab === 'preview' && (
                <AdminWebPreviewTab
                  previewPath={previewPath}
                  previewVersion={previewVersion}
                  brands={adminData.brands}
                  news={adminData.news}
                  siteOrigin={adminData.settings.company.siteOrigin}
                  onChangePath={(nextPath) => setPreviewPath(nextPath)}
                />
              )}

              {/* TAB: BRANDS & CATEGORIES */}
              {activeTab === 'brands' && (
                <AdminBrandsTab
                  token={token}
                  brands={adminData.brands}
                  categories={adminData.brandCategories}
                  siteOrigin={adminData.settings.company.siteOrigin}
                  onUpdated={(patch) => {
                    setAdminData((prev) => (prev ? { ...prev, ...patch } : prev));
                    syncPublicAfterUpdate();
                  }}
                  onNotify={notify}
                />
              )}

              {/* TAB: NEWS & CATEGORIES */}
              {activeTab === 'news' && (
                <AdminNewsTab
                  token={token}
                  news={adminData.news}
                  newsCategories={adminData.newsCategories}
                  brands={adminData.brands}
                  siteOrigin={adminData.settings.company.siteOrigin}
                  onUpdated={(patch) => {
                    setAdminData((prev) => (prev ? { ...prev, ...patch } : prev));
                    syncPublicAfterUpdate();
                  }}
                  onNotify={notify}
                />
              )}

              {/* TAB: PAGES, HEROES & STATS BAR */}
              {activeTab === 'pages' && (
                <AdminPagesTab
                  token={token}
                  settings={adminData.settings}
                  activeBrandCount={activeBrandsCount}
                  onSaved={(settings) => {
                    setAdminData((prev) => (prev ? { ...prev, settings } : prev));
                    syncPublicAfterUpdate();
                  }}
                  onNotify={notify}
                />
              )}

              {/* TAB: CLIENTS & FEEDBACKS */}
              {activeTab === 'clients' && (
                <AdminClientsFeedbacksTab
                  token={token}
                  clients={adminData.clients}
                  feedbacks={adminData.feedbacks}
                  onUpdated={(patch) => {
                    setAdminData((prev) => (prev ? { ...prev, ...patch } : prev));
                    syncPublicAfterUpdate();
                  }}
                  onNotify={notify}
                />
              )}

              {/* TAB: CONTACT, SOCIALS, WHATSAPP & ENQUIRY FORM */}
              {activeTab === 'contact' && (
                <AdminContactWhatsAppTab
                  token={token}
                  settings={adminData.settings}
                  onSaved={(settings) => {
                    setAdminData((prev) => (prev ? { ...prev, settings } : prev));
                    syncPublicAfterUpdate();
                  }}
                  onNotify={notify}
                />
              )}

              {/* TAB: ENQUIRIES & EXCEL EXPORT */}
              {activeTab === 'enquiries' && (
                <AdminEnquiriesTab
                  token={token}
                  enquiries={adminData.enquiries}
                  onUpdated={(enquiries) => {
                    setAdminData((prev) => (prev ? { ...prev, enquiries } : prev));
                  }}
                  onNotify={notify}
                />
              )}

              {/* TAB: SEO & CUSTOM LINK PATHS */}
              {activeTab === 'seo' && (
                <AdminSeoTab
                  token={token}
                  pageSeo={adminData.pageSeo}
                  brands={adminData.brands}
                  news={adminData.news}
                  siteOrigin={adminData.settings.company.siteOrigin}
                  onUpdated={(pageSeo) => {
                    setAdminData((prev) => (prev ? { ...prev, pageSeo } : prev));
                    syncPublicAfterUpdate();
                  }}
                  onJumpToTab={(tab) => setActiveTab(tab)}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
