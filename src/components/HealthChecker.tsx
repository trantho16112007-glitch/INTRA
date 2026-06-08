/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Info, 
  TrendingUp, 
  PiggyBank, 
  Percent, 
  Coins, 
  Scale, 
  Sparkles,
  AlertTriangle,
  Award,
  Send,
  FileCheck,
  FileText,
  Lock,
  Clock,
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import { BANKS } from '../data';

interface HealthCheckerProps {
  income: number;
  expense: number;
  onNavigateToTab: (tab: string) => void;
}

export default function HealthChecker({ income, expense, onNavigateToTab }: HealthCheckerProps) {
  // Local inputs to override or fine-tune
  const [customIncome, setCustomIncome] = useState<number>(income || 25000000);
  const [customExpense, setCustomExpense] = useState<number>(expense || 8000000);
  const [cicGroup, setCicGroup] = useState<number>(1); // Nhóm tín dụng 1 - 5
  const [existingDebtInst, setExistingDebtInst] = useState<number>(0); // Trả nợ ngân hàng khác hiện tại (nếu có)

  // Direct Bank Submission Portal States
  const [selectedBankKey, setSelectedBankKey] = useState<string>('Intra');
  const [applicantName, setApplicantName] = useState<string>('');
  const [applicantPhone, setApplicantPhone] = useState<string>('0366759631');
  const [requestedLoanAmount, setRequestedLoanAmount] = useState<number>(100000000); // 100M defaults
  const [requestedTenorMonths, setRequestedTenorMonths] = useState<number>(36);
  const [employmentType, setEmploymentType] = useState<string>('salaried_transfer'); // salaried_transfer, self_employed, business, freelance
  const [hasCollateral, setHasCollateral] = useState<boolean>(false);
  const [loanPurpose, setLoanPurpose] = useState<string>('business');

  // Multi-step animated submission wizard
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStep, setSubmitStep] = useState<number>(0); // 0: Idle, 1..4: Process, 5: Completed Receipt
  const [submittedLogs, setSubmittedLogs] = useState<string[]>([]);
  const [receiptCode, setReceiptCode] = useState<string>('');
  const [archivedApplications, setArchivedApplications] = useState<Array<{
    id: string;
    bankName: string;
    name: string;
    amount: number;
    phone: string;
    timestamp: string;
    verdict: 'APPROVED_FASTTRACK' | 'MANUAL_REVIEW' | 'REJECTED';
    verdictText: string;
  }>>([]);

  // Calculations
  const savings = Math.max(0, customIncome - customExpense);
  const savingsRate = customIncome > 0 ? (savings / customIncome) * 100 : 0;
  
  // Debt to Income Ratio (DTI) = (Total monthly debt commitments / monthly gross income)
  const totalDebtCommitments = existingDebtInst;
  const dtiRatio = customIncome > 0 ? (totalDebtCommitments / customIncome) * 100 : 0;

  // Financial Health Score calculation
  let healthScore = 100;
  
  // 1. Savings rate contribution (max 40 pts)
  let savingsScore = 0;
  if (savingsRate >= 40) savingsScore = 40;
  else if (savingsRate >= 20) savingsScore = 20 + (savingsRate - 20) * 1.0;
  else if (savingsRate > 0) savingsScore = (savingsRate / 20) * 20;
  
  // 2. Expense/Income contribution (max 30 pts)
  let expenseScore = 0;
  const expRatio = customIncome > 0 ? (customExpense / customIncome) * 100 : 100;
  if (expRatio <= 40) expenseScore = 30;
  else if (expRatio <= 70) expenseScore = 15 + ((70 - expRatio) / 30) * 15;
  else expenseScore = Math.max(0, 15 - ((expRatio - 70) / 30) * 15);

  // 3. CIC Group penalty
  let cicPenalty = 0;
  if (cicGroup === 2) cicPenalty = 15;
  else if (cicGroup >= 3) cicPenalty = 50;

  // 4. DTI penalty
  let dtiPenalty = 0;
  if (dtiRatio > 50) dtiPenalty = 30;
  else if (dtiRatio > 35) dtiPenalty = 15;

  healthScore = Math.max(0, Math.min(100, Math.round(savingsScore + expenseScore + (30 - cicPenalty) - dtiPenalty)));

  // Health Rating Level
  let rateLabel = 'Cần cải thiện khẩn cấp';
  let rateColor = 'text-rose-600 bg-rose-50 border-rose-100';
  let rateDesc = 'Cơ cấu dòng tiền mất cân bằng. Bạn cần rà soát và cắt giảm chi tiêu ngay lập tức để tích lũy an toàn.';
  
  if (healthScore >= 80) {
    rateLabel = 'Rất Khỏe mạnh (Xuất sắc)';
    rateColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
    rateDesc = 'Chỉ số tài chính tuyệt vời! Khả năng tích trữ cao và nợ thấp giúp bạn dễ dàng duyệt hồ sơ vay ưu đãi lớn.';
  } else if (healthScore >= 55) {
    rateLabel = 'Cân bằng (Khá)';
    rateColor = 'text-blue-600 bg-blue-50 border-blue-100';
    rateDesc = 'Dòng tiền tương đối tốt. Bạn đang có khoản thặng dư đều đặn, nhưng vẫn có thể tối ưu thêm mục chi lẻ.';
  } else if (healthScore >= 35) {
    rateLabel = 'Trung bình (Cảnh báo nhẹ)';
    rateColor = 'text-amber-600 bg-amber-50 border-amber-100';
    rateDesc = 'Khoản dự bám trụ mỏng, tỷ suất chi tiêu chiếm dụng lớn. Hạn chế vay thêm các khoản thấu chi mua sắm tiêu dùng.';
  }

  // "Chỉ tiêu phải đáp ứng từng ngân hàng"
  // Each bank has specific criteria
  const bankCriteria = [
    {
      bankKey: 'Intra',
      fullName: 'Hệ thống tài chính Intra',
      minIncome: 8000000,
      maxDti: 55,
      loanCapMultiplier: 15, // times of income
      allowedCICGroups: [1, 2],
    },
    {
      bankKey: 'Vietcombank',
      fullName: 'Ngân hàng TMCP Ngoại Thương Việt Nam',
      minIncome: 10000000,
      maxDti: 45,
      loanCapMultiplier: 12,
      allowedCICGroups: [1],
    },
    {
      bankKey: 'BIDV',
      fullName: 'Ngân hàng Đầu tư và Phát triển Việt Nam',
      minIncome: 9000000,
      maxDti: 50,
      loanCapMultiplier: 12,
      allowedCICGroups: [1],
    },
    {
      bankKey: 'Agribank',
      fullName: 'Ngân hàng Nông nghiệp & Phát triển Nông thôn',
      minIncome: 6000000,
      maxDti: 45,
      loanCapMultiplier: 10,
      allowedCICGroups: [1, 2],
    },
    {
      bankKey: 'VPBank',
      fullName: 'Ngân hàng TMCP Việt Nam Thịnh Vượng',
      minIncome: 7000000,
      maxDti: 60,
      loanCapMultiplier: 15,
      allowedCICGroups: [1, 2, 3],
    },
    {
      bankKey: 'MB Bank',
      fullName: 'Ngân hàng Thương mại Cổ phần Quân đội',
      minIncome: 8000000,
      maxDti: 50,
      loanCapMultiplier: 12,
      allowedCICGroups: [1, 2],
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-5xl mx-auto">
      
      {/* HEADER TITLE */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800">Cơ chế Kiểm soát & Đánh giá Sức khỏe Tài chính</h2>
            <p className="text-xs text-slate-500">Khảo sát điểm an toàn tích lũy dòng tiền và đánh giá chỉ tiêu phê duyệt vay của từng hệ thống ngân hàng liên kết.</p>
          </div>
        </div>
        <div className="px-3 py-1 bg-blue-100 text-blue-700 font-extrabold text-[10px] uppercase rounded-full tracking-wider border border-blue-200">
          Chỉ số độc quyền Intra
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* INPUT COLUMN & CONTROL */}
        <div className="lg:col-span-1 space-y-6 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Scale className="w-4 h-4 text-blue-600" />
            <h3 className="font-extrabold text-xs uppercase text-slate-700 tracking-wider">Các thông số kiểm soát</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 block uppercase">Thu nhập hàng tháng:</label>
              <div className="relative">
                <input 
                  type="number"
                  value={customIncome}
                  onChange={(e) => setCustomIncome(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-800 font-mono font-bold"
                />
                <span className="absolute right-3 top-2.5 text-[9px] font-bold text-slate-400">VND</span>
              </div>
              <p className="text-[10px] text-slate-400 italic">Được liên kết tự động từ sổ sách thu chi.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 block uppercase">Chi tiêu thực tế:</label>
              <div className="relative">
                <input 
                  type="number"
                  value={customExpense}
                  onChange={(e) => setCustomExpense(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-800 font-mono font-bold"
                />
                <span className="absolute right-3 top-2.5 text-[9px] font-bold text-slate-400">VND</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 block uppercase">Trả nợ ngân hàng khác hàng tháng (nếu có):</label>
              <div className="relative">
                <input 
                  type="number"
                  value={existingDebtInst}
                  onChange={(e) => setExistingDebtInst(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-800 font-mono font-bold"
                  placeholder="Nhập số tiền trả góp..."
                />
                <span className="absolute right-3 top-2.5 text-[9px] font-bold text-slate-400">VND</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 block uppercase">Xếp hạng nhóm tín dụng (CIC):</label>
              <select
                value={cicGroup}
                onChange={(e) => setCicGroup(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-600 text-slate-800 font-bold"
              >
                <option value={1}>Nhóm 1: Tín nợ tiêu chuẩn (Tuyệt hảo)</option>
                <option value={2}>Nhóm 2: Nợ cần chú ý (Trễ hạn dưới 30 ngày)</option>
                <option value={3}>Nhóm 3: Nợ dưới tiêu chuẩn (Cảnh báo xấu)</option>
                <option value={4}>Nhóm 4: Nợ nghi ngờ mất vốn</option>
                <option value={5}>Nhóm 5: Đã phát sinh nợ xấu quá hạn dài hạn</option>
              </select>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] text-slate-500 space-y-2 leading-relaxed">
            <div className="flex gap-1.5 font-bold text-slate-700">
              <Info className="w-4 h-4 text-blue-500 shrink-0" />
              <span>Giải thích Đánh giá khoa học:</span>
            </div>
            <p>
              Hệ thống của chúng tôi phân tích các chỉ số tương tác chính bao gồm DTI (Hệ số Nợ trên Thu nhập), Thặng dư thực tế còn lại, và Nhóm xếp hạng lịch sử phòng ngừa CIC để tự động kết xuất điểm thực tế từ 0 đến 100.
            </p>
          </div>
        </div>

        {/* HEALTH ASSESSMENT SCORE SECTION */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* VISUAL SCORE BOX */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-800">Kết quả Sức khỏe Tài chính cá nhân</h4>
                <p className="text-xs text-slate-500 mt-0.5">Dựa trên cân đối thu chi hàng tháng trong hệ thống của bạn</p>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                <span className="text-xs font-bold text-slate-700">CIC hiện tại: <strong>Nhóm {cicGroup}</strong></span>
              </div>
            </div>

            {/* PROGRESS GAUGE OR BAR */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              
              <div className="text-center md:border-r md:border-slate-200 py-2">
                <div className="inline-flex items-end justify-center">
                  <span className="text-5xl font-black text-blue-700 font-mono tracking-tight">{healthScore}</span>
                  <span className="text-xs font-bold text-slate-400 mb-1">/100</span>
                </div>
                <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-2">ĐIỂM CHỈ SỐ</div>
              </div>

              <div className="md:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-md border ${rateColor}`}>
                    {rateLabel}
                  </span>
                  <span className="text-xs font-bold text-slate-400">Tiêu chuẩn duyệt vay: {healthScore >= 55 ? 'ĐẠT' : 'CHƯA ĐẠT'}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {rateDesc}
                </p>
              </div>

            </div>

            {/* KEY METRICS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-100 flex items-start gap-3">
                <PiggyBank className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Tỷ lệ Tiết kiệm</div>
                  <div className="font-mono font-black text-sm text-emerald-700 mt-0.5">{savingsRate.toFixed(1)}%</div>
                  <div className="text-[9px] text-slate-500 mt-1">Hằng tháng tích lũy: {savings.toLocaleString('vi-VN')} ₫</div>
                </div>
              </div>

              <div className="p-4 bg-blue-50/40 rounded-2xl border border-blue-100 flex items-start gap-3">
                <Percent className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Tỷ suất Nợ DTI</div>
                  <div className="font-mono font-black text-sm text-blue-700 mt-0.5">{dtiRatio.toFixed(1)}%</div>
                  <div className="text-[9px] text-slate-500 mt-1">Chuẩn nợ tối đa an toàn: 40% - 50%</div>
                </div>
              </div>

              <div className="p-4 bg-blue-50/30 rounded-2xl border border-slate-150 flex items-start gap-3">
                <Coins className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Quỹ dự phòng an toàn</div>
                  <div className="font-mono font-black text-sm text-slate-800 mt-0.5">~{(savingsRate > 0 ? 6 : 0)} Tháng</div>
                  <div className="text-[9px] text-slate-500 mt-1">Dành cho trường hợp đột xuất bất khả kháng</div>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* CHỈ TIÊU CỦA TỪNG NGÂN HÀNG (Approval indicators of each bank) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">Bảng Đối Chiếu Chỉ Tiêu Duyệt Vốn Từ Ngân Hàng</h3>
              <p className="text-[10px] text-slate-550">Chi tiết các chỉ tiêu phê duyệt cứng mà bạn phải đáp ứng đối với từng ngân hàng liên kết.</p>
            </div>
          </div>
          <span className="hidden sm:inline-block text-[10px] font-extrabold text-[#0ea5e9] bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
            QUY CHUẨN TÀI CHÍNH LIÊN KẾT
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-[11px] font-bold text-slate-400/90 uppercase tracking-wider">
                <th className="py-3 px-2">Hệ thống Ngân hàng</th>
                <th className="py-3 px-2 text-center">Thu Nhập Tối Thiểu</th>
                <th className="py-3 px-2 text-center">Tỷ Lệ Nợ (DTI) Tối Đa</th>
                <th className="py-3 px-2 text-center">Hạn Mức Vay Gốc</th>
                <th className="py-3 px-2 text-center">Nhóm Tín Dụng CIC</th>
                <th className="py-3 px-2 text-right">Trạng Thái Hồ Sơ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-semibold">
              {bankCriteria.map((bank) => {
                const isIncomeApproved = customIncome >= bank.minIncome;
                const isDtiApproved = dtiRatio <= bank.maxDti;
                const isCICApproved = bank.allowedCICGroups.includes(cicGroup);
                const overallApproved = isIncomeApproved && isDtiApproved && isCICApproved;

                return (
                  <tr key={bank.bankKey} className="group hover:bg-slate-50/40 transition-colors">
                    <td className="py-3.5 px-2">
                      <div>
                        <div className="font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">{bank.bankKey}</div>
                        <div className="text-[10px] text-slate-400 font-normal mt-0.5">{bank.fullName}</div>
                      </div>
                    </td>
                    
                    <td className="py-3.5 px-2 text-center">
                      <div className={`font-mono text-[11px] font-bold ${isIncomeApproved ? 'text-slate-700' : 'text-rose-600'}`}>
                        {bank.minIncome.toLocaleString('vi-VN')} ₫
                      </div>
                      <div className={`text-[9px] font-normal mt-0.5 ${isIncomeApproved ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {isIncomeApproved ? '✓ Đạt yêu cầu' : '✗ Cần nâng thu nhập'}
                      </div>
                    </td>

                    <td className="py-3.5 px-2 text-center">
                      <div className={`font-mono text-[11px] font-bold ${isDtiApproved ? 'text-slate-700' : 'text-rose-600'}`}>
                        Tối đa {bank.maxDti}%
                      </div>
                      <div className={`text-[9px] font-normal mt-0.5 ${isDtiApproved ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {isDtiApproved ? `✓ Đạt (${dtiRatio.toFixed(0)}%)` : `✗ Vượt tối đa`}
                      </div>
                    </td>

                    <td className="py-3.5 px-2 text-center">
                      <div className="font-mono text-[11px] font-semibold text-slate-700">
                        {(customIncome * bank.loanCapMultiplier).toLocaleString('vi-VN')} ₫
                      </div>
                      <div className="text-[9px] text-slate-400 font-normal mt-0.5">
                        (Nhân tối đa {bank.loanCapMultiplier} lần lương)
                      </div>
                    </td>

                    <td className="py-3.5 px-2 text-center">
                      <div className={`text-[11px] font-bold ${isCICApproved ? 'text-slate-700' : 'text-rose-600'}`}>
                        Hỗ trợ Nhóm {bank.allowedCICGroups.join('-')}
                      </div>
                      <div className={`text-[9px] font-normal mt-0.5 ${isCICApproved ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {isCICApproved ? '✓ Đạt chuẩn điểm' : '✗ Vi phạm tín nợ'}
                      </div>
                    </td>

                    <td className="py-3.5 px-2 text-right">
                      {overallApproved ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[10px] px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          ĐÁP ỨNG THỪA
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-rose-50 border border-rose-100 text-rose-600 font-extrabold text-[10px] px-2.5 py-1 rounded-full">
                          <XCircle className="w-3.5 h-3.5" />
                          HỒ SƠ BỊ CHẶN
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {/* SMALL WARNING DISCLOSURE */}
        <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100 flex gap-3 text-xs leading-normal text-amber-800">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p>
            <strong>Lưu ý trách nhiệm:</strong> Các chỉ tiêu này là quy chuẩn thẩm định hồ sơ tham chiếu cơ bản tại thời điểm 2026. Lịch sử duyệt vay ngoài các chỉ số ròng trên còn cần kết xuất tài sản thế chấp bổ sung hoặc lịch sự giao lưu luân chuyển dòng tiền sao kê tại quầy giao dịch.
          </p>
        </div>
      </div>

      {/* CẦN THÊM KỸ NĂNG XÉT DUYỆT HỒ SƠ GỬI TRỰC TIẾP ĐẾN NGÂN HÀNG (Submission skills and actions) */}
      <div id="bank-direct-submission-portal" className="bg-white p-6 sm:p-8 rounded-[32px] border border-slate-200/80 shadow-xs space-y-8">
        
        {/* SECTION HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-105 shrink-0">
                <Send className="w-5 h-5" />
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                Cổng Xét duyệt & Chuyển tiếp Hồ sơ Trực tiếp Ngân hàng Đối tác
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Đóng gói hồ sơ tài chính cá nhân, khởi chạy thuật toán thẩm định chuyên sâu và phát trực tiếp dữ liệu sang hệ thống phê duyệt nợ của ngân hàng liên kết.
            </p>
          </div>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] uppercase font-mono tracking-widest font-black px-3 py-1 rounded-full border border-emerald-200 shrink-0 select-none">
            Intra Direct Transmit API
          </span>
        </div>

        {/* INTERACTIVE COMPONENT LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* FORM WORKFLOW (COL 7) */}
          <div className="lg:col-span-12 xl:col-span-7 space-y-6">
            <h4 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-500" />
              Điền tờ khai phê duyệt trực tuyến (E-Form Application)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 block uppercase">Họ và tên khách hàng:</label>
                <input 
                  type="text"
                  placeholder="Nhập họ và tên đầy đủ..."
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl py-2 px-3.5 text-xs font-bold focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all text-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 block uppercase">Số điện thoại liên hệ:</label>
                <input 
                  type="text"
                  placeholder="Nhập số điện thoại..."
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl py-2 px-3.5 text-xs font-mono font-bold focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all text-slate-800"
                />
              </div>

            </div>

            {/* QUICK BANK SELECT TILES */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 block uppercase">Ngân hàng thụ hưởng mục tiêu:</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {bankCriteria.map((bank) => {
                  const isSelect = selectedBankKey === bank.bankKey;
                  return (
                    <button
                      key={bank.bankKey}
                      type="button"
                      onClick={() => setSelectedBankKey(bank.bankKey)}
                      className={`text-left p-3 rounded-2xl border transition-all relative cursor-pointer ${
                        isSelect 
                          ? 'bg-blue-50/50 border-blue-500 text-slate-950 ring-1 ring-blue-500/30 font-bold' 
                          : 'bg-white border-slate-200 hover:border-slate-350 text-slate-700'
                      }`}
                    >
                      <div className="font-extrabold text-xs">{bank.bankKey}</div>
                      <div className="text-[9px] text-slate-400 font-normal leading-tight mt-1 line-clamp-1">{bank.fullName}</div>
                      {isSelect && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-600"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 block uppercase">Khoản vay mong muốn (VND):</label>
                <div className="relative">
                  <input 
                    type="number"
                    step="10000000"
                    value={requestedLoanAmount}
                    onChange={(e) => setRequestedLoanAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-blue-600 font-mono font-bold text-slate-800"
                  />
                  <span className="absolute right-3 top-2.5 text-[9px] font-bold text-slate-400">VND</span>
                </div>
                {/* QUICK BUTTONS */}
                <div className="flex gap-1.5 mt-1.5 flex-wrap">
                  {[50000000, 100000000, 300000000, 500000000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setRequestedLoanAmount(amt)}
                      className="text-[9px] font-bold px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors cursor-pointer"
                    >
                      {(amt / 1000000).toLocaleString('vi-VN')} triệu
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 block uppercase">Thời hạn trả góp phù hợp:</label>
                <select
                  value={requestedTenorMonths}
                  onChange={(e) => setRequestedTenorMonths(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  <option value={12}>12 tháng (1 năm)</option>
                  <option value={24}>24 tháng (2 năm)</option>
                  <option value={36}>36 tháng (3 năm)</option>
                  <option value={48}>48 tháng (4 năm)</option>
                  <option value={60}>60 tháng (5 năm)</option>
                </select>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 block uppercase">Hình thức lao động:</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  <option value="salaried_transfer">Nhận lương Chuyển khoản ngân hàng</option>
                  <option value="salaried_cash">Nhận lương Tiền mặt thủ công</option>
                  <option value="business">Chủ doanh nghiệp / Hộ kinh doanh</option>
                  <option value="freelance">Lao động tự do / Freelancer</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 block uppercase">Mục đích vay vốn chính chủ:</label>
                <select
                  value={loanPurpose}
                  onChange={(e) => setLoanPurpose(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  <option value="business">Kinh doanh bổ sung vốn / Mở cửa hàng</option>
                  <option value="housing">Mua nhà đất / Sửa chữa tài sản</option>
                  <option value="car">Mua ô tô / Phương tiện di chuyển</option>
                  <option value="consumer">Tiêu dùng thiết yếu / Du học sức khỏe</option>
                </select>
              </div>

            </div>

            {/* CHECKBOXES & DISCLOSURES */}
            <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <input 
                id="collateral-check"
                type="checkbox"
                checked={hasCollateral}
                onChange={(e) => setHasCollateral(e.target.checked)}
                className="w-4.5 h-4.5 rounded text-blue-605 cursor-pointer focus:ring-0"
              />
              <label htmlFor="collateral-check" className="text-xs cursor-pointer text-slate-700 leading-normal font-semibold select-none">
                Tôi sở hữu thêm tài sản thế chấp hỗ trợ (giúp đảm bảo tỷ lệ duyệt nhanh đến 95%, ví dụ: Bất động sản, Ô tô, Thẻ tiết kiệm số).
              </label>
            </div>

            {/* SIMULATION ACTION BUTTON */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!applicantName.trim()) {
                    alert('Vui lòng điền thông tin Họ và tên để tiếp tục xét duyệt!');
                    return;
                  }
                  if (!applicantPhone.trim()) {
                    alert('Vui lòng cung cấp số điện thoại liên lạc của bạn để đối chiếu!');
                    return;
                  }
                  
                  // Start step-by-step dispatch workflow simulation
                  setIsSubmitting(true);
                  setSubmitStep(1);
                  setSubmittedLogs(['[SYSTEM] Khởi động động cơ phân tích tín dụng tự động...']);
                  
                  // Stage 1 log
                  setTimeout(() => {
                    setSubmitStep(2);
                    setSubmittedLogs(p => [...p, '[INFO] Trích xuất chỉ số Sức khỏe Tài chính: Thu nhập ròng ' + customIncome.toLocaleString('vi-VN') + ' VND | Tỷ số nợ thực tế DTI: ' + dtiRatio.toFixed(1) + '%']);
                  }, 800);

                  // Stage 2 log
                  setTimeout(() => {
                    setSubmitStep(3);
                    setSubmittedLogs(p => [...p, '[DIAGNOSTIC] Kiểm tra chuẩn điểm CIC... Phát hiện khách hàng thuộc Nhóm xếp hạng ' + cicGroup + '.']);
                  }, 1600);

                  // Stage 3 log
                  setTimeout(() => {
                    setSubmitStep(4);
                    setSubmittedLogs(p => [...p, '[TRANSMISSION] Đồng bộ hóa hồ sơm mã hóa SHA-256. Đang phát truyền sóng trực tiếp tải packet lên cổng ' + selectedBankKey + ' API Endpoint...']);
                  }, 2400);

                  // Stage 4 finalized
                  setTimeout(() => {
                    setSubmitStep(5);
                    const code = 'APS-' + Math.floor(100000 + Math.random() * 900000);
                    setReceiptCode(code);
                    
                    const bankCriteriaObj = bankCriteria.find(b => b.bankKey === selectedBankKey);
                    const isIncomeApproved = customIncome >= (bankCriteriaObj?.minIncome || 0);
                    const isDtiApproved = dtiRatio <= (bankCriteriaObj?.maxDti || 0);
                    const isCICApproved = bankCriteriaObj?.allowedCICGroups.includes(cicGroup) || false;
                    const approved = isIncomeApproved && isDtiApproved && isCICApproved;

                    const finalVerdict = approved 
                      ? 'APPROVED_FASTTRACK' 
                      : (cicGroup <= 3 ? 'MANUAL_REVIEW' : 'REJECTED');
                    
                    const finalVerdictText = approved
                      ? 'Phê duyệt nhanh (Fast-Track) - Hợp lệ 100%'
                      : (cicGroup <= 3 ? 'Đang chuyển kiểm tra thủ công (Manual Review)' : 'Từ chối (Nợ xấu CIC cao)');

                    setSubmittedLogs(p => [...p, '[COMPLETED] Tải dữ liệu hồ sơ lên ngân hàng thụ hưởng thành công! Mã kiểm tra: ' + code]);
                    
                    // Add to lists
                    setArchivedApplications(prev => [
                      {
                        id: code,
                        bankName: selectedBankKey,
                        name: applicantName,
                        amount: requestedLoanAmount,
                        phone: applicantPhone,
                        timestamp: new Date().toLocaleString('vi-VN'),
                        verdict: finalVerdict,
                        verdictText: finalVerdictText
                      },
                      ...prev
                    ]);
                  }, 3400);

                }}
                disabled={isSubmitting && submitStep < 5}
                className="w-full py-3.5 bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting && submitStep < 5 ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"></span>
                    Đang đồng bộ & Truyền nén hồ sơ ({submitStep}/4)...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 shrink-0 animate-pulse" />
                    Kích Hoạt Xét Duyệt & Gửi Trực Tiếp
                  </>
                )}
              </button>
            </div>

          </div>

          {/* DYNAMIC ANALYSIS SUMMARY & PRE-VICTION DISPLAY (COL 5) */}
          <div className="lg:col-span-12 xl:col-span-5 lg:border-l lg:border-slate-100 lg:pl-8 space-y-6">
            
            {/* REAL-TIME PREDICTIVE ASSESSMENT ENGINE */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-150 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 select-none">
                  Trí tuệ phân tích tự động
                </span>
                <span className="flex items-center gap-1 text-[10px] text-blue-600 font-extrabold bg-blue-50 px-2 py-0.5 rounded border border-blue-105">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></span>
                  Báo cáo trực tiếp
                </span>
              </div>

              <div>
                <h4 className="font-extrabold text-sm text-slate-950">
                  Dự báo Phê duyệt tại {selectedBankKey}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Hệ thống phân tích các chỉ tiêu thu chi ròng của bạn so với yêu cầu riêng biệt của {selectedBankKey}
                </p>
              </div>

              {/* ESTIMATES BASED ON CURRENT PARAMETERS vs SELECTED BANK */}
              {(() => {
                const bObj = bankCriteria.find(b => b.bankKey === selectedBankKey);
                if (!bObj) return null;

                const passIncome = customIncome >= bObj.minIncome;
                const passDti = dtiRatio <= bObj.maxDti;
                const passCIC = bObj.allowedCICGroups.includes(cicGroup);
                const allPass = passIncome && passDti && passCIC;

                // Max loan calculation rule
                let estimatedMaxLoan = customIncome * bObj.loanCapMultiplier;
                if (hasCollateral) estimatedMaxLoan = estimatedMaxLoan * 1.5; // collateral multiplier

                return (
                  <div className="space-y-3 pt-1">
                    {/* Status badge */}
                    <div className="flex items-center gap-2">
                      {allPass ? (
                        <div className="flex-1 bg-emerald-50 text-emerald-800 text-[11px] font-black p-3 rounded-xl border border-emerald-100 flex items-start gap-1.5 shadow-2xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="uppercase tracking-wide text-[10px] font-black">FAST-TRACK KHẢ DỤNG</p>
                            <p className="text-[9px] font-normal text-slate-500 mt-0.5 leading-normal">
                              Chỉ số tài chính của bạn hoàn toàn vượt ngưỡng thẩm định cứng. Có thể kích hoạt truyền gửi ngay lập tức.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 bg-amber-50 text-amber-800 text-[11px] font-black p-3 rounded-xl border border-amber-100 flex items-start gap-1.5 shadow-2xs">
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="uppercase tracking-wide text-[10px] font-black">CẦN PHÊ DUYỆT THỦ CÔNG</p>
                            <p className="text-[9px] font-normal text-slate-500 mt-0.5 leading-normal">
                              Hồ sơ ghi nhận một số điểm cảnh báo nhẹ (CIC hoặc DTI). Hệ thống sẽ chuyển hồ sơ sang chế độ Nhân viên duyệt tay.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Breakdown gauges */}
                    <div className="space-y-2 text-xs">
                      
                      <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-100">
                        <span className="text-slate-500 font-medium">Lương & Thu nhập:</span>
                        <div className="flex items-center gap-1 font-mono">
                          <span className="font-bold text-slate-800">{customIncome.toLocaleString('vi-VN')} ₫</span>
                          <span className="text-[10px] text-slate-400">/ cần {bObj.minIncome.toLocaleString('vi-VN')} ₫</span>
                          {passIncome ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-1 shrink-0" /> : <XCircle className="w-3.5 h-3.5 text-rose-500 ml-1 shrink-0" />}
                        </div>
                      </div>

                      <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-100">
                        <span className="text-slate-500 font-medium">Hệ số nợ thực tế DTI:</span>
                        <div className="flex items-center gap-1 font-mono">
                          <span className="font-bold text-slate-800">{dtiRatio.toFixed(1)}%</span>
                          <span className="text-[10px] text-slate-400">/ tối đa {bObj.maxDti}%</span>
                          {passDti ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-1 shrink-0" /> : <XCircle className="w-3.5 h-3.5 text-rose-500 ml-1 shrink-0" />}
                        </div>
                      </div>

                      <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-100">
                        <span className="text-slate-500 font-medium">Nhóm CIC chấp thuận:</span>
                        <div className="flex items-center gap-1 font-mono">
                          <span className="font-bold text-slate-805">Nhóm {cicGroup}</span>
                          <span className="text-[10px] text-slate-400">/ Hỗ trợ: {bObj.allowedCICGroups.join('-')}</span>
                          {passCIC ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-1 shrink-0" /> : <XCircle className="w-3.5 h-3.5 text-rose-500 ml-1 shrink-0" />}
                        </div>
                      </div>

                      <div className="flex justify-between items-center bg-blue-50/40 p-2.5 rounded-xl border border-blue-105 mt-2">
                        <span className="text-blue-800 font-extrabold text-[11px] block uppercase">Ước tính tối đa hạn mức vay:</span>
                        <span className="font-mono font-black text-blue-700 text-sm">
                          {estimatedMaxLoan.toLocaleString('vi-VN')} ₫
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 italic leading-snug mt-1.5">
                      * Intra API giúp kết xuất sao kê, bảo chứng tính xác thực và nâng tỷ lệ giải ngân trung bình thêm 2.5 lần đối với hồ sơ trực tuyến.
                    </div>
                  </div>
                );
              })()}

            </div>

            {/* LIVE CONSOLE DIAGNOSTICS DURING SUBMISSION */}
            {isSubmitting && (
              <div className="bg-slate-900 text-slate-350 p-4 rounded-2xl border border-slate-800 font-mono text-[10px] space-y-2 leading-normal shadow-md animate-in fade-in duration-200">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
                    MÁY THẤM ĐỊNH TRỰC TIẾP API
                  </span>
                  <span>ONLINE v1.0.9</span>
                </div>
                <div className="space-y-1 my-1 max-h-36 overflow-y-auto select-all text-slate-300">
                  {submittedLogs.map((log, idx) => (
                    <div key={idx} className="pt-1 select-text">
                      <span className="text-emerald-500 font-bold mr-1">&gt;</span>
                      {log}
                    </div>
                  ))}
                </div>
                {submitStep < 5 && (
                  <div className="flex items-center gap-2 pt-1 font-mono text-[9px] text-slate-500 italic font-medium">
                    <span className="w-3 h-3 border border-slate-700 border-t-emerald-500 rounded-full animate-spin shrink-0"></span>
                    Khớp nối kênh bảo mật song song...
                  </div>
                )}
              </div>
            )}

            {/* SUBMISSION VERDICT CERTIFICATE (Step 5 completed state) */}
            {submitStep === 5 && (
              <div className="bg-white p-5 rounded-2xl border-2 border-emerald-500 shadow-sm space-y-4 animate-in slide-in-from-bottom duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-[11px] font-black text-emerald-700 uppercase">
                      HỒ SƠ ĐÃ GỬI PHÊ DUYỆT THÀNH CÔNG
                    </span>
                  </div>
                  <button 
                    onClick={() => {
                      setIsSubmitting(false);
                      setSubmitStep(0);
                    }}
                    className="text-xs text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                  >
                    Đóng [X]
                  </button>
                </div>

                <div className="border-b border-slate-100 pb-3">
                  <h4 className="text-[11px] text-slate-400 font-bold uppercase">Mã Hồ Sơ Thụ Hưởng (Ref Code):</h4>
                  <div className="font-mono text-base font-black text-slate-900 mt-0.5 tracking-wider">
                    {receiptCode}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-medium">Chuyển phát trực tiếp đến:</span>
                    <span className="font-extrabold text-blue-600">{selectedBankKey} Partner Hub</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-medium">Họ tên chủ hồ sơ:</span>
                    <span className="font-bold text-slate-800 uppercase">{applicantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-medium">SĐT liên hệ thẩm định:</span>
                    <span className="font-mono font-bold text-slate-800">{applicantPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-medium">Khoản vay yêu cầu:</span>
                    <span className="font-mono font-bold text-slate-805">{requestedLoanAmount.toLocaleString('vi-VN')} ₫</span>
                  </div>
                </div>

                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-[10px] text-slate-600 leading-relaxed font-semibold">
                  Tệp hồ sơ nợ mã hóa của quý khách đã liên kết thẳng sang trung tâm phê duyệt tự động của {selectedBankKey}. Chi nhánh liên kết gần nhất sẽ liên hệ cuộc gọi trực tiếp qua hotline cá nhân <strong>{applicantPhone}</strong> trong vòng 1-2 tiếng.
                </div>
              </div>
            )}

          </div>

        </div>

        {/* RECENT RECORDS LOG */}
        {archivedApplications.length > 0 && (
          <div className="pt-6 border-t border-slate-100 space-y-3.5">
            <h4 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <ClipboardList className="w-4.5 h-4.5 text-blue-600 shrink-0" />
              Lịch sử các phiên Gửi hồ sơ Phê duyệt & Chuyển tiếp
            </h4>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left font-semibold text-xs text-slate-700">
                <thead className="bg-slate-50/80 font-bold text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3.5 border-b border-slate-200">Mã hồ sơ</th>
                    <th className="py-2.5 px-3 border-b border-slate-200">Ngân hàng đích</th>
                    <th className="py-2.5 px-3 border-b border-slate-200">Chủ đăng ký</th>
                    <th className="py-2.5 px-3 text-right border-b border-slate-200">Nhu cầu vay vốn</th>
                    <th className="py-2.5 px-3 text-center border-b border-slate-200">Thời điểm gửi</th>
                    <th className="py-2.5 px-3.5 text-right border-b border-slate-200">Phán quyết ban đầu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {archivedApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/30">
                      <td className="py-3.5 px-3.5 font-mono font-bold text-slate-900">{app.id}</td>
                      <td className="py-3.5 px-3">
                        <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-md text-[10px] border border-blue-105">
                          {app.bankName}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold uppercase text-slate-800">{app.name}</td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-800 font-bold">
                        {app.amount.toLocaleString('vi-VN')} ₫
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono text-[10px] text-slate-500">
                        {app.timestamp}
                      </td>
                      <td className="py-3.5 px-3.5 text-right">
                        {app.verdict === 'APPROVED_FASTTRACK' ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-100">
                            ✓ PHÊ DUYỆT NHANH (FAST)
                          </span>
                        ) : app.verdict === 'MANUAL_REVIEW' ? (
                          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-amber-100 animate-pulse font-bold">
                            ⟳ THẨM ĐỊNH THỦ CÔNG
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-rose-100">
                            ✗ LOẠI HỒ SƠ (CIC XẤU)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
