/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * حاسبة معدل البكالوريا في الجزائر لجميع الشعب — الموسم الدراسي 2026/2027
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Award,
  RotateCcw,
  Copy,
  Check,
  Save,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Calculator,
  TrendingUp,
  BookOpen,
  ArrowLeft,
  Info,
  ShieldCheck,
  Compass
} from 'lucide-react';
import {
  BAC_STREAMS,
  BacStreamId,
  getBacMention
} from '../data/bacStreamsData';
import { BacOrientationGuide } from './BacOrientationGuide';
import { trackBacCalculationEvent } from '../services/analyticsService';
import { SavedResult } from '../types';

interface BacCalculatorProps {
  onSaveResult: (result: SavedResult) => void;
  navigate: (path: string) => void;
}

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '٫': '.',
  '،': ','
};

function normalizeGradeString(raw: string): string {
  return raw
    .split('')
    .map((ch) => ARABIC_INDIC_MAP[ch] ?? ch)
    .join('')
    .replace(/,/g, '.')
    .trim();
}

function parseGradeInput(raw: string): { valid: boolean; value: number | null; error?: string } {
  const normalized = normalizeGradeString(raw);
  if (normalized === '') {
    return { valid: true, value: null };
  }
  if (!/^-?\d*(\.\d*)?$/.test(normalized) || normalized === '.' || normalized === '-' || normalized === '-.') {
    return { valid: false, value: null, error: 'أدخل رقماً صالحاً' };
  }
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0 || num > 20) {
    return { valid: false, value: null, error: 'العلامة يجب أن تكون بين 0 و 20' };
  }
  return { valid: true, value: num };
}

