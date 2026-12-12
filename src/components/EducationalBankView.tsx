/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * صفحة عرض بنكي «الفروض والاختبارات» و«الدروس والملخصات» مع الفلاتر والمعاينة والتحميل ووضع المشرف المحمي
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  FileCheck2,
  BookOpen,
  UploadCloud,
  Search,
  Filter,
  CheckCircle2,
  FileText,
  Download,
  Eye,
  ShieldCheck,
  UserCheck,
  X,
  RotateCcw,
  Lock,
  Unlock,
  Trash2,
  Check,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  EducationCycle,
  EducationalResource,
  ResourceBankType,
} from '../types';
import {
  CONTENT_TYPE_LABELS,
  CYCLE_LABELS,
} from '../data/educationalResourcesData';
import {
  formatFileSize,
  resourcesRepository,
} from '../services/resourcesRepository';

interface EducationalBankViewProps {
  bankType: ResourceBankType;
  navigate: (path: string) => void;
  onOpenUpload: (defaultBank?: ResourceBankType) => void;
  refreshSignal?: number;
  isAdmin: boolean;
  onOpenAdminAuth: () => void;
  onAdminSessionExpired: () => void;
  onDataChanged?: () => void;
}

export const EducationalBankView: React.FC<EducationalBankViewProps> = ({
  bankType,
  navigate,
  onOpenUpload,
  refreshSignal = 0,
  isAdmin,
  onOpenAdminAuth,
  onAdminSessionExpired,
  onDataChanged,
}) => {
  const [items, setItems] = useState<EducationalResource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // حالات الفلترة السريعة
  const [searchText, setSearchText] = useState<string>('');
  const [cycleFilter, setCycleFilter] = useState<'all' | EducationCycle>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [onlyWithSolution, setOnlyWithSolution] = useState<boolean>(false);
  const [onlyPending, setOnlyPending] = useState<boolean>(false);

  // حالات المشرف
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [adminActionError, setAdminActionError] = useState<string>('');
  const [adminToast, setAdminToast] = useState<string>('');
  const [moderationRequired, setModerationRequired] = useState<boolean>(() =>
    resourcesRepository.getModerationRequired()
  );

  // نافذة المعاينة
  const [previewItem, setPreviewItem] = useState<EducationalResource | null>(null);

  const loadItems = () => {
    setIsLoading(true);
    resourcesRepository
      .listResources({ bankType, includePending: isAdmin })
      .then((list) => {
        setItems(list);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadItems();
  }, [bankType, refreshSignal, isAdmin]);

  // إيقاف فلتر قيد المراجعة عند الخروج من وضع المشرف
  useEffect(() => {
    if (!isAdmin) {
      setOnlyPending(false);
      setConfirmDeleteId(null);
      setAdminActionError('');
    } else {
      setModerationRequired(resourcesRepository.getModerationRequired());
    }
  }, [isAdmin]);

  // إعادة ضبط الفلاتر المتفرعة عند تغيير البنك أو الطور
  useEffect(() => {
    setLevelFilter('all');
    setBranchFilter('all');
    setSubjectFilter('all');
  }, [bankType, cycleFilter]);

  const pendingCount = useMemo(
    () => items.filter((i) => i.status === 'pending_review').length,
    [items]
  );

  const cycleFilteredItems = useMemo(() => {
    if (cycleFilter === 'all') return items;
    return items.filter((item) => item.cycle === cycleFilter);
  }, [items, cycleFilter]);

  const availableLevels = useMemo(() => {
    return Array.from(new Set(cycleFilteredItems.map((i) => i.levelLabel))).filter(Boolean);
  }, [cycleFilteredItems]);

  const availableBranches = useMemo(() => {
    return Array.from(
      new Set(
        cycleFilteredItems
          .filter((i) => (levelFilter === 'all' ? true : i.levelLabel === levelFilter))
          .map((i) => i.branchOrSpecialty)
          .filter((v): v is string => Boolean(v))
      )
    );
  }, [cycleFilteredItems, levelFilter]);

  const availableSubjects = useMemo(() => {
    return Array.from(
      new Set(
        cycleFilteredItems
          .filter((i) => (levelFilter === 'all' ? true : i.levelLabel === levelFilter))
          .filter((i) => (branchFilter === 'all' ? true : i.branchOrSpecialty === branchFilter))
          .map((i) => i.subjectOrModule)
          .filter(Boolean)
      )
    );
  }, [cycleFilteredItems, levelFilter, branchFilter]);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return cycleFilteredItems.filter((item) => {
      if (levelFilter !== 'all' && item.levelLabel !== levelFilter) return false;
      if (branchFilter !== 'all' && item.branchOrSpecialty !== branchFilter) return false;
      if (subjectFilter !== 'all' && item.subjectOrModule !== subjectFilter) return false;
      if (onlyWithSolution && !item.hasSolution) return false;
      if (onlyPending && item.status !== 'pending_review') return false;
      if (q) {
        const haystack = [
          item.title,
          item.notes || '',
          item.contributorName,
          item.subjectOrModule,
          item.levelLabel,
          item.branchOrSpecialty || '',
          item.periodLabel,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    cycleFilteredItems,
    levelFilter,
    branchFilter,
    subjectFilter,
    onlyWithSolution,
    onlyPending,
    searchText,
  ]);

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    cycleFilter !== 'all' ||
    levelFilter !== 'all' ||
    branchFilter !== 'all' ||
    subjectFilter !== 'all' ||
    onlyWithSolution ||
    onlyPending;

  const resetFilters = () => {
    setSearchText('');
    setCycleFilter('all');
    setLevelFilter('all');
    setBranchFilter('all');
    setSubjectFilter('all');
    setOnlyWithSolution(false);
    setOnlyPending(false);
  };

  const showToast = (msg: string) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(''), 3000);
  };

  const handleApproveResource = async (item: EducationalResource) => {
    setAdminActionError('');
    const nextStatus = item.status === 'pending_review' ? 'published' : 'pending_review';
    try {
      await resourcesRepository.updateStatus(item.id, nextStatus);
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: nextStatus } : x))
      );
      onDataChanged?.();
      showToast(
        nextStatus === 'published'
          ? `تم اعتماد ونشر «${item.title}» بنجاح.`
          : `تم تحويل «${item.title}» إلى حالة قيد المراجعة.`
      );
    } catch (err) {
      setAdminActionError(err instanceof Error ? err.message : 'تعذر تنفيذ الإجراء.');
      onAdminSessionExpired();
    }
  };

  const handleDeleteResource = async (item: EducationalResource) => {
    setAdminActionError('');
    try {
      await resourcesRepository.deleteResource(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setConfirmDeleteId(null);
      if (previewItem?.id === item.id) {
        setPreviewItem(null);
      }
      onDataChanged?.();
      showToast(`تم حذف الملف «${item.title}» نهائياً.`);
    } catch (err) {
      setAdminActionError(err instanceof Error ? err.message : 'تعذر حذف الملف.');
      onAdminSessionExpired();
    }
  };

  const handleToggleModeration = async () => {
    setAdminActionError('');
    const next = !moderationRequired;
    try {
      await resourcesRepository.setModerationRequired(next);
      setModerationRequired(next);
      showToast(
        next
          ? 'تم تفعيل المراجعة المسبقة: ستصل المشاركات الجديدة كـ «قيد المراجعة» بانتظار اعتمادك.'
          : 'تم تفعيل النشر الفوري للمساهمات الجديدة.'
      );
    } catch (err) {
      setAdminActionError(err instanceof Error ? err.message : 'تعذر تغيير الإعداد.');
      onAdminSessionExpired();
    }
  };

  const handleDownload = async (item: EducationalResource) => {
    await resourcesRepository.incrementDownloads(item.id);
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, downloadsCount: x.downloadsCount + 1 } : x))
    );

    if (item.attachment.fileUrl) {
      const link = document.createElement('a');
      link.href = item.attachment.fileUrl;
      link.download = item.attachment.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const contentText = [
      `منصة معدل DZ — ${
        item.bankType === 'exams' ? 'بنك الفروض والاختبارات' : 'بنك الدروس والملخصات'
      }`,
      `==================================================`,
      `العنوان: ${item.title}`,
      `التصنيف: ${CONTENT_TYPE_LABELS[item.contentType]} | ${CYCLE_LABELS[item.cycle]}`,
      `السنة / الطور: ${item.levelLabel}`,
      item.branchOrSpecialty ? `الشعبة / الميدان: ${item.branchOrSpecialty}` : '',
      `المادة / المقياس: ${item.subjectOrModule}`,
      `الفصل / السداسي: ${item.periodLabel}`,
      `الحل النموذجي: ${item.hasSolution ? 'مرفق بالحل النموذجي' : 'غير مرفق'}`,
      `بمساهمة: ${item.contributorName} (حقوق المساهم محفوظة)`,
      ``,
      item.notes ? `ملاحظة المساهم:\n${item.notes}\n` : '',
      item.previewOutline ? `ملخص المحتوى:\n${item.previewOutline}\n` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob(['\uFEFF' + contentText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.attachment.fileName.replace(/\.[^/.]+$/, '')}_moadaldz.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const isExamsBank = bankType === 'exams';

  return (
    <div className="space-y-7 pb-16">
      {/* الترويسة الرئيسية للبنك */}
      <section
        className={`rounded-3xl p-6 sm:p-8 text-white shadow-xl border ${
          isExamsBank
            ? 'bg-gradient-to-br from-slate-900 via-emerald-950 to-emerald-800 border-emerald-700/40'
            : 'bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 border-emerald-700/40'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              {isExamsBank ? (
                <FileCheck2 className="w-4 h-4 shrink-0" />
              ) : (
                <BookOpen className="w-4 h-4 shrink-0" />
              )}
              <span>مكتبة معدل DZ التشاركية · جميع الأطوار الدراسية والجامعية</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
              {isExamsBank ? 'بنك الفروض والاختبارات في الجزائر' : 'بنك الدروس والملخصات التعليمية'}
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-3xl">
              {isExamsBank
                ? 'فروض محروسة واختبارات فصلية وامتحانات جامعية مصنفة حسب الطور والسنة والشعبة والمادة، مع الحلول النموذجية وموثقة بأسماء الأساتذة والطلبة المساهمين.'
                : 'دروس منظمة وملخصات مركزة ومطويات مراجعة للابتدائي والمتوسط والثانوي والجامعة (LMD)، منشورة بأسماء أصحابها لتسهيل المراجعة.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenAdminAuth}
                className={`px-3.5 py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer border ${
                  isAdmin
                    ? 'bg-emerald-500/25 border-emerald-300 text-white'
                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-emerald-100'
                }`}
              >
                {isAdmin ? <Unlock className="w-3.5 h-3.5 text-amber-300" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{isAdmin ? 'وضع المشرف مفعّل' : 'وضع المشرف'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenUpload(bankType)}
                className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>ارفع ملفك الآن</span>
              </button>
            </div>

            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/15">
              <button
                type="button"
                onClick={() => navigate('/exams-bank')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  isExamsBank ? 'bg-white text-slate-950' : 'text-emerald-100 hover:text-white'
                }`}
              >
                بنك الفروض والاختبارات
              </button>
              <button
                type="button"
                onClick={() => navigate('/lessons-bank')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  !isExamsBank ? 'bg-white text-slate-950' : 'text-emerald-100 hover:text-white'
                }`}
              >
                بنك الدروس والملخصات
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* شريط أدوات المشرف (يظهر فقط بعد المصادقة بكلمة المرور السرية) */}
      {isAdmin && (
        <section className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-md space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Unlock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-black">
                  لوحة تحكم المشرف — {isExamsBank ? 'بنك الفروض والاختبارات' : 'بنك الدروس والملخصات'}
                </div>
                <div className="text-[11px] text-slate-300">
                  تظهر لك أزرار (اعتماد / حذف) بجانب كل ملف، مع عرض الملفات قيد المراجعة ({pendingCount})
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyPending((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  onlyPending
                    ? 'bg-amber-400 border-amber-300 text-slate-950'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                }`}
              >
                قيد المراجعة فقط ({pendingCount})
              </button>

              <button
                type="button"
                onClick={handleToggleModeration}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  moderationRequired
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/15'
                }`}
              >
                {moderationRequired ? 'المراجعة قبل النشر: مفعّلة' : 'النشر الفوري: مفعّل'}
              </button>

              <button
                type="button"
                onClick={onOpenAdminAuth}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold border border-white/15 cursor-pointer"
              >
                إدارة الجلسة
              </button>
            </div>
          </div>

          {adminToast && (
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{adminToast}</span>
            </div>
          )}

          {adminActionError && (
            <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-100 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
              <span>{adminActionError}</span>
            </div>
          )}
        </section>
      )}

      {/* شريط الفلاتر السريعة */}
      <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-800">
            <Filter className="w-4 h-4 text-emerald-700" />
            <span>البحث والتصفية السريعة</span>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              ({filteredItems.length} ملف متاح)
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>مسح الفلاتر</span>
            </button>
          )}
        </div>

        {/* البحث النصي + أزرار الطور */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="ابحث بالعنوان، المادة، المقياس، أو اسم المساهم..."
              className="w-full pr-10 pl-8 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                className="absolute left-2.5 text-slate-400 hover:text-slate-700"
                aria-label="مسح نص البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'كل الأطوار' },
                { id: 'primary', label: 'ابتدائي' },
                { id: 'middle', label: 'متوسط' },
                { id: 'secondary', label: 'ثانوي' },
                { id: 'university', label: 'جامعي (LMD)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCycleFilter(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                  cycleFilter === tab.id
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* القوائم المنسدلة للتصفية الدقيقة */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              السنة / المستوى
            </label>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
            >
              <option value="all">جميع السنوات والمستويات</option>
              {availableLevels.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              الشعبة / التخصص الجامعي
            </label>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              disabled={availableBranches.length === 0}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-400 text-xs font-bold text-slate-900"
            >
              <option value="all">جميع الشعب والتخصصات</option>
              {availableBranches.map((br) => (
                <option key={br} value={br}>
                  {br}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              المادة / المقياس
            </label>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
            >
              <option value="all">جميع المواد والمقاييس</option>
              {availableSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyWithSolution}
                onChange={(e) => setOnlyWithSolution(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span className="text-xs font-bold text-slate-800">
                مرفق بالحل النموذجي فقط
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* قائمة البطاقات */}
      {isLoading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs font-bold text-slate-500">
          جاري تحميل الملفات التعليمية...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-base font-black text-slate-800">
            لا توجد ملفات مطابقة لخيارات البحث الحالية
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            يمكنك تعديل الفلاتر أعلاه، أو المبادرة برفع أول ملف في هذا القسم باسمك ليستفيد منه الجميع.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                عرض جميع الملفات
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenUpload(bankType)}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              ارفع ملفك الآن
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isPending = item.status === 'pending_review';
            const isConfirmingDelete = confirmDeleteId === item.id;

            return (
              <article
                key={item.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 transition-colors ${
                  isPending
                    ? 'border-amber-300 bg-amber-50/25'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="space-y-3">
                  {/* سطر التصنيف + حالة النشر للمشرف */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold text-slate-500">
                      <span className="text-emerald-800">{CONTENT_TYPE_LABELS[item.contentType]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CYCLE_LABELS[item.cycle]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.levelLabel}</span>
                      {item.branchOrSpecialty && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-700">{item.branchOrSpecialty}</span>
                        </>
                      )}
                    </div>

                    {isAdmin && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-md border ${
                          isPending
                            ? 'bg-amber-100 border-amber-300 text-amber-950'
                            : 'bg-emerald-100 border-emerald-300 text-emerald-950'
                        }`}
                      >
                        {isPending ? (
                          <>
                            <Clock className="w-3 h-3 text-amber-700" />
                            <span>قيد المراجعة</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                            <span>معتمد</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* عنوان الملف */}
                  <h2 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                    {item.title}
                  </h2>

                  {/* المادة والفصل */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-600">
                    <span>
                      المادة/المقياس:{' '}
                      <strong className="text-slate-900">{item.subjectOrModule}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.periodLabel}</span>
                  </div>

                  {item.notes && (
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.notes}
                    </p>
                  )}

                  {/* حالة الحل النموذجي + اسم المساهم لحفظ الحقوق */}
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div
                      className={`inline-flex items-center gap-1.5 font-bold ${
                        item.hasSolution ? 'text-emerald-800' : 'text-slate-500'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          item.hasSolution ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      />
                      <span>
                        {item.hasSolution ? 'مرفق بالحل النموذجي' : 'بدون حل مرفق'}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 font-black text-slate-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg text-[11px]">
                      <UserCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>بمساهمة: {item.contributorName}</span>
                    </div>
                  </div>
                </div>

                {/* معلومات الملف + أزرار المعاينة والتحميل + أزرار المشرف (اعتماد / حذف) */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-500 font-semibold tabular-nums">
                      <span>{item.attachment.fileKind.toUpperCase()}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{formatFileSize(item.attachment.sizeBytes)}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.downloadsCount} تحميل</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(item)}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>تحميل</span>
                      </button>
                    </div>
                  </div>

                  {/* أزرار المشرف (حذف / اعتماد) تظهر فقط عند تفعيل وضع المشرف */}
                  {isAdmin && (
                    <div className="pt-2 border-t border-dashed border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">إجراءات المشرف:</span>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveResource(item)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-colors cursor-pointer ${
                            isPending
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                              : 'bg-emerald-50 hover:bg-amber-50 border border-emerald-300 hover:border-amber-300 text-emerald-900 hover:text-amber-950'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isPending ? 'اعتماد' : 'معتمد · إلغاء الاعتماد'}</span>
                        </button>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl px-2 py-1">
                            <span className="text-[11px] font-bold text-red-900">تأكيد الحذف؟</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteResource(item)}
                              className="px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-black cursor-pointer"
                            >
                              نعم، احذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-black flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>حذف</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* تنويه حفظ الحقوق وتشجيع المساهمة */}
      <section className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 text-xs text-emerald-950 font-semibold">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-black">
              حقوقك محفوظة: يُنشر كل ملف باسم صاحبه تقديراً لمجهوده وتوثيقاً لمساهمته
            </div>
            <p className="text-emerald-900/80 font-medium">
              هل لديك فروض أو ملخصات تود إضافتها؟ ارفعها الآن لتظهر في البنك المناسب باسمك.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenUpload(bankType)}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shrink-0 cursor-pointer"
        >
          ارفع ملفك الآن
        </button>
      </section>

      {/* نافذة معاينة الملف */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          dir="rtl"
        >
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black truncate">{previewItem.title}</h3>
                <p className="text-[11px] text-slate-300 truncate">
                  بمساهمة: {previewItem.contributorName} · {previewItem.subjectOrModule} ·{' '}
                  {previewItem.levelLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white shrink-0"
                aria-label="إغلاق المعاينة"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {previewItem.attachment.fileUrl && previewItem.attachment.fileKind === 'image' ? (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 text-center p-2">
                  <img
                    src={previewItem.attachment.fileUrl}
                    alt={previewItem.title}
                    className="max-h-[60vh] mx-auto rounded-xl object-contain"
                  />
                </div>
              ) : previewItem.attachment.fileUrl && previewItem.attachment.fileKind === 'pdf' ? (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-[60vh]">
                  <iframe
                    src={previewItem.attachment.fileUrl}
                    title={previewItem.title}
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-right">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700">
                    <span>اسم الملف: {previewItem.attachment.fileName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      الحجم: {formatFileSize(previewItem.attachment.sizeBytes)}
                    </span>
                  </div>
                  {previewItem.notes && (
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {previewItem.notes}
                    </p>
                  )}
                  {previewItem.previewOutline ? (
                    <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                      {previewItem.previewOutline}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      ملف Word أو مرفق محفوظ محلياً — يمكنك تحميله مباشرة عبر زر التحميل أدناه.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs font-bold text-emerald-800">
                بمساهمة: {previewItem.contributorName}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  إغلاق
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل الملف</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
