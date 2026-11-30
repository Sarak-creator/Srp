'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Loader2,
  Sparkles,
  ShoppingBag,
  Truck,
  Droplets,
  CheckCircle2,
} from 'lucide-react';
import { AuthService } from '@/lib/auth-service';
import { SrpLogo } from '@/components/common/SrpLogo';
import { UserAccount, UserRole } from '@/types/water-factory';

interface LoginPageProps {
  onSuccess?: (user: UserAccount) => void;
  redirectTo?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, redirectTo = '/' }) => {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    if (!username.trim()) {
      setErrorMessage('សូមបញ្ចូលឈ្មោះគណនី (Please enter username)');
      return;
    }
    if (!password.trim()) {
      setErrorMessage('សូមបញ្ចូលពាក្យសម្ងាត់ (Please enter password)');
      return;
    }

    setIsLoading(true);
    try {
      const result = await AuthService.login(username, password);
      if (result.success && result.user) {
        setSuccessNotice(`សូមស្វាគមន៍ ${result.user.fullName}!`);
        if (onSuccess) {
          onSuccess(result.user);
        } else {
          setTimeout(() => {
            router.push(redirectTo);
          }, 350);
        }
      } else {
        setErrorMessage(result.error || 'ការចូលប្រើប្រាស់មិនជោគជ័យទេ (Login failed)');
      }
    } catch (err: any) {
      console.error('Login submit error:', err);
      setErrorMessage('មានបញ្ហាក្នុងការផ្ទៀងផ្ទាត់គណនី សូមព្យាយាមម្តងទៀត');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickRoleLogin = async (role: UserRole, defaultUsername: string) => {
    setUsername(defaultUsername);
    setPassword('admin123');
    setErrorMessage('');
    setIsLoading(true);

    try {
      const result = await AuthService.quickLoginByRole(role);
      if (result.success && result.user) {
        setSuccessNotice(`បានចូលប្រើដោយជោគជ័យ: ${result.user.fullName}`);
        if (onSuccess) {
          onSuccess(result.user);
        } else {
          setTimeout(() => {
            router.push(redirectTo);
          }, 350);
        }
      } else {
        setErrorMessage(result.error || 'ការចូលប្រើប្រាស់មិនជោគជ័យទេ');
      }
    } catch (err: any) {
      setErrorMessage('មានបញ្ហាក្នុងការចូលប្រើប្រាស់គណនីរហ័ស');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden select-none">
      {/* Background Ambient Glow Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-cyan-600/15 via-blue-600/10 to-transparent blur-3xl pointer-events-none -z-0" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Top Header / Brand */}
      <header className="p-4 sm:p-6 flex items-center justify-between z-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <SrpLogo size={38} showText={false} />
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white tracking-wide">
              សហគ្រាសផលិតទឹកបរិសុទ្ធ អេស អរ ភី
            </h1>
            <p className="text-[11px] text-cyan-400 font-medium">
              SRP Pure Water Factory • ERP & POS System
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-400">
          <Droplets className="w-3.5 h-3.5 text-cyan-400" />
          <span>v1.0 Production Edition</span>
        </div>
      </header>

      {/* Main Content Card Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-cyan-950/40 relative">
            {/* Top Badge & Title */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 mb-3 shadow-inner shadow-cyan-500/20">
                <SrpLogo size={36} showText={false} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                ចូលប្រើប្រាស់ប្រព័ន្ធ
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                បញ្ចូលគណនីរបស់អ្នកដើម្បីគ្រប់គ្រងការលក់ និងទិន្នន័យ
              </p>
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs animate-shake">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Success Message Box */}
            {successNotice && (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-2.5 text-emerald-300 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{successNotice}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Username Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  ឈ្មោះគណនី (Username / Phone)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ឧ. admin ឬ cashier1"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                    autoComplete="username"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    ពាក្យសម្ងាត់ (Password)
                  </label>
                  <span className="text-[11px] text-cyan-400/80 font-medium">
                    (លំនាំដើម: admin123)
                  </span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                    autoComplete="current-password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-200">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>ចងចាំការចូលប្រើ (Remember me)</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:via-blue-500 hover:to-indigo-500 shadow-lg shadow-cyan-600/30 transition transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>កំពុងចូលប្រើប្រព័ន្ធ...</span>
                  </>
                ) : (
                  <>
                    <span>ចូលប្រើប្រាស់ (Sign In)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Login Role Switcher */}
            <div className="mt-6 pt-5 border-t border-slate-800">
              <div className="flex items-center gap-1.5 mb-3 text-[11px] font-semibold text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>ចូលគណនីរហ័ស (Quick Demo Accounts)</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* Admin Quick Login */}
                <button
                  type="button"
                  onClick={() => handleQuickRoleLogin('admin', 'admin')}
                  disabled={isLoading}
                  className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/50 hover:bg-cyan-950/20 transition text-left group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between mb-1">
                    <ShieldCheck className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
                    <span className="text-[9px] uppercase font-bold px-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                      Admin
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-white leading-tight truncate">អ្នកគ្រប់គ្រង</p>
                  <p className="text-[9px] text-slate-500 truncate mt-0.5">@admin</p>
                </button>

                {/* Cashier Quick Login */}
                <button
                  type="button"
                  onClick={() => handleQuickRoleLogin('cashier', 'cashier1')}
                  disabled={isLoading}
                  className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-blue-500/50 hover:bg-blue-950/20 transition text-left group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between mb-1">
                    <ShoppingBag className="w-4 h-4 text-blue-400 group-hover:scale-110 transition" />
                    <span className="text-[9px] uppercase font-bold px-1 rounded bg-blue-950 text-blue-400 border border-blue-800/40">
                      POS
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-white leading-tight truncate">អ្នកគិតលុយ</p>
                  <p className="text-[9px] text-slate-500 truncate mt-0.5">@cashier1</p>
                </button>

                {/* Driver Quick Login */}
                <button
                  type="button"
                  onClick={() => handleQuickRoleLogin('driver', 'driver1')}
                  disabled={isLoading}
                  className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/20 transition text-left group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Truck className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition" />
                    <span className="text-[9px] uppercase font-bold px-1 rounded bg-indigo-950 text-indigo-400 border border-indigo-800/40">
                      Driver
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-white leading-tight truncate">អ្នកដឹកជញ្ជូន</p>
                  <p className="text-[9px] text-slate-500 truncate mt-0.5">@driver1</p>
                </button>
              </div>
            </div>
          </div>

          {/* Security Note at bottom */}
          <div className="mt-4 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>ប្រព័ន្ធការពារសុវត្ថិភាព និងភ្ជាប់ជាមួយ Supabase Cloud Database</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-500 z-10">
        <p>© 2026 {`សហគ្រាសផលិតទឹកបរិសុទ្ធ អេស អរ ភី (SRP Pure Water Factory)`}. All rights reserved.</p>
      </footer>
    </div>
  );
};
