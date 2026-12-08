import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Database,
  Download,
  QrCode,
  RefreshCw,
  Shield,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import { formatMoney } from '../utils/format';

export default function AdminConsole({ currency = '$', onGlobalChange }) {
  const [overview, setOverview] = useState(null);
  const [mlStatus, setMlStatus] = useState(null);
  const [goalPayments, setGoalPayments] = useState({ counts: {}, items: [] });
  const [paymentFilter, setPaymentFilter] = useState('pending');
  const [reviewNotes, setReviewNotes] = useState({});
  const [reviewingId, setReviewingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [threshold, setThreshold] = useState(0.42);
  const [retrainMessage, setRetrainMessage] = useState('');
  const [backingUpDb, setBackingUpDb] = useState(false);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [ov, ml, gp] = await Promise.all([
        api.getAdminOverview(),
        api.getMlStatus(),
        api.getAdminGoalPayments('all').catch(() => ({ counts: {}, items: [] })),
      ]);
      setOverview(ov);
      setMlStatus(ml);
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

  async function handleDownloadDbBackup() {
    setBackingUpDb(true);
    try {
      await api.downloadProtectedFile('/admin/backup/database', 'finco_db_backup.db');
    } finally {
      setBackingUpDb(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="fin-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#5367FF]" />
            System Administration &amp; Disaster Recovery
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create an online SQLite hot backup (.db) anytime before maintenance or updates.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadDbBackup}
          disabled={backingUpDb}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold transition disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          {backingUpDb ? 'Creating Backup...' : 'Download DB Backup (.db)'}
        </button>
      </div>

      {/* Admin KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
            <span>Pending UPI Reviews</span>
            <QrCode className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-500 tabular-nums mt-1">
            {goalPayments.counts?.pending ?? 0}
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
            ML Model Accuracy
          </div>
          <div className="text-2xl font-extrabold text-[#00B386] tabular-nums mt-1">
            {((model.accuracy || 0) * 100).toFixed(1)}%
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

      {/* User Access Control */}
      <div className="fin-card p-6 space-y-4">
        <h3 className="text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#00B386]" />
          User Access Control
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] dark:border-[#1E293B] text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Status</th>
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
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        u.is_active
                          ? 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/15 dark:text-[#00D09C]'
                          : 'bg-rose-50 text-[#EB5B3C] dark:bg-rose-500/15'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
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
    </div>
  );
}
