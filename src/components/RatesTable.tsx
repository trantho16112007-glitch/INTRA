/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BANKS, BANK_BRAND_COLORS } from '../data';
import { 
  Search, 
  TrendingUp, 
  PiggyBank, 
  Info, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface RatesTableProps {
  onQuickCalculate: (type: 'loan' | 'save', bankName: string, rate: number) => void;
}

export default function RatesTable({ onQuickCalculate }: RatesTableProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBanks = BANKS.filter(bank => 
    bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bank.logo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* SEARCH OR HEADER WRAP - WHITE & TRUST BLUE */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-black text-slate-800">
              Bảng tra cứu lãi suất hệ thống thời gian thực
            </h2>
            <div className="px-2.5 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full flex items-center gap-1 border border-blue-100 font-sans">
              <Sparkles className="w-3 h-3 animate-pulse text-amber-500" />
              CẬP NHẬT HÔM NAY
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dữ liệu lãi suất tham chiếu cơ sở của các nhóm ngân hàng thương mại ưu việt hàng đầu Việt Nam
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm nhanh ngân hàng..."
            className="w-full lg:w-80 bg-slate-50 border border-slate-200 rounded-full py-2.5 pl-11 pr-5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-200 font-semibold"
          />
        </div>
      </div>

      {/* COMPARISON BENTO GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* BANNER 1: VAY VỐN (LOAN ADVANTAGES) */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">Lãi suất vay vốn cơ sở</h3>
                <p className="text-[10px] text-slate-450 uppercase tracking-widest mt-0.5">Tham chiếu bình quân</p>
              </div>
            </div>
            <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 font-sans">
              NHU CẦU CHI TIÊU & VAY MUA
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400">
                  <th className="py-2.5 px-1">Ngân hàng</th>
                  <th className="py-2.5 px-1 text-center">Biên vay dự kiến</th>
                  <th className="py-2.5 px-1 text-center">Xếp hạng</th>
                  <th className="py-2.5 px-1 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredBanks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      Không tìm thấy dữ liệu ngân hàng phù hợp!
                    </td>
                  </tr>
                ) : (
                  filteredBanks.map((bank) => {
                    const isBest = bank.annualLoan <= 7.3;
                    return (
                      <tr key={bank.name + '-loan'} className="group hover:bg-slate-50/40 transition-colors">
                        <td className="py-3 px-1">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs bg-slate-50 border border-slate-200 text-slate-700">
                              {bank.logo}
                            </span>
                            <div>
                              <div className="font-bold text-slate-800 text-xs">{bank.name}</div>
                              <div className="text-[10px] text-slate-400">Hạn mức cao, linh hoạt</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-1 text-center">
                          <span className="font-mono text-xs font-bold text-blue-600">{bank.annualLoan.toFixed(1)}%</span>
                          <span className="text-[10px] text-slate-400 block">/năm</span>
                        </td>
                        <td className="py-3 px-1 text-center">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isBest ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {isBest ? 'Ưu đãi cao' : 'Tiêu chuẩn'}
                          </span>
                        </td>
                        <td className="py-3 px-1 text-right">
                          <button 
                            onClick={() => onQuickCalculate('loan', bank.name, bank.annualLoan)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 border border-blue-200 hover:border-blue-500 rounded-full px-2.5 py-1 hover:bg-blue-50 transition-all cursor-pointer font-sans"
                          >
                            Chi tiết
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BANNER 2: TIẾT KIỆM (SAVINGS EXCELLENCE) */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">Lãi suất gửi tiết kiệm</h3>
                <p className="text-[10px] text-slate-450 uppercase tracking-widest mt-0.5">Kỳ hạn tích lũy vàng</p>
              </div>
            </div>
            <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 font-sans">
              QUẢN TRỊ TÀI SẢN TÍCH LŨY
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400">
                  <th className="py-2.5 px-1">Ngân hàng</th>
                  <th className="py-2.5 px-1 text-center">12 Tháng</th>
                  <th className="py-2.5 px-1 text-center">24 Tháng</th>
                  <th className="py-2.5 px-1 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredBanks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      Không tìm thấy dữ liệu ngân hàng phù hợp!
                    </td>
                  </tr>
                ) : (
                  filteredBanks.map((bank) => {
                    const currentReward = bank.rates[12] >= 5.1;
                    return (
                      <tr key={bank.name + '-save'} className="group hover:bg-slate-50/40 transition-colors">
                        <td className="py-3 px-1">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs bg-slate-50 border border-slate-200 text-slate-700">
                              {bank.logo}
                            </span>
                            <div>
                              <div className="font-bold text-slate-800 text-xs">{bank.name}</div>
                              <div className="text-[10px] text-slate-400">Lãi thặng dư dồn hạn</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-1 text-center">
                          <span className="font-mono text-xs font-bold text-blue-600">{(bank.rates[12] || bank.annualSaving).toFixed(1)}%</span>
                          <span className="text-[10px] text-slate-400 block">/năm</span>
                        </td>
                        <td className="py-3 px-1 text-center">
                          <span className="font-mono text-xs font-bold text-blue-600">{(bank.rates[24] || bank.annualSaving + 0.2).toFixed(1)}%</span>
                          <span className="text-[10px] text-slate-400 block">/năm</span>
                        </td>
                        <td className="py-3 px-1 text-right">
                          <button 
                            onClick={() => onQuickCalculate('save', bank.name, bank.rates[12] || bank.annualSaving)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 border border-blue-200 hover:border-blue-500 rounded-full px-2.5 py-1 hover:bg-blue-50 transition-all cursor-pointer font-sans"
                          >
                            Tích lũy
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* FOOTER RATES NOTICE */}
      <div className="flex gap-3 bg-slate-100 p-4 rounded-2xl border border-slate-200 text-xs text-slate-550 leading-relaxed shadow-xs">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-800">Lưu ý chuyên sâu: </span>
          Lãi suất hiển thị trên đây mang tính tham khảo khảo sát thị trường định kỳ.
          Tùy vào xếp hạng điểm tín dụng CIC cá nhân, quy mô dòng tiền hoặc chính sách ưu tú từng thời điểm,
          Intra có thể ban hành ưu đãi khuyến thưởng thặng dư nợ an sinh cho khách hàng có sức khỏe tài chính bảo trợ tốt.
        </div>
      </div>

    </div>
  );
}
