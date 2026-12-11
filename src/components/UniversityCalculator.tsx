/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * حاسبة المعدل الجامعي ونظام الأرصدة LMD في الجزائر
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Award, Plus, Trash2, RotateCcw, Save, Printer, 
  Copy, ShieldCheck, CheckCircle2, AlertTriangle, BookOpen, Info,
  ArrowLeft, Calculator, Sparkles, TrendingUp
} from 'lucide-react';
import { UNIVERSITY_CURRICULA } from '../data/curriculumData';
import { CalculationService } from '../services/calculationService';
import { UniversityModule, SavedResult } from '../types';

interface UniversityCalculatorProps {
  onSaveResult: (result: SavedResult) => void;
  navigate?: (path: string) => void;
}

const UNIVERSITY_FAQ_ITEMS = [
  {
    question: 'كيف أحسب معدل السداسي الجامعي؟',
    answer:
      'لحساب معدل السداسي الجامعي، اختر أولاً تخصصك (L1 MI أو L1 ST)، ثم أدخل علامة التقييم المستمر (TD بنسبة 40%) وعلامة الامتحان النهائي (بنسبة 60%) لكل مقياس. تحسب الحاسبة معدل كل مقياس آلياً ثم تضربه في معامله وتقسم مجموع النقاط الموزونة على مجموع المعاملات لاستخراج معدل السداسي من 20.'
  },
  {
    question: 'ما الفرق بين L1 MI وL1 ST؟',
    answer:
      'تخصص L1 MI مخصص لكلية الرياضيات والإعلام الآلي ويضم 7 مقاييس افتراضية بمجموع معاملات 17 وأهمها التحليل الرياضي 1، الجبر 1، والخوارزميات وهياكل بيانات 1. أما تخصص L1 ST فمخصص لكلية العلوم والتكنولوجيا ويضم 7 مقاييس افتراضية بمجموع معاملات 14 أبرزها الرياضيات 1، الفيزياء 1، الكيمياء 1، والإعلام الآلي 1، بينما يشترك التخصصان في مجموع 30 رصيداً للسداسي.'
  },
  {
    question: 'كيف أحسب الأرصدة الجامعية؟',
    answer:
      'كل مقياس جامعي يملك عدداً محدداً من الأرصدة (Crédits) مثل 6 أو 5 أو 4 أو 2 رصيداً. إذا بلغ معدل المقياس 10.00/20 فأكثر يصبح المقياس مستوفى وتكتسب أرصدته مباشرة. أما إذا كان معدل السداسي العام أقل من 10/20 فلا تكتسب إلا أرصدة المقاييس المستوفاة فقط.'
  },
  {
    question: 'كيف أعرف إن كنت قد اكتسبت 30 رصيداً؟',
    answer:
      'تظهر النتيجة مباشرة في بطاقة «الأرصدة المكتسبة (Crédits)» وفي بطاقة «الوضعية الأكاديمية» أعلى الجدول؛ فإذا استوفيت جميع المقاييس بمعدل 10 فأكثر أو بلغت معدل سداسي عام يساوي أو يفوق 10.00/20، يُطبق التعويض السداسي التلقائي وتظهر العبارة «30 من 30 رصيداً» مع تأكيد اكتساب كامل الأرصدة.'
  },
  {
    question: 'كيف أستعمل محاكاة الاستدراك؟',
    answer:
      'في جدول المقاييس، انتقل إلى عمود «الاستدراك (إن وجد)» وأدخل العلامة المتوقعة أو المتحصل عليها في امتحان الاستدراك للمقياس غير المستوفى. يعتمد المحرك تلقائياً العلامة الأفضل MAX(الامتحان الأولي، الاستدراك) بنسبة 60% مع علامة التقييم المستمر TD بنسبة 40%، ويُحدث معدل المقياس ومعدل السداسي والأرصدة فوراً.'
  }
];

