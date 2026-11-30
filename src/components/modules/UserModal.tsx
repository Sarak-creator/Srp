'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Shield,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserPlus,
  Edit2,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { UserAccount, UserRole } from '@/types/water-factory';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToEdit?: UserAccount | null;
  onSave: (userData: {
    id?: string;
    username: string;
    fullName: string;
    role: UserRole;
    phoneNumber: string;
    password?: string;
    isActive: boolean;
  }) => Promise<boolean>;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  userToEdit,
  onSave,
}) => {
  const isEditing = Boolean(userToEdit?.id);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('cashier');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Reset or fill form on open/edit
  useEffect(() => {
    if (isOpen) {
      if (userToEdit) {
        setFullName(userToEdit.fullName || '');
        setUsername(userToEdit.username || '');
        setRole(userToEdit.role || 'cashier');
        setPhoneNumber(userToEdit.phoneNumber || '');
        setPassword('');
        setIsActive(userToEdit.isActive ?? true);
      } else {
        setFullName('');
        setUsername('');
        setRole('cashier');
        setPhoneNumber('');
        setPassword('');
        setIsActive(true);
      }
      setErrorMsg('');
      setShowPassword(false);
    }
  }, [isOpen, userToEdit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('សូមបញ្ចូលឈ្មោះពេញរបស់បុគ្គលិក (Full name required)');
      return;
    }
    if (!username.trim()) {
      setErrorMsg('សូមបញ្ចូលឈ្មោះគណនី Username (Username required)');
      return;
    }

    if (!isEditing && !password.trim()) {
      setErrorMsg('សូមកំណត់ពាក្យសម្ងាត់សម្រាប់គណនីថ្មី (Password required)');
      return;
    }

    if (password.trim() && password.trim().length < 4) {
      setErrorMsg('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៤ តួអក្សរ (Password must be at least 4 characters)');
      return;
    }

    setIsLoading(true);
    try {
      const success = await onSave({
        id: userToEdit?.id,
        fullName: fullName.trim(),
        username: username.trim().toLowerCase(),
        role,
        phoneNumber: phoneNumber.trim(),
        password: password.trim() ? password.trim() : undefined,
        isActive,
      });

      if (success) {
        onClose();
      } else {
        setErrorMsg('មិនអាចរក្សាទុកគណនីបានទេ សូមពិនិត្យឈ្មោះគណនី (Failed to save user)');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'មានបញ្ហាក្នុងការរក្សាទុកគណនី');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              {isEditing ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {isEditing ? 'កែប្រែគណនីអ្នកប្រើប្រាស់' : 'បង្កើតគណនីអ្នកប្រើប្រាស់ថ្មី'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isEditing ? 'Update User Account' : 'Add New User Account'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="flex-1 leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {/* Full Name & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                ឈ្មោះពេញ (Full Name) <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="ឧ. សុខ សាន (Sok San)"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                ឈ្មោះគណនី (Username) <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                placeholder="ឧ. cashier2"
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
                required
              />
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              តួនាទីក្នុងប្រព័ន្ធ (System Role) <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {/* Admin Card */}
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                  role === 'admin'
                    ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-500/10'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  {role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">អ្នកគ្រប់គ្រង</p>
                  <p className="text-[10px] text-cyan-400/90 font-mono">Admin</p>
                </div>
              </button>

              {/* Cashier Card */}
              <button
                type="button"
                onClick={() => setRole('cashier')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                  role === 'cashier'
                    ? 'bg-blue-950/40 border-blue-500 shadow-md shadow-blue-500/10'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <ShoppingCart className="w-4 h-4 text-blue-400" />
                  {role === 'cashier' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">អ្នកគិតលុយ</p>
                  <p className="text-[10px] text-blue-400/90 font-mono">Cashier (POS)</p>
                </div>
              </button>

              {/* Driver Card */}
              <button
                type="button"
                onClick={() => setRole('driver')}
                className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                  role === 'driver'
                    ? 'bg-indigo-950/40 border-indigo-500 shadow-md shadow-indigo-500/10'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Truck className="w-4 h-4 text-indigo-400" />
                  {role === 'driver' && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">អ្នកដឹកជញ្ជូន</p>
                  <p className="text-[10px] text-indigo-400/90 font-mono">Driver</p>
                </div>
              </button>
            </div>
          </div>

          {/* Phone Number & Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                លេខទូរស័ព្ទ (Phone Number)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="012 345 678"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  ពាក្យសម្ងាត់ (Password) {isEditing ? '(បើចង់ប្តូរ)' : <span className="text-rose-400">*</span>}
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEditing ? 'ទុកទទេបើមិនប្តូរពាក្យសម្ងាត់' : 'យ៉ាងហោចណាស់ ៤ តួ'}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Active Status Switch */}
          <div className="pt-2 flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div>
              <p className="text-xs font-semibold text-white">ស្ថានភាពគណនី (Account Status)</p>
              <p className="text-[10px] text-slate-400">អនុញ្ញាតឱ្យចូលប្រើប្រាស់ប្រព័ន្ធ ERP & POS</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
            >
              បោះបង់ (Cancel)
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-blue-500 shadow-md shadow-cyan-600/20 transition flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>កំពុងរក្សាទុក...</span>
                </>
              ) : (
                <span>{isEditing ? 'កែប្រែទិន្នន័យ (Update)' : 'បង្កើតគណនី (Create)'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
