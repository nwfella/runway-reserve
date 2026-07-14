import React, { useState, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Calendar,
  DollarSign,
  Briefcase,
  Info,
  Sparkles,
  PieChart,
  Sliders,
  BookOpen,
  TrendingDown,
  PiggyBank,
  Landmark,
  GripHorizontal
} from 'lucide-react';

export default function App() {
  // --- CORE STATE ---

  // Liquid Assets
  const [emergencyFund, setEmergencyFund] = useState(25000);
  const [severance, setSeverance] = useState(15000);
  const [otherSavings, setOtherSavings] = useState(5000);

  // Extended Assets
  const [rothIRA, setRothIRA] = useState(0);
  const [taxableBrokerage, setTaxableBrokerage] = useState(0);

  // Monthly Outflow (Expenses)
  const [housing, setHousing] = useState(2000);
  const [necessities, setNecessities] = useState(1200);
  const [discretionary, setDiscretionary] = useState(800);
  const [debtPayments, setDebtPayments] = useState(300);

  // Core Income / Benefits during transition
  const [unemploymentActive, setUnemploymentActive] = useState(true);
  const [unemploymentAmount, setUnemploymentAmount] = useState(2400);
  const [unemploymentDuration, setUnemploymentDuration] = useState(6); // months

  const [otherIncome, setOtherIncome] = useState(0);

  // --- SCENARIO STATE ---
  const [contractActive, setContractActive] = useState(false);
  const [contractPay, setContractPay] = useState(4000);
  const [contractDuration, setContractDuration] = useState(3);
  const [contractStartMonth, setContractStartMonth] = useState(2);

  const [expenseCutActive, setExpenseCutActive] = useState(false);
  const [expenseCutPercent, setExpenseCutPercent] = useState(40);

  const [windfallActive, setWindfallActive] = useState(false);
  const [windfallAmount, setWindfallAmount] = useState(5000);
  const [windfallMonth, setWindfallMonth] = useState(4);

  // --- YIELD PORTFOLIO STATE ---
  const [allocatedYieldPercent, setAllocatedYieldPercent] = useState(80);
  const [selectedYieldStrategy, setSelectedYieldStrategy] = useState('hysa');

  const yieldStrategies = {
    checking: { name: 'Traditional Checking', rate: 0.01, risk: 'None', color: 'text-slate-400', bg: 'bg-slate-100', text: 'slate-700' },
    hysa: { name: 'High-Yield Savings (HYSA)', rate: 4.5, risk: 'Extremely Low (FDIC)', color: 'text-emerald-500', bg: 'bg-emerald-50 border-emerald-200', text: 'emerald-700' },
    cd: { name: 'Short-Term Certificate of Deposit (CD)', rate: 5.1, risk: 'Locked Capital / Low Volatility', color: 'text-blue-500', bg: 'bg-blue-50 border-blue-200', text: 'blue-700' },
    conservative: { name: 'Ultra-Short Treasury ETF / S&P Multi-Asset', rate: 7.2, risk: 'Mild Volatility / Market Risk', color: 'text-indigo-500', bg: 'bg-indigo-50 border-indigo-200', text: 'indigo-700' }
  };

  // Safe number-input helper
  const toNum = (val) => Math.max(0, Number(val) || 0);

  // --- SIMULATION ENGINE ---
  const simulationData = useMemo(() => {
    const totalInitialCash = emergencyFund + severance + otherSavings;
    const totalExtendedAssets = rothIRA + taxableBrokerage;
    const totalWarChest = totalInitialCash + totalExtendedAssets;
    const maxMonths = 36;
    const timeline = [];

    let currentCash = totalInitialCash;
    let month = 0;
    let cumulativeInterest = 0;

    const calculatedDiscretionary = expenseCutActive
      ? discretionary * (1 - expenseCutPercent / 100)
      : discretionary;
    const monthlyOutflow = housing + necessities + calculatedDiscretionary + debtPayments;

    while (currentCash > 0 && month < maxMonths) {
      month++;

      let monthlyIncome = otherIncome;

      if (unemploymentActive && month <= unemploymentDuration) {
        monthlyIncome += unemploymentAmount;
      }

      if (contractActive && month >= contractStartMonth && month < (contractStartMonth + contractDuration)) {
        monthlyIncome += contractPay;
      }

      if (windfallActive && month === windfallMonth) {
        monthlyIncome += windfallAmount;
      }

      const yieldRate = yieldStrategies[selectedYieldStrategy].rate / 100;
      const monthlyRate = yieldRate / 12;
      const investableBalance = currentCash * (allocatedYieldPercent / 100);
      const interestEarned = investableBalance * monthlyRate;

      cumulativeInterest += interestEarned;

      const netCashFlow = monthlyIncome + interestEarned - monthlyOutflow;
      const startCash = currentCash;
      currentCash = Math.max(0, currentCash + netCashFlow);

      timeline.push({
        month,
        startCash,
        endCash: currentCash,
        income: monthlyIncome,
        expenses: monthlyOutflow,
        interestEarned,
        cumulativeInterest,
        netCashFlow
      });

      if (currentCash <= 0) break;
    }

    const exactRunway = timeline.length === maxMonths && currentCash > 0 ? '36+' : timeline.length;
    let safetyTier = { label: 'Critical', color: 'text-red-500 bg-red-50 border-red-200', iconColor: 'text-red-500' };
    if (exactRunway > 12) {
      safetyTier = { label: 'Highly Secure', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', iconColor: 'text-emerald-500' };
    } else if (exactRunway >= 6) {
      safetyTier = { label: 'Moderate Cushion', color: 'text-blue-600 bg-blue-50 border-blue-200', iconColor: 'text-blue-500' };
    } else if (exactRunway >= 3) {
      safetyTier = { label: 'Watch Closely', color: 'text-amber-600 bg-amber-50 border-amber-200', iconColor: 'text-amber-500' };
    }

    return {
      timeline,
      exactRunway,
      safetyTier,
      totalInitialCash,
      totalExtendedAssets,
      totalWarChest,
      monthlyOutflow,
      cumulativeInterest
    };
  }, [
    emergencyFund, severance, otherSavings, rothIRA, taxableBrokerage,
    housing, necessities, discretionary, debtPayments,
    unemploymentActive, unemploymentAmount, unemploymentDuration, otherIncome,
    contractActive, contractPay, contractDuration, contractStartMonth,
    expenseCutActive, expenseCutPercent,
    windfallActive, windfallAmount, windfallMonth,
    allocatedYieldPercent, selectedYieldStrategy
  ]);

  // --- SAFE YIELD COMPARISON ---
  const safeYieldComparison = useMemo(() => {
    const calculationMonths = typeof simulationData.exactRunway === 'number' ? Math.min(24, simulationData.exactRunway) : 12;
    const initialCash = simulationData.totalInitialCash * (allocatedYieldPercent / 100);

    return Object.entries(yieldStrategies).map(([key, value]) => {
      let compoundTotal = initialCash;
      const rate = value.rate / 100;
      const monthlyRate = rate / 12;

      for (let i = 0; i < calculationMonths; i++) {
        compoundTotal += (compoundTotal * monthlyRate);
      }

      const interestEarned = compoundTotal - initialCash;
      const extraRunwayContribution = interestEarned / Math.max(1, simulationData.monthlyOutflow);

      return { key, ...value, interestEarned, extraRunwayContribution };
    });
  }, [simulationData.totalInitialCash, allocatedYieldPercent, simulationData.monthlyOutflow, simulationData.exactRunway]);

  // --- ACCESSIBILITY HELPERS ---
  const handleCardKeyDown = useCallback((e, handler) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler();
    }
  }, []);

  // --- FORMATTING ---
  const formatCurr = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  const totalLiquid = emergencyFund + severance + otherSavings;
  const totalExtended = rothIRA + taxableBrokerage;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* HEADER BAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-100">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">Runway Reserve</h1>
                <p className="text-xs text-slate-500 font-medium">Career Transition Financial Simulator</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-lg">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs text-indigo-900 font-semibold">
              {selectedYieldStrategy === 'hysa' ? 'HYSA' : yieldStrategies[selectedYieldStrategy].name} Optimizer Active
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* TOP-LEVEL METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">

          {/* RUNWAY GAUGE */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[160px]">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Runway Duration</p>
                <Calendar className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-slate-900">{simulationData.exactRunway}</span>
                <span className="text-lg font-semibold text-slate-500">months</span>
              </div>
            </div>
            <div className="mt-4">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${simulationData.safetyTier.color}`}>
                <span className={`w-2 h-2 rounded-full ${simulationData.safetyTier.iconColor} bg-current`} />
                {simulationData.safetyTier.label}
              </span>
            </div>
          </div>

          {/* LIQUID CRASH + EXTENDED */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[160px]">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total War Chest</p>
                <Landmark className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="mt-2">
                <span className="text-3xl font-bold text-slate-900">{formatCurr(simulationData.totalWarChest)}</span>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-2 flex justify-between text-xs text-slate-500">
              <span>Liquid: {formatCurr(totalLiquid)}</span>
              <span>Extended: {formatCurr(totalExtended)}</span>
            </div>
          </div>

          {/* MONTHLY OUTFLOW */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[160px]">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Monthly Outflow</p>
                <TrendingDown className="w-5 h-5 text-rose-500" />
              </div>
              <div className="mt-2">
                <span className="text-3xl font-bold text-slate-900">{formatCurr(simulationData.monthlyOutflow)}</span>
                <span className="text-xs text-slate-400 block mt-1">
                  Housing & necessities take up {Math.round(((housing + necessities) / Math.max(1, simulationData.monthlyOutflow)) * 100)}%
                </span>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-2 flex justify-between text-xs text-slate-500">
              <span>Discretionary: {formatCurr(expenseCutActive ? discretionary * (1 - expenseCutPercent / 100) : discretionary)}</span>
              {expenseCutActive && <span className="text-emerald-600 font-medium">-{expenseCutPercent}% applied</span>}
            </div>
          </div>

          {/* PASSIVE YIELD */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[160px]">
            <div>
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Passive Transition Yield</p>
                <TrendingUp className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="mt-2">
                <span className="text-3xl font-bold text-slate-900">+{formatCurr(simulationData.cumulativeInterest)}</span>
                <span className="text-xs text-indigo-600 block mt-1 font-semibold">
                  APY: {yieldStrategies[selectedYieldStrategy].rate}%
                </span>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-2 text-xs text-slate-500 flex justify-between">
              <span>Allocated: {allocatedYieldPercent}%</span>
              <span className="font-semibold text-indigo-600">Runway Boost Active</span>
            </div>
          </div>

        </div>

        {/* MAIN CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT: INPUTS */}
          <div className="lg:col-span-7 space-y-8">

            {/* PANEL 1: ASSETS & BUDGET */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                <Sliders className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">1. Capital & Budget</h2>
              </div>

              <div className="space-y-6">
                {/* Liquid Transition Cash */}
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-500" />
                      Liquid Transition Cash
                    </span>
                    <span className="text-indigo-600 font-extrabold bg-indigo-50 px-2 py-0.5 rounded text-xs">
                      Total: {formatCurr(totalLiquid)}
                    </span>
                  </h3>

                  {/* Emergency Fund */}
                  <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-slate-700">Emergency Savings Fund</span>
                      <span className="font-bold text-slate-800">{formatCurr(emergencyFund)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range" min="0" max="100000" step="1000"
                        value={emergencyFund}
                        onChange={(e) => setEmergencyFund(Number(e.target.value))}
                        className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        aria-label="Emergency Savings Fund slider"
                      />
                      <div className="relative w-28 shrink-0">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">$</span>
                        <input
                          type="number" min="0" max="999999" step="100"
                          value={emergencyFund}
                          onChange={(e) => setEmergencyFund(toNum(e.target.value))}
                          className="w-full pl-6 pr-2 py-1.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          aria-label="Emergency Savings Fund exact amount"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Severance */}
                  <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-slate-700">Severance Payout (Net)</span>
                      <span className="font-bold text-slate-800">{formatCurr(severance)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range" min="0" max="100000" step="1000"
                        value={severance}
                        onChange={(e) => setSeverance(Number(e.target.value))}
                        className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        aria-label="Severance slider"
                      />
                      <div className="relative w-28 shrink-0">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">$</span>
                        <input
                          type="number" min="0" max="999999" step="100"
                          value={severance}
                          onChange={(e) => setSeverance(toNum(e.target.value))}
                          className="w-full pl-6 pr-2 py-1.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          aria-label="Severance exact amount"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Other Savings */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-slate-700">Other Accessible Cash</span>
                      <span className="font-bold text-slate-800">{formatCurr(otherSavings)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range" min="0" max="50000" step="500"
                        value={otherSavings}
                        onChange={(e) => setOtherSavings(Number(e.target.value))}
                        className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        aria-label="Other savings slider"
                      />
                      <div className="relative w-28 shrink-0">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">$</span>
                        <input
                          type="number" min="0" max="999999" step="100"
                          value={otherSavings}
                          onChange={(e) => setOtherSavings(toNum(e.target.value))}
                          className="w-full pl-6 pr-2 py-1.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          aria-label="Other savings exact amount"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Extended Assets */}
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <PiggyBank className="w-4 h-4 text-indigo-500" />
                      Extended Assets (Withdrawable / Liquidable)
                    </span>
                    <span className="text-indigo-600 font-extrabold bg-indigo-50 px-2 py-0.5 rounded text-xs">
                      Total: {formatCurr(totalExtended)}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mb-3 -mt-1">
                    These extend your runway but may have tax implications or withdrawal logistics.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Roth IRA (Contributions)
                      </label>
                      <p className="text-[10px] text-slate-400 mb-2">Penalty-free withdrawal of contributions only</p>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">$</span>
                        <input
                          type="number" min="0" step="500"
                          value={rothIRA}
                          onChange={(e) => setRothIRA(toNum(e.target.value))}
                          className="w-full pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          aria-label="Roth IRA contributions amount"
                        />
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Taxable Brokerage / Investments
                      </label>
                      <p className="text-[10px] text-slate-400 mb-2">Liquidate stocks, ETFs, or mutual funds</p>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">$</span>
                        <input
                          type="number" min="0" step="500"
                          value={taxableBrokerage}
                          onChange={(e) => setTaxableBrokerage(toNum(e.target.value))}
                          className="w-full pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                          aria-label="Taxable brokerage amount"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Extra disclosure note */}
                  {totalExtended > 0 && (
                    <div className="mt-3 flex items-start gap-1.5 text-[10px] text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-100">
                      <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>
                        Extended assets are <strong>not included in the liquid yield simulation</strong> below — they represent a secondary reserve.
                        Roth contributions are tax/penalty-free withdrawals; brokerage sales may incur capital gains taxes.
                      </span>
                    </div>
                  )}
                </div>

                {/* Monthly Outflows */}
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center justify-between">
                    <span>Fixed & Flexible Expenses (Monthly Outflow)</span>
                    <span className="text-rose-600 font-extrabold bg-rose-50 px-2 py-0.5 rounded text-xs">
                      Base: {formatCurr(housing + necessities + discretionary + debtPayments)} / mo
                    </span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Housing (Rent/Mortgage)', value: housing, set: setHousing },
                      { label: 'Necessities (Groceries, Utilities)', value: necessities, set: setNecessities },
                      { label: 'Discretionary (Dining, Entertainment)', value: discretionary, set: setDiscretionary },
                      { label: 'Debt Payments / Subscriptions', value: debtPayments, set: setDebtPayments },
                    ].map((field) => (
                      <div key={field.label}>
                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">{field.label}</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                          <input
                            type="number" min="0"
                            value={field.value}
                            onChange={(e) => field.set(toNum(e.target.value))}
                            className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm font-medium"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Unemployment */}
                <div className="border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox" id="unemploymentCheck"
                        checked={unemploymentActive}
                        onChange={(e) => setUnemploymentActive(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                      />
                      <label htmlFor="unemploymentCheck" className="text-sm font-bold text-slate-700 cursor-pointer select-none">
                        Include Unemployment Benefits
                      </label>
                    </div>
                    {unemploymentActive && (
                      <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                        Active Support
                      </span>
                    )}
                  </div>

                  {unemploymentActive && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Monthly Benefit Amount</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                          <input
                            type="number" min="0"
                            value={unemploymentAmount}
                            onChange={(e) => setUnemploymentAmount(toNum(e.target.value))}
                            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm font-medium"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Duration ({unemploymentDuration} months)</label>
                        <input
                          type="range" min="1" max="12" step="1"
                          value={unemploymentDuration}
                          onChange={(e) => setUnemploymentDuration(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-2"
                          aria-label="Unemployment duration slider"
                        />
                      </div>
                    </div>
                  )}

                  {/* Other Income */}
                  <div className="mt-4">
                    <label className="block text-xs font-bold text-slate-600 mb-1">Other Monthly Income (Spouse, Rental, Part-Time)</label>
                    <div className="relative max-w-xs">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                      <input
                        type="number" min="0"
                        value={otherIncome}
                        onChange={(e) => setOtherIncome(toNum(e.target.value))}
                        className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm font-medium"
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* PANEL 2: SCENARIOS */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100 justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-bold text-slate-900">2. What-If Scenarios</h2>
                </div>
                <span className="text-xs text-slate-400 italic">Stress-test your transition plan</span>
              </div>

              {/* Scenario A: Contract */}
              <div className={`p-4 rounded-xl border transition-all ${contractActive ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`p-1.5 rounded-lg ${contractActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      <Briefcase className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Temporary Contract / Freelance Gig</h4>
                      <p className="text-xs text-slate-500">Inject short-term active income during your job hunt</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setContractActive(!contractActive)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${contractActive ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'}`}
                    aria-pressed={contractActive}
                  >
                    {contractActive ? 'Enabled' : 'Enable'}
                  </button>
                </div>

                {contractActive && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-indigo-100 pt-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Monthly Pay Rate</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                        <input
                          type="number" min="0"
                          value={contractPay}
                          onChange={(e) => setContractPay(toNum(e.target.value))}
                          className="w-full pl-8 pr-3 py-1.5 border border-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm font-medium bg-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Duration ({contractDuration} mos)</label>
                      <input
                        type="range" min="1" max="12" step="1"
                        value={contractDuration}
                        onChange={(e) => setContractDuration(Number(e.target.value))}
                        className="w-full h-1.5 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-3"
                        aria-label="Contract duration slider"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Start Month (Month {contractStartMonth})</label>
                      <input
                        type="range" min="1" max="12" step="1"
                        value={contractStartMonth}
                        onChange={(e) => setContractStartMonth(Number(e.target.value))}
                        className="w-full h-1.5 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-3"
                        aria-label="Contract start month slider"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Scenario B: Expense Cuts */}
              <div className={`p-4 rounded-xl border transition-all ${expenseCutActive ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`p-1.5 rounded-lg ${expenseCutActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      <TrendingDown className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Trim Optional Outflows</h4>
                      <p className="text-xs text-slate-500">Voluntarily cut your discretionary spending</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpenseCutActive(!expenseCutActive)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${expenseCutActive ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'}`}
                    aria-pressed={expenseCutActive}
                  >
                    {expenseCutActive ? 'Active' : 'Apply Trim'}
                  </button>
                </div>

                {expenseCutActive && (
                  <div className="mt-4 border-t border-emerald-100 pt-4">
                    <div className="flex justify-between text-xs text-slate-600 mb-2">
                      <span>Reduce Discretionary by: <strong>{expenseCutPercent}%</strong></span>
                      <span className="text-emerald-700 font-bold">Saving: {formatCurr(discretionary * (expenseCutPercent / 100))} / mo</span>
                    </div>
                    <input
                      type="range" min="10" max="90" step="5"
                      value={expenseCutPercent}
                      onChange={(e) => setExpenseCutPercent(Number(e.target.value))}
                      className="w-full h-1.5 bg-emerald-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      aria-label="Expense cut percentage slider"
                    />
                    <span className="text-[10px] text-slate-400 block mt-2">Adjusts discretionary spending without touching housing or debt.</span>
                  </div>
                )}
              </div>

              {/* Scenario C: Windfall */}
              <div className={`p-4 rounded-xl border transition-all ${windfallActive ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`p-1.5 rounded-lg ${windfallActive ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Anticipated Windfall / One-Off Sale</h4>
                      <p className="text-xs text-slate-500">Tax return, selling unused items, isolated contract payout</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setWindfallActive(!windfallActive)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${windfallActive ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'}`}
                    aria-pressed={windfallActive}
                  >
                    {windfallActive ? 'Enabled' : 'Enable'}
                  </button>
                </div>

                {windfallActive && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-amber-100 pt-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">One-Time Amount</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                        <input
                          type="number" min="0"
                          value={windfallAmount}
                          onChange={(e) => setWindfallAmount(toNum(e.target.value))}
                          className="w-full pl-8 pr-3 py-1.5 border border-amber-200 rounded-lg focus:outline-none focus:border-amber-500 text-sm font-medium bg-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Received in Month ({windfallMonth})</label>
                      <input
                        type="range" min="1" max="12" step="1"
                        value={windfallMonth}
                        onChange={(e) => setWindfallMonth(Number(e.target.value))}
                        className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer accent-amber-500 mt-3"
                        aria-label="Windfall month slider"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT: CHARTS & YIELD OPTIMIZER */}
          <div className="lg:col-span-5 space-y-8">

            {/* BURN-DOWN TIMELINE */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-600" />
                <span>Month-by-Month Burn Simulation</span>
              </h3>

              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-2 custom-scrollbar">
                {simulationData.timeline.map((data) => {
                  const percentOfInitial = (data.endCash / Math.max(1, simulationData.totalInitialCash)) * 100;

                  let barColor = 'bg-indigo-600';
                  if (percentOfInitial < 15) {
                    barColor = 'bg-rose-500';
                  } else if (percentOfInitial < 40) {
                    barColor = 'bg-amber-500';
                  } else if (percentOfInitial > 75) {
                    barColor = 'bg-emerald-500';
                  }

                  return (
                    <div key={data.month} className="group p-2.5 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-slate-700">Month {data.month}</span>
                        <div className="flex gap-2 items-center">
                          {data.income > 0 && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-1 py-0.5 rounded">
                              +{formatCurr(data.income)} Income
                            </span>
                          )}
                          <span className="font-bold text-slate-900">{formatCurr(data.endCash)} Left</span>
                        </div>
                      </div>

                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden relative">
                        <div
                          className={`h-full ${barColor} transition-all duration-300`}
                          style={{ width: `${Math.min(100, Math.max(1, percentOfInitial))}%` }}
                        />
                      </div>

                      <div className="hidden group-hover:flex justify-between items-center text-[10px] text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100">
                        <span>Burn: -{formatCurr(data.expenses)}</span>
                        <span>Yield: +{formatCurr(data.interestEarned)}</span>
                        <span className="font-semibold text-slate-700">Net: {data.netCashFlow >= 0 ? '+' : ''}{formatCurr(data.netCashFlow)}</span>
                      </div>
                    </div>
                  );
                })}

                {simulationData.timeline.length === 0 && (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                    <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                    <p className="text-slate-500 font-medium">No capital to simulate. Adjust asset levels above.</p>
                  </div>
                )}
              </div>

              <div className="mt-4 p-3 bg-indigo-50 rounded-xl border border-indigo-100 flex items-start gap-2 text-xs text-indigo-900">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Pro-Tip for Job Seekers:</p>
                  <p className="text-indigo-800">Optimizing passive returns via low-risk yield accounts lets you stretch your safety timeline by weeks without trading active labor.</p>
                </div>
              </div>
            </div>

            {/* SAFE-YIELD OPTIMIZER */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <span>Safe-Yield Optimizer</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Compare returns on transition cash without equity risk.</p>
              </div>

              {/* Allocation Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-1">
                  <span>Allocate to Yield: <strong>{allocatedYieldPercent}%</strong></span>
                  <span className="text-indigo-600">{formatCurr(simulationData.totalInitialCash * (allocatedYieldPercent / 100))}</span>
                </div>
                <input
                  type="range" min="10" max="100" step="5"
                  value={allocatedYieldPercent}
                  onChange={(e) => setAllocatedYieldPercent(Number(e.target.value))}
                  className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  aria-label="Yield allocation percentage slider"
                />
                <p className="text-[10px] text-slate-400 mt-1">Remaining {100 - allocatedYieldPercent}% stays fully liquid for direct debiting.</p>
              </div>

              {/* Strategy Cards — now keyboard accessible */}
              <div className="space-y-3.5">
                {safeYieldComparison.map((item) => {
                  const isSelected = selectedYieldStrategy === item.key;
                  return (
                    <div
                      key={item.key}
                      onClick={() => setSelectedYieldStrategy(item.key)}
                      onKeyDown={(e) => handleCardKeyDown(e, () => setSelectedYieldStrategy(item.key))}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50 shadow-sm'
                          : 'border-slate-100 hover:border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.rate > 4 ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            <h4 className="text-sm font-bold text-slate-800">{item.name}</h4>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">Safety: {item.risk}</p>
                        </div>
                        <span className="text-sm font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                          {item.rate}% <span className="text-[10px] font-medium text-slate-500">APY</span>
                        </span>
                      </div>

                      <div className="mt-3 flex justify-between items-center text-xs border-t border-slate-100 pt-2.5">
                        <div>
                          <span className="text-slate-500">Projected:</span>
                          <span className="font-bold text-slate-800 ml-1.5">+{formatCurr(item.interestEarned)}</span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                          +{item.extraRunwayContribution.toFixed(1)} mo runway
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* EDUCATIONAL FOOTER */}
        <div className="mt-12 bg-slate-900 text-white p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-y-12 translate-x-12">
            <BookOpen className="w-96 h-96" />
          </div>

          <div className="max-w-3xl relative z-10">
            <span className="bg-indigo-600 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full text-indigo-100">
              Career Transition Best Practices
            </span>
            <h3 className="text-2xl font-bold mt-4 mb-2">How to Stretch Your Career Sabbatical Capital</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Entering a career pivot, professional gap, or severance transition requires active cash-flow management.
              Traditional checking accounts erode your purchasing power. Shifting idle runway cash to liquid safety portfolios
              can earn you hundreds or thousands of dollars — buying you extra weeks when you need them most.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-300">
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-white mb-1.5 flex items-center gap-1.5">
                  <span className="p-1 bg-amber-500/10 text-amber-500 rounded">1</span> Laddering
                </h4>
                <p className="text-xs text-slate-400">Keep 1-2 months in checking for bills; let the rest compound at 4.5%+ APY with instant withdrawal access.</p>
              </div>
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-white mb-1.5 flex items-center gap-1.5">
                  <span className="p-1 bg-emerald-500/10 text-emerald-500 rounded">2</span> Stay Liquid
                </h4>
                <p className="text-xs text-slate-400">Avoid multi-year lockups (3-year CDs) even for slightly higher rates. Flexibility during a pivot is king.</p>
              </div>
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700">
                <h4 className="font-bold text-white mb-1.5 flex items-center gap-1.5">
                  <span className="p-1 bg-indigo-500/10 text-indigo-500 rounded">3</span> Use Scenarios
                </h4>
                <p className="text-xs text-slate-400">Even a small freelance contract or consulting gig can dramatically extend your runway. Model it above.</p>
              </div>
            </div>
          </div>
        </div>

      </main>

      <footer className="bg-white border-t border-slate-200 mt-16 py-8 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Runway Reserve — Career Transition Financial Simulator. Built for job seekers & sabbatical planners.</p>
          <p className="mt-1">Yield calculations are illustrative and subject to rate fluctuations. Always verify current FDIC limits.</p>
        </div>
      </footer>
    </div>
  );
}
