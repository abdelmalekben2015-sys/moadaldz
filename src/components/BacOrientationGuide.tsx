/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * بطاقة «مرشد التخصصات والجامعات بعد البكالوريا» — الموسم الجامعي 2026/2027
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Compass,
  GraduationCap,
  Search,
  Building2,
  MapPin,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Lightbulb,
  RefreshCw,
  Info
} from 'lucide-react';
import { BAC_STREAMS, BacStreamId } from '../data/bacStreamsData';
import {
  ORIENTATION_SEASON,
  ORIENTATION_DISCLAIMER,
  ORIENTATION_DOMAINS,
  ORIENTATION_PROGRAMS,
  DOMAIN_ADVISORY_TEMPLATES,
  OrientationDomain,
  OrientationProgram,
  OrientationRegion
} from '../data/orientationData';
import {
  trackOrientationUsageEvent,
  trackOrientationUniversitiesOpenEvent
} from '../services/analyticsService';

interface BacOrientationGuideProps {
  calculatedStreamId: BacStreamId;
  calculatedAverage: number;
  hasEnteredAnyGrade: boolean;
}

type CompatibilityStatus = 'suitable' | 'competitive' | 'nearby';
type CompatibilityFilter = 'all' | CompatibilityStatus;

interface EvaluatedProgram {
  program: OrientationProgram;
  status: CompatibilityStatus;
  gap: number;
}

const REGIONS: Array<'الكل' | OrientationRegion> = ['الكل', 'الوسط', 'الشرق', 'الغرب', 'الجنوب'];

function evaluateProgramCompatibility(
  studentAvg: number,
  referenceMinAverage: number
): CompatibilityStatus {
  if (studentAvg < 10) {
    return 'nearby';
  }
  if (studentAvg >= referenceMinAverage + 0.35 || (referenceMinAverage <= 10 && studentAvg >= 10)) {
    return 'suitable';
  }
  if (studentAvg >= referenceMinAverage - 0.75) {
    return 'competitive';
  }
  return 'nearby';
}

