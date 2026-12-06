import React, { useState } from 'react';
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
} from 'lucide-react';
import { api, setToken } from '../api';

export default function AuthView({ onAuthSuccess, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(email, fullName, password);
      setToken(data.access_token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B0F17] flex flex-col">
      {/* Minimal Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#00B386] to-[#5367FF] flex items-center justify-center shadow-sm">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[#111827] dark:text-white">
            Fin<span className="text-[#00B386]">co</span>
            <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
              An AI Finance Health Coach
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#00B386] transition shadow-card"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              Groww Light
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#5367FF]" />
              Sahi Dark
            </>
          )}
        </button>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-6xl grid lg:grid-cols-12 gap-10 items-center">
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
          <div className="lg:col-span-5">
            <div className="fin-card p-7 shadow-elevated">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#111827] dark:text-white">
                  {mode === 'login' ? 'Welcome back to FinAI' : 'Create your FinAI account'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {mode === 'login'
                    ? 'Sign in to view your transactions, graphs, and loan capacity'
                    : 'Start tracking expenses with ML classification'}
                </p>
              </div>

              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0B0F17] mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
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
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition ${
                    mode === 'register'
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-[#EB5B3C] text-xs font-medium">
                  {error}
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
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-sm text-[#111827] dark:text-white focus:outline-none focus:border-[#00B386]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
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
                    ? 'Signing in...'
                    : mode === 'login'
                    ? 'Continue to Dashboard'
                    : 'Create Free Account'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
