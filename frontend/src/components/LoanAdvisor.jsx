import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  AlertTriangle,
  XCircle,
  Calculator,
  PiggyBank,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api';
import { formatMoney } from '../utils/format';

export default function LoanAdvisor({
  initialLoanData,
  user,
  currency = '$',
  onProfileUpdated,
}) {
  const [tenureMonths, setTenureMonths] = useState(36);
  const [interestRate, setInterestRate] = useState(10.5);
  const [desiredLoan, setDesiredLoan] = useState('');
  const [desiredSavingsWhileLoan, setDesiredSavingsWhileLoan] = useState('');
  const [incomeOverride, setIncomeOverride] = useState(
    user?.monthly_income_override ? String(user.monthly_income_override) : ''
  );
  const [existingEmi, setExistingEmi] = useState(
    user?.existing_monthly_emi ? String(user.existing_monthly_emi) : '0'
  );
  const [loanData, setLoanData] = useState(initialLoanData);
  const [simulating, setSimulating] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setLoanData(initialLoanData);
  }, [initialLoanData]);

  async function runSimulation(e) {
    if (e) e.preventDefault();
    setSimulating(true);
    try {
      const res = await api.simulateLoan({
        tenure_months: Number(tenureMonths),
        annual_interest_rate: Number(interestRate),
        desired_loan_amount: desiredLoan ? Number(desiredLoan) : null,
        desired_savings_while_loan:
          desiredSavingsWhileLoan !== '' ? Number(desiredSavingsWhileLoan) : null,
        monthly_income_override: incomeOverride ? Number(incomeOverride) : null,
        existing_monthly_emi: existingEmi ? Number(existingEmi) : 0,
        currency,
      });
      setLoanData(res);
    } finally {
      setSimulating(false);
    }
  }

  async function saveIncomeDefaults() {
    setSavingProfile(true);
    try {
      await api.updateProfile({
        monthly_income_override: incomeOverride ? Number(incomeOverride) : 0,
        existing_monthly_emi: existingEmi ? Number(existingEmi) : 0,
      });
      await onProfileUpdated();
    } finally {
      setSavingProfile(false);
    }
  }

  if (!loanData) return null;

  const isEligible = loanData.can_take_loan;
  const isConditional =
    isEligible && (loanData.eligibility_status || '').toLowerCase().includes('conditional');

  return (
    <div className="fin-card p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-[#5367FF]" />
            Savings-Based Loan Eligibility &amp; Repayment Advisor
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Uses your monthly money saving data to evaluate repayment capacity and calculate your
            recommended safe loan amount.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-bold ${
            !isEligible
              ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/40 text-[#EB5B3C]'
              : isConditional
              ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/40 text-amber-700 dark:text-amber-300'
              : 'bg-[#E5F8F3] dark:bg-[#00B386]/15 border-[#00B386]/30 text-[#009E76] dark:text-[#00D09C]'
          }`}
        >
          {!isEligible ? (
            <XCircle className="w-4 h-4" />
          ) : isConditional ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <BadgeCheck className="w-4 h-4" />
          )}
          {loanData.eligibility_status}
        </div>
      </div>

      {/* Money Saving Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="fin-subcard p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Monthly Income
          </div>
          <div className="text-lg font-extrabold text-[#00B386] tabular-nums mt-0.5">
            {formatMoney(loanData.monthly_income, currency)}
          </div>
        </div>
        <div className="fin-subcard p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Monthly Expenses
          </div>
          <div className="text-lg font-extrabold text-[#111827] dark:text-white tabular-nums mt-0.5">
            {formatMoney(loanData.monthly_expense, currency)}
          </div>
        </div>
        <div className="fin-subcard p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Net Free Monthly Savings
          </div>
          <div
            className={`text-lg font-extrabold tabular-nums mt-0.5 ${
              loanData.net_free_savings > 0 ? 'text-[#00B386]' : 'text-[#EB5B3C]'
            }`}
          >
            {formatMoney(loanData.net_free_savings, currency)}
          </div>
          <div className="text-[10px] text-slate-500">Savings Rate: {loanData.savings_rate}%</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#EEF0FF] dark:bg-[#5367FF]/15 border border-[#5367FF]/30">
          <div className="text-[11px] text-[#5367FF] dark:text-indigo-300 font-semibold">
            Recommended Safe Loan
          </div>
          <div className="text-xl font-extrabold text-[#111827] dark:text-white tabular-nums mt-0.5">
            {formatMoney(loanData.recommended_loan_amount, currency)}
          </div>
          <div className="text-[10px] text-[#5367FF] dark:text-indigo-300 font-semibold tabular-nums">
            Safe EMI: {formatMoney(loanData.safe_monthly_emi, currency)}/mo
          </div>
        </div>
        <div className="fin-subcard p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Max Stretch Capacity
          </div>
          <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
            {formatMoney(loanData.max_loan_amount, currency)}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            Max EMI: {formatMoney(loanData.max_monthly_emi, currency)}/mo
          </div>
        </div>
      </div>

      {/* Verdict Reason */}
      <div className="fin-subcard p-4 space-y-1.5 text-xs">
        <p className="text-[#111827] dark:text-slate-200 leading-relaxed font-medium">
          {loanData.reason}
        </p>
        {loanData.boost_tip && (
          <p className="text-[#009E76] dark:text-[#00D09C] flex items-center gap-1.5 pt-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            <span>{loanData.boost_tip}</span>
          </p>
        )}
      </div>

      {/* Interactive Simulator Controls */}
      <form onSubmit={runSimulation} className="fin-subcard p-4 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-[#111827] dark:text-white flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#00B386]" />
            Loan Repayment Simulator
          </span>
          <button
            type="button"
            onClick={saveIncomeDefaults}
            disabled={savingProfile}
            className="text-[11px] px-3 py-1.5 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#00B386] text-[#111827] dark:text-slate-200 font-semibold transition"
          >
            {savingProfile ? 'Saving...' : 'Save Income / EMI to Profile'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Tenure ({tenureMonths} months)
            </label>
            <select
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
            >
              <option value={12}>12 Months (1 yr)</option>
              <option value={24}>24 Months (2 yrs)</option>
              <option value={36}>36 Months (3 yrs)</option>
              <option value={48}>48 Months (4 yrs)</option>
              <option value={60}>60 Months (5 yrs)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Interest Rate (% p.a.)
            </label>
            <input
              type="number"
              step="0.1"
              min="1"
              max="40"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Test Desired Loan ({currency})
            </label>
            <input
              type="number"
              min="0"
              step="100"
              placeholder="e.g. 200000"
              value={desiredLoan}
              onChange={(e) => setDesiredLoan(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#009E76] dark:text-[#00D09C] mb-1">
              Save During Loan ({currency}/mo)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              placeholder="e.g. 1000 (optional)"
              value={desiredSavingsWhileLoan}
              onChange={(e) => setDesiredSavingsWhileLoan(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#00B386]/50 text-xs text-[#111827] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Income Override ({currency})
            </label>
            <input
              type="number"
              min="0"
              step="100"
              placeholder="Auto from uploads"
              value={incomeOverride}
              onChange={(e) => setIncomeOverride(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
            />
          </div>

          <div className="flex flex-col justify-between">
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Existing EMI ({currency}/mo)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                step="50"
                value={existingEmi}
                onChange={(e) => setExistingEmi(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#111827] dark:text-white"
              />
              <button
                type="submit"
                disabled={simulating}
                className="px-3.5 py-2 rounded-lg bg-[#5367FF] hover:bg-indigo-600 text-white font-bold text-xs inline-flex items-center gap-1 shrink-0 transition"
              >
                <Calculator className="w-3.5 h-3.5" />
                Calculate
              </button>
            </div>
          </div>
        </div>

        {loanData.custom_savings_capacity && (
          <div className="p-3 rounded-xl bg-[#E5F8F3]/70 dark:bg-[#00B386]/10 border border-[#00B386]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-[#065F46] dark:text-[#A7F3D0]">
              To keep{' '}
              <strong>
                {formatMoney(loanData.custom_savings_capacity.desired_savings_while_loan, currency)}
                /mo
              </strong>{' '}
              saved during your loan, your available EMI is{' '}
              <strong>
                {formatMoney(loanData.custom_savings_capacity.available_emi, currency)}/mo
              </strong>
            </div>
            <div className="font-extrabold text-[#009E76] dark:text-[#00D09C] tabular-nums">
              Affordable Loan:{' '}
              {formatMoney(loanData.custom_savings_capacity.affordable_loan_amount, currency)} (
              {loanData.tenure_months}m)
            </div>
          </div>
        )}

        {loanData.desired_loan_evaluation && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#121823] border border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Desired Loan: </span>
                <strong className="text-[#111827] dark:text-white tabular-nums">
                  {formatMoney(loanData.desired_loan_evaluation.desired_amount, currency)}
                </strong>{' '}
                ({loanData.desired_loan_evaluation.tenure_months}m @{' '}
                {loanData.desired_loan_evaluation.annual_interest_rate}%) → EMI{' '}
                <strong className="text-[#5367FF] tabular-nums">
                  {formatMoney(loanData.desired_loan_evaluation.estimated_emi, currency)}/mo
                </strong>
                <div className="text-slate-600 dark:text-slate-300 mt-1">
                  {loanData.desired_loan_evaluation.note}
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-bold ${
                  loanData.desired_loan_evaluation.verdict === 'Safe & Affordable' ||
                  loanData.desired_loan_evaluation.verdict === 'Meets Your Savings Goal'
                    ? 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/20 dark:text-[#00D09C]'
                    : loanData.desired_loan_evaluation.verdict === 'Stretch / Caution' ||
                      loanData.desired_loan_evaluation.verdict === 'Short of Your Savings Goal'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                    : 'bg-rose-100 text-[#EB5B3C] dark:bg-rose-500/20'
                }`}
              >
                {loanData.desired_loan_evaluation.verdict}
              </span>
            </div>

            {loanData.desired_loan_evaluation.repayment_plan && (
              <RepaymentPlanCard
                plan={loanData.desired_loan_evaluation.repayment_plan}
                currency={currency}
                title="How You Can Repay This Loan"
              />
            )}
          </div>
        )}

        {!loanData.desired_loan_evaluation?.repayment_plan && loanData.general_repayment_plan && (
          <RepaymentPlanCard
            plan={loanData.general_repayment_plan}
            currency={currency}
            title="How to Unlock Loan Repayment Capacity"
          />
        )}
      </form>

      {/* Tenure Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E5E9F0] dark:border-[#1E293B] text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
              <th className="py-2.5 px-3">Tenure</th>
              <th className="py-2.5 px-3">Recommended Safe Loan</th>
              <th className="py-2.5 px-3">Safe Monthly EMI</th>
              <th className="py-2.5 px-3">Total Interest ({loanData.annual_interest_rate}%)</th>
              <th className="py-2.5 px-3">Savings Left After EMI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B] tabular-nums">
            {(loanData.tenure_options || []).map((opt) => (
              <tr
                key={opt.tenure_months}
                className={
                  opt.tenure_months === loanData.tenure_months
                    ? 'bg-[#EEF0FF]/70 dark:bg-[#5367FF]/10 text-[#111827] dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }
              >
                <td className="py-2.5 px-3 font-semibold">{opt.tenure_months} Months</td>
                <td className="py-2.5 px-3 font-bold text-[#00B386]">
                  {formatMoney(opt.recommended_loan_amount, currency)}
                </td>
                <td className="py-2.5 px-3">{formatMoney(opt.monthly_emi, currency)}/mo</td>
                <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                  {formatMoney(opt.total_interest, currency)}
                </td>
                <td className="py-2.5 px-3 text-[#5367FF] font-semibold">
                  {formatMoney(opt.post_emi_monthly_savings, currency)}/mo
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RepaymentPlanCard({ plan, currency, title }) {
  if (!plan) return null;
  const limits = plan.expense_limits || [];

  return (
    <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-500/[0.06] border border-amber-200 dark:border-amber-500/30 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-[#111827] dark:text-white flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          {title}
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
            plan.can_repay_with_plan
              ? 'bg-[#E5F8F3] text-[#009E76] dark:bg-[#00B386]/20 dark:text-[#00D09C]'
              : 'bg-white dark:bg-[#121823] text-amber-700 dark:text-amber-300 border border-amber-300/60'
          }`}
        >
          {plan.can_repay_with_plan ? 'Repayable With Expense Limits' : 'Partial Gap Remains'}
        </span>
      </div>

      {/* Savings Target Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="p-2.5 rounded-lg bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B]">
          <div className="text-[10px] text-slate-500">Target Monthly Savings Needed</div>
          <div className="text-sm font-extrabold text-[#111827] dark:text-white tabular-nums">
            {formatMoney(plan.target_monthly_savings, currency)}/mo
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {plan.required_emi > 0
              ? `Covers ${formatMoney(plan.required_emi, currency)}/mo EMI + buffer`
              : 'Minimum 15% savings buffer'}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B]">
          <div className="text-[10px] text-slate-500">Extra You Must Save Monthly</div>
          <div className="text-sm font-extrabold text-[#EB5B3C] tabular-nums">
            +{formatMoney(plan.extra_savings_needed, currency)}/mo
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            Current savings: {formatMoney(plan.current_net_savings, currency)}/mo
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B]">
          <div className="text-[10px] text-slate-500">Savings Unlocked by Limits</div>
          <div className="text-sm font-extrabold text-[#00B386] tabular-nums">
            +{formatMoney(plan.total_planned_monthly_saved, currency)}/mo
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            New savings: {formatMoney(plan.new_projected_savings, currency)}/mo
          </div>
        </div>
      </div>

      {/* Concrete Expense Limit Suggestions (Shopping 10%, Fast Food 15%, etc.) */}
      {limits.length > 0 && (
        <div className="space-y-2">
          <div className="font-semibold text-[#111827] dark:text-slate-200">
            Limit these monthly expenses to repay this loan:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {limits.map((lim) => (
              <div
                key={lim.category}
                className="p-2.5 rounded-lg bg-white dark:bg-[#121823] border border-[#E5E9F0] dark:border-[#1E293B] space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111827] dark:text-white flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: lim.color }}
                    />
                    {lim.category}: -{lim.limit_pct}%
                  </span>
                  <span className="text-[#00B386] font-bold tabular-nums">
                    +{formatMoney(lim.monthly_saved, currency)}/mo
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatMoney(lim.current_monthly, currency)} → cap at{' '}
                  <strong className="text-[#111827] dark:text-slate-200">
                    {formatMoney(lim.new_monthly_limit, currency)}/mo
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Outcome / Remaining Gap Guidance */}
      <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
        {plan.can_repay_with_plan ? (
          <span>
            <strong className="text-[#00B386]">Result:</strong> Following these limits brings your
            monthly savings to{' '}
            <strong>{formatMoney(plan.new_projected_savings, currency)}/mo</strong>, letting you
            repay the{' '}
            <strong>{formatMoney(plan.required_emi, currency)}/mo</strong> EMI with{' '}
            <strong>{formatMoney(plan.post_emi_after_plan, currency)}/mo</strong> left over.
          </span>
        ) : (
          <span>
            <strong className="text-amber-700 dark:text-amber-300">Note:</strong> Even after these
            expense cuts (+{formatMoney(plan.total_planned_monthly_saved, currency)}/mo), a gap of{' '}
            <strong>{formatMoney(plan.remaining_gap, currency)}/mo</strong> remains for a safe
            cushion.{' '}
            {plan.longer_tenure_60m_emi &&
              `Extending tenure to 60 months lowers the EMI to ${formatMoney(
                plan.longer_tenure_60m_emi,
                currency
              )}/mo, or reduce the loan amount.`}
          </span>
        )}
      </div>
    </div>
  );
}
