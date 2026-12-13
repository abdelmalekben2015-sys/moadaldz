/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * بطاقة «ساهم معنا في إثراء المحتوى التعليمي» وربطها ببنكي الفروض والدروس
 */

import React from 'react';
import {
  UploadCloud,
  FileCheck2,
  BookOpen,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { ResourceBankType } from '../types';

interface ContributeSectionCardProps {
  onOpenUpload: (defaultBank?: ResourceBankType) => void;
  navigate: (path: string) => void;
  examsCount?: number;
  lessonsCount?: number;
}

export const ContributeSectionCard: React.FC<ContributeSectionCardProps> = ({
  onOpenUpload,
  navigate,
  examsCount,
  lessonsCount,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  return (
    <section
      aria-labelledby="contribute-heading"
      className="bg-gradient-to-br from-emerald-50 via-white to-amber-50/60 border border-emerald-200/90 rounded-3xl p-5 sm:p-7 md:p-8 shadow-xs text-right"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* المحتوى النصي الرئيسي + الوجهتان + إشعار حفظ الحقوق */}
        <div className="space-y-4 flex-1">
          <div className="space-y-2">
            <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>ساهم معنا · مبادرة تشاركية لطلبة وتلاميذ الجزائر</span>
            </div>

            <h2
              id="contribute-heading"
              className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight"
            >
              ساهم معنا في إثراء المحتوى التعليمي
            </h2>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
              هل لديك دروس، ملخصات، فروض أو اختبارات مفيدة؟ شاركها الآن لتكون مرجعاً منظماً يستفيد منه آلاف التلاميذ والطلبة في جميع الأطوار (الابتدائي، المتوسط، الثانوي، والجامعي).
            </p>
          </div>

          {/* الإشارة البصرية للوجهتين مع الروابط المباشرة */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            <a
              href="/exams-bank"
              onClick={(e) => handleLinkClick(e, '/exams-bank')}
              className="group p-3.5 rounded-2xl bg-white hover:bg-amber-50/70 border border-slate-200 hover:border-amber-300 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-xs sm:text-sm text-slate-900 group-hover:text-amber-900 truncate">
                    بنك الفروض والاختبارات
                  </div>
                  <div className="text-[11px] text-slate-500">
                    فروض واختبارات مع الحلول{typeof examsCount === 'number' && examsCount > 0 ? ` · ${examsCount} ملف` : ''}
                  </div>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-amber-700 shrink-0" />
            </a>

            <a
              href="/lessons-bank"
              onClick={(e) => handleLinkClick(e, '/lessons-bank')}
              className="group p-3.5 rounded-2xl bg-white hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-xs sm:text-sm text-slate-900 group-hover:text-emerald-900 truncate">
                    بنك الدروس والملخصات
                  </div>
                  <div className="text-[11px] text-slate-500">
                    دروس، ملخصات ومطويات{typeof lessonsCount === 'number' && lessonsCount > 0 ? ` · ${lessonsCount} ملف` : ''}
                  </div>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 shrink-0" />
            </a>
          </div>

          {/* شارة/ملاحظة حفظ الحقوق */}
          <div className="flex items-start sm:items-center gap-2 p-3 rounded-xl bg-emerald-900/5 border border-emerald-300/70 text-emerald-950 text-xs font-bold max-w-2xl">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              حقوقك محفوظة: يُنشر كل ملف باسم صاحبه تقديراً لمجهوده وتوثيقاً لمساهمته
            </span>
          </div>
        </div>

        {/* زر الإجراء الرئيسي CTA */}
        <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
          <button
            type="button"
            onClick={() => onOpenUpload()}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-black text-sm shadow-md transition-transform active:scale-98 flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer"
          >
            <UploadCloud className="w-5 h-5 text-amber-300" />
            <span>ارفع ملفك الآن</span>
          </button>
          <span className="text-[11px] text-slate-500 text-center sm:text-left">
            يدعم PDF، Word والصور حتى 10 م.ب
          </span>
        </div>
      </div>
    </section>
  );
};
