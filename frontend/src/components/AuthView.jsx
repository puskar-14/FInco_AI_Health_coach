import React, { useRef, useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  Mail,
  User,
  ArrowUpRight,
  TrendingUp,
  Sun,
  Moon,
  CheckCircle2,
  KeyRound,
  Copy,
  Check,
  BarChart3,
  Bot,
  Database,
  FileSpreadsheet,
  Layers,
  QrCode,
  ShieldAlert,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react';
import { api, setToken } from '../api';

export default function AuthView({ onAuthSuccess, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetResult, setResetResult] = useState(null);
  const [pendingSignup, setPendingSignup] = useState(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [highlightAuth, setHighlightAuth] = useState(false);
  const authCardRef = useRef(null);
  const emailInputRef = useRef(null);

  function scrollToAuthCard(targetMode = 'login') {
    if (targetMode) setMode(targetMode);
    setError('');
    setHighlightAuth(true);
    setTimeout(() => setHighlightAuth(false), 1200);
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (authCardRef.current) {
      authCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      emailInputRef.current?.focus({ preventScroll: true });
    }, 350);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResetResult(null);
    setLoading(true);
    try {
      if (mode === 'reset') {
        const res = await api.resetPasswordWithRecovery({
          email,
          recovery_code: recoveryCode,
          new_password: password,
        });
        setResetResult(res);
        setPassword('');
        setRecoveryCode('');
        return;
      }

      const data =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(email, fullName, password);

      if (mode === 'register' && data.recovery_code) {
        setToken(data.access_token);
        setPendingSignup(data);
        return;
      }
      setToken(data.access_token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyText(txt) {
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function quickLogin(demoEmail, demoPassword) {
    setError('');
    setLoading(true);
    try {
      const data = await api.login(demoEmail, demoPassword);
      setToken(data.access_token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="top" className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B0F17] flex flex-col">
      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#121823]/90 backdrop-blur-md border-b border-[#E5E9F0] dark:border-[#1E293B]">
        <div className="w-full max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#00B386] to-[#5367FF] flex items-center justify-center shadow-sm">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[#111827] dark:text-white">
              Fin<span className="text-[#00B386]">co</span>
              <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
                An AI Finance Health Coach
              </span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <a href="#why-finco" className="hover:text-[#00B386] transition">
              Why Finco
            </a>
            <a href="#features" className="hover:text-[#00B386] transition">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#00B386] transition">
              How It Works
            </a>
            <a href="#security" className="hover:text-[#00B386] transition">
              Security &amp; Recovery
            </a>
            <a href="#about" className="hover:text-[#00B386] transition">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E5E9F0] dark:border-[#1E293B] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#00B386] transition"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Groww Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#5367FF]" />
                  <span className="hidden sm:inline">Sahi Dark</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollToAuthCard('login')}
              className="hidden sm:inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#00B386] hover:bg-[#009E76] text-white text-xs font-bold transition shadow-sm"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <div className="w-full max-w-6xl mx-auto px-6 py-10 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Showcase */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5F8F3] dark:bg-[#00B386]/15 text-[#009E76] dark:text-[#00D09C] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#00B386]" />
              Intelligent Cashflow, ML Classification &amp; Loan Capacity
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-white leading-[1.12]">
              All your expenses, <br />
              <span className="text-[#00B386]">classified clearly.</span>
            </h1>

            <p className="text-[#4B5563] dark:text-slate-400 text-base max-w-xl leading-relaxed">
              Upload your bank statement and let our ML engine automatically sort and split
              transactions into <strong className="text-[#111827] dark:text-white">Categorised</strong>{' '}
              (Food, Travel, Hotel, Fast Food, Bills, People, Rent) and{' '}
              <strong className="text-amber-600 dark:text-amber-400">Uncategorised</strong>{' '}
              items—then track your AI Finance Score and exact safe borrowing limit.
            </p>

            {/* Preview Ticker Card (Groww / Sahi aesthetic) */}
            <div className="fin-card p-5 max-w-xl">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F1F5F9] dark:border-[#1E293B]">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Live Intelligence Snapshot
                </span>
                <span className="text-xs font-semibold text-[#00B386] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  ML Active
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">AI Score</div>
                  <div className="text-xl font-bold text-[#111827] dark:text-white tabular-nums mt-0.5">
                    86<span className="text-xs font-medium text-slate-400">/100</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#00B386]">Grade A+</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Monthly Saved</div>
                  <div className="text-xl font-bold text-[#00B386] tabular-nums mt-0.5">
                    +52.4%
                  </div>
                  <div className="text-[11px] text-slate-500">Surplus buffer</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Safe Loan</div>
                  <div className="text-xl font-bold text-[#5367FF] tabular-nums mt-0.5">
                    Eligible
                  </div>
                  <div className="text-[11px] text-slate-500">40% savings cap</div>
                </div>
              </div>
            </div>

            {/* Instant Role Access */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
              <button
                type="button"
                onClick={() => quickLogin('user@finai.local', 'user123')}
                disabled={loading}
                className="fin-card p-4 text-left hover:border-[#00B386] transition group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#E5F8F3] dark:bg-[#00B386]/15 text-[#00B386] flex items-center justify-center">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#111827] dark:text-white">
                        Demo User
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        user@finai.local
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#00B386] transition" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('admin@finai.local', 'admin123')}
                disabled={loading}
                className="fin-card p-4 text-left hover:border-[#5367FF] transition group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF0FF] dark:bg-[#5367FF]/15 text-[#5367FF] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#111827] dark:text-white">
                        Demo Admin
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        admin@finai.local
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#5367FF] transition" />
                </div>
              </button>
            </div>
          </div>

          {/* Right Auth Card */}
          <div id="auth-card" ref={authCardRef} className="lg:col-span-5 scroll-mt-24">
            <div
              className={`fin-card p-7 shadow-elevated transition-all duration-300 ${
                highlightAuth ? 'ring-2 ring-[#00B386] ring-offset-2 ring-offset-[#F7F9FC] dark:ring-offset-[#0B0F17]' : ''
              }`}
            >
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#111827] dark:text-white">
                  {mode === 'login'
                    ? 'Welcome back to Finco'
                    : mode === 'register'
                    ? 'Create your Finco account'
                    : 'Recover account access'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {mode === 'login'
                    ? 'Sign in to view your dashboard, ML categories, goals, and loan capacity'
                    : mode === 'register'
                    ? 'Start classifying bank statements & coaching your cashflow'
                    : 'Enter your registered email and saved recovery key to set a new password'}
                </p>
              </div>

              <div className="grid grid-cols-3 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0B0F17] mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setResetResult(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition ${
                    mode === 'login'
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setResetResult(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition ${
                    mode === 'register'
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError('');
                    setResetResult(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition ${
                    mode === 'reset'
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Reset Key
                </button>
              </div>

              {pendingSignup ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/60 space-y-2">
                    <div className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4" />
                      Save Your Account Recovery Key
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Store this key safely offline. If you ever forget your password or lose access, use it to reset your password and sign out all devices.
                    </p>
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-[#121823] border border-amber-200 dark:border-slate-700">
                      <code className="text-sm font-extrabold tracking-wider text-slate-900 dark:text-white">
                        {pendingSignup.recovery_code}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyText(pendingSignup.recovery_code)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200"
                      >
                        {copiedKey ? <Check className="w-3.5 h-3.5 text-[#00B386]" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedKey ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAuthSuccess(pendingSignup.user)}
                    className="w-full py-3 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white font-bold text-sm transition shadow-sm"
                  >
                    Continue to Dashboard
                  </button>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-[#EB5B3C] text-xs font-medium">
                      {error}
                    </div>
                  )}

                  {resetResult && (
                    <div className="mb-4 p-3.5 rounded-xl bg-[#E5F8F3] dark:bg-[#00B386]/15 border border-[#00B386]/30 text-xs space-y-2">
                      <div className="font-bold text-[#065F46] dark:text-[#A7F3D0] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#00B386]" />
                        {resetResult.message}
                      </div>
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#121823]">
                        <code className="font-extrabold text-slate-900 dark:text-white">
                          {resetResult.new_recovery_code}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyText(resetResult.new_recovery_code)}
                          className="text-[11px] font-bold text-[#5367FF]"
                        >
                          {copiedKey ? 'Copied' : 'Copy New Key'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('login');
                          setResetResult(null);
                        }}
                        className="text-xs font-bold text-[#00B386] underline"
                      >
                        Return to Login →
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'register' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Aarav Mehta"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-sm text-[#111827] dark:text-white focus:outline-none focus:border-[#00B386]"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          ref={emailInputRef}
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-sm text-[#111827] dark:text-white focus:outline-none focus:border-[#00B386]"
                        />
                      </div>
                    </div>

                    {mode === 'reset' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                          Account Recovery Key
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="text"
                            required
                            value={recoveryCode}
                            onChange={(e) => setRecoveryCode(e.target.value)}
                            placeholder="FINCO-XXXX-XXXX-XXXX"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-sm text-[#111827] dark:text-white focus:outline-none focus:border-[#00B386] uppercase"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {mode === 'reset' ? 'New Password' : 'Password'}
                        </label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setMode('reset');
                              setError('');
                            }}
                            className="text-[11px] font-semibold text-[#5367FF] hover:underline"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={mode === 'reset' ? 'Enter new password' : 'Enter your password'}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-sm text-[#111827] dark:text-white focus:outline-none focus:border-[#00B386]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white font-bold text-sm transition shadow-sm disabled:opacity-50"
                    >
                      {loading
                        ? 'Please wait...'
                        : mode === 'login'
                        ? 'Continue to Dashboard'
                        : mode === 'register'
                        ? 'Create Free Account'
                        : 'Reset Password & Revoke Old Sessions'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Why Finco Matters Today */}
        <section id="why-finco" className="fin-card p-6 sm:p-8 space-y-6 scroll-mt-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-500">
                <Sparkles className="w-3.5 h-3.5" />
                Why Use Finco?
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-white tracking-tight">
                We tap, swipe, and spend so fast—and forget where the money went.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Today, paying with UPI or a credit card takes two seconds. Small daily spends feel tiny at the time, so by the end of the month we forget the details and wonder why nothing is left. Finco shows your real picture clearly in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              {
                tag: '01 · Forgotten Spends',
                title: 'Easy Payments, Lost Track',
                problem: 'Cards and quick UPI scans make it easy to spend and forget what you bought just days later.',
                solution: 'Check any month in one click: how much money came in vs. how much went out.',
              },
              {
                tag: '02 · Small Daily Costs',
                title: 'Little Spends Add Up Fast',
                problem: 'Daily coffee, cab rides, and food orders seem small alone, but together they eat a big part of your pay.',
                solution: 'Finco groups every spend automatically and shows which habits cost you the most.',
              },
              {
                tag: '03 · Safe Loans',
                title: 'Know Before You Borrow',
                problem: 'Taking a loan without checking your monthly balance can leave you short on money every month.',
                solution: 'See what monthly EMI you can safely afford from your real savings without stress.',
              },
              {
                tag: '04 · Reaching Goals',
                title: 'Keep Savings Separate',
                problem: 'When savings sit mixed in your spending account, it is way too easy to spend them by mistake.',
                solution: 'Set money aside in Goal Vaults—even locked ones—until you hit your target.',
              },
            ].map((card) => (
              <div key={card.title} className="fin-subcard p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#5367FF]">
                    {card.tag}
                  </span>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                    {card.problem}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-[#E5E9F0] dark:border-[#1E293B] text-[11px] font-semibold text-[#009E76] dark:text-[#00D09C] flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{card.solution}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Showcase */}
        <section id="features" className="space-y-6 pt-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#00B386]">
                <Sparkles className="w-3.5 h-3.5" />
                Platform Capabilities
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-white tracking-tight mt-1">
                Everything needed to master cashflow &amp; savings
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
              Built for high-volume bank statements (CSV, Excel, JSON) with live ML categorization, financial coaching, and real savings vaults.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Layers,
                color: 'text-[#00B386] bg-[#E5F8F3] dark:bg-[#00B386]/15',
                title: 'ML Classification & Auto-Rules',
                desc: 'TF-IDF + SGD classifier splits entries into Categorised and Uncategorised groups, remembers every vendor correction, and checks overlapping dates automatically.',
              },
              {
                icon: BarChart3,
                color: 'text-[#5367FF] bg-[#EEF0FF] dark:bg-[#5367FF]/15',
                title: 'Executive Dashboard & Analytics',
                desc: 'Switch between the Command Center Dashboard and classic Overview with interactive Recharts cashflow bars, category share breakdowns, and daily trends.',
              },
              {
                icon: Wallet,
                color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-400',
                title: 'AI Health Score & Safe Loan Limit',
                desc: 'Get a 0–100 AI Finance Score, 50/30/20 spending reduction targets, and a 36-month safe loan EMI simulator capped at 40% of net free savings.',
              },
              {
                icon: QrCode,
                color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-400',
                title: 'Goals Vaults, UPI QR & AutoPay',
                desc: 'Save in Flexible or Locked Vaults via admin-verified UPI QR transfers (UTR verification) or scheduled Razorpay UPI AutoPay mandates.',
              },
              {
                icon: Bot,
                color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-500/15 dark:text-cyan-400',
                title: 'Hybrid AI Coach (TF-IDF + Gemini)',
                desc: 'Ask spending questions anytime using built-in offline TF-IDF financial RAG—or attach your own Google Gemini API key for conversational coaching.',
              },
              {
                icon: Database,
                color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-400',
                title: 'Backups, Snapshots & Recovery',
                desc: 'Auto-saves pre-reset snapshots before replacing data, exports full JSON/CSV backups, and protects accounts with Recovery Keys & Logout All Devices.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="fin-card p-5 space-y-3 hover:border-[#00B386]/60 transition"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works Workflow */}
        <section id="workflow" className="fin-card p-6 sm:p-8 space-y-6 scroll-mt-20">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5367FF]">
              How Finco Works
            </div>
            <h2 className="text-2xl font-extrabold text-[#111827] dark:text-white tracking-tight mt-1">
              From raw bank statement to clear action in four steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                step: '01',
                icon: FileSpreadsheet,
                title: 'Import Statement',
                text: 'Drop CSV, Excel (.xlsx), or JSON files. Gap detection prompts Start Fresh vs. Merge on distant periods, and overlap dedup avoids double-counting.',
              },
              {
                step: '02',
                icon: Sparkles,
                title: 'AI Categorisation',
                text: 'Live staged ML pipeline sorts Food, Travel, Bills, Rent & Income while flagging unknown entries so 1 click trains a permanent Vendor Rule.',
              },
              {
                step: '03',
                icon: Target,
                title: 'Score & Save in Goals',
                text: 'Review your AI Finance Score, check safe borrowing EMI capacity, and fund Piggybank or Locked Vaults via UPI QR or AutoPay.',
              },
              {
                step: '04',
                icon: ShieldCheck,
                title: 'Coach & Safeguard',
                text: 'Query your finances in AI Chat, export JSON/CSV backups, restore accidental resets from snapshots, and manage multi-device sessions.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="fin-subcard p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#00B386] bg-[#E5F8F3] dark:bg-[#00B386]/15 px-2.5 py-0.5 rounded-full">
                      Step {item.step}
                    </span>
                    <Icon className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Full-Width Security & Recovery Rectangle */}
        <section id="security" className="fin-card p-6 sm:p-8 space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#00B386]">
                <ShieldAlert className="w-3.5 h-3.5" />
                Security &amp; Recovery Architecture
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-white mt-1">
                Built to protect against lost data or compromised devices
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              End-to-end session control, automatic undo snapshots &amp; portable backups
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="fin-subcard p-4 space-y-1.5">
              <div className="font-bold text-sm text-[#111827] dark:text-white">
                Logout All Devices
              </div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                Server-side <code className="font-semibold">token_version</code> revocation immediately invalidates every active session across phones and browsers.
              </p>
            </div>
            <div className="fin-subcard p-4 space-y-1.5">
              <div className="font-bold text-sm text-[#111827] dark:text-white">
                Offline Recovery Keys
              </div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                Salted password hashing plus single-display recovery keys let you reset account access safely anytime.
              </p>
            </div>
            <div className="fin-subcard p-4 space-y-1.5">
              <div className="font-bold text-sm text-[#111827] dark:text-white">
                Auto Reset Snapshots
              </div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                Every Reset or Start Fresh automatically saves a recoverable snapshot (up to 3 versions) inside your Profile vault.
              </p>
            </div>
            <div className="fin-subcard p-4 space-y-1.5">
              <div className="font-bold text-sm text-[#111827] dark:text-white">
                Portable JSON / CSV / DB
              </div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                Export your full ledger, vendor rules, and goals anytime—plus safe hot database backups in Admin Console.
              </p>
            </div>
          </div>
        </section>

        {/* Full-Width Rectangular About the Team & Vision Banner */}
        <section
          id="about"
          className="fin-card p-6 sm:p-9 scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left 4-Developer Team Grid */}
          <div className="lg:col-span-6 fin-subcard p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5367FF]">
                <Sparkles className="w-3.5 h-3.5" />
                About the Developers
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E5F8F3] dark:bg-[#00B386]/15 text-[#009E76] dark:text-[#00D09C]">
                Team Finco · 4 Builders
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  initials: 'PK',
                  name: 'Puskar Kumar Prasad',
                  role: 'Team Leader & Full-Stack Architect',
                  badge: 'Leader',
                  gradient: 'from-[#00B386] to-[#5367FF]',
                },
                {
                  initials: 'RD',
                  name: 'Ranit Das',
                  role: 'Backend APIs, Security & Payments',
                  badge: 'Backend',
                  gradient: 'from-[#5367FF] to-indigo-600',
                },
                {
                  initials: 'SB',
                  name: 'Subhabrata Bhadra',
                  role: 'ML Categorization & AI Health Coach',
                  badge: 'ML / AI',
                  gradient: 'from-emerald-500 to-teal-600',
                },
                {
                  initials: 'KB',
                  name: 'Koustav Bhowmick',
                  role: 'Frontend UI/UX & Interactive Charts',
                  badge: 'Frontend',
                  gradient: 'from-amber-500 to-orange-500',
                },
              ].map((dev) => (
                <div
                  key={dev.name}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B] flex items-center gap-3"
                >
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${dev.gradient} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    {dev.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="text-xs font-extrabold text-[#111827] dark:text-white truncate">
                        {dev.name}
                      </div>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${
                          dev.badge === 'Leader'
                            ? 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/20 dark:text-[#00D09C]'
                            : 'bg-[#EEF0FF] text-[#5367FF] dark:bg-[#5367FF]/20 dark:text-indigo-300'
                        }`}
                      >
                        {dev.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {dev.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                'Clarity Over Guesswork',
                'Habit-First Coaching',
                'Full Data Ownership',
              ].map((pill) => (
                <span
                  key={pill}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B] text-slate-600 dark:text-slate-300"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* Right Vision, Metrics & CTA Block */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-white leading-snug">
                &ldquo;Personal finance should feel empowering, never overwhelming.&rdquo;
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                We built Finco so anyone can drop a messy bank or UPI statement and immediately see where every rupee or dollar goes—without endless spreadsheets, hidden upsells, or guesswork. From self-learning vendor rules to safe borrowing guardrails and locked goal vaults, every detail is designed to reward steady, stress-free financial habits.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { val: '50K+', label: 'Rows Analyzed Smoothly' },
                { val: '11+', label: 'Smart Spend Categories' },
                { val: '0–100', label: 'Live AI Health Score' },
                { val: '24/7', label: 'Offline + AI Coaching' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E5E9F0] dark:border-[#1E293B] text-center"
                >
                  <div className="text-base font-extrabold text-[#00B386] tabular-nums">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Try Demo User / Admin or create your own private workspace.
              </span>
              <button
                type="button"
                onClick={() => scrollToAuthCard('login')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5367FF] hover:bg-indigo-600 text-white text-xs font-bold transition shadow-sm"
              >
                Get Started Now
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="border-t border-[#E5E9F0] dark:border-[#1E293B] pt-6 pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#111827] dark:text-white">
              Fin<span className="text-[#00B386]">co</span>
            </span>
            <span>· AI Finance Health Coach</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#top" className="hover:text-[#00B386] transition">
              Top
            </a>
            <a href="#features" className="hover:text-[#00B386] transition">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#00B386] transition">
              How It Works
            </a>
            <a href="#about" className="hover:text-[#00B386] transition">
              About
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
