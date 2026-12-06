import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  PlusCircle,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { api } from '../api';

export default function UploadSection({ onUploadComplete, hasTransactions }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [showManual, setShowManual] = useState(false);
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [txTime, setTxTime] = useState(() => new Date().toTimeString().slice(0, 8));
  const [description, setDescription] = useState('');
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [txType, setTxType] = useState('debit');

  async function processFile(file) {
    if (!file) return;
    setError('');
    setResult(null);
    setUploading(true);
    try {
      const res = await api.uploadFile(file);
      setResult(res);
      onUploadComplete();
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSampleUpload() {
    setError('');
    setResult(null);
    setUploading(true);
    try {
      const res = await api.uploadSample();
      setResult(res);
      onUploadComplete();
    } catch (err) {
      setError(err.message || 'Sample upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleManualSubmit(e) {
    e.preventDefault();
    setError('');
    setUploading(true);
    try {
      const tx = await api.addManualTransaction({
        tx_date: txDate,
        tx_time: txTime,
        description,
        merchant,
        amount: parseFloat(amount),
        tx_type: txType,
      });
      setResult({
        filename: 'Manual Entry',
        total_processed: 1,
        categorised_count: tx.group_status === 'categorised' ? 1 : 0,
        uncategorised_count: tx.group_status === 'uncategorised' ? 1 : 0,
      });
      setDescription('');
      setMerchant('');
      setAmount('');
      onUploadComplete();
    } catch (err) {
      setError(err.message || 'Failed to add transaction');
    } finally {
      setUploading(false);
    }
  }

  async function handleResetAll() {
    if (!window.confirm('Clear all your uploaded transactions so you can start fresh?')) {
      return;
    }
    setUploading(true);
    try {
      await api.resetTransactions();
      setResult(null);
      onUploadComplete();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fin-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-[#00B386]" />
            Import Bank / Card Statement
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Upload CSV, Excel (.xlsx), or JSON with{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#0B0F17] text-[#111827] dark:text-slate-200 font-semibold">
              date, description, amount
            </code>{' '}
            or bank-statement columns (<code className="text-[#111827] dark:text-slate-200 font-semibold">Date, Time / Date_Time, Debit_INR, Credit_INR</code>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/transactions/sample-csv"
            download="sample_transactions.csv"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F17] border border-[#E5E9F0] dark:border-[#1E293B] hover:border-slate-300 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            Sample CSV
          </a>
          <button
            type="button"
            onClick={handleSampleUpload}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00B386] hover:bg-[#009E76] text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load &amp; Classify Sample
          </button>
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF0FF] dark:bg-[#5367FF]/15 text-[#5367FF] dark:text-indigo-300 text-xs font-semibold transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            {showManual ? 'Close Entry' : 'Add Entry'}
          </button>
          {hasTransactions && (
            <button
              type="button"
              onClick={handleResetAll}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-[#EB5B3C] text-xs font-semibold transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          processFile(file);
        }}
        onClick={() => fileRef.current?.click()}
        className={`cursor-pointer border border-dashed rounded-xl p-5 text-center transition ${
          dragging
            ? 'border-[#00B386] bg-[#E5F8F3]/60 dark:bg-[#00B386]/10'
            : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#00B386] bg-[#F8FAFC] dark:bg-[#0E141F]'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.xlsx,.xls,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            processFile(file);
            e.target.value = '';
          }}
        />
        <div className="w-10 h-10 rounded-full bg-[#E5F8F3] dark:bg-[#00B386]/15 text-[#00B386] flex items-center justify-center mx-auto mb-2">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-[#111827] dark:text-white">
          {uploading
            ? 'Running ML classification pipeline...'
            : 'Drop CSV, Excel, or JSON statement here, or click to upload'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Automatically identifies Food, Travel, Hotel, Fast Food, Bills, People, Rent &amp; flags
          unknown entries as Uncategorised.
        </p>
      </div>

      {/* Manual entry form */}
      {showManual && (
        <form
          onSubmit={handleManualSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 p-4 fin-subcard"
        >
          <input
            type="date"
            required
            value={txDate}
            onChange={(e) => setTxDate(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
          />
          <input
            type="time"
            step="1"
            value={txTime}
            onChange={(e) => setTxTime(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
          />
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (e.g. Uber Ride or POS 9912)"
            className="lg:col-span-2 px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
          />
          <input
            type="text"
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
            placeholder="Merchant (optional)"
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
          />
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
            />
            <select
              value={txType}
              onChange={(e) => setTxType(e.target.value)}
              className="px-2 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
            >
              <option value="debit">Debit</option>
              <option value="credit">Credit</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="px-4 py-2 rounded-lg bg-[#00B386] hover:bg-[#009E76] text-white font-bold text-xs transition"
          >
            Classify &amp; Add
          </button>
        </form>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-[#EB5B3C] text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#E5F8F3] dark:bg-[#00B386]/15 border border-[#00B386]/30 text-xs">
          <div className="flex items-center gap-2 text-[#065F46] dark:text-[#A7F3D0]">
            <CheckCircle2 className="w-4 h-4 text-[#00B386] shrink-0" />
            <span>
              Processed <strong>{result.total_processed}</strong> transaction(s) from{' '}
              <strong>{result.filename}</strong> (sorted by date):
            </span>
          </div>
          <div className="flex items-center gap-2 font-bold">
            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-[#121823] text-[#00B386] border border-[#00B386]/30">
              {result.categorised_count} Categorised
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300/60 dark:border-amber-500/30">
              {result.uncategorised_count} Uncategorised
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
