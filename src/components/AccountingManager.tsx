/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction } from '../types';
import { ACCOUNTING_CATEGORIES } from '../data';
import { 
  Plus, 
  Trash2, 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  ShoppingBag, 
  Utensils, 
  Home, 
  Car, 
  Activity, 
  BookOpen, 
  HelpCircle,
  AlertTriangle,
  Award
} from 'lucide-react';

interface AccountingManagerProps {
  onUpdateMetrics: (metrics: { income: number; expense: number }) => void;
}

const PRELOADED_TRANSACTIONS: Transaction[] = [
  { id: '1', description: 'Nhận lương chính thức kỳ 1', amount: 25000000, type: 'income', category: 'salary', date: '2026-05-15' },
  { id: '2', description: 'Thu nhập làm dự án Freelance thiết kế', amount: 5000000, type: 'income', category: 'business', date: '2026-05-20' },
  { id: '3', description: 'Tiền đóng phí thuê căn hộ chung cư', amount: 6500000, type: 'expense', category: 'housing', date: '2026-05-02' },
  { id: '4', description: 'Mua sắm thực phẩm siêu thị hàng tuần', amount: 1200000, type: 'expense', category: 'food', date: '2026-05-18' },
  { id: '5', description: 'Đổ xăng xe máy & phí gửi xe ô tô', amount: 600000, type: 'expense', category: 'transport', date: '2026-05-22' },
  { id: '6', description: 'Khóa học lập trình kỹ năng mới', amount: 1500000, type: 'expense', category: 'education', date: '2026-05-25' }
];

