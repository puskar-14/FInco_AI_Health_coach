import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  ChevronDown,
  Database,
  KeyRound,
  LayoutDashboard,
  ListFilter,
  LogOut,
  Moon,
  PiggyBank,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react';
import { api, getToken, setToken } from './api';
import AuthView from './components/AuthView';
import UploadSection from './components/UploadSection';
import Dashboard from './components/Dashboard';
import TransactionsPanel from './components/TransactionsPanel';
import ExpenseCharts from './components/ExpenseCharts';
import AiFinanceScore from './components/AiFinanceScore';
import LoanAdvisor from './components/LoanAdvisor';
import GoalsPlanner from './components/GoalsPlanner';
import AiChatbot from './components/AiChatbot';
import AdminConsole from './components/AdminConsole';
import ProfileModal from './components/ProfileModal';
import MotionIntro from './components/MotionIntro';
import { formatMoney } from './utils/format';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introMode, setIntroMode] = useState('startup');
  const [introRunKey, setIntroRunKey] = useState(0);
  const handleIntroComplete = useCallback(() => setShowIntro(false), []);

  const [theme, setTheme] = useState(() => localStorage.getItem('finai_theme') || 'light');
  const [currency, setCurrency] = useState(() => localStorage.getItem('finai_currency') || '$');
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [activeTab, setActiveTab] = useState(
    () => sessionStorage.getItem('finai_active_tab') || 'overview'
  );
  const [txParams, setTxParams] = useState(() => {
    try {
      const saved = sessionStorage.getItem('finai_tx_params');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore parse errors
    }
    return {
      group_status: 'all',
      sort_order: 'asc',
      category: 'all',
      search: '',
      page: 1,
      page_size: 50,
    };
  });
  const [sortOrder, setSortOrder] = useState(txParams.sort_order || 'asc');

  const [categories, setCategories] = useState([]);
  const [transactionsData, setTransactionsData] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [goalsData, setGoalsData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [profileSection, setProfileSection] = useState('security');
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!showProfileMenu) return;
    function handleOutside(e) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setShowProfileMenu(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [showProfileMenu]);

  function openProfileSection(sec) {
    setShowProfileMenu(false);
    setProfileSection(sec);
    setShowProfile(true);
  }

  useEffect(() => {
    sessionStorage.setItem('finai_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    try {
      sessionStorage.setItem('finai_tx_params', JSON.stringify(txParams));
    } catch {
      // ignore
    }
  }, [txParams]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('finai_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('finai_currency', currency);
  }, [currency]);

  const loadWorkspace = useCallback(
    async (overrideParams = null) => {
      if (!getToken()) return;
      const effectiveParams = overrideParams && typeof overrideParams === 'object' ? overrideParams : txParams;
      setLoadingData(true);
      try {
        const [cats, txs, dash, goals] = await Promise.all([
          api.getCategories(),
          api.getTransactions(effectiveParams),
          api.getDashboard({ currency }),
          api.getGoals({ currency }).catch(() => null),
        ]);
        setCategories(cats);
        setTransactionsData(txs);
        setDashboard(dash);
        if (goals) setGoalsData(goals);
      } catch (err) {
        console.error('Failed to load workspace:', err);
      } finally {
        setLoadingData(false);
      }
    },
    [txParams, currency]
  );

  useEffect(() => {
    if (user) {
      api.getDashboard({ currency }).then(setDashboard).catch(() => {});
      api.getGoals({ currency }).then(setGoalsData).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency]);

  useEffect(() => {
    if (user && activeTab === 'dashboard') {
      api.getGoals({ currency }).then(setGoalsData).catch(() => {});
    }
  }, [activeTab, user, currency]);

  useEffect(() => {
    async function init() {
      const token = getToken();
      if (!token) {
        localStorage.removeItem('finco_cached_user');
        setBootstrapping(false);
        return;
      }

      // Restore cached user immediately so skipping intro never flashes the login page
      try {
        const cached = localStorage.getItem('finco_cached_user');
        if (cached) setUser(JSON.parse(cached));
      } catch {
        // ignore parse errors
      }

      // Retry briefly on transient network/502 errors during backend startup
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const me = await api.me();
          setUser(me);
          localStorage.setItem('finco_cached_user', JSON.stringify(me));
          await loadWorkspace(txParams);
          break;
        } catch (err) {
          if (err?.status === 401 || err?.status === 403) {
            setToken(null);
            localStorage.removeItem('finco_cached_user');
            setUser(null);
            break;
          }
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 600));
          }
        }
      }
      setBootstrapping(false);
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleTxParamsChange(patch) {
    const next = { ...txParams, ...patch };
    setTxParams(next);
    setSortOrder(next.sort_order);
    const txs = await api.getTransactions(next);
    setTransactionsData(txs);
  }

  function handleLogout() {
    setToken(null);
    localStorage.removeItem('finco_cached_user');
    setUser(null);
    setDashboard(null);
    setTransactionsData(null);
    setGoalsData(null);
    setShowProfileMenu(false);
    setShowProfile(false);
    sessionStorage.removeItem('finai_active_tab');
    sessionStorage.removeItem('finai_tx_params');
    setActiveTab('overview');
  }

  async function handleLogoutAllDevices() {
    try {
      await api.logoutAllDevices();
    } catch {
      // ignore if token already expired
    } finally {
      handleLogout();
    }
  }

  if (bootstrapping && !user) {
    return (
      <>
        {showIntro && (
          <MotionIntro key={introRunKey} theme={theme} onComplete={handleIntroComplete} />
        )}
        <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B0F17] flex items-center justify-center text-slate-500 text-sm font-medium">
          Loading Finco Workspace...
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        {showIntro && (
          <MotionIntro key={introRunKey} theme={theme} onComplete={handleIntroComplete} />
        )}
        <AuthView
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onAuthSuccess={async (loggedInUser) => {
            setUser(loggedInUser);
            localStorage.setItem('finco_cached_user', JSON.stringify(loggedInUser));
            setActiveTab(loggedInUser.role === 'admin' ? 'admin' : 'overview');
            await loadWorkspace();
          }}
        />
      </>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'transactions',
      label: 'Transactions',
      count: transactionsData?.counts?.total ?? 0,
      icon: ListFilter,
      badge: transactionsData?.counts?.uncategorised || 0,
    },
    { id: 'charts', label: 'Graphs & Spend', icon: BarChart3 },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'advisor', label: 'AI Score & Loan', icon: PiggyBank },
    { id: 'chat', label: 'AI Chat', icon: Bot },
  ];

  if (user.role === 'admin') {
    tabs.push({ id: 'admin', label: 'Admin Console', icon: ShieldCheck });
  }

  const sav = dashboard?.savings_summary || {};
  const score = dashboard?.ai_finance_score || {};
  const loan = dashboard?.loan_recommendation || {};

  return (
    <>
      {showIntro && (
        <MotionIntro
          key={introRunKey}
          theme={theme}
          mode={introMode}
          dashboard={dashboard}
          goalsData={goalsData}
          user={user}
          currency={currency}
          onComplete={handleIntroComplete}
        />
      )}
      <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B0F17] text-[#111827] dark:text-slate-100 flex flex-col">
      {/* Groww / Sahi Style Sticky Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#121823]/95 backdrop-blur-md border-b border-[#E5E9F0] dark:border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Logo & Nav Tabs */}
          <div className="flex items-center gap-7 overflow-x-auto">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00B386] to-[#5367FF] flex items-center justify-center shadow-sm">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[#111827] dark:text-white">
                Fin<span className="text-[#00B386]">co</span>
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                      active
                        ? 'text-[#00B386] bg-[#E5F8F3]/70 dark:bg-[#00B386]/15'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                    {typeof tab.count === 'number' && (
                      <span className="text-[11px] opacity-75 tabular-nums">({tab.count})</span>
                    )}
                    {tab.badge > 0 && (
                      <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 tabular-nums">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Currency, Theme, User */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center rounded-full bg-[#F1F5F9] dark:bg-[#0B0F17] p-0.5 border border-[#E5E9F0] dark:border-[#1E293B]">
              {['$', '₹'].map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setCurrency(sym)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                    currency === sym
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setIntroMode('summary');
                setIntroRunKey((k) => k + 1);
                setShowIntro(true);
              }}
              title="Watch Personalized Expense Summary"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5F8F3]/80 dark:bg-[#00B386]/15 border border-[#00B386]/30 text-[#009E76] dark:text-[#00D09C] hover:border-[#00B386] text-xs font-bold transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">My Summary</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? 'Switch to Sahi Dark' : 'Switch to Groww Light'}
              className="p-2 rounded-full bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E5E9F0] dark:border-[#1E293B] text-slate-600 dark:text-slate-300 hover:border-[#00B386] transition"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#5367FF]" />
              )}
            </button>

            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setShowProfileMenu((v) => !v)}
                title="Account Options"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E5E9F0] dark:border-[#1E293B] hover:border-[#00B386] text-xs transition cursor-pointer"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5367FF]" />
                ) : (
                  <UserIcon className="w-3.5 h-3.5 text-[#00B386]" />
                )}
                <span className="font-semibold text-[#111827] dark:text-white hidden sm:inline">
                  {user.full_name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                    user.role === 'admin'
                      ? 'bg-[#EEF0FF] text-[#5367FF] dark:bg-[#5367FF]/20 dark:text-indigo-300'
                      : 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/20 dark:text-[#00D09C]'
                  }`}
                >
                  {user.role}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    showProfileMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 fin-card p-2 shadow-2xl border border-[#E5E9F0] dark:border-[#1E293B] z-50 space-y-1">
                  <div className="px-3 py-2 border-b border-[#F1F5F9] dark:border-[#1E293B]">
                    <div className="text-xs font-extrabold text-[#111827] dark:text-white truncate">
                      {user.full_name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProfileSection('profile')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 transition"
                  >
                    <UserIcon className="w-4 h-4 text-[#00B386] shrink-0" />
                    <div>
                      <div>Profile Info</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        Name, income &amp; EMI settings
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openProfileSection('security')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 transition"
                  >
                    <KeyRound className="w-4 h-4 text-[#5367FF] shrink-0" />
                    <div>
                      <div>Password Reset &amp; Recovery</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        Change password or generate key
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openProfileSection('backup')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 transition"
                  >
                    <Database className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div>Data Backup &amp; Snapshots</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        Export JSON/CSV or undo reset
                      </div>
                    </div>
                  </button>

                  <div className="border-t border-[#F1F5F9] dark:border-[#1E293B] pt-1 space-y-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 transition"
                    >
                      <LogOut className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Logout (This Device)</span>
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        setShowProfileMenu(false);
                        if (
                          window.confirm(
                            'Log out from ALL browsers and devices? Active sessions elsewhere will be signed out immediately.'
                          )
                        ) {
                          await handleLogoutAllDevices();
                        }
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-bold text-[#EB5B3C] hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>Logout All Devices</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="p-2 rounded-full bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E5E9F0] dark:border-[#1E293B] text-slate-500 hover:text-[#EB5B3C] transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  active
                    ? 'bg-[#00B386] text-white'
                    : 'bg-[#F1F5F9] dark:bg-[#0B0F17] text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {loadingData && !dashboard && (
          <div className="text-xs text-slate-500">Syncing ML predictions &amp; portfolio metrics...</div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Portfolio-Style Summary Strip (Groww / Sahi Signature) */}
            <div className="fin-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F1F5F9] dark:divide-[#1E293B] gap-4 sm:gap-0">
              <div className="sm:pr-5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Monthly Money Saved
                </div>
                <div
                  className={`text-2xl font-extrabold tabular-nums mt-1 ${
                    (sav.monthly_savings ?? 0) >= 0 ? 'text-[#00B386]' : 'text-[#EB5B3C]'
                  }`}
                >
                  {formatMoney(sav.monthly_savings ?? 0, currency)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  Inflow {formatMoney(sav.monthly_income ?? 0, currency)} • Spend{' '}
                  {formatMoney(sav.monthly_expense ?? 0, currency)} ({sav.savings_rate ?? 0}%)
                </div>
              </div>

              <div className="pt-3 sm:pt-0 sm:px-5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Categorised vs Uncategorised
                </div>
                <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                  <span className="text-2xl font-extrabold text-[#111827] dark:text-white">
                    {dashboard?.counts?.categorised ?? 0}
                  </span>
                  <span className="text-slate-400 text-sm">/</span>
                  <span className="text-2xl font-extrabold text-amber-500">
                    {dashboard?.counts?.uncategorised ?? 0}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('transactions')}
                  className="text-[11px] font-semibold text-[#5367FF] hover:underline mt-1"
                >
                  Review &amp; classify transactions →
                </button>
              </div>

              <div className="pt-3 sm:pt-0 sm:px-5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#00B386]" />
                  AI Finance Score
                </div>
                <div className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums mt-1">
                  {score.score ?? 0}{' '}
                  <span className="text-sm font-semibold text-slate-400">/ 100</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#E5F8F3] dark:bg-[#00B386]/15 text-[#009E76] dark:text-[#00D09C] text-[10px] font-bold">
                    Grade {score.grade || 'N/A'}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {score.rating_label || 'Upload data'}
                  </span>
                </div>
              </div>

              <div className="pt-3 sm:pt-0 sm:pl-5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Safe Loan Capacity (36m)
                </div>
                <div className="text-2xl font-extrabold text-[#5367FF] tabular-nums mt-1">
                  {formatMoney(loan.recommended_loan_amount ?? 0, currency)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {loan.can_take_loan
                    ? `Eligible • Safe EMI ${formatMoney(loan.safe_monthly_emi ?? 0, currency)}/mo`
                    : loan.eligibility_status || 'Pending data'}
                </div>
              </div>
            </div>

            <UploadSection
              hasTransactions={(transactionsData?.counts?.total ?? 0) > 0}
              onUploadComplete={() => loadWorkspace()}
            />

            <ExpenseCharts dashboard={dashboard} currency={currency} theme={theme} />
          </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            user={user}
            dashboard={dashboard}
            transactionsData={transactionsData}
            goalsData={goalsData}
            currency={currency}
            theme={theme}
            loadingData={loadingData}
            onNavigate={setActiveTab}
            onRefresh={() => loadWorkspace()}
            onUploadComplete={() => loadWorkspace()}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsPanel
            transactionsData={transactionsData}
            categories={categories}
            dashboard={dashboard}
            txParams={txParams}
            onParamsChange={handleTxParamsChange}
            onRefresh={() => loadWorkspace()}
            currency={currency}
            theme={theme}
          />
        )}

        {activeTab === 'charts' && (
          <ExpenseCharts dashboard={dashboard} currency={currency} theme={theme} />
        )}

        {activeTab === 'goals' && <GoalsPlanner currency={currency} />}

        {activeTab === 'advisor' && (
          <div className="space-y-6">
            <AiFinanceScore
              scoreData={dashboard?.ai_finance_score}
              currency={currency}
              totalTransactions={dashboard?.counts?.total ?? 0}
            />
            <LoanAdvisor
              initialLoanData={dashboard?.loan_recommendation}
              user={user}
              currency={currency}
              onProfileUpdated={async () => {
                const me = await api.me();
                setUser(me);
                await loadWorkspace();
              }}
            />
          </div>
        )}

        {activeTab === 'admin' && user.role === 'admin' && (
          <AdminConsole currency={currency} onGlobalChange={() => loadWorkspace()} />
        )}

        {activeTab === 'chat' && <AiChatbot currency={currency} />}
      </main>

      {activeTab !== 'chat' && (
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#5367FF] to-[#00B386] text-white text-xs font-bold shadow-lg hover:scale-[1.02] transition"
        >
          <Bot className="w-4 h-4" />
          Ask AI (Gemini + TF-IDF)
        </button>
      )}
      </div>

      <ProfileModal
        open={showProfile}
        initialSection={profileSection}
        user={user}
        onClose={() => setShowProfile(false)}
        onUserUpdated={async (updatedUser) => {
          setUser(updatedUser);
          localStorage.setItem('finco_cached_user', JSON.stringify(updatedUser));
          await loadWorkspace();
        }}
        onWorkspaceRestored={() => loadWorkspace()}
        onLogout={handleLogout}
        onLogoutAllDevices={handleLogoutAllDevices}
      />
    </>
  );
}
