/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Menu, 
  X, 
  User, 
  LogOut, 
  Activity,
  CreditCard,
  PiggyBank,
  TrendingUp,
  ShieldAlert,
  Laptop,
  Sparkles,
  Heart
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  onChangeTab: (tab: string) => void;
  onOpenAuth: (type: 'login' | 'register') => void;
  userEmail: string | null;
  onLogout: () => void;
}

export default function Header({ 
  currentTab, 
  onChangeTab, 
  onOpenAuth, 
  userEmail, 
  onLogout 
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabClick = (tab: string) => {
    onChangeTab(tab);
    setMobileMenuOpen(false);
  };

  const navItems = [
    { id: 'chi_tieu', label: 'Chi tiêu', icon: Activity },
    { id: 'tiet_kiem', label: 'Tiết kiệm', icon: PiggyBank },
    { id: 'vay', label: 'Vay', icon: CreditCard },
    { id: 'suc_khoe', label: 'Sức khỏe tài chính', icon: Heart },
    { id: 'ebanking', label: 'Ngân hàng trực tuyến', icon: Laptop },
    { id: 'uu_dai', label: 'Ưu đãi', icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* INTRA SIGNATURE LOGO & ICON */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group"
            onClick={() => handleTabClick('home')}
          >
            <div className="flex items-center font-black tracking-tight text-xl sm:text-2xl font-sans">
              <span className="text-[#0ea5e9]">INTRA</span>
            </div>
          </div>

          {/* DESKTOP NAV IN WHITE & TRUST BLUE */}
          <nav className="hidden xl:flex items-center gap-6 2xl:gap-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center gap-1.5 font-semibold text-sm transition-all duration-200 cursor-pointer py-2 px-1 relative ${
                    isActive 
                      ? 'text-blue-600 font-bold' 
                      : 'text-slate-600 hover:text-blue-600'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-450'}`} />
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* MIDDLE NAV FOR MEDIUM BREAKPOINTS (md to xl) */}
          <nav className="hidden md:flex xl:hidden items-center gap-4">
            {navItems.slice(0, 5).map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`font-semibold text-sm transition-all duration-200 cursor-pointer ${
                    isActive 
                      ? 'text-blue-600 font-bold border-b-2 border-blue-600 pb-1' 
                      : 'text-slate-600 hover:text-blue-600'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            
            <button 
              onClick={() => handleTabClick('ebanking')}
              className={`font-semibold text-sm transition-all duration-200 cursor-pointer ${
                currentTab === 'ebanking' || currentTab === 'uu_dai'
                  ? 'text-blue-600 font-bold' 
                  : 'text-slate-600 hover:text-blue-600'
              }`}
            >
              Xem thêm...
            </button>
          </nav>

          {/* AUTHENTICATION ACTION BUTTONS */}
          <div className="hidden md:flex items-center gap-3">
            {userEmail ? (
              <div className="flex items-center gap-2.5 bg-slate-100 border border-slate-200/80 py-1.5 px-3.5 rounded-full">
                <div className="w-5.5 h-5.5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                  <User className="w-3 h-3" />
                </div>
                <span className="text-xs text-slate-700 font-semibold max-w-[100px] truncate">{userEmail}</span>
                <button 
                  onClick={onLogout} 
                  title="Đăng xuất"
                  className="p-1 rounded-full hover:bg-slate-200 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => onOpenAuth('login')}
                  className="text-slate-600 font-semibold text-sm py-2 px-3.5 hover:text-blue-600 cursor-pointer"
                >
                  Đăng nhập
                </button>
                <button 
                  onClick={() => onOpenAuth('register')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-2 px-4.5 rounded-full shadow-sm shadow-blue-500/10 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>

          {/* MOBILE MENU TOGGLE */}
          <div className="md:hidden flex items-center gap-3">
            {userEmail && (
              <div className="bg-slate-150 border border-slate-200 p-1 rounded-full flex items-center justify-center text-slate-800 h-7 w-7">
                <User className="w-3.5 h-3.5 text-blue-600" />
              </div>
            )}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer border border-slate-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* MOBILE MENU DROP */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white py-4 px-4 flex flex-col gap-3.5 shadow-xl z-50">
          <button 
            onClick={() => handleTabClick('home')}
            className={`text-left font-bold text-sm p-2 rounded-lg ${
              currentTab === 'home' ? 'bg-blue-50 text-blue-600' : 'text-slate-700'
            }`}
          >
            Trang chủ
          </button>
          <hr className="border-slate-100" />
          <div className="px-2 text-[10px] font-bold text-blue-600 uppercase tracking-widest font-sans">
            Dịch vụ tài chính Intra
          </div>
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`flex items-center gap-2.5 text-left font-semibold text-sm p-2 rounded-lg ${
                  isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                {item.label}
              </button>
            );
          })}

          <hr className="border-slate-100" />

          {userEmail ? (
            <div className="flex flex-col gap-2 p-2 bg-slate-50 rounded-xl">
              <span className="text-xs text-slate-500 font-medium px-1">Tài khoản: {userEmail}</span>
              <button 
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-semibold text-sm border border-red-200/50 text-center cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-2">
              <button 
                onClick={() => { onOpenAuth('login'); setMobileMenuOpen(false); }}
                className="py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-semibold text-xs text-center cursor-pointer border border-slate-200 transition-all"
              >
                Đăng nhập
              </button>
              <button 
                onClick={() => { onOpenAuth('register'); setMobileMenuOpen(false); }}
                className="py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs text-center cursor-pointer transition-all duration-150"
              >
                Đăng ký
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
