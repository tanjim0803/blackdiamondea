"use client";

import React, { useState, useMemo } from "react";
import {
  Calculator,
  TrendingUp,
  ShieldAlert,
  DollarSign,
  Percent,
  Calendar,
  Building2,
  Wallet,
  ShieldCheck,
} from "lucide-react";

const BALANCE_PRESETS = [500, 1000, 5000, 10000];
const RISK_PRESETS = [1, 5, 10];

const HORIZON_OPTIONS = [
  {
    label: "1 Month",
    shortLabel: "1M",
    compoundFactor: 1.0,
    paceMultiplier: 1.0,
  },
  {
    label: "3 Months",
    shortLabel: "3M",
    compoundFactor: 1.18,
    paceMultiplier: 3.0,
  },
  {
    label: "6 Months",
    shortLabel: "6M",
    compoundFactor: 1.42,
    paceMultiplier: 6.0,
  },
  {
    label: "1 Year",
    shortLabel: "1Y",
    compoundFactor: 1.95,
    paceMultiplier: 12.0,
  },
];

export default function TradingRiskCalculator() {
  const [accountMode, setAccountMode] = useState("live"); // "live" | "prop"
  const [balance, setBalance] = useState(1000);
  const [riskPercent, setRiskPercent] = useState(5);
  const [horizonIndex, setHorizonIndex] = useState(0); // Default: 1 Month

  const stats = useMemo(() => {
    const safeBalance = Math.max(0, Number(balance) || 0);
    const safeRisk = Math.max(0.5, Math.min(20, Number(riskPercent) || 0));
    const horizon = HORIZON_OPTIONS[horizonIndex] || HORIZON_OPTIONS[0];

    const riskAmount = (safeBalance * safeRisk) / 100;
    const modeMultiplier = accountMode === "prop" ? 0.85 : 1.0;

    const conservativeProfit =
      riskAmount *
      1.4 *
      horizon.paceMultiplier *
      horizon.compoundFactor *
      modeMultiplier;

    const targetProfit =
      riskAmount *
      2.8 *
      horizon.paceMultiplier *
      horizon.compoundFactor *
      modeMultiplier;

    const totalProjected = safeBalance + targetProfit;
    const dailyPropCap = (safeBalance * 5) / 100;
    const maxPropCap = (safeBalance * 10) / 100;

    return {
      riskAmount,
      conservativeProfit,
      targetProfit,
      totalProjected,
      horizonLabel: horizon.label,
      dailyPropCap,
      maxPropCap,
      isOverDailyPropCap: accountMode === "prop" && riskAmount > dailyPropCap,
    };
  }, [balance, riskPercent, horizonIndex, accountMode]);

  const formatMoney = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(val);

  return (
    <div className="w-full max-w-4xl mx-auto rounded-3xl p-[1.5px] bg-gradient-to-r from-sky-400 via-blue-500 to-cyan-400 dark:from-amber-400 dark:via-amber-500/80 dark:to-yellow-600 shadow-[0_12px_35px_rgba(2,132,199,0.14)] dark:shadow-[0_14px_42px_rgba(245,158,11,0.18)]">
      <div className="rounded-[22px] bg-white/95 dark:bg-[#0B0B10]/95 backdrop-blur-xl p-4 sm:p-6 space-y-5">
        {/* Header + Mode Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-amber-500/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-amber-500/15 border border-sky-200 dark:border-amber-400/40 flex items-center justify-center text-sky-600 dark:text-amber-400 shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                Risk &amp; Profit Calculator
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {accountMode === "prop"
                  ? "Prop Firm Challenge Mode • 5% Daily / 10% Max DD Guard"
                  : "Live Account Mode • Simple Risk & Growth Estimator"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#14120B] border border-slate-200 dark:border-amber-500/30">
            <button
              type="button"
              onClick={() => setAccountMode("live")}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                accountMode === "live"
                  ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black shadow-2xs"
                  : "text-slate-600 dark:text-zinc-300"
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Live</span>
            </button>

            <button
              type="button"
              onClick={() => setAccountMode("prop")}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                accountMode === "prop"
                  ? "bg-emerald-600 text-white dark:bg-emerald-400 dark:text-black shadow-2xs"
                  : "text-slate-600 dark:text-zinc-300"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Prop Firm</span>
            </button>
          </div>
        </div>

        {/* Compact Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Balance */}
          <div className="rounded-2xl p-3.5 bg-slate-50/90 dark:bg-[#12100B]/90 border border-slate-200/80 dark:border-amber-500/25 space-y-2.5">
            <label
              htmlFor="calcBalance"
              className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-zinc-300"
            >
              <DollarSign className="w-3.5 h-3.5 text-sky-600 dark:text-amber-400" />
              <span>Investment ($)</span>
            </label>

            <input
              id="calcBalance"
              type="number"
              min="50"
              step="50"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#18150E] border border-slate-300 dark:border-amber-500/35 text-sm font-black font-mono text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-amber-400"
            />

            <div className="grid grid-cols-4 gap-1.5">
              {BALANCE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBalance(preset)}
                  className={`py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                    Number(balance) === preset
                      ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black"
                      : "bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800"
                  }`}
                >
                  ${preset >= 1000 ? `${preset / 1000}k` : preset}
                </button>
              ))}
            </div>
          </div>

          {/* Risk % */}
          <div className="rounded-2xl p-3.5 bg-slate-50/90 dark:bg-[#12100B]/90 border border-slate-200/80 dark:border-amber-500/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="calcRisk"
                className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-zinc-300"
              >
                <Percent className="w-3.5 h-3.5 text-sky-600 dark:text-amber-400" />
                <span>Risk Level</span>
              </label>
              <span className="text-xs font-black font-mono text-sky-600 dark:text-amber-300">
                {riskPercent}%
              </span>
            </div>

            <input
              id="calcRisk"
              type="range"
              min="0.5"
              max="15"
              step="0.5"
              value={riskPercent}
              onChange={(e) => setRiskPercent(e.target.value)}
              className="w-full accent-sky-600 dark:accent-amber-400 cursor-pointer"
            />

            <div className="grid grid-cols-3 gap-1.5">
              {RISK_PRESETS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskPercent(r)}
                  className={`py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                    Number(riskPercent) === r
                      ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black"
                      : "bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800"
                  }`}
                >
                  {r}% Risk
                </button>
              ))}
            </div>
          </div>

          {/* Duration: 1M / 3M / 6M / 1Y */}
          <div className="rounded-2xl p-3.5 bg-slate-50/90 dark:bg-[#12100B]/90 border border-slate-200/80 dark:border-amber-500/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-zinc-300">
                <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-amber-400" />
                <span>Time Period</span>
              </span>
              <span className="text-xs font-bold text-sky-700 dark:text-amber-300">
                {stats.horizonLabel}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              {HORIZON_OPTIONS.map((opt, idx) => (
                <button
                  key={opt.shortLabel}
                  type="button"
                  onClick={() => setHorizonIndex(idx)}
                  className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    horizonIndex === idx
                      ? "bg-sky-600 text-white dark:bg-amber-400 dark:text-black shadow-2xs"
                      : "bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 hover:border-sky-400 dark:hover:border-amber-400"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              {accountMode === "prop"
                ? `Daily Cap: ${formatMoney(stats.dailyPropCap)} • Max DD: ${formatMoney(stats.maxPropCap)}`
                : "Select 1M, 3M, 6M or 1Y to preview return"}
            </p>
          </div>
        </div>

        {/* Prop Firm Risk Alert if Risk > 5% Daily Cap */}
        {stats.isOverDailyPropCap && (
          <div className="rounded-xl px-3.5 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/35 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              Risk ({formatMoney(stats.riskAmount)}) exceeds typical 5% daily
              challenge limit ({formatMoney(stats.dailyPropCap)}).
            </span>
          </div>
        )}

        {/* 3 Clean Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-2xl p-4 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-500/30">
            <span className="text-[11px] font-extrabold uppercase text-rose-700 dark:text-rose-300 block">
              Risk Per Trade ({riskPercent}%)
            </span>
            <p className="text-2xl font-black font-mono text-rose-600 dark:text-rose-400 mt-1">
              {formatMoney(stats.riskAmount)}
            </p>
          </div>

          <div className="rounded-2xl p-4 bg-emerald-50/85 dark:bg-emerald-950/30 border border-emerald-200/85 dark:border-emerald-500/30">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Est. Profit ({stats.horizonLabel})</span>
            </span>
            <p className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {formatMoney(stats.targetProfit)}
            </p>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">
              Conservative: {formatMoney(stats.conservativeProfit)}
            </span>
          </div>

          <div className="rounded-2xl p-4 bg-sky-50/85 dark:bg-amber-950/25 border border-sky-200/85 dark:border-amber-500/30">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-sky-700 dark:text-amber-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Projected Total ({stats.horizonLabel})</span>
            </span>
            <p className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
              {formatMoney(stats.totalProjected)}
            </p>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">
              Capital + Target Profit
            </span>
          </div>
        </div>

        {/* Short Note */}
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            Estimates are for risk planning only and do not guarantee future
            trading results.
          </span>
        </p>
      </div>
    </div>
  );
}