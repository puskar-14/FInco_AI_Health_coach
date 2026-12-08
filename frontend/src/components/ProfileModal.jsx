import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { api, setToken } from '../api';

export default function ProfileModal({
  open,
  initialSection = 'security',
  user,
  onClose,
  onUserUpdated,
  onWorkspaceRestored,
  onLogout,
  onLogoutAllDevices,
}) {
  const [section, setSection] = useState(initialSection);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [incomeOverride, setIncomeOverride] = useState(
    user?.monthly_income_override ? String(user.monthly_income_override) : ''
  );
  const [existingEmi, setExistingEmi] = useState(
    user?.existing_monthly_emi ? String(user.existing_monthly_emi) : '0'
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [logoutOtherDevices, setLogoutOtherDevices] = useState(true);

  const [generatedKey, setGeneratedKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  const [snapshots, setSnapshots] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const restoreInputRef = useRef(null);

  useEffect(() => {
    if (!open || !user) return;
    setSection(initialSection || 'security');
    setFullName(user.full_name || '');
    setIncomeOverride(user.monthly_income_override ? String(user.monthly_income_override) : '');
    setExistingEmi(user.existing_monthly_emi ? String(user.existing_monthly_emi) : '0');
    setMessage('');
    setError('');
    setCopiedKey(false);
    api
      .getBackupSnapshots()
      .then((res) => setSnapshots(res.snapshots || []))
      .catch(() => {});
  }, [open, user]);

  if (!open || !user) return null;

  async function handleSaveProfile(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const updated = await api.updateProfile({
        full_name: fullName.trim(),
        monthly_income_override: incomeOverride ? parseFloat(incomeOverride) : 0,
        existing_monthly_emi: existingEmi ? parseFloat(existingEmi) : 0,
      });
      await onUserUpdated(updated);
      setMessage('Profile settings updated.');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setBusy(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        logout_other_devices: logoutOtherDevices,
      });
      if (res.access_token) {
        setToken(res.access_token);
      }
      if (res.user) {
        await onUserUpdated(res.user);
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage(
        logoutOtherDevices
          ? 'Password changed and all other active sessions were signed out.'
          : 'Password changed successfully.'
      );
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateRecoveryKey() {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api.regenerateRecoveryCode();
      setGeneratedKey(res.recovery_code || '');
      setCopiedKey(false);
      if (res.user) {
        await onUserUpdated(res.user);
      }
      setMessage('New recovery key generated. Copy and store it somewhere safe offline.');
    } catch (err) {
      setError(err.message || 'Failed to generate recovery key');
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyKey() {
    if (!generatedKey) return;
    try {
      await navigator.clipboard.writeText(generatedKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleDownload(path, fallback) {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await api.downloadProtectedFile(path, fallback);
      setMessage(`Downloaded ${fallback}.`);
    } catch (err) {
      setError(err.message || 'Download failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleRestoreJsonFile(file) {
    if (!file) return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api.restoreJsonBackup(file);
      setMessage(
        `Restored ${res.restored_transactions} transaction(s), ${res.restored_rules} vendor rule(s), and ${res.restored_goals} goal(s) (skipped ${res.skipped_duplicate_transactions} duplicates).`
      );
      if (onWorkspaceRestored) await onWorkspaceRestored();
    } catch (err) {
      setError(err.message || 'Restore failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleRestoreSnapshot(snapId) {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api.restoreSnapshot(snapId, 'merge');
      setMessage(
        `Recovered ${res.restored_transactions} transaction(s) from snapshot #${snapId} (skipped ${res.skipped_duplicates} duplicate(s)).`
      );
      if (onWorkspaceRestored) await onWorkspaceRestored();
    } catch (err) {
      setError(err.message || 'Snapshot recovery failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogoutAllClick() {
    if (
      !window.confirm(
        'Log out from ALL browsers and devices? Any active session on other devices will be immediately signed out.'
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await onLogoutAllDevices();
    } catch (err) {
      setError(err.message || 'Failed to revoke all sessions');
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto fin-card p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] dark:border-[#1E293B] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#00B386] to-[#5367FF] text-white flex items-center justify-center shrink-0">
              {user.role === 'admin' ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <UserIcon className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-[#111827] dark:text-white truncate">
                  {user.full_name}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#00B386]/10 text-[#00B386]">
                  {user.role}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  Session v{user.token_version || 1}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0B0F17]">
          {[
            { id: 'security', label: 'Password & Sessions', icon: Lock },
            { id: 'backup', label: 'Data Backup & Recovery', icon: Database },
            { id: 'profile', label: 'Profile Info', icon: UserIcon },
          ].map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setError('');
                  setMessage('');
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-[#EB5B3C] text-xs font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#E5F8F3] dark:bg-[#00B386]/15 border border-[#00B386]/30 text-[#065F46] dark:text-[#A7F3D0] text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#00B386] shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* TAB 1: Password Reset & Sessions */}
        {section === 'security' && (
          <div className="space-y-5">
            {/* Change Password Form */}
            <form onSubmit={handleChangePassword} className="fin-subcard p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#5367FF]" />
                  Change / Reset Password
                </h3>
                <span className="text-[11px] text-slate-400">PBKDF2-SHA256</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
                />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
                />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={logoutOtherDevices}
                    onChange={(e) => setLogoutOtherDevices(e.target.checked)}
                    className="rounded border-slate-300 text-[#00B386]"
                  />
                  Sign out all other devices on change
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-[#5367FF] hover:bg-indigo-600 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  Update Password
                </button>
              </div>
            </form>

            {/* Offline Recovery Key */}
            <div className="fin-subcard p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    Account Recovery Key (For Forgotten Password)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Status:{' '}
                    <strong className={user.has_recovery_code ? 'text-[#00B386]' : 'text-amber-500'}>
                      {user.has_recovery_code ? 'Configured' : 'Not generated yet'}
                    </strong>{' '}
                    · Use this key on the Login screen if you ever forget your password.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGenerateRecoveryKey}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white text-xs font-bold transition disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {user.has_recovery_code ? 'Rotate Recovery Key' : 'Generate Recovery Key'}
                </button>
              </div>

              {generatedKey && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/50 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      Save This Key Now (Shown Once)
                    </div>
                    <code className="text-sm font-extrabold tracking-wider text-slate-900 dark:text-white">
                      {generatedKey}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#121823] border border-amber-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    {copiedKey ? <Check className="w-3.5 h-3.5 text-[#00B386]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>

            {/* Session Controls: Logout & Logout All Devices */}
            <div className="fin-subcard p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                  Session &amp; Stolen-Device Controls
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Lost a phone or shared computer? Revoke every active token immediately.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121823] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLogoutAllClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EB5B3C] hover:bg-rose-600 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Logout All Devices
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Data Backup & Recovery */}
        {section === 'backup' && (
          <div className="space-y-4">
            <div className="fin-subcard p-4 space-y-3">
              <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                Export &amp; Restore Personal Financial Data
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download an offline backup of all your transactions, custom vendor rules, and goals, or restore from a saved JSON backup anytime.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDownload('/backup/export', 'finco_backup.json')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white text-xs font-bold transition disabled:opacity-50"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  Download Full Backup (JSON)
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDownload('/backup/export-csv', 'finco_transactions.csv')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121823] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#00B386] transition"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#00B386]" />
                  Export Transactions (CSV)
                </button>

                <input
                  ref={restoreInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    handleRestoreJsonFile(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => restoreInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5367FF] hover:bg-indigo-600 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Restore JSON Backup
                </button>
              </div>
            </div>

            {user.role === 'admin' && (
              <div className="fin-subcard p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-white flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-[#5367FF]" />
                    Admin Disaster-Recovery Database Snapshot
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Hot SQLite snapshot (WAL-safe) of all users, transactions, ML models, and goals.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDownload('/admin/backup/database', 'finco_db_backup.db')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .db Snapshot
                </button>
              </div>
            )}

            <div className="fin-subcard p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-[#111827] dark:text-white flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-amber-500" />
                  Recent Pre-Reset / Pre-Replace Snapshots
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Finco automatically saves up to 3 recovery snapshots whenever you Reset or Start Fresh on upload.
                </p>
              </div>

              {snapshots.length > 0 ? (
                <div className="space-y-2">
                  {snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          Snapshot #{snap.id}
                        </span>{' '}
                        · <span>{snap.row_count} transactions</span> ·{' '}
                        <span className="text-slate-500">
                          {snap.reason === 'upload_replace' ? 'Before Start Fresh' : 'Before Reset'}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          {snap.created_at ? new Date(snap.created_at).toLocaleString() : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRestoreSnapshot(snap.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00B386]/10 text-[#00B386] hover:bg-[#00B386] hover:text-white font-bold transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-2">
                  No automatic reset/replace snapshots saved yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Profile Info */}
        {section === 'profile' && (
          <form onSubmit={handleSaveProfile} className="fin-subcard p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#111827] dark:text-white">
              Account &amp; Income Preferences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Monthly Income Override
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={incomeOverride}
                  onChange={(e) => setIncomeOverride(e.target.value)}
                  placeholder="Auto-detect"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Existing Monthly EMI
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={existingEmi}
                  onChange={(e) => setExistingEmi(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
                />
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white text-xs font-bold transition disabled:opacity-50"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
