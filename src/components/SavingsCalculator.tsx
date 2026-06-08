/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BANKS } from '../data';
import { 
  PiggyBank, 
  Target, 
  TrendingUp, 
  Sparkles
} from 'lucide-react';

export default function SavingsCalculator() {
  const [goalName, setGoalName] = useState('Mua dòng ô tô tầm trung / Căn hộ');
  const [targetAmount, setTargetAmount] = useState(600000000); // 600M VND
  const [timeTerm, setTimeTerm] = useState(36); // 36 months
  const [savingMethod, setSavingMethod] = useState<'lump_sum' | 'recurring'>('recurring'); // Lump sum vs Periodical saving
  const [initialAmount, setInitialAmount] = useState(100000000); // 100M VND
  const [selectedBank, setSelectedBank] = useState('Intra');
  const [interestRate, setInterestRate] = useState(5.2); // Intra (12 months reference)

  // Quick goal presets
  const handlePresetSelect = (name: string, amt: number, term: number) => {
    setGoalName(name);
    setTargetAmount(amt);
    setTimeTerm(term);
  };

  const handleBankChange = (name: string, rate: number) => {
    setSelectedBank(name);
    setInterestRate(rate);
  };

  // Calculations
  const rY = interestRate / 100; // Annual rate
  const rM = rY / 12; // Monthly rate
  let endBalance = 0;
  let totalContributed = 0;
  let interestEarned = 0;
  let requiredMonthlyDepositPlaceholder = 0;

  if (savingMethod === 'lump_sum') {
    // Formula for Lump Sum Compound Interest: A = P(1 + r/12)^n
    endBalance = initialAmount * Math.pow(1 + rM, timeTerm);
    totalContributed = initialAmount;
    interestEarned = endBalance - totalContributed;
  } else {
    // Recurring Periodic Savings compound formula with contributions
    const monthlyPMT = (targetAmount - initialAmount * Math.pow(1 + rM, timeTerm)) / 
      (((Math.pow(1 + rM, timeTerm) - 1) / rM) * (1 + rM));
    
    // Ongoing deposit to match target
    requiredMonthlyDepositPlaceholder = Math.max(0, monthlyPMT);

    // Recalculate totals
    totalContributed = initialAmount + requiredMonthlyDepositPlaceholder * timeTerm;
    endBalance = targetAmount;
    interestEarned = Math.max(0, endBalance - totalContributed);
  }

  // Calculate comparisons across all banks for standard 12M compounded rate for this specific goal
  const bankComparisons = BANKS.map(bank => {
    const rate_n = (bank.rates[12] || bank.annualSaving) / 100;
    const rM_n = rate_n / 12;
    let balance = 0;
    let contributed = 0;

    if (savingMethod === 'lump_sum') {
      balance = initialAmount * Math.pow(1 + rM_n, timeTerm);
      contributed = initialAmount;
    } else {
      // Monthly contributions needed to hit exactly the targetAmount under this bank's rate:
      const pmt = (targetAmount - initialAmount * Math.pow(1 + rM_n, timeTerm)) / 
        (((Math.pow(1 + rM_n, timeTerm) - 1) / rM_n) * (1 + rM_n));
      const finalMonthly = Math.max(0, pmt);
      contributed = initialAmount + finalMonthly * timeTerm;
      balance = targetAmount;
    }
    
    const profit = Math.max(0, balance - contributed);
    return {
      name: bank.name,
      logo: bank.logo,
      rate: (bank.rates[12] || bank.annualSaving),
      totalProfit: profit,
      endBalance: balance,
      requiredMonthly: savingMethod === 'recurring' ? (contributed - initialAmount) / timeTerm : 0
    };
  }).sort((a, b) => b.rate - a.rate); // highest saving yield first

  // Progress percentage gauge
  const savedPercent = Math.min(100, Math.round((initialAmount / targetAmount) * 100));

  const formatVND = (num: number) => {
    return Math.round(num).toLocaleString('vi-VN') + ' ₫';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* TOOLBAR TITLE - WHITE ACCENT */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-blue-600" />
            Lập kế hoạch Tải sản Tiết kiệm Tương lai
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Thiết kế mục tiêu mua ô tô, mua nhà hay dự trữ tài sản sinh thặng dư kép tự động
          </p>
        </div>

        {/* ACCORDION PRESETS */}
        <div className="flex flex-wrap gap-2">
          <button 
            type="button"
            onClick={() => handlePresetSelect('Lập quỹ khẩn cấp gia đình', 45000000, 12)}
            className="px-3 py-1 text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold rounded-full border border-slate-205 cursor-pointer"
          >
             Quỹ dự phòng
          </button>
          <button 
            type="button"
            onClick={() => handlePresetSelect('Tiết kiệm mua xe Hyundai Accent', 550000000, 24)}
            className="px-3 py-1 text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold rounded-full border border-slate-205 cursor-pointer"
          >
             Mua Ô tô
          </button>
          <button 
            type="button"
            onClick={() => handlePresetSelect('Khởi nghiệp kinh doanh nhỏ', 200000000, 18)}
            className="px-3 py-1 text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold rounded-full border border-slate-205 cursor-pointer"
          >
             Khởi nghiệp
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* INPUT PANEL (8 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <Target className="w-4 h-4 text-blue-650 text-blue-600" />
            1. Thiết lập các mục tiêu tích lũy của tôi
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Tên mục tiêu tích sản:</label>
              <input 
                type="text" 
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-600"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Mức ngân quỹ mong muốn:</label>
              <input 
                type="number" 
                value={targetAmount}
                onChange={(e) => setTargetAmount(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-blue-600 focus:outline-none focus:border-blue-600 font-mono"
              />
            </div>
          </div>

          {/* CHOOSE SAVING METHOD */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider block">Hình thức góp quỹ:</label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setSavingMethod('recurring')}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  savingMethod === 'recurring' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Gửi định kỳ hàng tháng
              </button>
              <button
                type="button"
                onClick={() => setSavingMethod('lump_sum')}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  savingMethod === 'lump_sum' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Gửi một cục ban đầu
              </button>
            </div>
          </div>

          {/* PARAM METRICS SLIDERS */}
          <div className="space-y-5 pt-1">
            
            {/* SAVED PRE-EXISTING INPUT */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Vốn tích ròng có sẵn đầu kỳ:</span>
                <span className="text-xs font-bold text-slate-800 font-mono">{formatVND(initialAmount)}</span>
              </div>
              <input 
                type="range"
                min="0"
                max={targetAmount * 0.9}
                step="5000000"
                value={initialAmount}
                onChange={(e) => setInitialAmount(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* DEADLINE DURATION */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Thời gian tích lũy ước định:</span>
                <span className="text-xs font-bold text-slate-800 font-mono">{timeTerm} tháng ({(timeTerm/12).toFixed(1)} năm)</span>
              </div>
              <input 
                type="range"
                min="3"
                max="60"
                step="1"
                value={timeTerm}
                onChange={(e) => setTimeTerm(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* SELECTION ADVANCED VALUES (WHITE/SLATE) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider block pb-1">Chọn Ngân hàng gửi:</label>
                <select 
                  value={selectedBank}
                  onChange={(e) => {
                    const bank = BANKS.find(b => b.name === e.target.value);
                    if (bank) handleBankChange(bank.name, (bank.rates[12] || bank.annualSaving));
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-600"
                >
                  {BANKS.map((b) => (
                    <option key={b.name + '-saving-opt'} value={b.name}>
                      {b.name} (Lãi suất ~ {(b.rates[12] || b.annualSaving)}%/năm)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider block pb-1">Lãi đầu kỳ (%/năm):</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="1"
                  max="15"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-755 text-slate-700 font-bold focus:outline-none focus:border-blue-600 font-mono"
                />
              </div>
            </div>

          </div>

        </div>

        {/* RESULTS SUMMARY COLUMN */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* COMPLAINT VISUAL SHAPE INDIGO/BLUE TARGET */}
          <div className="bg-gradient-to-tr from-blue-700 via-blue-800 to-indigo-900 text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-md">
            
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] font-extrabold text-blue-100 uppercase tracking-widest block">Tính tỷ lệ tích nợ</span>
              <span className="text-[9px] font-bold text-white bg-white/20 py-1 px-2.5 rounded-full select-none">
                Vốn tự có {savedPercent}%
              </span>
            </div>

            {/* Custom emerald color filling Progress gauge info */}
            <div className="w-full bg-blue-900/40 rounded-full h-3 mb-6 overflow-hidden relative border border-white/5">
              <div 
                className="bg-emerald-400 h-3 rounded-full transition-all duration-300"
                style={{ width: `${savedPercent}%` }}
              />
            </div>

            <div className="space-y-6">
              {savingMethod === 'recurring' ? (
                <div>
                  <p className="text-[10px] text-blue-200 uppercase tracking-widest">Tiền góp đều định kỳ khuyên dồn:</p>
                  <p className="text-3xl font-black text-white mt-1 font-mono">
                    {formatVND(requiredMonthlyDepositPlaceholder)}
                    <span className="text-xs text-blue-200 block mt-1">/ mỗi tháng liên tục</span>
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-[10px] text-blue-200 uppercase tracking-widest">Số dư thặng dư thâu được:</p>
                  <p className="text-3xl font-black text-white mt-1 font-mono">
                    {formatVND(endBalance)}
                    <span className="text-xs text-blue-200 block mt-1">(Gộp lãi nhập gốc {timeTerm} tháng)</span>
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                <div>
                  <p className="text-[10px] text-blue-200">Gốc thực tích đóng:</p>
                  <p className="font-bold text-white mt-0.5 font-mono">{formatVND(totalContributed)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-blue-200">Lãi tích lũy dồn kép:</p>
                  <p className="font-bold text-emerald-300 mt-0.5 font-mono">+{formatVND(interestEarned)}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-blue-200 uppercase tracking-widest font-bold font-mono">TỔNG TOÀN QUỸ ĐẠT ĐƯỢC:</span>
                  <span className="font-black text-white text-lg font-mono">
                    {savingMethod === 'recurring' ? formatVND(targetAmount) : formatVND(endBalance)}
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* EXCELLENT MULTI-BANK OPTIMIZER LIST */}
          <div className="bg-white border border-slate-205 shadow-sm p-5 rounded-3xl space-y-4">
            <h4 className="text-[10px] font-extrabold text-blue-620 text-blue-600 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 animate-pulse" />
              Tư vấn gửi thặng dư lãi tốt nhất
            </h4>
            <p className="text-[10px] text-slate-500">
              Đề xuất 3 ngân lợi suất có biên lãi cao nhất của tuần cho kỳ hạn của bạn:
            </p>
            <div className="space-y-2">
              {bankComparisons.slice(0, 3).map((comp) => (
                <div key={comp.name + '-comp-row'} className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                      {comp.logo}
                    </span>
                    <span className="font-bold text-slate-700 text-xs">{comp.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-blue-600 text-xs block font-mono">+{formatVND(comp.totalProfit)}</span>
                    <span className="text-[9px] text-slate-400 font-bold block">{comp.rate}%/năm</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