export const UniversityCalculator: React.FC<UniversityCalculatorProps> = ({ onSaveResult, navigate }) => {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>('univ_l1_mi');
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  const [savedNotification, setSavedNotification] = useState<boolean>(false);

  const l1MiCurriculum = UNIVERSITY_CURRICULA.find(c => c.id === 'univ_l1_mi');
  const l1StCurriculum = UNIVERSITY_CURRICULA.find(c => c.id === 'univ_l1_st');

  useEffect(() => {
    const scriptId = 'university-lmd-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const jsonLdData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'حاسبة معدل الجامعة LMD الجزائر — حساب معدل L1 MI و L1 ST 2026',
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          inLanguage: 'ar-DZ',
          url: window.location.origin + '/university',
          description:
            'حاسبة معدل الجامعة LMD الجزائر لحساب معدل السداسي الجامعي 2026، حساب معدل L1 ST وحساب معدل L1 MI مع الأرصدة (30 رصيداً)، التعويض السداسي التلقائي ومحاكاة الاستدراك.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'DZD'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: UNIVERSITY_FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer
            }
          }))
        }
      ]
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLdData);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, []);

  const initialModules = useMemo(() => {
    const cur = UNIVERSITY_CURRICULA.find(c => c.id === selectedCurriculumId);
    return cur ? JSON.parse(JSON.stringify(cur.modules)) : UNIVERSITY_CURRICULA[0].modules;
  }, [selectedCurriculumId]);

  const [modules, setModules] = useState<UniversityModule[]>(initialModules);

  // تحديث المقاييس عند تبديل التخصص
  const handleCurriculumChange = (id: string) => {
    setSelectedCurriculumId(id);
    const cur = UNIVERSITY_CURRICULA.find(c => c.id === id);
    if (cur) {
      setModules(JSON.parse(JSON.stringify(cur.modules)));
    }
  };

  const updateModuleField = (id: string, field: keyof UniversityModule, val: any) => {
    setModules(prev => prev.map(m => m.id === id ? { ...m, [field]: val } : m));
  };

  const addModule = () => {
    const newMod: UniversityModule = {
      id: 'm_' + Date.now(),
      name: 'مقياس اختياري جديد',
      coef: 2,
      credits: 4,
      td: 12,
      exam: 10,
      tdWeight: 0.40,
      examWeight: 0.60
    };
    setModules(prev => [...prev, newMod]);
  };

  const removeModule = (id: string) => {
    setModules(prev => prev.filter(m => m.id !== id));
  };

  // الحساب الأكاديمي الدقيق عبر CalculationService
  const results = useMemo(() => {
    return CalculationService.calculateUniversitySemester(modules);
  }, [modules]);

  // حفظ النتيجة
  const handleSave = () => {
    const cur = UNIVERSITY_CURRICULA.find(c => c.id === selectedCurriculumId);
    const item: SavedResult = {
      id: 'univ_' + Date.now(),
      title: `${cur?.branch || 'الجامعة LMD'} — معدل السداسي`,
      date: new Date().toLocaleDateString('ar-DZ', { year: 'numeric', month: 'short', day: 'numeric' }),
      cycle: 'university',
      levelName: cur?.branch || 'نظام LMD الجامعي',
      average: results.semesterAverage,
      totalWeightedPoints: results.totalWeightedPoints,
      totalCoef: results.totalCoef,
      isPassed: results.isSemesterPassed,
      type: 'university',
      subjectsSnapshot: results.moduleResults.map(m => ({
        name: m.name,
        coef: modules.find(x => x.id === m.id)?.coef || 1,
        mark: m.average
      }))
    };

    onSaveResult(item);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2500);
  };

  const handleCopy = () => {
    const cur = UNIVERSITY_CURRICULA.find(c => c.id === selectedCurriculumId);
    const text = `🎓 نتيجتي الجامعية في نظام LMD — عبر منصة «معدل DZ»:\n` +
      `التخصص: ${cur?.branch || 'LMD'}\n` +
      `معدل السداسي: ${results.semesterAverage} / 20\n` +
      `الأرصدة المكتسبة: ${results.acquiredCredits} من ${results.totalCredits} رصيداً\n` +
      `الوضعية: ${results.isSemesterPassed ? 'سداسي مكتسب بالتعويض التلقائي 🎉' : 'استدراك مطلوب للمقاييس غير المستوفاة'}\n` +
      `رابط الحاسبة: https://moadel-dz.com/university`;

    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  return (
    <div className="space-y-8">
      
      {/* الترويسة الأكاديمية بتدرج أخضر زمردي متناسق (Emerald-900 إلى Emerald-600) */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white p-7 md:p-9 rounded-3xl shadow-xl space-y-4 relative overflow-hidden border border-emerald-700/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-amber-400 text-slate-950 font-black px-3 py-1 rounded-full text-xs flex items-center gap-1.5 shadow-xs">
              <Award className="w-3.5 h-3.5 text-slate-950" />
              مرجع استرشادي لنظام التعليم العالي LMD (القرار 712)
            </span>
          </div>

          <h1 className="text-2xl md:text-4xl font-black tracking-tight mb-2">
            حاسبة معدل الجامعة LMD الجزائر — حساب معدل L1 MI و L1 ST 2026
          </h1>
          <p className="text-emerald-100/90 text-xs md:text-sm leading-relaxed max-w-2xl">
            أداة استرشادية لحساب معدل السداسي الجامعي 2026 لتخصصي رياضيات وإعلام آلي (L1 MI) وعلوم وتكنولوجيا (L1 ST)، مع حساب معدل المقاييس، الأرصدة المكتسبة (30 رصيداً)، التعويض السداسي التلقائي عند 10/20، ومحاكاة امتحان الاستدراك الجامعي.
          </p>

          {/* اختيار التخصص الجامعي */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
            <label className="text-xs font-bold text-emerald-200 shrink-0">اختر الجذع المشترك أو الكلية:</label>
            <select
              value={selectedCurriculumId}
              onChange={(e) => handleCurriculumChange(e.target.value)}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold focus:outline-none backdrop-blur-xs"
            >
              {UNIVERSITY_CURRICULA.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                  {c.branch} ({c.faculty})
                </option>
              ))}
            </select>

            <button
              onClick={addModule}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto transition-all shadow-xs shadow-amber-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة مقياس جديد</span>
            </button>
          </div>
        </div>
      </div>

      {/* لوحة نتائج السداسي الجامعي */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">المعدل العام للسداسي</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-800">{results.semesterAverage}</span>
            <span className="text-xs text-slate-400">/ 20</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            مجموع النقاط: {results.totalWeightedPoints} | مجموع المعاملات: {results.totalCoef}
          </span>
        </div>

        <div className={`p-5 rounded-2xl border ${
          results.isSemesterPassed 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950' 
            : 'bg-amber-50 border-amber-300 text-amber-950'
        }`}>
          <span className="text-xs font-bold block mb-1">الأرصدة المكتسبة (Crédits)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black">{results.acquiredCredits}</span>
            <span className="text-xs opacity-70">من {results.totalCredits} رصيداً</span>
          </div>
          <span className="text-[11px] block mt-2 font-medium">
            {results.compensationApplied 
              ? '✨ اكتساب كامل الأرصدة (30) بمبدأ التعويض السداسي' 
              : results.isSemesterPassed 
              ? 'سداسي ناجح ومستوفى' 
              : 'أرصدة المقاييس المستوفاة فقط (دون التعويض)'}
          </span>
        </div>

        <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
          results.isSemesterPassed ? 'bg-indigo-900 text-white border-indigo-900' : 'bg-slate-800 text-white border-slate-800'
        }`}>
          <div>
            <span className="text-xs opacity-80 block mb-1">الوضعية الأكاديمية</span>
            <span className="text-lg font-black block leading-tight">
              {results.isSemesterPassed ? 'سداسي ناجح ومكتسب بالتعويض 🎉' : 'سداسي غير مستوفى (استدراك)'}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-white/20">
            <button
              onClick={handleSave}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs shadow-amber-200 transition-all active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedNotification ? 'تم الحفظ!' : 'حفظ'}</span>
            </button>
            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 border border-white/20 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedNotification ? 'تم النسخ!' : 'نسخ'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 border border-white/20 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

      </div>

      {/* جدول المقاييس الجامعية */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-xs text-slate-700">جدول المقاييس وحساب معدل السداسي والأرصدة</h2>
          <span className="text-xs text-slate-500">
            صيغة المقياس: (TD × 40%) + (MAX[امتحان، استدراك] × 60%)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">المقياس (Module)</th>
                <th className="p-3.5 w-16">المعامل</th>
                <th className="p-3.5 w-16">الأرصدة</th>
                <th className="p-3.5 w-24">التقييم TD (40%)</th>
                <th className="p-3.5 w-24">الامتحان (60%)</th>
                <th className="p-3.5 w-28">الاستدراك (إن وجد)</th>
                <th className="p-3.5 w-24">معدل المقياس</th>
                <th className="p-3.5 w-24">الحالة</th>
                <th className="p-3.5 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.moduleResults.map((m) => {
                const rawModule = modules.find(x => x.id === m.id)!;
                return (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-800">
                      <input
                        type="text"
                        value={rawModule.name}
                        onChange={(e) => updateModuleField(m.id, 'name', e.target.value)}
                        className="bg-transparent border-none font-bold text-slate-800 focus:outline-none focus:bg-white p-1 rounded"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={rawModule.coef}
                        onChange={(e) => updateModuleField(m.id, 'coef', parseFloat(e.target.value) || 1)}
                        className="w-12 p-1 text-center font-bold text-slate-900 border border-slate-300 rounded-lg bg-white"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="1"
                        max="15"
                        value={rawModule.credits}
                        onChange={(e) => updateModuleField(m.id, 'credits', parseFloat(e.target.value) || 1)}
                        className="w-12 p-1 text-center font-black border border-slate-300 rounded-lg bg-white text-indigo-900"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        value={rawModule.td ?? ''}
                        onChange={(e) => updateModuleField(m.id, 'td', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className="w-16 p-1 text-center font-bold text-slate-900 border border-slate-300 rounded-lg bg-white"
                        placeholder="—"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        value={rawModule.exam ?? ''}
                        onChange={(e) => updateModuleField(m.id, 'exam', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className="w-16 p-1 text-center font-black text-slate-900 border border-slate-300 rounded-lg bg-white"
                        placeholder="—"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        value={rawModule.rattrapage ?? ''}
                        onChange={(e) => updateModuleField(m.id, 'rattrapage', e.target.value ? parseFloat(e.target.value) : undefined)}
                        className="w-16 p-1 text-center border border-indigo-300 rounded-lg bg-indigo-50/70 text-indigo-950 font-black"
                        placeholder="—"
                      />
                    </td>
                    <td className="p-3 font-bold">
                      <span className={`px-2 py-0.5 rounded font-black ${m.average >= 10 ? 'text-emerald-950 bg-emerald-100' : 'text-amber-950 bg-amber-100'}`}>
                        {m.average}
                      </span>
                    </td>
                    <td className="p-3">
                      {m.isPassed ? (
                        <span className="text-[10px] text-emerald-950 font-bold bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
                          مستوفى ({m.credits} رصيد)
                        </span>
                      ) : (
                        <span className="text-[10px] text-amber-950 font-bold bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                          غير مستوفى
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      {modules.length > 2 && (
                        <button
                          onClick={() => removeModule(m.id)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* قسم المحتوى التعريفي والدليل الشامل لنظام LMD */}
      <section className="bg-white text-slate-800 rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-6 text-right">
        <div className="border-b border-slate-100 pb-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span>دليل الطالب الجامعي 2026</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-slate-900">
            كيف يُحسب معدل السداسي والمعدل السنوي في نظام LMD؟
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            توفر <strong>حاسبة معدل الجامعة LMD الجزائر</strong> في منصة «معدل DZ» طريقة دقيقة لطلبة السنة الأولى جامعي (خصوصاً تخصصي <strong>L1 MI</strong> و<strong>L1 ST 2026</strong>) لفهم كيفية حساب النقاط والانتقال وفق القرار الوزاري رقم 712. يمر الحساب بأربع مراحل مترابطة:
          </p>
        </div>

        {/* شرح مبسط لمعدل المادة، الوحدة، السداسي، والمعدل السنوي */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              1. معدل المادة (Examen و CC / TD / TP والمعامل)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              يُحسب معدل كل مقياس بدمج علامة <strong>الامتحان النهائي (Examen)</strong> مع علامة <strong>المراقبة المستمرة (CC / TD / TP)</strong> وفق النسبة المعتمدة في الكلية (غالباً 60% للامتحان و40% للأعمال الموجهة/التطبيقية)، ثم يُضرب معدل المادة في <strong>معاملها (Coefficient)</strong> عند جمع نقاط السداسي.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              2. معدل الوحدة التعليمية (UE)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              تُجمع المواد المتقاربة في وحدات تعليمية (أساسية، منهجية، استكشافية، أفقية). يُحسب معدل الوحدة بجمع جداء (معدل كل مادة × معاملها) داخل الوحدة وقسمته على مجموع معاملات الوحدة؛ وعند بلوغ <strong>10.00 / 20</strong> تُكتسب الوحدة بأرصدتها كاملة بالتعويض الداخلي.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              3. معدل السداسي (Moyenne du semestre)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              يُجمع ناتج (معدل كل مادة × معاملها) لجميع مقاييس السداسي ثم يُقسم على مجموع معاملات السداسي. إذا بلغ معدل السداسي <strong>10.00 / 20</strong> أو أكثر، ينجح الطالب في السداسي ويكتسب كامل أرصدته (<strong>30 رصيداً</strong>) تلقائياً بالتعويض السداسي.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              4. المعدل السنوي (Moyenne annuelle)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              يجمع المعدل السنوي بين نتيجتي السداسيين (S1 وS2) عبر المتوسط <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-900">(معدل S1 + معدل S2) ÷ 2</span> (أو بالجمع الموزون إذا اختلفت معاملات السداسيين)، ويمنح الطالب انتقالاً كاملاً بـ 60 رصيداً إذا بلغ <strong>10.00 / 20</strong>.
            </p>
          </div>
        </div>

        {/* مثال تطبيقي بالأرقام */}
        <div className="p-4 sm:p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
          <h3 className="text-sm sm:text-base font-black text-emerald-950 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>مثال تطبيقي بالأرقام: الفرق بين نجاح السداسي وحساب المعدل السنوي</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
            لنفترض أن طالباً في السنة الأولى تحصل في <strong>السداسي الأول (S1)</strong> على معدل <strong>9.40 / 20</strong> واكتسب فيه 18 رصيداً فقط من المواد التي فاق معدلها 10، ثم اجتهد في <strong>السداسي الثاني (S2)</strong> وتحصل على معدل <strong>10.80 / 20</strong>:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
            <li>
              <strong>على مستوى السداسي منفرداً:</strong> يُعد السداسي الأول غير مستوفى لأن <span className="font-mono font-bold">9.40 &lt; 10.00</span> (لم يتحصل على 30 رصيداً فيه)، بينما السداسي الثاني مستوفى تماماً لأن <span className="font-mono font-bold">10.80 ≥ 10.00</span> ويكتسب فيه 30 رصيداً بالتعويض.
            </li>
            <li>
              <strong>على مستوى المعدل السنوي:</strong> نجمع المعدلين ونقسم على 2: <span className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 font-bold text-emerald-900">(9.40 + 10.80) ÷ 2 = 10.10 / 20</span>.
            </li>
            <li>
              <strong>النتيجة النهائية:</strong> رغم تعثر الطالب في السداسي الأول بمعدل 9.40، إلا أن معدله السنوي بلغ <strong>10.10 / 20</strong>، وبذلك ينتقل إلى السنة الموالية ويكتسب كامل أرصدة السنة (<strong>60 رصيداً</strong>) بفضل <strong>التعويض السنوي</strong> بين السداسيين.
            </li>
          </ul>
        </div>

        {/* شرح التخصصين المدعومين فعلياً */}
        <div className="space-y-3 pt-2">
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            التخصصات الجامعية المدعومة حالياً في الحاسبة (L1 MI و L1 ST)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* بطاقة L1 MI */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  حساب معدل L1 MI (رياضيات وإعلام آلي)
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">
                  30 رصيداً · معامل 17
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {l1MiCurriculum?.faculty || 'كلية الرياضيات والإعلام الآلي'} — يضم 7 مقاييس أساسية ومعتمدة في الجذع المشترك:
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-700">
                {l1MiCurriculum?.modules.map((mod) => (
                  <li key={mod.id}>
                    <strong>{mod.name}:</strong> معامل {mod.coef} — {mod.credits} {mod.credits > 2 ? 'أرصدة' : 'رصيدان'}
                  </li>
                ))}
              </ul>
            </div>

            {/* بطاقة L1 ST */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  حساب معدل L1 ST (علوم وتكنولوجيا 2026)
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 shrink-0">
                  30 رصيداً · معامل 14
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {l1StCurriculum?.faculty || 'كلية العلوم والتكنولوجيا'} — يضم 7 مقاييس رئيسية للجذع المشترك علوم وتكنولوجيا:
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-700">
                {l1StCurriculum?.modules.map((mod) => (
                  <li key={mod.id}>
                    <strong>{mod.name}:</strong> معامل {mod.coef} — {mod.credits} {mod.credits > 2 ? 'أرصدة' : 'رصيدان'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* كيفية استعمال الحاسبة + آلية الحساب */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              خطوات استعمال حاسبة المعدل الجامعي LMD
            </h2>
            <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>اختيار التخصص:</strong> حدد من القائمة العلوية تخصصك (<strong>L1 MI</strong> أو <strong>L1 ST</strong>) ليتم تحميل المقاييس بمعاملاتها وأرصدتها تلقائياً.
              </li>
              <li>
                <strong>إدخال العلامات:</strong> أدخل نقطة التقييم المستمر (TD) ونقطة الامتحان لكل مقياس، مع إمكانية تعديل المعامل أو الرصيد يدوياً إذا استدعت كليتك ذلك.
              </li>
              <li>
                <strong>تخصيص المقاييس:</strong> يمكنك إضافة مقياس جديد عبر زر <strong>«إضافة مقياس جديد»</strong> أو حذف أي مقياس إضافي بضغطة زر.
              </li>
              <li>
                <strong>حفظ ومشاركة النتيجة:</strong> استعمل أزرار <strong>حفظ</strong>، <strong>نسخ</strong>، أو <strong>طباعة</strong> لتوثيق كشف محاكاة السداسي.
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              آلية التعويض وحساب الاستدراك في نظام LMD
            </h2>
            <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <li>
                <strong>معدل المقياس:</strong> يُحسب وفق الصيغة المعتمدة <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">(TD × 40%) + (الامتحان × 60%)</span>.
              </li>
              <li>
                <strong>حساب معدل السداسي الجامعي:</strong> يُضرب معدل كل مقياس في معامله ثم يُقسم المجموع على إجمالي المعاملات مع التدوير لرقمين عشريين.
              </li>
              <li>
                <strong>الأرصدة والتعويض السداسي:</strong> كل مقياس بمعدل ≥ 10/20 يكتسب أرصدته مباشرة، وعند بلوغ معدل السداسي <strong>10.00/20</strong> فأكثر يكتسب الطالب كامل الـ <strong>30 رصيداً</strong> تلقائياً بمبدأ التعويض.
              </li>
              <li>
                <strong>محاكاة الاستدراك:</strong> عند إدخال نقطة في خانة «الاستدراك (إن وجد)»، يعتمد المحرك تلقائياً النقطة الأعلى <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">MAX(الامتحان، الاستدراك)</span> بنسبة 60%.
              </li>
            </ul>
          </div>
        </div>

        {/* روابط داخلية مفيدة */}
        {navigate && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-slate-800">
              أدوات وشروحات ذات صلة في معدل DZ:
            </h3>
            <div className="flex flex-wrap gap-2">
              <a
                href="/guide/lmd-semester-annual-average-guide-algeria"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/guide/lmd-semester-annual-average-guide-algeria');
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>دليل حساب المعدل السداسي والسنوي LMD</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </a>
              <a
                href="/guide/university-passage-rattrapage-chances-algeria"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/guide/university-passage-rattrapage-chances-algeria');
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>الانتقال والاستدراك وحساب فرصك في الجامعة</span>
              </a>
              <a
                href="/guide/calcul-moyenne-universitaire-lmd"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/guide/calcul-moyenne-universitaire-lmd');
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>دليل نظام LMD والتعويض السداسي</span>
              </a>
              <a
                href="/rattrapage"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/rattrapage');
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>حاسبة الاستدراك للمتوسط والثانوي</span>
              </a>
              <a
                href="/semestre"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/semestre');
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-slate-700" />
                <span>حاسبة المعدل الفصلي</span>
              </a>
              <a
                href="/target-grade"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/target-grade');
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5 text-slate-700" />
                <span>العلامة المطلوبة للنجاح</span>
              </a>
            </div>
          </div>
        )}
      </section>

      {/* قسم أسئلة شائعة للطلاب (مرئي ومباشر بالكامل دون إخفاء) */}
      <section className="bg-white text-slate-800 rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs mb-24 space-y-5 text-right">
        <div className="border-b border-slate-100 pb-4 space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            أسئلة شائعة للطلاب حول المعدل الجامعي والأرصدة LMD
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            إجابات واضحة ومباشرة حول دور الرصيد، محاكاة العلامات، وآلية الحساب المعتمدة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">ما هو دور الرصيد (Crédits) في نظام LMD؟</h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              الرصيد يمثل الحجم الساعي والمجهود الدراسي لكل مقياس. يحتاج الطالب إلى <strong>30 رصيداً</strong> لاكتساب السداسي و<strong>60 رصيداً</strong> للسنة الجامعية. حتى في حال عدم بلوغ المعدل السنوي 10/20، تساعد الأرصدة المكتسبة في الانتقال إلى السنة الموالية «بديون» عند استيفاء الحد الأدنى من الأرصدة الذي تحدده الوزارة والجامعة.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">ما فائدة محاكاة العلامات قبل النتائج الرسمية؟</h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              تمنحك المحاكاة رؤية مسبقة لموقعك الأكاديمي فور انتهاء الامتحانات، وتساعدك على معرفة أثر علامات TD والامتحان في الوصول إلى عتبة 10.00/20، وتحديد المقاييس ذات الأولوية للمراجعة في حال احتجت إلى امتحان الاستدراك.
            </p>
          </div>

          {UNIVERSITY_FAQ_ITEMS.map((item, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-slate-900">{item.question}</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
