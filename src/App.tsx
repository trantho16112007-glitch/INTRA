/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import RatesTable from './components/RatesTable';
import LoanCalculator from './components/LoanCalculator';
import SavingsCalculator from './components/SavingsCalculator';
import AccountingManager from './components/AccountingManager';
import HealthChecker from './components/HealthChecker';
import ChatAI from './components/ChatAI';

import { 
  PiggyBank, 
  CreditCard, 
  Briefcase, 
  Sparkles, 
  Activity, 
  PhoneCall, 
  Mail, 
  Facebook, 
  ShieldCheck,
  TrendingUp,
  X,
  ChevronRight,
  Laptop,
  CheckCircle2,
  Gift,
  ArrowRightLeft,
  CreditCard as CardIcon,
  HelpCircle,
  QrCode
} from 'lucide-react';

export default function App() {
  // Navigation tabs: 'home' | 'chi_tieu' | 'tiet_kiem' | 'vay' | 'dau_tu' | 'bao_hiem' | 'ebanking' | 'uu_dai' | 'about'
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [quickCalculatorBank, setQuickCalculatorBank] = useState<string>('');
  const [quickCalculatorRate, setQuickCalculatorRate] = useState<number>(0);

  // Authentications states
  const [userEmail, setUserEmail] = useState<string | null>(() => localStorage.getItem('intra_user_email'));
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', password: '' });

  // Share reactive metrics between accounting ledger context and calculators / AI
  const [ledgerMetrics, setLedgerMetrics] = useState({ income: 25000000, expense: 8000000 });

  // Mock e-Banking account states
  const [ebankBalance, setEbankBalance] = useState<number>(() => {
    const saved = localStorage.getItem('ebank_balance');
    return saved ? Number(saved) : 68000000; // 68 Million VND default
  });
  const [transferForm, setTransferForm] = useState({
    recipientAccount: '',
    recipientBank: 'Intra',
    amount: '',
    message: 'Chuyen tien thanh toan hoa don'
  });
  const [transferOtpOpen, setTransferOtpOpen] = useState(false);
  const [transferOtp, setTransferOtp] = useState('');
  const [transferSuccess, setTransferSuccess] = useState(false);

  // Save ebank balance change
  useEffect(() => {
    localStorage.setItem('ebank_balance', ebankBalance.toString());
  }, [ebankBalance]);

  // Update metrics triggered on ledger logs change
  const handleUpdateLedgerMetrics = (metrics: { income: number; expense: number }) => {
    setLedgerMetrics(metrics);
  };

  // Navigates and loads initial bank rates dynamically
  const handleQuickCalculate = (type: 'loan' | 'save', bankName: string, rate: number) => {
    setQuickCalculatorBank(bankName);
    setQuickCalculatorRate(rate);
    if (type === 'loan') {
      setCurrentTab('vay');
    } else {
      setCurrentTab('tiet_kiem');
    }
    // Smooth scroll to calculations viewport
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authForm.email || !authForm.password) {
      alert("Vui lòng điền đủ Email và Mật khẩu!");
      return;
    }
    if (authModal === 'register' && !authForm.name) {
      alert("Vui lòng nhập Họ tên!");
      return;
    }

    localStorage.setItem('intra_user_email', authForm.email);
    setUserEmail(authForm.email);
    setAuthModal(null);
    alert(authModal === 'register' 
      ? `Đăng ký thành công! Chào mừng ${authForm.name || authForm.email} đến với Intra Portal.`
      : `Đăng nhập thành công! Chào đón bạn trở lại.`
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('intra_user_email');
    setUserEmail(null);
    alert("Đã đăng xuất khỏi tài khoản.");
  };

  // Trigger transfer calculation & mock OTP
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payAmt = Number(transferForm.amount);
    if (!transferForm.recipientAccount) {
      alert("Vui lòng nhập tài khoản thụ hưởng!");
      return;
    }
    if (isNaN(payAmt) || payAmt <= 0) {
      alert("Vui lòng nhập số tiền hợp lệ!");
      return;
    }
    if (payAmt > ebankBalance) {
      alert("Số dư tài khoản của bạn không đủ để thực hiện giao dịch này!");
      return;
    }
    // Open mock OTP
    setTransferOtp('');
    setTransferOtpOpen(true);
  };

  const verifyTransferOtp = () => {
    if (transferOtp !== '123456' && transferOtp !== '') {
      alert("Mã OTP không chính xác. Thử lại với mã '123456'!");
      return;
    }
    
    // Process payment deduction
    const payAmt = Number(transferForm.amount);
    setEbankBalance(prev => prev - payAmt);
    setTransferOtpOpen(false);
    setTransferSuccess(true);

    // Push expense entry to local storage so ledger automatically syncs
    const oldLogs = localStorage.getItem('intra_ledger_transactions');
    const logs = oldLogs ? JSON.parse(oldLogs) : [];
    const newLog = {
      id: 'tx-' + Date.now(),
      type: 'expense',
      amount: payAmt,
      category: 'other_expense',
      date: new Date().toISOString().split('T')[0],
      note: `e-Banking: ${transferForm.message} (${transferForm.recipientBank})`
    };
    logs.unshift(newLog);
    localStorage.setItem('intra_ledger_transactions', JSON.stringify(logs));

    // Force re-dispatch storage event to sync other loaded data
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans select-none antialiased">
      
      {/* WHITE & NAV BLUE HEADER COMPONENT */}
      <Header 
        currentTab={currentTab}
        onChangeTab={setCurrentTab}
        onOpenAuth={setAuthModal}
        userEmail={userEmail}
        onLogout={handleLogout}
      />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: HOME PANEL */}
        {currentTab === 'home' && (
          <div className="space-y-10 animate-in fade-in duration-300">
            
            {/* HERO BANNER - WHITE BACKGROUND WITH VIBRANT BLUE GRADIENTS */}
            <div className="bg-gradient-to-br from-blue-700 via-blue-800 to-[#1e40af] text-white rounded-3xl px-6 py-12 sm:py-16 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 left-10 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
              
              <div className="max-w-3xl mx-auto text-center space-y-6 relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-blue-100 bg-white/10 rounded-full select-none">
                  <Sparkles className="w-3.5 h-3.5 text-[#ffdf00]" />
                  Intra Financial Center 2026
                </span>
                
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                  Tương Lai Tài Chính Trong Tầm Tay Bạn
                </h2>
                
                <p className="text-blue-100 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                  Công cụ số tiên phong đồng hành cùng mục tiêu phát triển của bạn. Hoạch định lãi suất tiết kiệm, lập phương án mua nhà vay vốn ưu đãi, kiểm soát chi tiêu 24/7 và hỗ trợ bởi Trợ lý AI đặc quyền.
                </p>

                <div className="flex flex-wrap justify-center gap-3 pt-3">
                  <button 
                    onClick={() => setCurrentTab('vay')}
                    className="bg-white hover:bg-slate-100 text-blue-700 font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-all hover:scale-105 shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4" />
                    Tính khoản vay ngay
                  </button>
                  <button 
                    onClick={() => setCurrentTab('tiet_kiem')}
                    className="bg-blue-600/30 hover:bg-blue-600/50 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-all hover:scale-105 border border-white/20 cursor-pointer flex items-center gap-1.5"
                  >
                    <PiggyBank className="w-4 h-4 text-[#ebd173]" />
                    Lập quỹ tích lũy
                  </button>
                </div>
              </div>
            </div>

            {/* EXPANDED BENTO UTILITY TILES */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold text-blue-600 uppercase tracking-wider pl-1">
                Các phương án phục vụ giải pháp gia đình tự động
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                
                {/* TILE 1: EXPENSES */}
                <div 
                  onClick={() => setCurrentTab('chi_tieu')}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between h-48"
                >
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <Activity className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors">
                      Năng lực Chi tiêu
                    </h4>
                    <p className="text-xs text-slate-500 leading-normal line-clamp-2">
                      Xem nhật trình thu nhập và chi dùng hàng ngày của bản thân. Đảm bảo tỷ lệ dư thặng hợp lý.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5">
                    Khám phá sổ sách
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>

                {/* TILE 2: LEGER */}
                <div 
                  onClick={() => setCurrentTab('tiet_kiem')}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between h-48"
                >
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <PiggyBank className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors">
                      Kế hoạch Tiết kiệm
                    </h4>
                    <p className="text-xs text-slate-500 leading-normal line-clamp-2">
                      Tính toán chu kỳ dồn lãi kép. Đạt mục tiêu ngân quỹ đề tài mua sắm quan trọng nhanh hơn 20%.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5">
                    Học dự phóng lãi
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>

                {/* TILE 3: LOAN */}
                <div 
                  onClick={() => setCurrentTab('vay')}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between h-48"
                >
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors">
                      Mô phỏng Vay vốn
                    </h4>
                    <p className="text-xs text-slate-500 leading-normal line-clamp-2">
                      Ước lượng định kỳ tiền cốc và tiền lãi ngân hàng hàng tháng, dư nợ giảm dần cực kỳ chính xác.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5">
                    Tính khoản vay
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>

                {/* TILE 4: EBANKING */}
                <div 
                  onClick={() => setCurrentTab('ebanking')}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between h-48"
                >
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <Laptop className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors">
                      Mở e-Banking Thấu chi
                    </h4>
                    <p className="text-xs text-slate-500 leading-normal line-clamp-2">
                      Môi trường chuyển tiền demo hỗ trợ trừ trực lưu chi tiêu tự động, tối ưu hóa giao diện thật 100%.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5">
                    Chuyển khoản ngay
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>

              </div>
            </div>

            {/* REAL-TIME RATES CHART CARDS */}
            <RatesTable onQuickCalculate={handleQuickCalculate} />

          </div>
        )}

        {/* TAB 2: CHI TIÊU (accounting_ledger) */}
        {(currentTab === 'chi_tieu' || currentTab === 'accounting_ledger') && (
          <AccountingManager onUpdateMetrics={handleUpdateLedgerMetrics} />
        )}

        {/* TAB 3: TIẾT KIỆM (savings_planner) */}
        {(currentTab === 'tiet_kiem' || currentTab === 'savings_planner') && (
          <SavingsCalculator />
        )}

        {/* TAB 4: VAY (loan_calculator) */}
        {(currentTab === 'vay' || currentTab === 'loan_calculator') && (
          <LoanCalculator 
            initialBank={quickCalculatorBank} 
            initialRate={quickCalculatorRate} 
          />
        )}

        {/* TAB: SỨC KHỎE TÀI CHÍNH (suc_khoe / health_checker) */}
        {(currentTab === 'suc_khoe' || currentTab === 'health_checker') && (
          <HealthChecker 
            income={ledgerMetrics.income}
            expense={ledgerMetrics.expense}
            onNavigateToTab={setCurrentTab}
          />
        )}

        {/* TAB 7: NGÂN HÀNG TRỰC TIẾP (ebanking - Mock secure transfer workflow) */}
        {currentTab === 'ebanking' && (
          <div className="space-y-8 animate-in fade-in duration-300 max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              
              {/* Card top banner header */}
              <div className="bg-gradient-to-r from-blue-700 to-blue-800 text-white p-6 relative overflow-hidden flex justify-between items-center">
                <div className="absolute right-5 -top-5 w-32 h-32 bg-white/5 rounded-full"></div>
                
                <div className="space-y-1 relative z-10">
                  <h2 className="text-base font-black tracking-widest uppercase">E-BANKING MOCKUP</h2>
                  <p className="text-xs text-blue-100">Giao dịch thử nghiệm liên kết trừ nợ Ledger tự động</p>
                </div>
                
                <Laptop className="w-8 h-8 text-blue-200 relative z-10" />
              </div>

              <div className="p-6 space-y-6">
                
                {/* Account card display */}
                <div className="bg-gradient-to-tr from-[#1e3a8a] to-[#2563eb] text-white p-5 rounded-2xl relative shadow-md">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] tracking-widest text-blue-100 uppercase">Tài khoản thanh toán</div>
                      <div className="font-bold text-sm tracking-wide mt-1 font-mono">19036675963016 (VND)</div>
                    </div>
                    <div className="font-bold italic text-sm text-blue-200">Priority Platinum</div>
                  </div>
                  
                  <div className="mt-8">
                    <div className="text-[10px] text-blue-100">Số dư khả dụng</div>
                    <div className="text-2xl font-black font-mono mt-0.5">{Math.round(ebankBalance).toLocaleString('vi-VN')} ₫</div>
                  </div>

                  <div className="absolute bottom-4 right-5 flex gap-1 items-center bg-white/10 px-2 py-0.5 rounded-md text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Trạng thái: Hoạt động
                  </div>
                </div>

                {!transferSuccess ? (
                  <form onSubmit={handleTransferSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500">Ngân hàng hưởng thụ:</label>
                        <select
                          value={transferForm.recipientBank}
                          onChange={(e) => setTransferForm({ ...transferForm, recipientBank: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-blue-600 text-slate-700"
                        >
                          <option value="Intra">Intra</option>
                          <option value="Vietcombank">Vietcombank</option>
                          <option value="Agribank">Agribank</option>
                          <option value="BIDV">BIDV</option>
                          <option value="VPBank">VPBank</option>
                          <option value="MB Bank">MB Bank</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500">Số tài khoản hưởng thụ:</label>
                        <input
                          type="text"
                          required
                          value={transferForm.recipientAccount}
                          onChange={(e) => setTransferForm({ ...transferForm, recipientAccount: e.target.value })}
                          placeholder="VD: 1903556782..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-700 font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">Số tiền giao dịch (VND):</label>
                      <div className="relative">
                        <input
                          type="number"
                          required
                          value={transferForm.amount}
                          onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                          placeholder="Nhập số tiền..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold focus:outline-none focus:border-blue-600 text-slate-700 font-mono"
                        />
                        <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">VND</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500">Nội dung thanh toán chuyển khoản:</label>
                      <input
                        type="text"
                        value={transferForm.message}
                        onChange={(e) => setTransferForm({ ...transferForm, message: e.target.value })}
                        placeholder="Nội dung..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-700"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer text-xs uppercase"
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                      Tiến hành Chuyển khoản trong hệ thống
                    </button>
                  </form>
                ) : (
                  <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 animate-in zoom-in-95">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800">Giao dịch đã được duyệt thành công!</h3>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Số tiền đã được trừ trực tiếp khỏi tài khoản thanh toán và được đồng bộ hóa ghi danh vào Sổ chi tiêu của bạn.</p>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-150 inline-block text-left text-xs space-y-2 w-full max-w-sm font-mono text-slate-600">
                      <div><span className="text-slate-400 text-[11px] font-sans">Người nhận:</span> {transferForm.recipientAccount} ({transferForm.recipientBank})</div>
                      <div><span className="text-slate-400 text-[11px] font-sans">Số tiền:</span> {Number(transferForm.amount).toLocaleString('vi-VN')} VND</div>
                      <div><span className="text-slate-400 text-[11px] font-sans">Nội dung:</span> {transferForm.message}</div>
                      <div><span className="text-slate-400 text-[11px] font-sans">Thời gian:</span> {new Date().toLocaleString('vi-VN')}</div>
                    </div>

                    <div>
                      <button
                        onClick={() => {
                          setTransferSuccess(false);
                          setTransferForm({ recipientAccount: '', recipientBank: 'Intra', amount: '', message: 'Chuyen tien thanh toan hoa don' });
                        }}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
                      >
                        Thực hiện giao dịch khác
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* SECURE TRUST DISCLOSURE */}
            <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 flex gap-3 text-slate-500 text-xs leading-relaxed">
              <QrCode className="w-10 h-10 text-blue-600 shrink-0" />
              <p>Môi trường chuyển tiền trực tuyến cam kết bảo mật 100%. Mức thấu chi thặng dư liên kết trực tiếp tới sổ kế toán thu chi cục bộ của khách hàng để giúp kiểm soát khả năng chi vượt ngân quỹ một cách tinh tế.</p>
            </div>
          </div>
        )}

        {/* TAB 8: ƯU ĐÃI (uu_dai) */}
        {currentTab === 'uu_dai' && (
          <div className="space-y-8 animate-in fade-in duration-300 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Chương Trình Khuyến Mãi & Ưu Đãi Đặc Quyền</h2>
                  <p className="text-xs text-slate-500">Độc quyền ưu đãi các gói dịch vụ, hỗ trợ vay lãi suất siêu ưu đãi và hoàn tiền tài khoản</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* PROMO CARD 1 */}
                <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100 space-y-3">
                  <span className="bg-amber-100 text-amber-800 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md">Hot Deal</span>
                  <h3 className="font-extrabold text-sm text-slate-900">🎁 Miễn phí 02 tháng Lãi thấu chi đầu tiên</h3>
                  <p className="text-xs text-slate-600 leading-normal">Đăng ký vay vốn hôm nay và nhận đặc quyền miễn phí tiền lãi thấu chi tháng đầu. Thẻ tín dụng hoàn tiền tới 1.5% mọi dịch vụ thanh toán ăn uống.</p>
                </div>

                {/* PROMO CARD 2 */}
                <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 space-y-3">
                  <span className="bg-blue-100 text-blue-800 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md">Loyalty</span>
                  <h3 className="font-extrabold text-sm text-slate-900">📈 Cộng ngay +0.5% Thưởng lãi suất Tích lũy</h3>
                  <p className="text-xs text-slate-600 leading-normal">Tạo tài khoản và lập kế hoạch dồn lãi kép trên Hệ thống tích lũy tiết kiệm của chúng tôi sẽ nhận thêm đặc quyền cộng thêm 0.5% biên độ ưu thế.</p>
                </div>

                {/* PROMO CARD 3 */}
                <div className="bg-purple-50/50 p-5 rounded-2xl border border-purple-100 space-y-3">
                  <span className="bg-purple-100 text-purple-800 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md">New Feature</span>
                  <h3 className="font-extrabold text-sm text-slate-900">💳 Thẻ đồng thương mại Intra Infinite</h3>
                  <p className="text-xs text-slate-600 leading-normal">Đặc quyền thanh toán thặng dư nợ an toàn số một, không mất phí quản lý hạn mức trong 1 năm đầu. Tặng gói bảo hiểm sức khỏe du lịch châu Âu lên tới 2 tỷ VND.</p>
                </div>

                {/* PROMO CARD 4 */}
                <div className="bg-rose-50/50 p-5 rounded-2xl border border-rose-100 space-y-3">
                  <span className="bg-rose-100 text-rose-800 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md">Partnership</span>
                  <h3 className="font-extrabold text-sm text-slate-900">🏢 Hỗ trợ vay vốn trực tiếp 4 Ngân hàng tốt nhất</h3>
                  <p className="text-xs text-slate-600 leading-normal">Miễn phí 100% hồ sơ thẩm định thực địa và được ưu tiên phê duyệt hồ sơ thặng dư nợ cực nhanh trong 2 giờ sau khi kiểm tra chỉ số sức khỏe đạt Nhóm 1.</p>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* TAB 9: ABOUT PAGE */}
        {currentTab === 'about' && (
          <div className="bg-white p-8 sm:p-12 rounded-[32px] border border-slate-200 shadow-md space-y-8 animate-in fade-in duration-300 max-w-4xl mx-auto text-slate-800">
            <h2 className="text-2xl font-black text-slate-900 border-b border-slate-100 pb-4 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-blue-600" />
              Sứ mệnh của nền tảng fintech Intra
            </h2>

            <div className="space-y-6 text-slate-600 text-sm leading-relaxed">
              <p>
                Được cải tiến với tôn chỉ <strong className="text-blue-600">“Biết rõ nguồn lãi, quyết toán khôn ngoan”</strong>, nền tảng tài chính số tự tin giúp minh bạch hóa mọi dòng tiền ngân hàng phức tạp tại Việt Nam.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="bg-slate-50 p-5 rounded-2xl space-y-2 border border-slate-100">
                  <h4 className="font-bold text-blue-700 text-xs uppercase tracking-wider">Minh bạch & Đúng luật</h4>
                  <p className="text-xs text-slate-500">
                    Bảng lãi suất gửi và vay phục vụ liên tục bám sát báo cáo niêm yết của các hệ thống ngân hàng nhà nước và thương mại cổ phần chính quy.
                  </p>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl space-y-2 border border-slate-100">
                  <h4 className="font-bold text-blue-700 text-xs uppercase tracking-wider">Trợ lý ảo AI đắc lực</h4>
                  <p className="text-xs text-slate-500">
                    Hệ thống tích hợp Trợ lý ảo AI tinh tế giúp gỡ bỏ rào cản tính toán, gợi ý các kịch bản lập lịch dòng tiền thiết thực và hoàn toàn bảo mật.
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <h4 className="font-extrabold text-slate-800 text-base">Bảo mật thông tin khách hàng tuyệt đối</h4>
                <p className="text-xs text-slate-500 leading-normal">
                  Chương trình không lôi kéo bán chéo sản phẩm bảo hiểm, không lưu trữ thông tin nhạy cảm của khách hàng trên máy chủ công cộng khi chưa được phép rõ ràng. Mọi dữ liệu ghi chép nhật ký sổ thu chi của bạn đều có cấu trúc bảo mật hoàn hảo trên bộ nhớ đệm an sinh của trình duyệt riêng.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER SECTION - CLEAN LIGHT STYLING */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 mt-16 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-between items-center text-center md:text-left">
            
            {/* BRANDING CARD */}
            <div className="space-y-3">
              <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center justify-center md:justify-start gap-3">
                <span className="text-[#0ea5e9] font-black font-sans">INTRA</span>
              </h2>
              <p className="text-xs text-slate-450 leading-relaxed max-w-xs mx-auto md:mx-0">
                Ủy thác tài chính số - Hệ thống hoạch định thặng dư nợ và quản trị dòng tiền số một thị trường.
              </p>
            </div>

            {/* CONTACT CARD */}
            <div className="space-y-2.5 text-xs text-slate-350">
              <h3 className="font-bold uppercase text-blue-400 tracking-wider text-[10px]">Đường dây hỗ trợ</h3>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <PhoneCall className="w-4 h-4 text-blue-400" />
                <span className="font-mono">0366759631 (Hotline Intra)</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <span className="font-mono">info@intra.com.vn</span>
              </div>
            </div>

            {/* LINKS */}
            <div className="flex flex-col items-center md:items-end gap-3.5">
              <h3 className="font-bold uppercase text-blue-400 tracking-wider text-[10px]">Trang thông tin cộng đồng</h3>
              <a 
                href="https://www.facebook.com/Intra" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-blue-600 hover:text-white hover:border-transparent text-xs font-bold py-2 px-4 rounded-full text-blue-400 border border-white/10 transition-all"
              >
                <Facebook className="w-4 h-4" />
                Ghé thăm Facebook Fanpage
              </a>
            </div>

          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 flex justify-between items-center flex-wrap gap-4 text-[11px] text-slate-500">
            <p>© 2026 Intra Inc. Mọi quyền được bảo vệ trên hệ thống sandbox trực tuyến.</p>
            <p className="italic text-slate-600">Phát triển an sinh với công nghệ ngân hàng hiện đại.</p>
          </div>
        </div>
      </footer>

      {/* CHAT AI SYSTEM COMPONENT */}
      <ChatAI 
        currentContext={{
          income: ledgerMetrics.income,
          expense: ledgerMetrics.expense,
          savings: ledgerMetrics.income - ledgerMetrics.expense,
          cic: 'Nhóm 1'
        }}
      />

      {/* MOCK AUTHENTICATION FORM MODAL */}
      {authModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] max-w-md w-full p-8 border border-slate-100 shadow-2xl relative animate-in zoom-in-95 duration-150 text-slate-800">
            <button 
              onClick={() => setAuthModal(null)}
              className="absolute top-5 right-5 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-xl font-black border border-blue-100">
                I
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                {authModal === 'register' ? 'ĐĂNG KÝ THÀNH VIÊN' : 'ĐĂNG NHẬP E-BANKING'}
              </h3>
              <p className="text-xs text-slate-500">
                {authModal === 'register' 
                  ? 'Gia nhập Intra Portal hành trình thặng dư tài sản' 
                  : 'Hãy đăng nhập tài khoản trực tuyến của bạn để quản lý'
                }
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authModal === 'register' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Họ tên thành viên:</label>
                  <input 
                    type="text" 
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="VD: Nguyễn Văn A"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-700 font-bold"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Địa chỉ Email:</label>
                <input 
                  type="email" 
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="name@gmail.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-700"
                />
              </div>

              {authModal === 'register' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Số điện thoại liên lạc:</label>
                  <input 
                    type="tel" 
                    value={authForm.phone}
                    onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                    placeholder="Nhập số di động..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-700"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mật khẩu khóa:</label>
                <input 
                  type="password" 
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-700 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl transition-all shadow-md text-xs tracking-wider cursor-pointer mt-2 uppercase"
              >
                {authModal === 'register' ? 'BẮT ĐẦU ĐĂNG KÝ THÀNH VIÊN' : 'TIẾN HÀNH ĐĂNG NHẬP'}
              </button>
            </form>

            <p className="text-center text-xs text-slate-550 mt-6 pt-4 border-t border-slate-100">
              {authModal === 'register' 
                ? 'Bạn đã lập hồ sơ? ' 
                : 'Mới đăng ký? '
              }
              <strong 
                onClick={() => setAuthModal(authModal === 'register' ? 'login' : 'register')}
                className="text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                {authModal === 'register' ? 'Đăng nhập ngay' : 'Đăng ký tài khoản'}
              </strong>
            </p>

          </div>
        </div>
      )}

      {/* MOCK OTP MODAL */}
      {transferOtpOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-100 shadow-xl space-y-4 text-slate-800 animate-in zoom-in-95">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase">Xác thực mã OTP bảo mật</h3>
            <p className="text-xs text-slate-500">Mã Smart OTP đã được kích hoạt cho mục chuyển tiền thặng dư này. Nhập mã OTP mặc định <strong className="text-blue-600">123456</strong> để tiến hành phê duyệt duyệt trừ nợ liên kết:</p>
            
            <input 
              type="text" 
              maxLength={6}
              value={transferOtp}
              onChange={(e) => setTransferOtp(e.target.value)}
              placeholder="Nhập 6 số..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 text-center text-lg font-black tracking-widest text-slate-800 focus:outline-none focus:border-blue-600 font-mono"
            />

            <div className="flex gap-2">
              <button
                onClick={() => setTransferOtpOpen(false)}
                className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={verifyTransferOtp}
                className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                Thực hiện xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
