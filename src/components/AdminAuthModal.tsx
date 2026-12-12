/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * نافذة تفعيل وضع المشرف (Admin) وإدارة جلسة التحقق
 */

import React, { useEffect, useState } from 'react';
import {
  Lock,
  ShieldCheck,
  X,
  Eye,
  EyeOff,
  LogOut,
  AlertCircle,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { adminAuthService } from '../services/adminAuthService';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onAuthChange: (authenticated: boolean) => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  isAdmin,
  onAuthChange,
}) => {
  const [isLoadingStatus, setIsLoadingStatus] = useState<boolean>(false);
  const [requiresInitialSetup, setRequiresInitialSetup] = useState<boolean>(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState<boolean>(false);

  const [passcode, setPasscode] = useState<string>('');
  const [confirmPasscode, setConfirmPasscode] = useState<string>('');
  const [showPasscode, setShowPasscode] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setPasscode('');
    setConfirmPasscode('');
    setIsLoadingStatus(true);

    adminAuthService
      .getStatus()
      .then((status) => {
        setRequiresInitialSetup(status.requiresInitialSetup);
        setConfiguredViaEnv(status.configuredViaEnv);
        if (status.authenticated !== isAdmin) {
          onAuthChange(status.authenticated);
        }
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'تعذر التحقق من حالة المشرف.');
      })
      .finally(() => setIsLoadingStatus(false));
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (requiresInitialSetup) {
      if (passcode.trim().length < 8) {
        setErrorMsg('يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.');
        return;
      }
      if (passcode.trim() !== confirmPasscode.trim()) {
        setErrorMsg('كلمتا المرور غير متطابقتين.');
        return;
      }

      setSubmitting(true);
      try {
        await adminAuthService.setupInitialPassword(passcode.trim());
        onAuthChange(true);
        onClose();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'فشل إعداد كلمة مرور المشرف.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!passcode.trim()) {
      setErrorMsg('يرجى إدخال كلمة مرور المشرف.');
      return;
    }

    setSubmitting(true);
    try {
      await adminAuthService.login(passcode.trim());
      onAuthChange(true);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'كلمة المرور غير صحيحة.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    await adminAuthService.logout();
    onAuthChange(false);
    setSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* الترويسة */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black">وضع المشرف (Admin)</h2>
              <p className="text-[11px] text-slate-300">
                إدارة اعتماد وحذف الملفات في بنكي الفروض والملخصات
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="إغلاق نافذة المشرف"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* المحتوى */}
        <div className="p-5 sm:p-6 space-y-4">
          {isLoadingStatus ? (
            <div className="py-6 text-center text-xs font-bold text-slate-500">
              جاري التحقق من حالة الجلسة...
            </div>
          ) : isAdmin ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-slate-900">وضع المشرف مفعّل حالياً</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  تظهر لك الآن أزرار <strong>اعتماد</strong> و<strong>حذف</strong> بجانب كل ملف داخل بنك الفروض والاختبارات وبنك الدروس والملخصات، بالإضافة إلى الملفات قيد المراجعة.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  متابعة التصفح
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>خروج من وضع المشرف</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-bold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {requiresInitialSetup ? (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-1">
                  <div className="font-black flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-amber-700" />
                    <span>إعداد كلمة مرور المشرف لأول مرة</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-900/90">
                    اختر كلمة مرور سرية قوية (8 أحرف على الأقل). يتم تشفيرها وحفظها على الخادم لمرة واحدة فقط لتأمين صلاحيات الحذف والاعتماد.
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    {configuredViaEnv
                      ? 'أدخل كلمة المرور السرية المهيأة للمشرف.'
                      : 'أدخل كلمة المرور السرية لفتح صلاحيات الاعتماد والحذف.'}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  كلمة المرور السرية
                </label>
                <div className="relative">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="أدخل كلمة مرور المشرف..."
                    autoFocus
                    className="w-full p-2.5 pl-10 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    aria-label={showPasscode ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {requiresInitialSetup && (
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    تأكيد كلمة المرور السرية
                  </label>
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="أعد إدخال كلمة المرور..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-black cursor-pointer"
                >
                  {submitting
                    ? 'جاري التحقق...'
                    : requiresInitialSetup
                    ? 'حفظ وتفعيل وضع المشرف'
                    : 'دخول كمشرف'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