export const BacCalculator: React.FC<BacCalculatorProps> = ({ onSaveResult, navigate }) => {
  const [selectedStreamId, setSelectedStreamId] = useState<BacStreamId>('sciences_exp');
  const [subOptionByStream, setSubOptionByStream] = useState<Record<string, string>>({
    tech_math: 'civil',
    langues: 'es'
  });
  const [rawGrades, setRawGrades] = useState<Record<string, string>>({});
  const [isPeExempt, setIsPeExempt] = useState<boolean>(false);
  const [hasAmazigh, setHasAmazigh] = useState<boolean>(false);
  const [rawAmazighGrade, setRawAmazighGrade] = useState<string>('');
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  const [savedNotification, setSavedNotification] = useState<boolean>(false);

  const currentStream = useMemo(
    () => BAC_STREAMS.find((s) => s.id === selectedStreamId) || BAC_STREAMS[0],
    [selectedStreamId]
  );

  const activeSubOption = useMemo(() => {
    if (!currentStream.subOptions || currentStream.subOptions.length === 0) return null;
    const selectedId = subOptionByStream[currentStream.id];
    return (
      currentStream.subOptions.find((opt) => opt.id === selectedId) || currentStream.subOptions[0]
    );
  }, [currentStream, subOptionByStream]);

  // تضمين Schema.org WebApplication لصفحة حاسبة البكالوريا
  useEffect(() => {
    const scriptId = 'bac-calculator-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'حاسبة معدل البكالوريا في الجزائر 2026/2027 لجميع الشعب — معدل DZ',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      inLanguage: 'ar-DZ',
      url: window.location.origin + '/bac',
      description:
        'حاسبة معدل البكالوريا 2026/2027 لجميع الشعب السبع في الجزائر مع المعاملات الرسمية، خيار الإعفاء من التربية البدنية، واحتساب نقاط اللغة الأمازيغية الاختيارية.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'DZD'
      }
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  const handleSelectStream = (streamId: BacStreamId) => {
    setSelectedStreamId(streamId);
  };

  const handleGradeChange = (subjectId: string, nextValue: string) => {
    const cleaned = nextValue
      .split('')
      .map((ch) => ARABIC_INDIC_MAP[ch] ?? ch)
      .join('');
    setRawGrades((prev) => ({ ...prev, [subjectId]: cleaned }));

    const parsed = parseGradeInput(cleaned);
    if (parsed.valid && parsed.value !== null) {
      trackBacCalculationEvent(currentStream.id, currentStream.name);
    }
  };

  const handleAmazighChange = (nextValue: string) => {
    const cleaned = nextValue
      .split('')
      .map((ch) => ARABIC_INDIC_MAP[ch] ?? ch)
      .join('');
    setRawAmazighGrade(cleaned);

    const parsed = parseGradeInput(cleaned);
    if (parsed.valid && parsed.value !== null) {
      trackBacCalculationEvent(currentStream.id, currentStream.name);
    }
  };

  const handleResetGrades = () => {
    setRawGrades({});
    setRawAmazighGrade('');
  };

  const handleFillSampleGrades = () => {
    const sample: Record<string, string> = {};
    currentStream.subjects.forEach((sub, idx) => {
      if (sub.isPE && isPeExempt) return;
      const sampleMark = idx === 0 ? '14.50' : idx === 1 ? '13.75' : idx === 2 ? '13.00' : '12.50';
      sample[sub.id] = sampleMark;
    });
    setRawGrades(sample);
    if (hasAmazigh) {
      setRawAmazighGrade('14.00');
    }
    trackBacCalculationEvent(currentStream.id, currentStream.name);
  };

  // حساب المعدل والمجموع والمعاملات الفعلي والتحقق من الأخطاء
  const calculation = useMemo(() => {
    let totalPoints = 0;
    let effectiveTotalCoef = 0;
    let enteredCount = 0;
    let hasErrors = false;

    const subjectRows = currentStream.subjects.map((sub) => {
      const displayName =
        sub.isSubOptionTarget && activeSubOption
          ? `${sub.name} (${activeSubOption.label})`
          : sub.name;

      const isExempted = Boolean(sub.isPE && isPeExempt);
      const raw = rawGrades[sub.id] ?? '';
      const parsed = isExempted ? { valid: true, value: null } : parseGradeInput(raw);

      if (!parsed.valid) {
        hasErrors = true;
      }

      if (!isExempted) {
        effectiveTotalCoef += sub.coef;
        if (parsed.valid && parsed.value !== null) {
          enteredCount += 1;
          totalPoints += parsed.value * sub.coef;
        }
      }

      const weightedPoints =
        !isExempted && parsed.valid && parsed.value !== null ? parsed.value * sub.coef : 0;

      return {
        ...sub,
        displayName,
        isExempted,
        raw,
        parsed,
        weightedPoints
      };
    });

    const parsedAmazigh = hasAmazigh
      ? parseGradeInput(rawAmazighGrade)
      : { valid: true, value: null };

    if (hasAmazigh && !parsedAmazigh.valid) {
      hasErrors = true;
    }

    let amazighBonus = 0;
    if (hasAmazigh && parsedAmazigh.valid && parsedAmazigh.value !== null) {
      enteredCount += 1;
      if (parsedAmazigh.value > 10) {
        amazighBonus = (parsedAmazigh.value - 10) * 2;
        totalPoints += amazighBonus;
      }
    }

    const average = effectiveTotalCoef > 0 ? totalPoints / effectiveTotalCoef : 0;
    const roundedAverage = Math.round(average * 100) / 100;
    const mention = getBacMention(roundedAverage);
    const targetTotalForTen = effectiveTotalCoef * 10;
    const remainingWeightedPoints = Math.max(0, targetTotalForTen - totalPoints);
    const remainingAveragePoints = Math.max(0, 10 - roundedAverage);

    return {
      subjectRows,
      parsedAmazigh,
      amazighBonus,
      totalPoints,
      effectiveTotalCoef,
      average: roundedAverage,
      mention,
      enteredCount,
      hasErrors,
      remainingWeightedPoints,
      remainingAveragePoints
    };
  }, [currentStream, activeSubOption, rawGrades, isPeExempt, hasAmazigh, rawAmazighGrade]);

  const handleCopyResult = () => {
    trackBacCalculationEvent(currentStream.id, currentStream.name);
    const streamTitle = activeSubOption
      ? `${currentStream.name} (${activeSubOption.label})`
      : currentStream.name;

    const lines = [
      `نتيجة محاكاة معدل البكالوريا — منصة «معدل DZ»:`,
      `الشعبة: ${streamTitle}`,
      `المعدل النهائي: ${calculation.average.toFixed(2)} / 20`,
      `التقدير: ${calculation.mention.label}`,
      `المجموع العام للنقاط: ${calculation.totalPoints.toFixed(2)}`,
      `مجموع المعاملات الفعلي: ${calculation.effectiveTotalCoef}`
    ];

    if (calculation.amazighBonus > 0) {
      lines.push(`نقاط الأمازيغية الإضافية: +${calculation.amazighBonus.toFixed(2)}`);
    }
    if (isPeExempt) {
      lines.push(`الوضعية: معفى من التربية البدنية`);
    }
    lines.push(`احسب معدلك عبر: https://moadaldz.pages.dev/bac`);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const handleSaveToLocal = () => {
    trackBacCalculationEvent(currentStream.id, currentStream.name);
    const streamTitle = activeSubOption
      ? `${currentStream.name} (${activeSubOption.label})`
      : currentStream.name;

    const item: SavedResult = {
      id: 'bac_' + Date.now(),
      title: `بكالوريا 2026/2027 — ${streamTitle}`,
      date: new Date().toLocaleDateString('ar-DZ', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      cycle: 'secondary',
      levelName: streamTitle,
      average: Number(calculation.average.toFixed(2)),
      totalWeightedPoints: Number(calculation.totalPoints.toFixed(2)),
      totalCoef: calculation.effectiveTotalCoef,
      isPassed: calculation.average >= 10,
      type: 'bac',
      subjectsSnapshot: calculation.subjectRows
        .filter((r) => !r.isExempted)
        .map((r) => ({
          name: r.displayName,
          coef: r.coef,
          mark: r.parsed.value ?? 0
        }))
    };

    onSaveResult(item);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2500);
  };

  return (
    <div className="space-y-8 pb-16 md:pb-4 text-right">
      {/* 1. بطاقة العنوان واختيار الشعبة */}
      <section className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-200 shadow-xs space-y-5">
        <div className="border-b border-slate-100 pb-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>بكالوريا الجزائر · الموسم الدراسي 2026/2027</span>
            </span>
            <span className="text-xs font-semibold text-slate-500">
              7 شعب رسمية · حساب محلي فوري
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 leading-snug">
            حاسبة معدل البكالوريا في الجزائر 2026/2027 لجميع الشعب
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
            اختر شعبتك الدراسية ليتم تحديث المواد والمعاملات الرسمية تلقائياً، مع دعم خيار الإعفاء من التربية البدنية واحتساب نقاط اللغة الأمازيغية الاختيارية وفق القواعد المعمول بها.
          </p>
          <div className="pt-1">
            <a
              href="#orientation-guide"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 underline"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>الانتقال مباشرة إلى مرشد التخصصات والجامعات بعد البكالوريا</span>
            </a>
          </div>
        </div>

        {/* اختيار الشعبة */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label htmlFor="bac-stream-select" className="text-xs font-bold text-slate-800">
              اختر الشعبة الدراسية:
            </label>
            <span className="text-[11px] text-slate-500 font-medium">
              تتحدّث قائمة المواد والمعاملات فور تغيير الشعبة
            </span>
          </div>

          {/* أزرار سريعة للشعب السبع */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {BAC_STREAMS.map((stream) => {
              const active = stream.id === selectedStreamId;
              const baseCoef = stream.subjects.reduce((acc, s) => acc + s.coef, 0);
              return (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => handleSelectStream(stream.id)}
                  aria-pressed={active}
                  className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50/80 text-slate-800 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50'
                  }`}
                >
                  <span className="text-xs font-bold leading-snug">{stream.shortName}</span>
                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      active ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    المعاملات: {baseCoef}
                  </span>
                </button>
              );
            })}
          </div>

          {/* قائمة منسدلة مرافقة لسهولة الاختيار على الشاشات الصغيرة */}
          <div className="sm:hidden pt-1">
            <select
              id="bac-stream-select"
              value={selectedStreamId}
              onChange={(e) => handleSelectStream(e.target.value as BacStreamId)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {BAC_STREAMS.map((stream) => (
                <option key={stream.id} value={stream.id}>
                  {stream.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* خيار التخصص (لتقني رياضي) أو اللغة الثالثة (للغات أجنبية) */}
        {currentStream.subOptions && currentStream.subOptions.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="block text-xs font-bold text-slate-800">
              {currentStream.subOptionLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {currentStream.subOptions.map((opt) => {
                const isSelected = activeSubOption?.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSubOptionByStream((prev) => ({
                        ...prev,
                        [currentStream.id]: opt.id
                      }))
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* خيارات الحالات الاستثنائية في البكالوريا */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {/* خيار الإعفاء من التربية البدنية */}
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-900 block">
                معفى من التربية البدنية
              </span>
              <span className="text-[11px] text-slate-600 block">
                يعطّل حقل المادة ويطرح معاملها (1) من مجموع المعاملات.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPeExempt}
              aria-label="معفى من التربية البدنية"
              onClick={() => setIsPeExempt((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                isPeExempt ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                  isPeExempt ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* خيار اللغة الأمازيغية الاختيارية */}
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-900 block">
                  اللغة الأمازيغية (اختيارية - معامل 2)
                </span>
                <span className="text-[11px] text-slate-600 block">
                  تُضاف (العلامة − 10) × 2 إذا كانت فوق 10 دون زيادة مجموع المعاملات.
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hasAmazigh}
                aria-label="تفعيل اللغة الأمازيغية الاختيارية"
                onClick={() => setHasAmazigh((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                  hasAmazigh ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    hasAmazigh ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {hasAmazigh && (
              <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="amazigh-grade-input" className="text-xs font-bold text-slate-800">
                    نقطة الأمازيغية:
                  </label>
                  <input
                    id="amazigh-grade-input"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    placeholder="0 - 20"
                    value={rawAmazighGrade}
                    onChange={(e) => handleAmazighChange(e.target.value)}
                    className={`w-24 px-3 py-1.5 text-center font-bold text-xs rounded-xl border bg-white focus:outline-none focus:ring-2 ${
                      !calculation.parsedAmazigh.valid
                        ? 'border-red-400 text-red-700 focus:ring-red-200'
                        : 'border-slate-300 text-slate-900 focus:ring-emerald-500'
                    }`}
                  />
                </div>
                <div className="text-xs font-bold tabular-nums text-emerald-700">
                  {calculation.parsedAmazigh.valid
                    ? `+${calculation.amazighBonus.toFixed(2)} نقطة إضافية`
                    : calculation.parsedAmazigh.error}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. منطقة إدخال النقاط + بطاقة النتيجة */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* عمود المواد والنقاط */}
        <section className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                نقاط مواد {currentStream.name}
                {activeSubOption ? ` — ${activeSubOption.label}` : ''}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                أدخل العلامات من 0 إلى 20 (يُقبل إدخال الفاصلة العشرية مثل 14.5 أو 14,5)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleFillSampleGrades}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                مثال تجريبي
              </button>
              <button
                type="button"
                onClick={handleResetGrades}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة تعيين النقاط</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {calculation.subjectRows.map((row) => {
              const hasFieldError = !row.parsed.valid;
              return (
                <div
                  key={row.id}
                  className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    row.isExempted ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`bac-grade-${row.id}`}
                        className="text-xs sm:text-sm font-bold text-slate-900"
                      >
                        {row.displayName}
                      </label>
                      {row.isExempted && (
                        <span className="text-[11px] font-bold text-amber-800">
                          (معفى)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium tabular-nums">
                      المعامل: {row.isExempted ? '0 (معفى)' : row.coef}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1.5">
                        <input
                          id={`bac-grade-${row.id}`}
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          disabled={row.isExempted}
                          placeholder={row.isExempted ? 'معفى' : '0 - 20'}
                          value={row.isExempted ? '' : row.raw}
                          onChange={(e) => handleGradeChange(row.id, e.target.value)}
                          className={`w-24 px-3 py-2 text-center font-bold text-sm rounded-xl border tabular-nums focus:outline-none focus:ring-2 transition-colors ${
                            row.isExempted
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : hasFieldError
                                ? 'bg-red-50/40 border-red-400 text-red-700 focus:ring-red-200'
                                : 'bg-white border-slate-300 text-slate-900 focus:ring-emerald-500 focus:border-emerald-500'
                          }`}
                        />
                        <span className="text-xs text-slate-400 font-semibold">/ 20</span>
                      </div>
                      {hasFieldError && (
                        <span className="text-[10px] text-red-600 font-semibold mt-1">
                          {row.parsed.error}
                        </span>
                      )}
                    </div>

                    <div className="w-24 text-left tabular-nums">
                      <span className="text-[10px] text-slate-400 block">المجموع</span>
                      <span className="text-xs font-bold text-slate-800">
                        {row.isExempted ? '—' : row.weightedPoints.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* عمود بطاقة النتيجة والخطوة التالية */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          {/* بطاقة النتيجة النهائية */}
          <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white p-6 rounded-3xl shadow-xl border border-emerald-700/40 space-y-5 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-100">
                النتيجة التقديرية للبكالوريا 2026/2027
              </span>
              <span className="text-xs font-bold text-amber-300">
                {currentStream.shortName}
              </span>
            </div>

            {calculation.hasErrors && (
              <div className="p-3 rounded-2xl bg-red-950/60 border border-red-300/40 text-red-100 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>توجد علامات خارج المجال المسموح (0 إلى 20). يرجى تصحيحها للحصول على معدل دقيق.</span>
              </div>
            )}

            {/* المعدل النهائي */}
            <div className="space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tight tabular-nums">
                  {calculation.average.toFixed(2)}
                </span>
                <span className="text-base text-emerald-100 font-bold">/ 20</span>
              </div>
              <p className="text-xs text-emerald-100/90">
                {currentStream.name}
                {activeSubOption ? ` (${activeSubOption.label})` : ''}
              </p>
            </div>

            {/* المجموع العام ومجموع المعاملات الفعلي */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
              <div className="bg-white/10 rounded-2xl p-3">
                <span className="text-[11px] text-emerald-100 block">المجموع العام للنقاط</span>
                <span className="text-lg font-black tabular-nums">
                  {calculation.totalPoints.toFixed(2)}
                </span>
                {calculation.amazighBonus > 0 && (
                  <span className="text-[10px] text-amber-300 block font-semibold mt-0.5 tabular-nums">
                    شامل +{calculation.amazighBonus.toFixed(2)} أمازيغية
                  </span>
                )}
              </div>

              <div className="bg-white/10 rounded-2xl p-3">
                <span className="text-[11px] text-emerald-100 block">مجموع المعاملات الفعلي</span>
                <span className="text-lg font-black tabular-nums">
                  {calculation.effectiveTotalCoef}
                </span>
                {isPeExempt && (
                  <span className="text-[10px] text-emerald-200 block font-semibold mt-0.5">
                    تم خصم معامل الرياضة (1)
                  </span>
                )}
              </div>
            </div>

            {/* التقدير أو الرسالة التشجيعية */}
            <div className="p-4 rounded-2xl bg-emerald-950/45 border border-white/15 space-y-1.5">
              {calculation.enteredCount === 0 ? (
                <div className="flex items-start gap-2 text-xs text-emerald-100">
                  <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>
                    أدخل علاماتك في الجدول المقابل ليتم حساب المعدل النهائي والتقدير فوراً.
                  </span>
                </div>
              ) : calculation.mention.isPassed ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-black text-amber-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>التقدير: {calculation.mention.label} — ناجح بإذن الله</span>
                  </div>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">
                    نتيجة رائعة! يمكنك حفظ كشف المحاكاة في المتصفح أو مشاركته مع أصدقائك.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-black text-amber-300">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>تحتاج لمجهود إضافي للوصول إلى 10.00</span>
                  </div>
                  <p className="text-xs text-emerald-100 leading-relaxed tabular-nums">
                    لا تقلق، ما زالت الفرصة أمامك! ينقصك{' '}
                    <strong className="text-white">{calculation.remainingAveragePoints.toFixed(2)}</strong>{' '}
                    نقطة في المعدل (أي ما يعادل{' '}
                    <strong className="text-white">{calculation.remainingWeightedPoints.toFixed(2)}</strong>{' '}
                    نقطة موزونة إضافية) لبلوغ عتبة النجاح 10.00/20.
                  </p>
                </div>
              )}
            </div>

            {/* أزرار سريعة */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyResult}
                className="flex-1 min-w-[150px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedNotification ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>تم نسخ النتيجة!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ النتيجة لمشاركتها</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSaveToLocal}
                className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {savedNotification ? (
                  <>
                    <Check className="w-4 h-4 text-amber-300" />
                    <span>تم الحفظ</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>حفظ</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetGrades}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-50 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة تعيين النقاط</span>
              </button>
            </div>

            <a
              href="#orientation-guide"
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-950/50 hover:bg-emerald-950/75 border border-white/15 text-emerald-100 hover:text-white text-xs font-bold flex items-center justify-between gap-2 transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-amber-300" />
                <span>استكشف التخصصات والجامعات المناسبة لمعدلك</span>
              </span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </a>
          </section>

          {/* بطاقة الخطوة التالية للربط الداخلي */}
          <section className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                الخطوة التالية في تحضيرك للثانوي والبكالوريا
              </h2>
              <p className="text-xs text-slate-600">
                استفد من باقي أدوات معدل DZ للتخطيط الجيد وحساب أهدافك الفصلية:
              </p>
            </div>

            <div className="space-y-2">
              <a
                href="/semestre"
                onClick={(e) => handleLinkClick(e, '/semestre')}
                className="p-3 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block group-hover:text-emerald-800">
                      حاسبة المعدل الفصلي للثانوي
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      احسب معدلك الفصلي بالتقويم والفرض والاختبار والمعاملات
                    </span>
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 shrink-0" />
              </a>

              <a
                href="/target-grade"
                onClick={(e) => handleLinkClick(e, '/target-grade')}
                className="p-3 rounded-2xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block group-hover:text-amber-900">
                      كم أحتاج للنجاح؟ (حاسبة الأهداف)
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      اعرف النقطة المطلوبة في المادة المستهدفة لبلوغ معدلك المنشود
                    </span>
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-amber-800 shrink-0" />
              </a>

              <a
                href="/guide/how-to-order-university-choices-bac-algeria"
                onClick={(e) => handleLinkClick(e, '/guide/how-to-order-university-choices-bac-algeria')}
                className="p-3 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block group-hover:text-emerald-800">
                      كيف أرتّب رغباتي الجامعية بعد البكالوريا بذكاء؟
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      خطوات عملية للتوازن بين المعدل والشعبة والرغبة الفعلية
                    </span>
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 shrink-0" />
              </a>

              <a
                href="/guide/calcul-moyenne-trimestrielle-algerie"
                onClick={(e) => handleLinkClick(e, '/guide/calcul-moyenne-trimestrielle-algerie')}
                className="p-3 rounded-2xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      دليل المعاملات وقواعد حساب المعدل
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      تعرّف على المعادلات التربوية المعتمدة وطريقة التقييم
                    </span>
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-slate-700 shrink-0" />
              </a>
            </div>
          </section>
        </div>
      </div>

      {/* 3. مرشد التخصصات والجامعات بعد البكالوريا (مرتبط تلقائياً بالشعبة والمعدل المحسوب) */}
      <BacOrientationGuide
        calculatedStreamId={selectedStreamId}
        calculatedAverage={calculation.average}
        hasEnteredAnyGrade={calculation.enteredCount > 0}
      />

      {/* 4. محتوى تعليمي وجدول معاملات مختصر لرفع جودة الصفحة في محركات البحث */}
      <section className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              كيف يُحسب معدل البكالوريا في الجزائر 2026/2027؟
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              تُضرب نقطة كل مادة في معاملها المحدد حسب الشعبة، ثم يُجمع ناتج جميع المواد وتُضاف نقاط اللغة الأمازيغية الإضافية إن وُجدت، ويُقسم المجموع الكلي على مجموع المعاملات الفعلي للشعبة (بعد خصم معامل التربية البدنية في حالة الإعفاء).
            </p>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-800 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                يُعتبر المترشح ناجحاً في شهادة البكالوريا عند حصوله على معدل عام يساوي أو يفوق{' '}
                <strong className="tabular-nums">10.00 / 20</strong>.
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              احتساب اللغة الأمازيغية والإعفاء من التربية البدنية
            </h2>
            <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>المعفى من التربية البدنية:</strong> لا تُحسب نقطة للمادة ويُطرح معاملها (<strong>1</strong>) من مجموع المعاملات النهائي للشعبة.
              </li>
              <li>
                <strong>اللغة الأمازيغية (اختيارية):</strong> إذا تحصل المترشح على نقطة تفوق <strong>10/20</strong>، يُضاف الفرق مضروباً في 2 (<span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">(النقطة - 10) × 2</span>) إلى المجموع الكلي للنقاط دون زيادة 2 في مجموع المعاملات، أما إذا كانت 10 أو أقل فتُحتسب 0 نقطة إضافية.
              </li>
            </ul>
          </div>
        </div>

        {/* جدول مختصر لمعاملات الشعب السبع */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            جدول مجموع معاملات البكالوريا في الجزائر لجميع الشعب (2026/2027)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="py-3 px-3 font-bold">الشعبة</th>
                  <th className="py-3 px-3 font-bold">أبرز المواد الأساسية</th>
                  <th className="py-3 px-3 font-bold">مجموع المعاملات</th>
                  <th className="py-3 px-3 font-bold">للمعفى من الرياضة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {BAC_STREAMS.map((stream) => {
                  const totalCoef = stream.subjects.reduce((acc, s) => acc + s.coef, 0);
                  const topSubjects = stream.subjects
                    .slice(0, 3)
                    .map((s) => `${s.name} (${s.coef})`)
                    .join('، ');
                  return (
                    <tr key={stream.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{stream.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{topSubjects}</td>
                      <td className="py-2.5 px-3 font-bold tabular-nums text-emerald-800">{totalCoef}</td>
                      <td className="py-2.5 px-3 font-semibold tabular-nums text-slate-700">
                        {totalCoef - 1}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