export const BacOrientationGuide: React.FC<BacOrientationGuideProps> = ({
  calculatedStreamId,
  calculatedAverage,
  hasEnteredAnyGrade
}) => {
  const defaultPreviewAverage = hasEnteredAnyGrade ? calculatedAverage : 13.5;

  const [isCustomScenario, setIsCustomScenario] = useState<boolean>(false);
  const [scenarioStreamId, setScenarioStreamId] = useState<BacStreamId>(calculatedStreamId);
  const [scenarioAverageRaw, setScenarioAverageRaw] = useState<string>(
    defaultPreviewAverage.toFixed(2)
  );
  const [selectedDomain, setSelectedDomain] = useState<'all' | OrientationDomain>('all');
  const [compatibilityFilter, setCompatibilityFilter] = useState<CompatibilityFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedProgramIds, setExpandedProgramIds] = useState<Record<string, boolean>>({});
  const [regionByProgram, setRegionByProgram] = useState<Record<string, 'الكل' | OrientationRegion>>({});
  const [uniSearchByProgram, setUniSearchByProgram] = useState<Record<string, string>>({});

  // مزامنة تلقائية مع الحاسبة عند عدم التخصيص اليدوي
  useEffect(() => {
    if (!isCustomScenario) {
      setScenarioStreamId(calculatedStreamId);
      const nextAvg = hasEnteredAnyGrade ? calculatedAverage : 13.5;
      setScenarioAverageRaw(nextAvg.toFixed(2));
    }
  }, [calculatedStreamId, calculatedAverage, hasEnteredAnyGrade, isCustomScenario]);

  const activeStream = useMemo(
    () => BAC_STREAMS.find((s) => s.id === scenarioStreamId) || BAC_STREAMS[0],
    [scenarioStreamId]
  );

  const parsedScenarioAverage = useMemo(() => {
    const normalized = scenarioAverageRaw.replace(/,/g, '.').trim();
    const num = parseFloat(normalized);
    if (isNaN(num)) return 0;
    return Math.max(0, Math.min(20, Math.round(num * 100) / 100));
  }, [scenarioAverageRaw]);

  // التخصصات المؤهلة للشعبة المختارة
  const streamEligiblePrograms = useMemo(() => {
    return ORIENTATION_PROGRAMS.filter((prog) => prog.eligibleStreams.includes(scenarioStreamId));
  }, [scenarioStreamId]);

  // المجالات المتاحة لهذه الشعبة
  const availableDomainsForStream = useMemo(() => {
    const domainSet = new Set(streamEligiblePrograms.map((p) => p.domain));
    return ORIENTATION_DOMAINS.filter((d) => domainSet.has(d));
  }, [streamEligiblePrograms]);

  // إعادة ضبط الرغبة إذا أصبحت غير متاحة للشعبة الجديدة
  useEffect(() => {
    if (selectedDomain !== 'all' && !availableDomainsForStream.includes(selectedDomain)) {
      setSelectedDomain('all');
    }
  }, [availableDomainsForStream, selectedDomain]);

  // تقييم التوافق وتطبيق الفلاتر
  const evaluatedPrograms = useMemo<EvaluatedProgram[]>(() => {
    const query = searchQuery.trim().toLowerCase();

    return streamEligiblePrograms
      .map((program) => {
        const status = evaluateProgramCompatibility(
          parsedScenarioAverage,
          program.referenceMinAverage
        );
        const gap = parsedScenarioAverage - program.referenceMinAverage;
        return { program, status, gap };
      })
      .filter(({ program, status }) => {
        if (selectedDomain !== 'all' && program.domain !== selectedDomain) {
          return false;
        }
        if (compatibilityFilter !== 'all' && status !== compatibilityFilter) {
          return false;
        }
        if (query) {
          const matchesProgram =
            program.name.toLowerCase().includes(query) ||
            program.domain.toLowerCase().includes(query) ||
            program.summary.toLowerCase().includes(query);
          const matchesUniversity = program.universities.some(
            (u) =>
              u.name.toLowerCase().includes(query) ||
              u.city.toLowerCase().includes(query) ||
              u.region.toLowerCase().includes(query)
          );
          if (!matchesProgram && !matchesUniversity) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const order: Record<CompatibilityStatus, number> = {
          suitable: 0,
          competitive: 1,
          nearby: 2
        };
        if (order[a.status] !== order[b.status]) {
          return order[a.status] - order[b.status];
        }
        return b.program.referenceMinAverage - a.program.referenceMinAverage;
      });
  }, [streamEligiblePrograms, parsedScenarioAverage, selectedDomain, compatibilityFilter, searchQuery]);

  // إحصاءات سريعة للتوافق
  const compatibilityCounts = useMemo(() => {
    const counts = { all: 0, suitable: 0, competitive: 0, nearby: 0 };
    streamEligiblePrograms.forEach((program) => {
      if (selectedDomain !== 'all' && program.domain !== selectedDomain) return;
      const st = evaluateProgramCompatibility(parsedScenarioAverage, program.referenceMinAverage);
      counts.all += 1;
      counts[st] += 1;
    });
    return counts;
  }, [streamEligiblePrograms, selectedDomain, parsedScenarioAverage]);

  // منطق صندوق «نصيحة وإرشاد مخصص للطالب»
  const personalizedAdvice = useMemo(() => {
    const domainPrograms =
      selectedDomain === 'all'
        ? streamEligiblePrograms
        : streamEligiblePrograms.filter((p) => p.domain === selectedDomain);

    const targetDomain: OrientationDomain =
      selectedDomain !== 'all'
        ? selectedDomain
        : domainPrograms[0]?.domain || 'الهندسة والتكنولوجيا والعمارة';

    const domainTemplate = DOMAIN_ADVISORY_TEMPLATES[targetDomain];

    // التخصصات المناسبة أو التنافسية داخل الرغبة المختارة
    const suitableInDomain = domainPrograms.filter(
      (p) => evaluateProgramCompatibility(parsedScenarioAverage, p.referenceMinAverage) === 'suitable'
    );
    const competitiveInDomain = domainPrograms.filter(
      (p) =>
        evaluateProgramCompatibility(parsedScenarioAverage, p.referenceMinAverage) === 'competitive'
    );
    const highestTargetInDomain = [...domainPrograms].sort(
      (a, b) => b.referenceMinAverage - a.referenceMinAverage
    )[0];

    // اقتراح بدائل ذكية عندما يكون المعدل أقل من التنافسي المعتاد
    const smartAlternatives = streamEligiblePrograms
      .filter(
        (p) =>
          p.referenceMinAverage <= Math.max(10, parsedScenarioAverage + 0.25) &&
          (selectedDomain === 'all' || p.id !== highestTargetInDomain?.id)
      )
      .sort((a, b) => b.referenceMinAverage - a.referenceMinAverage)
      .slice(0, 3);

    let suitabilitySummary = '';
    let suitabilityTone: 'strong' | 'competitive' | 'needs_boost' | 'below_pass' = 'strong';

    if (parsedScenarioAverage < 10) {
      suitabilityTone = 'below_pass';
      const missingToTen = (10 - parsedScenarioAverage).toFixed(2);
      suitabilitySummary = `معدلك الحالي (${parsedScenarioAverage.toFixed(2)}/20) لا يزال أقل من عتبة النجاح في البكالوريا (10.00). ينقصك ${missingToTen} نقطة لبلوغ النجاح أولاً ثم فتح باب التوجيه الجامعي في ${activeStream.name}.`;
    } else if (suitableInDomain.length > 0 && competitiveInDomain.length === 0) {
      suitabilityTone = 'strong';
      suitabilitySummary =
        selectedDomain === 'all'
          ? `معدلك (${parsedScenarioAverage.toFixed(2)}/20) في ${activeStream.name} يمنحك أريحية جيدة للقبول في ${suitableInDomain.length} مسارات جامعية مرجعية دون ضغط تنافسي حاد.`
          : `معدلك (${parsedScenarioAverage.toFixed(2)}/20) مناسب جداً لرغبتك في «${targetDomain}» ويؤهلك مبدئياً لأغلب التخصصات المتاحة في هذا المجال.`;
    } else if (competitiveInDomain.length > 0 || suitableInDomain.length > 0) {
      suitabilityTone = 'competitive';
      suitabilitySummary = `معدلك (${parsedScenarioAverage.toFixed(2)}/20) يضعك في منطقة التنافس لـ «${targetDomain}»${
        highestTargetInDomain
          ? ` (خاصة نحو ${highestTargetInDomain.name} بمعدل إرشادي ${highestTargetInDomain.referenceMinAverage.toFixed(2)})`
          : ''
      }. ترتيب بطاقة الرغبات بدقة ومراقبة المعدل الموزون سيحسم فرصتك.`;
    } else {
      suitabilityTone = 'needs_boost';
      const refNeeded = highestTargetInDomain
        ? highestTargetInDomain.referenceMinAverage.toFixed(2)
        : '14.00';
      suitabilitySummary = `معدلك الحالي (${parsedScenarioAverage.toFixed(2)}/20) أقل من المعدل التنافسي المعتاد في «${targetDomain}» (نحو ${refNeeded}/20). يُنصح بإدراج الرغبة مع تأمين مسارات بديلة قوية في بطاقة الرغبات.`;
    }

    const focusProgram = suitableInDomain[0] || competitiveInDomain[0] || highestTargetInDomain;

    return {
      targetDomain,
      suitabilitySummary,
      suitabilityTone,
      coreSkills: focusProgram ? focusProgram.coreSubjects.join('، ') : domainTemplate.coreSkills,
      studyStyle: focusProgram ? focusProgram.studyNature : domainTemplate.studyStyle,
      preferenceAdvice: focusProgram ? focusProgram.preferenceCardTip : domainTemplate.preferenceAdvice,
      alternativeHint: focusProgram?.alternativeHint,
      smartAlternatives
    };
  }, [parsedScenarioAverage, activeStream, selectedDomain, streamEligiblePrograms]);

  const handleSyncWithCalculator = () => {
    setIsCustomScenario(false);
    setScenarioStreamId(calculatedStreamId);
    const nextAvg = hasEnteredAnyGrade ? calculatedAverage : 13.5;
    setScenarioAverageRaw(nextAvg.toFixed(2));
    trackOrientationUsageEvent('sync_calculator', activeStream.name, selectedDomain);
  };

  const handleScenarioStreamChange = (nextStreamId: BacStreamId) => {
    setIsCustomScenario(true);
    setScenarioStreamId(nextStreamId);
    const streamObj = BAC_STREAMS.find((s) => s.id === nextStreamId) || activeStream;
    trackOrientationUsageEvent('change_stream', streamObj.name, selectedDomain);
  };

  const handleScenarioAverageChange = (val: string) => {
    setIsCustomScenario(true);
    setScenarioAverageRaw(val);
    trackOrientationUsageEvent('change_average', activeStream.name, selectedDomain);
  };

  const handleDomainChange = (nextDomain: 'all' | OrientationDomain) => {
    setSelectedDomain(nextDomain);
    trackOrientationUsageEvent('select_domain', activeStream.name, nextDomain);
  };

  const handleFilterChange = (nextFilter: CompatibilityFilter) => {
    setCompatibilityFilter(nextFilter);
    trackOrientationUsageEvent(`filter_${nextFilter}`, activeStream.name, selectedDomain);
  };

  const toggleProgramUniversities = (program: OrientationProgram) => {
    const willOpen = !expandedProgramIds[program.id];
    setExpandedProgramIds((prev) => ({ ...prev, [program.id]: willOpen }));
    if (willOpen) {
      trackOrientationUniversitiesOpenEvent(program.id, program.name, activeStream.name);
    }
  };

  return (
    <section
      id="orientation-guide"
      className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 text-right"
    >
      {/* ترويسة البطاقة */}
      <div className="border-b border-slate-100 pb-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
            <Compass className="w-4 h-4 text-emerald-600" />
            <span>التوجيه الجامعي بعد البكالوريا · موسم {ORIENTATION_SEASON}</span>
          </span>

          <div className="flex items-center gap-2 text-xs">
            {isCustomScenario ? (
              <button
                type="button"
                onClick={handleSyncWithCalculator}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>مزامنة مع نتيجة الحاسبة</span>
              </button>
            ) : (
              <span className="text-[11px] font-semibold text-slate-500">
                {hasEnteredAnyGrade
                  ? 'مربوط تلقائياً بمعدلك المحسوب أعلاه'
                  : 'وضع المعاينة التقديري — أدخل نقاطك أو عدّل المعدل لتجربة السيناريوهات'}
              </span>
            )}
          </div>
        </div>

        <h2 className="text-lg sm:text-2xl font-black text-slate-900">
          مرشد التخصصات والجامعات بعد البكالوريا
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
          اكتشف التخصصات الجامعية والمدارس العليا المتاحة لشعبتك ومعدلك التقديري في الجزائر، وتصفّح قائمة الجامعات حسب الجهة مع نصيحة مخصصة لترتيب بطاقة الرغبات.
        </p>
      </div>

      {/* لوحة التحكم بالشعبة والمعدل والرغبة والبحث */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* الشعبة */}
          <div>
            <label htmlFor="orientation-stream" className="block text-xs font-bold text-slate-800 mb-1.5">
              الشعبة الدراسية:
            </label>
            <select
              id="orientation-stream"
              value={scenarioStreamId}
              onChange={(e) => handleScenarioStreamChange(e.target.value as BacStreamId)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {BAC_STREAMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* المعدل التقديري */}
          <div>
            <label htmlFor="orientation-average" className="block text-xs font-bold text-slate-800 mb-1.5">
              معدل البكالوريا التقديري (/ 20):
            </label>
            <div className="flex items-center gap-2">
              <input
                id="orientation-average"
                type="number"
                min="0"
                max="20"
                step="0.1"
                dir="ltr"
                value={scenarioAverageRaw}
                onChange={(e) => handleScenarioAverageChange(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-black text-emerald-800 text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* الرغبة / المجال */}
          <div>
            <label htmlFor="orientation-domain" className="block text-xs font-bold text-slate-800 mb-1.5">
              الرغبة / المجال الجامعي:
            </label>
            <select
              id="orientation-domain"
              value={selectedDomain}
              onChange={(e) => handleDomainChange(e.target.value as 'all' | OrientationDomain)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">جميع المجالات المتاحة للشعبة</option>
              {availableDomainsForStream.map((domain) => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </div>

          {/* البحث السريع */}
          <div>
            <label htmlFor="orientation-search" className="block text-xs font-bold text-slate-800 mb-1.5">
              بحث سريع (تخصص أو جامعة):
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="orientation-search"
                type="text"
                placeholder="مثال: طب، ESI، وهران..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim().length >= 2) {
                    trackOrientationUsageEvent('search_query', activeStream.name, selectedDomain);
                  }
                }}
                className="w-full pr-9 pl-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* فلاتر حالة التوافق مع المعدل */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-700 ml-1">حالة التوافق:</span>
            {(
              [
                { id: 'all', label: `الكل (${compatibilityCounts.all})` },
                { id: 'suitable', label: `مناسب لمعدلي (${compatibilityCounts.suitable})` },
                { id: 'competitive', label: `تنافسي (${compatibilityCounts.competitive})` },
                { id: 'nearby', label: `بدائل قريبة (${compatibilityCounts.nearby})` }
              ] as Array<{ id: CompatibilityFilter; label: string }>
            ).map((tab) => {
              const active = compatibilityFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleFilterChange(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
            عرض {evaluatedPrograms.length} تخصصات مطابقة
          </span>
        </div>
      </div>

      {/* صندوق «نصيحة وإرشاد مخصص للطالب» */}
      <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                نصيحة وإرشاد مخصص للطالب
              </h3>
              <span className="text-[11px] text-slate-600 font-semibold">
                {activeStream.name} · معدل {parsedScenarioAverage.toFixed(2)}/20 ·{' '}
                {selectedDomain === 'all' ? 'نظرة عامة على المسارات' : selectedDomain}
              </span>
            </div>
          </div>

          <span className="text-xs font-bold text-emerald-900 inline-flex items-center gap-1">
            {personalizedAdvice.suitabilityTone === 'strong' && (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>توافق مريح</span>
              </>
            )}
            {personalizedAdvice.suitabilityTone === 'competitive' && (
              <>
                <TrendingUp className="w-4 h-4 text-amber-700" />
                <span>منافسة متوسطة إلى عالية</span>
              </>
            )}
            {(personalizedAdvice.suitabilityTone === 'needs_boost' ||
              personalizedAdvice.suitabilityTone === 'below_pass') && (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>يُنصح بمسار بديل آمن</span>
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          {/* 1. مدى ملاءمة المعدل */}
          <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-1.5">
            <span className="font-bold text-emerald-900 block">1. مدى ملاءمة معدلك لرغبتك</span>
            <p className="text-slate-700 leading-relaxed">{personalizedAdvice.suitabilitySummary}</p>
          </div>

          {/* 2. متطلبات النجاح والاستمرار */}
          <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-1.5">
            <span className="font-bold text-emerald-900 block">2. ما تحتاجه للنجاح وترتيب الرغبات</span>
            <p className="text-slate-700 leading-relaxed">
              <strong>المواد والمهارات المحورية:</strong> {personalizedAdvice.coreSkills}.{' '}
              {personalizedAdvice.preferenceAdvice}
            </p>
          </div>

          {/* 3. اقتراح المسار البديل الذكي */}
          <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
            <span className="font-bold text-emerald-900 block">3. مسار بديل ذكي متاح لك</span>
            {personalizedAdvice.smartAlternatives.length > 0 ? (
              <div className="space-y-1.5">
                <p className="text-slate-600 leading-relaxed">
                  {personalizedAdvice.suitabilityTone === 'strong'
                    ? 'لضمان الأمان في بطاقة الرغبات، يمكنك أيضاً إدراج هذه التخصصات القوية المتوافقة مع معدلك:'
                    : 'في حال ارتفعت عتبة رغبتك الأولى، هذه بدائل مناسبة وقوية لشعبتك بمعدلك الحالي:'}
                </p>
                <ul className="space-y-1">
                  {personalizedAdvice.smartAlternatives.map((alt) => (
                    <li key={alt.id} className="flex items-center justify-between gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDomain(alt.domain);
                          setCompatibilityFilter('all');
                          setSearchQuery(alt.name.split('(')[0].trim());
                          trackOrientationUsageEvent('click_alternative', activeStream.name, alt.domain);
                        }}
                        className="font-bold text-emerald-800 hover:underline text-right cursor-pointer"
                      >
                        {alt.name}
                      </button>
                      <span className="text-slate-500 font-semibold tabular-nums shrink-0">
                        ~{alt.referenceMinAverage.toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-slate-700 leading-relaxed">
                ركّز حالياً على بلوغ معدل <strong>10.00/20</strong> على الأقل في البكالوريا لتفعيل خيارات التوجيه الجامعي المتاحة لشعبة {activeStream.shortName}.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* قائمة التخصصات المطابقة */}
      {evaluatedPrograms.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-200 bg-slate-50/70 text-center space-y-2">
          <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-800">
            لا توجد تخصصات مطابقة لخيارات التصفية الحالية
          </p>
          <p className="text-xs text-slate-600">
            جرّب اختيار «الكل» في حالة التوافق أو مسح نص البحث لعرض جميع التخصصات المتاحة لشعبة {activeStream.shortName}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDomain('all');
              setCompatibilityFilter('all');
              setSearchQuery('');
            }}
            className="mt-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer hover:bg-slate-800"
          >
            إعادة عرض جميع التخصصات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {evaluatedPrograms.map(({ program, status }) => {
            const isExpanded = Boolean(expandedProgramIds[program.id]);
            const activeRegion = regionByProgram[program.id] || 'الكل';
            const uniQuery = (uniSearchByProgram[program.id] || '').trim().toLowerCase();

            const filteredUniversities = program.universities.filter((u) => {
              if (activeRegion !== 'الكل' && u.region !== activeRegion) return false;
              if (
                uniQuery &&
                !u.name.toLowerCase().includes(uniQuery) &&
                !u.city.toLowerCase().includes(uniQuery)
              ) {
                return false;
              }
              return true;
            });

            return (
              <article
                key={program.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-3">
                  {/* الرأس: الاسم + المجال + شارة التوافق */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        {program.domain}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                        {program.name}
                      </h3>
                    </div>

                    {/* شارة التوافق (لون + أيقونة + نص واضح) */}
                    <div
                      className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border ${
                        status === 'suitable'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : status === 'competitive'
                            ? 'bg-amber-50 text-amber-900 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {status === 'suitable' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                      {status === 'competitive' && <TrendingUp className="w-3.5 h-3.5 text-amber-700" />}
                      {status === 'nearby' && <Sparkles className="w-3.5 h-3.5 text-slate-600" />}
                      <span>
                        {status === 'suitable'
                          ? 'مناسب لمعدلك'
                          : status === 'competitive'
                            ? 'تنافسي'
                            : parsedScenarioAverage < 10
                              ? 'يتطلب ≥ 10.00'
                              : 'بديل / أعلى من معدلك'}
                      </span>
                    </div>
                  </div>

                  {/* المعدل المرجعي ونبذة الأولوية */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-900 tabular-nums">
                      المعدل الإرشادي المرجعي: {program.referenceMinAverage.toFixed(2)} / 20
                    </span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-[11px] text-slate-600">
                      مقارنة بمعدلك:{' '}
                      <strong
                        className={`tabular-nums ${
                          parsedScenarioAverage >= program.referenceMinAverage
                            ? 'text-emerald-700'
                            : 'text-amber-800'
                        }`}
                      >
                        {parsedScenarioAverage >= program.referenceMinAverage
                          ? `+${(parsedScenarioAverage - program.referenceMinAverage).toFixed(2)}`
                          : (parsedScenarioAverage - program.referenceMinAverage).toFixed(2)}
                      </strong>
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{program.summary}</p>

                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    <strong>الأولوية والشروط الإرشادية:</strong> {program.priorityNote}
                  </p>
                </div>

                {/* زر فتح قائمة الجامعات */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleProgramUniversities(program)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 hover:text-emerald-900 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-emerald-700" />
                      <span>
                        عرض الجامعات المتاحة لهذا التخصص ({program.universities.length})
                      </span>
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      {/* تصفية حسب الجهة + بحث داخلي */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {REGIONS.map((reg) => {
                            const active = activeRegion === reg;
                            return (
                              <button
                                key={reg}
                                type="button"
                                onClick={() =>
                                  setRegionByProgram((prev) => ({
                                    ...prev,
                                    [program.id]: reg
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
                                }`}
                              >
                                {reg}
                              </button>
                            );
                          })}
                        </div>

                        <input
                          type="text"
                          placeholder="تصفية باسم الجامعة أو الولاية..."
                          value={uniSearchByProgram[program.id] || ''}
                          onChange={(e) =>
                            setUniSearchByProgram((prev) => ({
                              ...prev,
                              [program.id]: e.target.value
                            }))
                          }
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      {filteredUniversities.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-2">
                          لا توجد مؤسسات مطابقة في هذه الجهة.
                        </p>
                      ) : (
                        <ul className="divide-y divide-slate-200/70 max-h-56 overflow-y-auto pr-0.5">
                          {filteredUniversities.map((uni, idx) => (
                            <li
                              key={`${program.id}-uni-${idx}`}
                              className="py-2 flex items-start justify-between gap-2 text-xs"
                            >
                              <div className="space-y-0.5">
                                <span className="font-bold text-slate-900 block">
                                  {uni.name}
                                </span>
                                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-emerald-700" />
                                  <span>
                                    {uni.city} · جهة {uni.region}
                                  </span>
                                </span>
                              </div>
                              <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                                {uni.institutionType}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* تنبيه رسمي واضح حول الطبيعة الاسترشادية للمعدلات المرجعية */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-950">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed font-medium">{ORIENTATION_DISCLAIMER}</p>
      </div>
    </section>
  );
};
