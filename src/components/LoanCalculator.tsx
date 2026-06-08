/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BANKS } from '../data';
import { 
  CreditCard, 
  Sparkles, 
  ChevronDown, 
  Check,
  Percent
} from 'lucide-react';

interface LoanCalculatorProps {
  initialBank?: string;
  initialRate?: number;
}

export default function LoanCalculator({ initialBank, initialRate }: LoanCalculatorProps) {
  // States
  const [selectedBank, setSelectedBank] = useState(initialBank || 'Vietcombank');
  const [loanAmount, setLoanAmount] = useState(150000000); // 150 Million VND by default
  const [loanTerm, setLoanTerm] = useState(24); // 24 Months by default
  const [interestRate, setInterestRate] = useState(7.2); // Vietcombank primary rate
  const [payMethod, setPayMethod] = useState<'amortized' | 'declining'>('amortized'); // Amortized vs Declining balance
  const [sliderAmount, setSliderAmount] = useState('150000000');
  const [sliderTerm, setSliderTerm] = useState('24');
  const [showSchedule, setShowSchedule] = useState(false);

  // Sync state if bank changes via parent quick calculate
  useEffect(() => {
    if (initialBank) {
      setSelectedBank(initialBank);
      const bank = BANKS.find(b => b.name === initialBank);
      if (bank) {
        setInterestRate(bank.annualLoan);
      }
    }
  }, [initialBank]);

  // Adjust local rate whenever selectedBank changes
  const handleBankSelect = (name: string, rate: number) => {
    setSelectedBank(name);
    setInterestRate(rate);
  };

  // Synchronizers for smooth slider states
  const onAmountSliderChange = (val: string) => {
    setSliderAmount(val);
    setLoanAmount(Number(val));
  };

  const onTermSliderChange = (val: string) => {
    setSliderTerm(val);
    setLoanTerm(Number(val));
  };

  // Calculations
  const rM = (interestRate / 100) / 12; // Monthly interest rate
  let monthlyInstallment = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const amortizationSchedule: Array<{
    month: number;
    beginningBalance: number;
    payment: number;
    principal: number;
    interest: number;
    endingBalance: number;
  }> = [];

  if (payMethod === 'amortized') {
    // Standard Amortized Installment formula: P * r * (1+r)^n / ((1+r)^n - 1)
    if (rM > 0) {
      monthlyInstallment = (loanAmount * rM * Math.pow(1 + rM, loanTerm)) / (Math.pow(1 + rM, loanTerm) - 1);
    } else {
      monthlyInstallment = loanAmount / loanTerm;
    }
    
    let balance = loanAmount;
    for (let i = 1; i <= loanTerm; i++) {
      const interest = balance * rM;
      const principal = monthlyInstallment - interest;
      const ending = Math.max(0, balance - principal);
      amortizationSchedule.push({
        month: i,
        beginningBalance: balance,
        payment: monthlyInstallment,
        principal: principal,
        interest: interest,
        endingBalance: ending
      });
      balance = ending;
    }
    totalPaid = monthlyInstallment * loanTerm;
    totalInterest = totalPaid - loanAmount;
  } else {
    // Declining Balance method (Gốc chia đều, lãi giảm dần)
    const fixedPrincipal = loanAmount / loanTerm;
    let balance = loanAmount;
    for (let i = 1; i <= loanTerm; i++) {
      const interest = balance * rM;
      const installment = fixedPrincipal + interest;
      const ending = Math.max(0, balance - fixedPrincipal);
      amortizationSchedule.push({
        month: i,
        beginningBalance: balance,
        payment: installment,
        principal: fixedPrincipal,
        interest: interest,
        endingBalance: ending
      });
      totalInterest += interest;
      balance = ending;
    }
    totalPaid = loanAmount + totalInterest;
    // Monthly payment varies, take starting repayment as display primary
    monthlyInstallment = amortizationSchedule[0]?.payment || 0;
  }

  // Find lowest rate for comparison
  const sortedBanks = [...BANKS].sort((a, b) => a.annualLoan - b.annualLoan);
  const lowestRateBank = sortedBanks[0];

  // Helper formatting VND
  const formatVND = (num: number) => {
    return Math.round(num).toLocaleString('vi-VN') + ' ₫';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* HEADER SECTION - WHITE BACKGROUND BLUE ICON */}
      <div className="bg-white p-6 rounded-3xl border border-slate-205 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            Công cụ Tính Khoản Vay Thông Minh
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Tính toán dòng tiền trả góp hàng tháng, phân bổ gốc lãi dự toán theo chuẩn ngân hàng Việt Nam
          </p>
        </div>
        
        {/* TOP HIGHLIGHT */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Ưu đãi vay của tuần:</span>
          {sortedBanks.slice(0, 3).map((b) => (
            <button
              key={b.name + '-badge'}
              onClick={() => handleBankSelect(b.name, b.annualLoan)}
              className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-[10px] font-bold transition-transform hover:scale-105"
            >
              • {b.logo} ({b.annualLoan}%)
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* INPUT FORM CONTROLLERS */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-2">
            1. Thiết lập thông tin gói vay vốn
          </h3>

          {/* GRID OF LOGO SELECTION */}
          <div className="space-y-2.5">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider block">
              Đối tác ngân hàng bảo trợ:
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {BANKS.map((b) => {
                const isSelected = selectedBank === b.name;
                return (
                  <button
                    key={b.name + '-select'}
                    onClick={() => handleBankSelect(b.name, b.annualLoan)}
                    className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isSelected 
                        ? 'border-blue-600 bg-blue-50/50 text-blue-700 font-bold' 
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                    }`}>
                      {b.logo}
                    </span>
                    <span className="text-[9px] text-slate-500 font-semibold truncate max-w-full">{b.name}</span>
                    <span className="text-[9px] font-bold text-blue-600">{b.annualLoan}%</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DRAG-AND-DROP DUAL SLIDERS */}
          <div className="space-y-5">
            
            {/* AMOUNT SLIDER */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Số tiền dự định vay:
                </span>
                <span className="text-sm font-black text-blue-600 font-mono">
                  {formatVND(loanAmount)}
                </span>
              </div>
              <input 
                type="range"
                min="10000000"
                max="2000000000"
                step="10000000"
                value={sliderAmount}
                onChange={(e) => onAmountSliderChange(e.target.value)}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>10 Tr</span>
                <span>500 Tr</span>
                <span>1 Tỷ</span>
                <span>2 Tỷ VND</span>
              </div>
            </div>

            {/* TERM SLIDER */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Số tháng trả góp:
                </span>
                <span className="text-sm font-black text-blue-600 font-mono">
                  {loanTerm} tháng ({(loanTerm / 12).toFixed(1)} năm)
                </span>
              </div>
              <input 
                type="range"
                min="3"
                max="60"
                step="1"
                value={sliderTerm}
                onChange={(e) => onTermSliderChange(e.target.value)}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>3 thg</span>
                <span>12 thg</span>
                <span>24 thg</span>
                <span>36 thg</span>
                <span>60 tháng</span>
              </div>
            </div>

            {/* INTEREST RATE VALUE OVERRIDE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block bg-transparent">
                  Biên lãi suất thực tế (%/năm):
                </label>
                <div className="relative">
                  <Percent className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="number" 
                    step="0.1"
                    min="1"
                    max="20"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-700 font-bold focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              {/* PAY METHOD SWITCHER */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                  Cơ chế tính dư nợ trả dần:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPayMethod('amortized')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      payMethod === 'amortized'
                        ? 'bg-blue-600 text-white border-transparent shadow-sm'
                        : 'bg-slate-55 bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Mức góp đều
                  </button>
                  <button
                    onClick={() => setPayMethod('declining')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      payMethod === 'declining'
                        ? 'bg-blue-600 text-white border-transparent shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Lãi giảm dần
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* RESULTS SUMMARY BOX */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* COMPLAINT HIGH-END CARD STYLED IN DEEP BLUE GRADIENT */}
          <div className="bg-gradient-to-tr from-blue-700 via-blue-800 to-indigo-900 text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
            
            <h3 className="text-[10px] font-extrabold text-blue-100 uppercase tracking-widest mb-6 flex items-center justify-between">
              <span>BẢNG BÁO CÁO DỰ PHÓNG VAY</span>
              <span className="text-[9px] bg-white/20 text-blue-100 px-2 py-0.5 rounded-full">
                {payMethod === 'amortized' ? 'Trừ dư nợ giảm dần' : 'Trả nợ gốc cố định'}
              </span>
            </h3>

            <div className="space-y-6">
              <div>
                <p className="text-[10px] text-blue-200 uppercase tracking-wider font-semibold">Trả định kỳ tháng đầu:</p>
                <p className="text-3xl font-black text-white mt-1 font-mono tracking-tight">
                  {formatVND(monthlyInstallment)}
                  {payMethod === 'declining' && <span className="text-[10px] text-blue-200 font-bold block mt-1">(Khoản đóng giảm dần theo dư nợ thực)</span>}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                <div>
                  <p className="text-[10px] text-blue-200">Khoản gốc ban đầu:</p>
                  <p className="font-bold text-white mt-0.5 font-mono">{formatVND(loanAmount)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-blue-200">Tổng tiền chi trả lãi:</p>
                  <p className="font-bold text-amber-350 text-amber-300 mt-0.5 font-mono">{formatVND(totalInterest)}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-blue-200 uppercase tracking-widest font-bold">TỔNG CỘNG TIỀN TRẢ:</span>
                  <span className="font-black text-white text-base font-mono">{formatVND(totalPaid)}</span>
                </div>
              </div>

              {/* SAVING ADVICE ENRICH */}
              {selectedBank !== lowestRateBank.name && (
                <div className="bg-emerald-600/35 border border-emerald-500/20 text-emerald-100 rounded-2xl p-3 text-[11px] leading-relaxed">
                  💡 Nếu bạn chuyển hướng vay tại **{lowestRateBank.name}** ({lowestRateBank.annualLoan}%), số lãi suất gia đình dôi dư thêm: 
                  <strong className="text-emerald-300 font-mono mt-0.5 block">
                    +{formatVND(Math.max(0, totalInterest - (loanAmount * (lowestRateBank.annualLoan / 1200) * loanTerm)))}
                  </strong>
                </div>
              )}

            </div>
          </div>

          {/* INTERACTIVE ADIVISORY ROW (WHITE/SLATE) */}
          <div className="bg-slate-100 border border-slate-200 p-5 rounded-3xl space-y-2">
            <h4 className="text-[10px] font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Báo cáo khả năng gánh nợ
            </h4>
            <p className="text-xs text-slate-600 leading-normal">
              Dòng thanh toán định kỳ <strong className="text-blue-600">{formatVND(monthlyInstallment)}/tháng</strong> yêu cầu hộ gia đình có thu nhập thặng dư tích lũy tối thiểu <strong className="text-slate-800">{formatVND(monthlyInstallment * 3)}</strong> trở lên để tránh tụt tín dụng CIC.
            </p>
          </div>
          
        </div>

      </div>

      {/* AMORTIZATION BREAKDOWN TABULARS */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800">
              Phân rã chu kỳ thanh toán Gốc & Lãi chi tiết
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Kiểm toán dòng tiền gốc giảm dần dồn lãi ngân hàng chiết khấu theo tháng
            </p>
          </div>
          <button 
            onClick={() => setShowSchedule(!showSchedule)}
            className="px-4 py-2 text-xs font-bold text-blue-600 border border-blue-200 rounded-full hover:bg-blue-50 transition-all cursor-pointer flex items-center gap-1 font-sans"
          >
            {showSchedule ? 'Ẩn lịch thanh toán' : 'Hiển thị lịch thanh toán'}
            <ChevronDown className={`w-4 h-4 transition-transform ${showSchedule ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showSchedule && (
          <div className="mt-6 border-t border-slate-100 pt-5 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase text-slate-400 font-sans tracking-wide">
                  <th className="py-2.5 px-2 text-center">Kỳ hạn (Tháng)</th>
                  <th className="py-2.5 px-3">Dư nợ đầu kỳ</th>
                  <th className="py-2.5 px-3 text-slate-800">Góp định kỳ</th>
                  <th className="py-2.5 px-3 text-blue-600">Gốc thực đóng</th>
                  <th className="py-2.5 px-3 text-amber-600">Lãi thực đóng</th>
                  <th className="py-2.5 px-3 text-right">Dư nợ cuối kỳ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {amortizationSchedule.slice(0, 12).map((row) => (
                  <tr key={'am-month-' + row.month} className="hover:bg-slate-50/40">
                    <td className="py-2.5 px-2 text-center font-bold text-blue-600 font-mono">{row.month}</td>
                    <td className="py-2.5 px-3 font-mono">{formatVND(row.beginningBalance)}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{formatVND(row.payment)}</td>
                    <td className="py-2.5 px-3 font-mono text-blue-600 font-semibold">{formatVND(row.principal)}</td>
                    <td className="py-2.5 px-3 font-mono text-amber-600">{formatVND(row.interest)}</td>
                    <td className="py-2.5 px-3 font-mono text-right">{formatVND(row.endingBalance)}</td>
                  </tr>
                ))}
                {loanTerm > 12 && (
                  <tr>
                    <td colSpan={6} className="py-3.5 px-4 text-center text-[11px] text-slate-400 italic">
                      Chi tiết mô phỏng rút gọn... Còn {loanTerm - 12} chu kỳ tiếp theo được tính phân rã lũy tiến an toàn đến khi hoàn tất.
                    </td>
                  </tr>
                )}
                <tr className="bg-slate-100 text-slate-800 font-bold border-t border-slate-200">
                  <td className="py-3 px-2 text-center font-extrabold text-blue-700 font-mono">TỔNG</td>
                  <td className="py-3 px-3"></td>
                  <td className="py-3 px-3 font-mono font-black text-slate-900">{formatVND(totalPaid)}</td>
                  <td className="py-3 px-3 font-mono font-black text-blue-700">{formatVND(loanAmount)}</td>
                  <td className="py-3 px-3 font-mono font-black text-amber-600">{formatVND(totalInterest)}</td>
                  <td className="py-3 px-3"></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
