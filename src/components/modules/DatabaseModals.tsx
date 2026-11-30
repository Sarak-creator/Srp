'use client';

import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Upload,
  Download,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  FileText,
  Boxes,
  Users,
  ShoppingCart,
  DollarSign,
} from 'lucide-react';
import { BackupPayload } from '@/lib/database-service';

// ========================================================
// 1. RESET ALL DATA CONFIRMATION MODAL
// ========================================================
interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => Promise<boolean>;
}

export const ResetConfirmationModal: React.FC<ResetModalProps> = ({
  isOpen,
  onClose,
  onConfirmReset,
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (confirmText.trim().toUpperCase() !== 'RESET') {
      setErrorMsg('សូមវាយពាក្យ RESET ឱ្យបានត្រឹមត្រូវដើម្បីបញ្ជាក់');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    try {
      const ok = await onConfirmReset();
      if (ok) {
        onClose();
      } else {
        setErrorMsg('មានបញ្ហាក្នុងការកំណត់ទិន្នន័យឡើងវិញ');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'ប្រតិបត្តិការបរាជ័យ');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-rose-500/40 rounded-3xl shadow-2xl shadow-rose-950/50 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-rose-900/40 bg-rose-950/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                លុបទិន្នន័យទាំងអស់ (Reset All Data)
              </h3>
              <p className="text-[11px] text-rose-300">
                ប្រតិបត្តិការនេះមិនអាចត្រឡប់ក្រោយវិញបានទេ (Irreversible Action)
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

        {/* Body Content */}
        <div className="p-6 space-y-4">
          {/* Explanation Banner */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>ទិន្នន័យខាងក្រោមនេះនឹងត្រូវលុបចេញពីប្រព័ន្ធទាំងស្រុង៖</span>
              </p>
              <ul className="text-[11px] text-slate-300 list-disc list-inside space-y-0.5 pl-1">
                <li>វិក្កយបត្រ និងទំនិញដែលបានលក់ទាំងអស់ (Orders & Items)</li>
                <li>ការកត់ត្រាបង់លុយ និងប្រវត្តិបំណុលអតិថិជន (Payments & Debts)</li>
                <li>ផលិតផលខូចខាត និងចំណាយប្រតិបត្តិការ (Broken & Expenses)</li>
                <li>បញ្ជីអតិថិជន និងអ្នកផ្គត់ផ្គង់ (Customers & Suppliers)</li>
                <li>បញ្ជីផលិតផលទឹក (Products)</li>
                <li>គណនីបុគ្គលិក Cashier / Driver ផ្សេងៗ</li>
              </ul>
            </div>

            <div className="pt-2.5 border-t border-slate-800/80 space-y-1">
              <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>ទិន្នន័យដែលត្រូវបានរក្សាទុកដដែល (Preserved)：</span>
              </p>
              <ul className="text-[11px] text-emerald-300 list-disc list-inside space-y-0.5 pl-1">
                <li><strong>គណនី Admin</strong> ត្រូវបានរក្សាទុកដើម្បីបន្តចូលប្រើប្រាស់ប្រព័ន្ធ</li>
                <li><strong>ឯកតា និងកញ្ចប់ផលិតផល (Container Units)</strong> ត្រូវបានរក្សាទុក</li>
                <li><strong>ព័ត៌មានរោងចក្រ និងអត្រាប្តូរប្រាក់ (System Settings)</strong></li>
              </ul>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Type RESET to confirm */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              វាយពាក្យ <span className="text-rose-400 font-mono font-bold">RESET</span> ដើម្បីបញ្ជាក់ការលុប៖
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="វាយពាក្យ RESET នៅទីនេះ..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-rose-500/40 rounded-xl text-xs sm:text-sm text-white font-mono placeholder-slate-600 focus:outline-none focus:border-rose-400 transition"
              autoFocus
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-end gap-2.5 bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          >
            បោះបង់ (Cancel)
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading || confirmText.trim().toUpperCase() !== 'RESET'}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-rose-900/40 transition flex items-center gap-2 active:scale-95"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>កំពុងលុបទិន្នន័យ...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>លុបទិន្នន័យទាំងអស់ (Reset Now)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// ========================================================
// 2. RESTORE BACKUP CONFIRMATION MODAL
// ========================================================
interface RestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  backupData: BackupPayload | null;
  onConfirmRestore: (data: BackupPayload) => Promise<boolean>;
}

export const RestoreConfirmationModal: React.FC<RestoreModalProps> = ({
  isOpen,
  onClose,
  backupData,
  onConfirmRestore,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !backupData) return null;

  const handleRestore = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const ok = await onConfirmRestore(backupData);
      if (ok) {
        onClose();
      } else {
        setErrorMsg('មានបញ្ហាក្នុងការស្ដារទិន្នន័យឡើងវិញ');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'ប្រតិបត្តិការស្ដារបរាជ័យ');
    } finally {
      setIsLoading(false);
    }
  };

  const counts = backupData.counts || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-cyan-500/40 rounded-3xl shadow-2xl shadow-cyan-950/50 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-cyan-900/40 bg-cyan-950/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                ស្ដារទិន្នន័យឡើងវិញពីឯកសារ Backup
              </h3>
              <p className="text-[11px] text-cyan-300">
                Restore Database From File ({backupData.exportedAt?.slice(0, 10)})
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

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              ការស្ដារទិន្នន័យនឹងជំនួសទិន្នន័យបច្ចុប្បន្នទាំងអស់ដោយទិន្នន័យពីឯកសារ Backup នេះ។
            </span>
          </div>

          {/* Counts Summary */}
          <div>
            <p className="text-xs font-semibold text-slate-300 mb-2">
              ទិន្នន័យដែលមានក្នុងឯកសារ Backup នេះ៖
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">ផលិតផល (Products)</span>
                <span className="text-sm font-bold text-white">{counts.products || 0}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">អតិថិជន (Customers)</span>
                <span className="text-sm font-bold text-white">{counts.customers || 0}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">ការលក់ (Orders)</span>
                <span className="text-sm font-bold text-white">{counts.orders || 0}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">ឯកតា (Units)</span>
                <span className="text-sm font-bold text-white">{counts.container_units || 0}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">អ្នកប្រើប្រាស់ (Users)</span>
                <span className="text-sm font-bold text-white">{counts.users || 0}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">ចំណាយ (Expenses)</span>
                <span className="text-sm font-bold text-white">{counts.operational_expenses || 0}</span>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-end gap-2.5 bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          >
            បោះបង់ (Cancel)
          </button>
          <button
            type="button"
            onClick={handleRestore}
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-md shadow-cyan-600/30 transition flex items-center gap-2 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>កំពុងស្ដារទិន្នន័យ...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>ស្ដារទិន្នន័យឡើងវិញ (Restore Now)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
