/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * نافذة رفع ومشاركة الملفات التعليمية (دروس، ملخصات، فروض، اختبارات)
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  FileCheck2,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';
import {
  EducationCycle,
  EducationalResource,
  ResourceBankType,
  ResourceContentType,
} from '../types';
import {
  CONTENT_TYPE_LABELS,
  CYCLE_LABELS,
  SCHOOL_PERIODS,
  SCHOOL_YEARS_BY_CYCLE,
  SECONDARY_STREAMS,
  SUBJECTS_BY_CYCLE,
  UNIVERSITY_DOMAIN_BRANCHES,
  UNIVERSITY_LEVEL_OPTIONS,
  UNIVERSITY_PERIODS,
} from '../data/educationalResourcesData';
import {
  formatFileSize,
  resourcesRepository,
  validateUploadFile,
} from '../services/resourcesRepository';

interface ContributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBankType?: ResourceBankType;
  onResourceCreated?: (resource: EducationalResource) => void;
  navigate?: (path: string) => void;
}

export const ContributeModal: React.FC<ContributeModalProps> = ({
  isOpen,
  onClose,
  defaultBankType = 'exams',
  onResourceCreated,
  navigate,
}) => {
  const [contributorName, setContributorName] = useState<string>('');
  const [bankType, setBankType] = useState<ResourceBankType>(defaultBankType);
  const [contentType, setContentType] = useState<ResourceContentType>(
    defaultBankType === 'exams' ? 'exam' : 'summary'
  );
  const [hasSolution, setHasSolution] = useState<boolean>(true);
  const [cycle, setCycle] = useState<EducationCycle>('secondary');
  const [levelLabel, setLevelLabel] = useState<string>(SCHOOL_YEARS_BY_CYCLE.secondary[2]);
  const [branchOrSpecialty, setBranchOrSpecialty] = useState<string>(SECONDARY_STREAMS[2]);
  const [subjectOrModule, setSubjectOrModule] = useState<string>(SUBJECTS_BY_CYCLE.secondary[0]);
  const [customSubject, setCustomSubject] = useState<string>('');
  const [periodLabel, setPeriodLabel] = useState<string>(SCHOOL_PERIODS[0]);
  const [title, setTitle] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [createdResource, setCreatedResource] = useState<EducationalResource | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // مزامنة الوجهة الافتراضية عند فتح النافذة
  useEffect(() => {
    if (isOpen) {
      setBankType(defaultBankType);
      setContentType(defaultBankType === 'exams' ? 'exam' : 'summary');
      setErrorMsg('');
      setUploadProgress(0);
      setCreatedResource(null);
    }
  }, [isOpen, defaultBankType]);

  // تحديث الحقول ديناميكياً عند تغيير الطور
  const handleCycleChange = (nextCycle: EducationCycle) => {
    setCycle(nextCycle);
    if (nextCycle === 'university') {
      setLevelLabel(UNIVERSITY_LEVEL_OPTIONS[0]);
      setBranchOrSpecialty(UNIVERSITY_DOMAIN_BRANCHES[0]);
      setPeriodLabel(UNIVERSITY_PERIODS[0]);
      setSubjectOrModule('');
    } else {
      setLevelLabel(SCHOOL_YEARS_BY_CYCLE[nextCycle][0]);
      setBranchOrSpecialty(nextCycle === 'secondary' ? SECONDARY_STREAMS[2] : '');
      setPeriodLabel(SCHOOL_PERIODS[0]);
      setSubjectOrModule(SUBJECTS_BY_CYCLE[nextCycle][0]);
    }
    setCustomSubject('');
  };

  // توجيه الوجهة تلقائياً حسب نوع المحتوى المختار
  const handleContentTypeChange = (nextType: ResourceContentType) => {
    setContentType(nextType);
    if (nextType === 'test' || nextType === 'exam') {
      setBankType('exams');
    } else {
      setBankType('lessons');
    }
  };

  const handleBankTypeChange = (nextBank: ResourceBankType) => {
    setBankType(nextBank);
    if (nextBank === 'exams' && contentType !== 'test' && contentType !== 'exam') {
      setContentType('exam');
    } else if (nextBank === 'lessons' && contentType !== 'lesson' && contentType !== 'summary') {
      setContentType('summary');
    }
  };

  const handlePickedFile = (file: File | undefined | null) => {
    if (!file) return;
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'ملف غير صالح.');
      setSelectedFile(null);
      return;
    }
    setErrorMsg('');
    setSelectedFile(file);
    if (!title.trim()) {
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(cleanTitle);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handlePickedFile(file);
  };

  const resetFormForAnother = () => {
    setTitle('');
    setNotes('');
    setSelectedFile(null);
    setUploadProgress(0);
    setCreatedResource(null);
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!contributorName.trim()) {
      setErrorMsg('يرجى إدخال اسم المساهم لحفظ الحقوق وتوثيق الملف باسمك.');
      return;
    }

    const resolvedSubject =
      cycle === 'university'
        ? subjectOrModule.trim()
        : subjectOrModule === '__custom__'
        ? customSubject.trim()
        : subjectOrModule;

    if (!resolvedSubject) {
      setErrorMsg(cycle === 'university' ? 'يرجى إدخال اسم المقياس الجامعي.' : 'يرجى اختيار أو كتابة اسم المادة.');
      return;
    }

    if (!title.trim()) {
      setErrorMsg('يرجى إدخال عنوان واضح للملف.');
      return;
    }

    if (!selectedFile) {
      setErrorMsg('يرجى إرفاق ملف (PDF أو Word أو صورة) عبر السحب والإفلات أو الاختيار.');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(10);

    try {
      const created = await resourcesRepository.createResource(
        {
          contributorName,
          bankType,
          contentType,
          hasSolution,
          cycle,
          levelLabel,
          branchOrSpecialty:
            cycle === 'secondary' || cycle === 'university' ? branchOrSpecialty : undefined,
          subjectOrModule: resolvedSubject,
          periodLabel,
          title,
          notes,
          file: selectedFile,
        },
        (pct) => setUploadProgress(pct)
      );

      setCreatedResource(created);
      onResourceCreated?.(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء رفع الملف.');
      setUploadProgress(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      dir="rtl"
    >
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* ترويسة النافذة */}
        <div className="bg-gradient-to-l from-emerald-900 via-emerald-800 to-emerald-700 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <UploadCloud className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black leading-tight">
                ساهم معنا — رفع ملف تعليمي جديد
              </h2>
              <p className="text-[11px] text-emerald-100/90">
                يُنشر كل ملف باسم صاحبه في البنك المناسب
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="إغلاق نافذة الرفع"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* محتوى النافذة */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {createdResource ? (
            /* شاشة الشكر بعد الإرسال الناجح */
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl font-black text-slate-900">
                  شكراً لك على مساهمتك القيمة!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  تم استلام الملف{' '}
                  <strong className="text-slate-900">«{createdResource.title}»</strong>{' '}
                  وإضافته بنجاح إلى{' '}
                  <strong className="text-emerald-800">
                    {createdResource.bankType === 'exams'
                      ? 'بنك الفروض والاختبارات'
                      : 'بنك الدروس والملخصات'}
                  </strong>{' '}
                  تحت توقيع:{' '}
                  <strong className="text-slate-900">
                    بمساهمة: {createdResource.contributorName}
                  </strong>
                  .
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 font-semibold max-w-md mx-auto flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>حقوق المساهمة محفوظة ومسجلة باسمك بجانب الملف.</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                {navigate && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetPath =
                        createdResource.bankType === 'exams' ? '/exams-bank' : '/lessons-bank';
                      onClose();
                      navigate(targetPath);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <span>
                      {createdResource.bankType === 'exams'
                        ? 'عرض في بنك الفروض والاختبارات'
                        : 'عرض في بنك الدروس والملخصات'}
                    </span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetFormForAnother}
                  className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold cursor-pointer"
                >
                  رفع ملف آخر
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  إغلاق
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

              {/* اسم المساهم (حقل إلزامي) */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  اسم المساهم <span className="text-red-600">*</span>
                  <span className="text-[11px] font-medium text-slate-500 mr-1.5">
                    (يظهر بجانب الملف لحفظ الحقوق)
                  </span>
                </label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="مثال: الأستاذ أحمد بن علي أو طالبة بكالوريا..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              {/* الوجهة ونوع المحتوى */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    الوجهة المطلوبة
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleBankTypeChange('exams')}
                      className={`p-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        bankType === 'exams'
                          ? 'bg-amber-50 border-amber-400 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                      <span>بنك الفروض والاختبارات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBankTypeChange('lessons')}
                      className={`p-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        bankType === 'lessons'
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>بنك الدروس والملخصات</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    نوع المحتوى
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['lesson', 'summary', 'test', 'exam'] as ResourceContentType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleContentTypeChange(type)}
                        className={`py-2 px-1 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                          contentType === type
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {type === 'lesson'
                          ? 'درس'
                          : type === 'summary'
                          ? 'ملخص'
                          : type === 'test'
                          ? 'فرض'
                          : 'اختبار'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* خيار الحل النموذجي */}
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasSolution}
                  onChange={(e) => setHasSolution(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">
                  مرفق بالحل النموذجي / التصحيح المفصل
                </span>
              </label>

              {/* الطور التعليمي وتحديث الحقول تلقائياً */}
              <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    الطور التعليمي
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(['primary', 'middle', 'secondary', 'university'] as EducationCycle[]).map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleCycleChange(c)}
                          className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                            cycle === c
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                          }`}
                        >
                          {c === 'primary'
                            ? 'ابتدائي'
                            : c === 'middle'
                            ? 'متوسط'
                            : c === 'secondary'
                            ? 'ثانوي'
                            : 'جامعي (LMD)'}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {cycle === 'university' ? (
                  /* الحقول الخاصة بالطور الجامعي */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        الطور الجامعي (L1-L3 / M1-M2)
                      </label>
                      <select
                        value={levelLabel}
                        onChange={(e) => setLevelLabel(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        {UNIVERSITY_LEVEL_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        الميدان أو التخصص
                      </label>
                      <select
                        value={branchOrSpecialty}
                        onChange={(e) => setBranchOrSpecialty(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        {UNIVERSITY_DOMAIN_BRANCHES.map((dom) => (
                          <option key={dom} value={dom}>
                            {dom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        السداسي
                      </label>
                      <select
                        value={periodLabel}
                        onChange={(e) => setPeriodLabel(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        {UNIVERSITY_PERIODS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        اسم المقياس <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        list="univ-module-suggestions"
                        value={subjectOrModule}
                        onChange={(e) => setSubjectOrModule(e.target.value)}
                        placeholder="مثال: Analyse 1 أو خوارزميات أو محاسبة..."
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                        required
                      />
                      <datalist id="univ-module-suggestions">
                        {SUBJECTS_BY_CYCLE.university.map((s) => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                ) : (
                  /* الحقول الخاصة بالأطوار المدرسية */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        السنة الدراسية
                      </label>
                      <select
                        value={levelLabel}
                        onChange={(e) => setLevelLabel(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        {SCHOOL_YEARS_BY_CYCLE[cycle].map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>

                    {cycle === 'secondary' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          الشعبة (للثانوي)
                        </label>
                        <select
                          value={branchOrSpecialty}
                          onChange={(e) => setBranchOrSpecialty(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                        >
                          {SECONDARY_STREAMS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        المادة <span className="text-red-600">*</span>
                      </label>
                      <select
                        value={subjectOrModule}
                        onChange={(e) => setSubjectOrModule(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        {SUBJECTS_BY_CYCLE[cycle].map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                        <option value="__custom__">مادة أخرى (أدخل يدوياً)</option>
                      </select>
                      {subjectOrModule === '__custom__' && (
                        <input
                          type="text"
                          value={customSubject}
                          onChange={(e) => setCustomSubject(e.target.value)}
                          placeholder="اكتب اسم المادة..."
                          className="mt-2 w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                          required
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        الفصل الدراسي
                      </label>
                      <select
                        value={periodLabel}
                        onChange={(e) => setPeriodLabel(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        {SCHOOL_PERIODS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* عنوان الملف وملاحظة اختيارية */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    عنوان الملف <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={`مثال: ${CONTENT_TYPE_LABELS[contentType]} في ${
                      subjectOrModule && subjectOrModule !== '__custom__'
                        ? subjectOrModule
                        : 'المادة'
                    } — ${CYCLE_LABELS[cycle]}`}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    ملاحظة اختيارية حول الملف
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="وصف مختصر للدروس المشمولة أو مصدر الامتحان (اختياري)..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* منطقة السحب والإفلات */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  ملف المشاركة (PDF / Word / صور) <span className="text-red-600">*</span>
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-50'
                      : selectedFile
                      ? 'border-emerald-400 bg-emerald-50/40'
                      : 'border-slate-300 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,image/png,image/jpeg,image/webp"
                    onChange={(e) => handlePickedFile(e.target.files?.[0])}
                    className="hidden"
                  />

                  {selectedFile ? (
                    <div className="flex items-center justify-between gap-3 text-right">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-slate-900 truncate">
                            {selectedFile.name}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            الحجم: {formatFileSize(selectedFile.size)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-red-600 text-[11px] font-bold shrink-0"
                      >
                        تغيير
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <UploadCloud className="w-8 h-8 text-emerald-700 mx-auto" />
                      <div className="text-xs font-bold text-slate-800">
                        اسحب وأفلت الملف هنا، أو اضغط لاختياره من جهازك
                      </div>
                      <div className="text-[11px] text-slate-500">
                        الصيغ المدعومة: PDF، Word (.doc / .docx)، الصور (PNG, JPG, WEBP) — الحد الأقصى 10 م.ب
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* شريط التقدم عند الرفع */}
              {(isSubmitting || uploadProgress > 0) && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                    <span>جاري معالجة وحفظ الملف...</span>
                    <span className="tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* إشعار الحقوق وزر الإرسال */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>يُنشر الملف باسمك محفوظ الحقوق</span>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black shadow-xs cursor-pointer"
                  >
                    {isSubmitting ? 'جاري الرفع...' : 'نشر المساهمة في البنك'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