export default function AccountingManager({ onUpdateMetrics }: AccountingManagerProps) {
  // Sync state reactively with storage if e-Banking mock runs transactions
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('intra_ledger_transactions');
    return saved ? JSON.parse(saved) : PRELOADED_TRANSACTIONS;
  });

  // Entry states
  const [desc, setDesc] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('intra_ledger_transactions', JSON.stringify(transactions));
    
    // Calculate total summary to notify parent
    const totalInc = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExp = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    onUpdateMetrics({ income: totalInc, expense: totalExp });
  }, [transactions]);

  // Detect storage updates from ebanking mock transactions
  useEffect(() => {
    const handleStorageUpdate = () => {
      const saved = localStorage.getItem('intra_ledger_transactions');
      if (saved) {
        setTransactions(JSON.parse(saved));
      }
    };
    window.addEventListener('storage', handleStorageUpdate);
    return () => window.removeEventListener('storage', handleStorageUpdate);
  }, []);

  // Handle adding transactions
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amountInput);
    if (!desc.trim() || !parsedAmount || parsedAmount <= 0) {
      alert("Vui lòng nhập mô tả và số tiền hợp lệ lớn hơn 0!");
      return;
    }

    const newTx: Transaction = {
      id: Date.now().toString(),
      description: desc.trim(),
      amount: parsedAmount,
      type: type,
      category: category,
      date: date || new Date().toISOString().split('T')[0]
    };

    setTransactions([newTx, ...transactions]);

    // Reset input form
    setDesc('');
    setAmountInput('');
  };

  // Delete transaction log
  const handleDeleteTransaction = (id: string) => {
    if (confirm("Xác nhận xóa giao dịch này khỏi sổ sách kế toán cá nhân?")) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  // Calculations
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netEarnings = totalIncome - totalExpense;

  // Compute saving rate: (net / income) * 100
  const savingsRate = totalIncome > 0 ? (netEarnings / totalIncome) * 100 : 0;

  // Render icons helpers corresponding to category keys
  const getCategoryIcon = (catId: string) => {
    switch (catId) {
      case 'salary': return <DollarSign className="w-4 h-4" />;
      case 'business': return <Briefcase className="w-4 h-4" />;
      case 'investment': return <TrendingUp className="w-4 h-4" />;
      case 'food': return <Utensils className="w-4 h-4" />;
      case 'housing': return <Home className="w-4 h-4" />;
      case 'transport': return <Car className="w-4 h-4" />;
      case 'shopping': return <ShoppingBag className="w-4 h-4" />;
      case 'health': return <Activity className="w-4 h-4" />;
      case 'education': return <BookOpen className="w-4 h-4" />;
      default: return <HelpCircle className="w-4 h-4" />;
    }
  };

  const getCategoryLabel = (catId: string) => {
    const list = [...ACCOUNTING_CATEGORIES.income, ...ACCOUNTING_CATEGORIES.expense];
    const match = list.find(item => item.id === catId);
    return match ? match.label : 'Chi tiêu khác';
  };

  // Switch categories when income/expense changes to prevent mismatch
  useEffect(() => {
    if (type === 'income') {
      setCategory('salary');
    } else {
      setCategory('food');
    }
  }, [type]);

  const formatVND = (num: number) => {
    return Math.round(num).toLocaleString('vi-VN') + ' ₫';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* HEADER BAR - COLLABORATING TRUST */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" />
            Sổ kế toán Quản lý Chi tiêu Cá nhân
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Quản trị dòng tiền thu chi, hỗ trợ thiết lập cân bằng ngân quỹ thặng dư gia đình
          </p>
        </div>
      </div>

      {/* METRIC SUMMARIES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* TOTAL INCOME */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-105 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Tổng thu nhập</span>
            <span className="text-base font-black text-slate-800 font-mono mt-0.5 block">{formatVND(totalIncome)}</span>
          </div>
        </div>

        {/* TOTAL EXPENSE */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Tổng chi tiêu</span>
            <span className="text-base font-black text-slate-800 font-mono mt-0.5 block">{formatVND(totalExpense)}</span>
          </div>
        </div>

        {/* METRIC NET BALANCE */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5 text-blue-650" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Thặng dư khả dụng</span>
            <span className={`text-base font-black font-mono mt-0.5 block ${netEarnings >= 0 ? 'text-blue-600' : 'text-rose-505 text-rose-500'}`}>
              {formatVND(netEarnings)}
            </span>
          </div>
        </div>

        {/* SAVINGS RATE EVALUATOR */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            {savingsRate >= 25 ? (
              <Award className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Tỷ suât tích ròng</span>
            <span className="text-base font-black font-mono mt-0.5 block text-slate-800">{savingsRate.toFixed(1)}%</span>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full mt-1 inline-block ${
              savingsRate >= 25 ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
            }`}>
              {savingsRate >= 25 ? 'Đạt chuẩn tốt' : 'Sức chứa mỏng'}
            </span>
          </div>
        </div>

      </div>

      {/* CORE CONTROLLERS & LOG LEDGER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ADD TRANSACTIONS FORM */}
        <form 
          onSubmit={handleAddTransaction}
          className="lg:col-span-12 xl:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-slate-700"
        >
          <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-2">
            Ghi nhận giao dịch mới
          </h3>

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider font-mono">Loại thặng dư:</label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  type === 'expense' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Chi dùng (-)
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  type === 'income' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Thu nhập (+)
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Hành mục hoạt động:</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-blue-600"
            >
              {type === 'income' 
                ? ACCOUNTING_CATEGORIES.income.map(c => <option key={c.id} value={c.id}>{c.label}</option>)
                : ACCOUNTING_CATEGORIES.expense.map(c => <option key={c.id} value={c.id}>{c.label}</option>)
              }
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Số tiền thanh toán (VND):</label>
            <input 
              type="number" 
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="VD: 1500000"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-black text-slate-750 focus:outline-none focus:border-blue-600 font-mono text-slate-800"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Nội dung chi tiết diễn tả:</label>
            <input 
              type="text" 
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Ghi diễn giải giao dịch..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Ngày ghi nhận:</label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 font-semibold font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition-all shadow-sm text-xs cursor-pointer flex items-center justify-center gap-1 mt-4 font-sans uppercase tracking-wide"
          >
            <Plus className="w-4 h-4" />
            Đồng ý nhập Sổ chi tiêu/thu
          </button>

        </form>

        {/* LEDGER LOG LIST */}
        <div className="lg:col-span-12 xl:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-slate-800">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-extrabold text-slate-800">
              Nhật ký lịch trình giao dịch gần nhất
            </h3>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 py-1 px-2 rounded-full border border-blue-100">
              {transactions.length} dòng thăng dư
            </span>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <p className="text-center py-20 text-xs text-slate-400 italic">
                Sổ ghi hiện trống rỗng! Tiến hành ghi thêm mảng giao dịch đầu tiên.
              </p>
            ) : (
              transactions.map((tx) => {
                const isInc = tx.type === 'income';
                return (
                  <div 
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/40 transition-all text-xs group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 border ${
                        isInc 
                          ? 'bg-blue-50 text-blue-600 border-blue-150' 
                          : 'bg-rose-50 text-rose-500 border-rose-100'
                      }`}>
                        {getCategoryIcon(tx.category)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate leading-snug">{tx.description}</p>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400">
                          <span className="font-mono">{tx.date}</span>
                          <span>•</span>
                          <span>{getCategoryLabel(tx.category)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 pl-2">
                      <span className={`font-mono font-bold text-xs ${
                        isInc ? 'text-emerald-600' : 'text-slate-800'
                      }`}>
                        {isInc ? '+' : '-'}{formatVND(tx.amount)}
                      </span>
                      <button
                        onClick={() => handleDeleteTransaction(tx.id)}
                        className="p-1 rounded-full text-slate-350 hover:text-rose-500 hover:bg-slate-100 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                        title="Xóa dòng"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
