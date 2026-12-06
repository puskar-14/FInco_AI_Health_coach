import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Database,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  Tag,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import { formatMoney } from '../utils/format';

export default function AdminConsole({ currency = '$', onGlobalChange }) {
  const [overview, setOverview] = useState(null);
  const [mlStatus, setMlStatus] = useState(null);
  const [categories, setCategories] = useState([]);
  const [adminTxs, setAdminTxs] = useState([]);
  const [goalPayments, setGoalPayments] = useState({ counts: {}, items: [] });
  const [paymentFilter, setPaymentFilter] = useState('pending');
  const [reviewNotes, setReviewNotes] = useState({});
  const [reviewingId, setReviewingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [threshold, setThreshold] = useState(0.42);
  const [retrainMessage, setRetrainMessage] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [newCatKeywords, setNewCatKeywords] = useState('');
  const [newCatEssential, setNewCatEssential] = useState(false);
  const [newCatColor, setNewCatColor] = useState('#5367FF');

  async function loadAdminData() {
    setLoading(true);
    try {
      const [ov, ml, cats, txs, gp] = await Promise.all([
        api.getAdminOverview(),
        api.getMlStatus(),
        api.getCategories(),
        api.getAdminTransactions({ sort_order: 'desc' }),
        api.getAdminGoalPayments('all').catch(() => ({ counts: {}, items: [] })),
      ]);
      setOverview(ov);
      setMlStatus(ml);
      setCategories(cats);
      setAdminTxs(txs.items || []);
      setGoalPayments(gp);
      if (ml?.current_model?.confidence_threshold) {
        setThreshold(ml.current_model.confidence_threshold);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function handleRetrain() {
    setRetraining(true);
    setRetrainMessage('');
    try {
      const res = await api.retrainMl({
        confidence_threshold: Number(threshold),
        reclassify_existing: true,
      });
      setRetrainMessage(
        `Model retrained (${res.model.version}) — CV Accuracy ${(
          res.model.accuracy * 100
        ).toFixed(1)}%, Reclassified ${res.reclassified_transactions} existing ML transaction(s).`
      );
      await loadAdminData();
      if (onGlobalChange) await onGlobalChange();
    } finally {
      setRetraining(false);
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await api.createCategory({
      name: newCatName.trim(),
      keywords: newCatKeywords.trim(),
      is_essential: newCatEssential,
      color: newCatColor,
    });
    setNewCatName('');
    setNewCatKeywords('');
    await loadAdminData();
    if (onGlobalChange) await onGlobalChange();
  }

  async function handleToggleRole(u) {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    await api.updateUserRole(u.id, { role: nextRole });
    await loadAdminData();
  }

  async function handleToggleActive(u) {
    await api.updateUserRole(u.id, { is_active: !u.is_active });
    await loadAdminData();
  }

  async function handleReviewPayment(item, action) {
    setReviewingId(item.id);
    try {
      const note = (reviewNotes[item.id] || '').trim();
      if (action === 'approve') {
        await api.approveAdminGoalPayment(item.id, note);
      } else {
        await api.rejectAdminGoalPayment(item.id, note);
      }
      await loadAdminData();
      if (onGlobalChange) await onGlobalChange();
    } finally {
      setReviewingId(null);
    }
  }

  if (loading && !overview) {
    return (
      <div className="p-10 text-center text-slate-500 text-sm">Loading Admin Console...</div>
    );
  }

  const stats = overview?.stats || {};
  const model = mlStatus?.current_model || {};

  return (
    <div className="space-y-6">
      {/* Admin KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="fin-card p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
            <span>Registered Users</span>
            <Users className="w-4 h-4 text-[#5367FF]" />
          </div>
          <div className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums mt-1">
            {stats.total_users ?? 0}
          </div>
        </div>
        <div className="fin-card p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
            <span>System Transactions</span>
            <Database className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums mt-1">
            {stats.total_transactions ?? 0}
          </div>
        </div>
        <div className="fin-card p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Global Categorised
          </div>
          <div className="text-2xl font-extrabold text-[#00B386] tabular-nums mt-1">
            {stats.total_categorised ?? 0}
          </div>
        </div>
        <div className="fin-card p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Global Uncategorised
          </div>
          <div className="text-2xl font-extrabold text-amber-500 tabular-nums mt-1">
            {stats.total_uncategorised ?? 0}
          </div>
        </div>
        <div className="fin-card p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Avg User AI Score
          </div>
          <div className="text-2xl font-extrabold text-[#5367FF] tabular-nums mt-1">
            {stats.average_ai_score ?? 0} / 100
          </div>
        </div>
      </div>

      {/* Goal UPI QR Payment Verification Queue */}
      <div className="fin-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#5367FF]" />
              Goal UPI Payment Verifications
              {(goalPayments.counts?.pending ?? 0) > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  {goalPayments.counts.pending} Pending
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verify received UPI UTR numbers before crediting user goal balances.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'pending', label: `Pending (${goalPayments.counts?.pending ?? 0})` },
              { id: 'approved', label: `Approved (${goalPayments.counts?.approved ?? 0})` },
              { id: 'rejected', label: `Rejected (${goalPayments.counts?.rejected ?? 0})` },
              { id: 'all', label: `All (${goalPayments.counts?.total ?? 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPaymentFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  paymentFilter === tab.id
                    ? 'bg-[#5367FF] text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#0E141F] text-slate-600 dark:text-slate-300 border border-[#E5E9F0] dark:border-[#1E293B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {(goalPayments.items || []).filter(
          (item) => paymentFilter === 'all' || item.status === paymentFilter
        ).length === 0 ? (
          <div className="text-xs text-slate-500 py-3">
            No {paymentFilter === 'all' ? '' : paymentFilter} goal UPI payment submissions right now.
          </div>
        ) : (
          <div className="space-y-2.5">
            {(goalPayments.items || [])
              .filter((item) => paymentFilter === 'all' || item.status === paymentFilter)
              .map((item) => (
                <div
                  key={item.id}
                  className="fin-subcard p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#111827] dark:text-white">
                        {item.user_name}
                      </span>
                      <span className="text-[11px] text-slate-500">({item.user_email})</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          item.status === 'approved'
                            ? 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/20 dark:text-[#00D09C]'
                            : item.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      Goal: <strong>{item.goal_title}</strong> • UTR:{' '}
                      <code className="px-1.5 py-0.5 rounded bg-white dark:bg-[#121823] text-[#5367FF] font-bold">
                        {item.utr}
                      </code>
                      {item.admin_note ? ` • Note: ${item.admin_note}` : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#111827] dark:text-white tabular-nums mr-1">
                      {formatMoney(item.amount, currency)}
                    </span>
                    {item.status === 'pending' && (
                      <>
                        <input
                          type="text"
                          value={reviewNotes[item.id] || ''}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="Verification note (optional)"
                          className="w-40 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B] text-[11px]"
                        />
                        <button
                          type="button"
                          disabled={reviewingId === item.id}
                          onClick={() => handleReviewPayment(item, 'approve')}
                          className="px-3 py-1.5 rounded-lg bg-[#00B386] hover:bg-[#009E76] text-white text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve &amp; Credit
                        </button>
                        <button
                          type="button"
                          disabled={reviewingId === item.id}
                          onClick={() => handleReviewPayment(item, 'reject')}
                          className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* ML Model Management & Retraining */}
      <div className="fin-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-[#00B386]" />
              ML Classification Engine &amp; Active Learning ({model.version})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              TF-IDF + LogisticRegression classifier. Tune confidence threshold for Uncategorised
              routing and retrain using user feedback labels.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetrain}
            disabled={retraining}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white font-bold text-xs transition shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin' : ''}`} />
            {retraining ? 'Retraining Model...' : 'Retrain ML Model'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="fin-subcard p-3">
            <div className="text-slate-500 dark:text-slate-400">CV Accuracy</div>
            <div className="text-lg font-extrabold text-[#00B386] tabular-nums mt-0.5">
              {((model.accuracy || 0) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="fin-subcard p-3">
            <div className="text-slate-500 dark:text-slate-400">Training Samples</div>
            <div className="text-lg font-extrabold text-[#111827] dark:text-white tabular-nums mt-0.5">
              {model.training_samples ?? 0}
            </div>
          </div>
          <div className="fin-subcard p-3">
            <div className="text-slate-500 dark:text-slate-400">User Feedback Labels</div>
            <div className="text-lg font-extrabold text-[#5367FF] tabular-nums mt-0.5">
              {mlStatus?.pending_feedback_count ?? 0}
            </div>
          </div>
          <div className="fin-subcard p-3">
            <div className="text-slate-500 dark:text-slate-400 font-semibold">
              Uncategorised Threshold ({Math.round(threshold * 100)}%)
            </div>
            <input
              type="range"
              min="0.2"
              max="0.8"
              step="0.02"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              className="w-full mt-2 accent-[#00B386]"
            />
          </div>
        </div>

        {retrainMessage && (
          <div className="p-3 rounded-xl bg-[#E5F8F3] dark:bg-[#00B386]/15 border border-[#00B386]/30 text-[#009E76] dark:text-[#00D09C] text-xs font-semibold">
            {retrainMessage}
          </div>
        )}
      </div>

      {/* Category & Keyword Rules */}
      <div className="fin-card p-6 space-y-4">
        <h3 className="text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#5367FF]" />
          Category Definitions &amp; ML Keywords
        </h3>

        <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <input
            type="text"
            required
            placeholder="New Category (e.g. Pets)"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
          />
          <input
            type="text"
            placeholder="Keywords (comma-separated)"
            value={newCatKeywords}
            onChange={(e) => setNewCatKeywords(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
          />
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-slate-600 dark:text-slate-300 font-medium">
            <input
              type="checkbox"
              checked={newCatEssential}
              onChange={(e) => setNewCatEssential(e.target.checked)}
              className="accent-[#00B386]"
            />
            Essential
            <input
              type="color"
              value={newCatColor}
              onChange={(e) => setNewCatColor(e.target.value)}
              className="ml-auto w-6 h-6 bg-transparent border-0 cursor-pointer"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#5367FF] hover:bg-indigo-600 text-white font-bold text-xs transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Category
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div key={cat.id} className="fin-subcard p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-xs text-[#111827] dark:text-white">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    cat.is_essential
                      ? 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/15 dark:text-[#00D09C]'
                      : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {cat.is_essential ? 'Essential' : 'Discretionary'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" title={cat.keywords}>
                Keywords: {cat.keywords || '—'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User Management Table */}
      <div className="fin-card p-6 space-y-4">
        <h3 className="text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#00B386]" />
          Users &amp; Financial Overview
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] dark:border-[#1E293B] text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Categorised / Uncategorised</th>
                <th className="py-2.5 px-3">Monthly Savings</th>
                <th className="py-2.5 px-3">AI Score</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
              {(overview?.users || []).map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#1A2232]/40">
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-[#111827] dark:text-white">{u.full_name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        u.role === 'admin'
                          ? 'bg-[#EEF0FF] text-[#5367FF] dark:bg-[#5367FF]/20 dark:text-indigo-300'
                          : 'bg-[#F1F5F9] text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 tabular-nums">
                    <span className="text-[#00B386] font-bold">{u.categorised_count}</span> /{' '}
                    <span className="text-amber-500 font-bold">{u.uncategorised_count}</span>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-[#111827] dark:text-white tabular-nums">
                    {formatMoney(u.monthly_savings || 0, currency)}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-[#111827] dark:text-white tabular-nums">
                    {u.ai_score} ({u.ai_grade})
                  </td>
                  <td className="py-2.5 px-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRole(u)}
                      className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-200 font-semibold transition"
                    >
                      Make {u.role === 'admin' ? 'User' : 'Admin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                        u.is_active
                          ? 'bg-rose-50 dark:bg-rose-500/15 text-[#EB5B3C]'
                          : 'bg-[#E5F8F3] dark:bg-[#00B386]/15 text-[#009E76]'
                      }`}
                    >
                      {u.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System-wide Recent Transactions Audit */}
      <div className="fin-card p-6 space-y-3">
        <h3 className="text-base font-bold text-[#111827] dark:text-white">
          System-Wide Transactions Audit ({adminTxs.length})
        </h3>
        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-[#F8FAFC] dark:bg-[#0E141F]">
              <tr className="border-b border-[#E5E9F0] dark:border-[#1E293B] text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-2 px-3">Date &amp; Time</th>
                <th className="py-2 px-3">User</th>
                <th className="py-2 px-3">Description</th>
                <th className="py-2 px-3 text-right">Amount</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
              {adminTxs.slice(0, 50).map((t) => (
                <tr key={t.id}>
                  <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {t.tx_date} {t.tx_time || ''}
                  </td>
                  <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{t.user_email}</td>
                  <td className="py-2 px-3 font-medium text-[#111827] dark:text-white">
                    {t.description}
                  </td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums">
                    {formatMoney(t.amount, currency, true)}
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={
                        t.group_status === 'categorised'
                          ? 'text-[#00B386] font-semibold'
                          : 'text-amber-500 font-semibold'
                      }
                    >
                      {t.group_status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-[#111827] dark:text-slate-200">
                    {t.category || 'Uncategorised'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
