/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * حاسبة المعدل الجامعي ونظام الأرصدة LMD في الجزائر (القرار 712)
 * تشمل جميع الأطوار (L1 - M2) والميادين الـ 14 والقالب الحر والتعويض السنوي
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Award, Plus, Trash2, RotateCcw, Save, Printer,
  Copy, BookOpen, ArrowLeft, Calculator, Sparkles,
  TrendingUp, Search, Layers, Sliders, CheckCircle2,
  AlertTriangle, X, GraduationCap, Calendar
} from 'lucide-react';
import { UNIVERSITY_CURRICULA } from '../data/curriculumData';
import {
  LMD_DOMAINS,
  LMD_SPECIALTIES,
  LMD_LEVELS_BY_CYCLE,
  getUniversityTemplate,
  createCustomStarterTemplate,
  searchUniversitySpecialties,
} from '../data/universityLmdData';
import { CalculationService } from '../services/calculationService';
import {
  UniversityModule,
  UniversityUnit,
  UniversityUnitCode,
  UniversityCycle,
  UniversityLevel,
  ModuleEvalMode,
  SavedResult,
} from '../types';

interface UniversityCalculatorProps {
  onSaveResult: (result: SavedResult) => void;
  navigate?: (path: string) => void;
  onOpenStandardCalc?: () => void;
}

interface StoredSemesterState {
  units: UniversityUnit[];
  modules: UniversityModule[];
}

interface PersistedUniversityState {
  cycle: UniversityCycle;
  level: UniversityLevel;
  semester: 'S1' | 'S2';
  domainId: string;
  specialtyId: string;
  isCustomMode: boolean;
  annualWeighting: 'weighted' | 'equal';
  semesterStore: Record<string, StoredSemesterState>;
}

const STORAGE_KEY = 'moadel_dz_university_lmd_v2';

const UNIT_BADGE_STYLES: Record<UniversityUnitCode, string> = {
  UEF: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  UEM: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  UED: 'bg-amber-100 text-amber-900 border-amber-300',
  UET: 'bg-slate-200 text-slate-800 border-slate-300',
};

const UNIT_DEFAULT_LABELS: Record<UniversityUnitCode, string> = {
  UEF: 'وحدة تعليمية أساسية (UEF)',
  UEM: 'وحدة تعليمية منهجية (UEM)',
  UED: 'وحدة تعليمية استكشافية (UED)',
  UET: 'وحدة تعليمية أفقية (UET)',
};

const UNIVERSITY_FAQ_ITEMS = [
  {
    question: 'كيف أحسب معدل السداسي والمعدل السنوي في نظام LMD لجميع الأطوار؟',
    answer:
      'اختر أولاً الطور والسنة (L1، L2، L3 أو M1، M2)، ثم حدد السداسي (S1 أو S2) والميدان والتخصص من بين الميادين الـ 14 المعتمدة (أو فعّل القالب الحر Custom). أدخل نقاط TD والامتحان، وستحسب الحاسبة معدل كل مقياس، معدل كل وحدة تعليمية (UE)، معدل السداسي، والمعدل السنوي مع التعويض تلقائياً.'
  },
  {
    question: 'كيف يعمل التعويض داخل الوحدة، السداسي، وبين السداسيين (القرار 712)؟',
    answer:
      'إذا بلغ معدل الوحدة التعليمية 10.00/20 فأكثر تُكتسب جميع أرصدتها بالتعويض الداخلي. وإذا بلغ معدل السداسي 10.00/20 فأكثر يُكتسب السداسي كاملاً (30 رصيداً). كما يمكن للمعدل السنوي (متوسط S1 وS2) أن يعوّض سداسياً بمعدل أقل من 10 إذا بلغ المعدل السنوي 10.00/20 لاكتساب 60 رصيداً.'
  },
  {
    question: 'ماذا لو اختلفت معاملات أو أرصدة أو نسب التقييم في جامعتي (100% امتحان أو 50/50)؟',
    answer:
      'يمكنك تعديل اسم كل مقياس، معامله، رصيده، ونظام التقييم مباشرة من الجدول (40% TD / 60% امتحان، أو 50%/50%، أو 100% امتحان، أو نسب مخصصة)، كما يمكنك إضافة وحذف المقاييس والوحدات التعليمية وتُحفظ تعديلاتك تلقائياً في متصفحك.'
  },
  {
    question: 'ما الفرق بين L1 MI وL1 ST؟',
    answer:
      'تخصص L1 MI مخصص لميدان الرياضيات والإعلام الآلي ويضم 7 مقاييس افتراضية بمجموع معاملات 17 وأهمها التحليل الرياضي، الجبر، والخوارزميات. أما L1 ST فمخصص لميدان العلوم والتكنولوجيا ويضم 7 مقاييس بمجموع معاملات 14 أبرزها الرياضيات، الفيزياء، الكيمياء، والإعلام الآلي، ويشتركان في 30 رصيداً للسداسي.'
  },
  {
    question: 'كيف أستعمل محاكاة الاستدراك الجامعي؟',
    answer:
      'في جدول المقاييس، انتقل إلى عمود «الاستدراك (إن وجد)» وأدخل النقطة المتوقعة أو المتحصل عليها للمقياس غير المستوفى. يعتمد المحرك تلقائياً العلامة الأفضل MAX(الامتحان الأولي، الاستدراك) وفق نظام التقييم المحدد للمقياس، ويحدث معدل الوحدة والسداسي والمعدل السنوي فوراً.'
  }
];

function getStoreKey(isCustomMode: boolean, specialtyId: string, level: UniversityLevel, semester: 'S1' | 'S2'): string {
  return isCustomMode ? `custom:${semester}` : `${specialtyId}:${level}:${semester}`;
}

function getDefaultDataForKey(
  isCustomMode: boolean,
  specialtyId: string,
  level: UniversityLevel,
  semester: 'S1' | 'S2'
): StoredSemesterState {
  if (isCustomMode) {
    const custom = createCustomStarterTemplate(semester);
    return {
      units: JSON.parse(JSON.stringify(custom.units)),
      modules: JSON.parse(JSON.stringify(custom.modules)),
    };
  }
  const tpl = getUniversityTemplate(specialtyId, level, semester);
  return {
    units: JSON.parse(JSON.stringify(tpl.units)),
    modules: JSON.parse(JSON.stringify(tpl.modules)),
  };
}

function loadInitialPersistedState(): PersistedUniversityState {
  const fallback: PersistedUniversityState = {
    cycle: 'licence',
    level: 'L1',
    semester: 'S1',
    domainId: 'MI',
    specialtyId: 'mi_tronc',
    isCustomMode: false,
    annualWeighting: 'weighted',
    semesterStore: {},
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedUniversityState>;
    const cycle: UniversityCycle = parsed.cycle === 'master' ? 'master' : 'licence';
    const validLevels = LMD_LEVELS_BY_CYCLE[cycle].map(l => l.id);
    const level: UniversityLevel = parsed.level && validLevels.includes(parsed.level)
      ? parsed.level
      : LMD_LEVELS_BY_CYCLE[cycle][0].id;
    const semester: 'S1' | 'S2' = parsed.semester === 'S2' ? 'S2' : 'S1';
    const domainExists = parsed.domainId && LMD_DOMAINS.some(d => d.id === parsed.domainId);
    const domainId = domainExists ? parsed.domainId! : 'MI';
    const specExists = parsed.specialtyId && LMD_SPECIALTIES.some(s => s.id === parsed.specialtyId);
    const specialtyId = specExists ? parsed.specialtyId! : 'mi_tronc';

    return {
      cycle,
      level,
      semester,
      domainId,
      specialtyId,
      isCustomMode: Boolean(parsed.isCustomMode),
      annualWeighting: parsed.annualWeighting === 'equal' ? 'equal' : 'weighted',
      semesterStore: parsed.semesterStore && typeof parsed.semesterStore === 'object' ? parsed.semesterStore : {},
    };
  } catch {
    return fallback;
  }
}

export const UniversityCalculator: React.FC<UniversityCalculatorProps> = ({
  onSaveResult,
  navigate,
  onOpenStandardCalc,
}) => {
  const initialPersisted = useMemo(() => loadInitialPersistedState(), []);

  const [cycle, setCycle] = useState<UniversityCycle>(initialPersisted.cycle);
  const [level, setLevel] = useState<UniversityLevel>(initialPersisted.level);
  const [semester, setSemester] = useState<'S1' | 'S2'>(initialPersisted.semester);
  const [domainId, setDomainId] = useState<string>(initialPersisted.domainId);
  const [specialtyId, setSpecialtyId] = useState<string>(initialPersisted.specialtyId);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(initialPersisted.isCustomMode);
  const [annualWeighting, setAnnualWeighting] = useState<'weighted' | 'equal'>(initialPersisted.annualWeighting);
  const [semesterStore, setSemesterStore] = useState<Record<string, StoredSemesterState>>(initialPersisted.semesterStore);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  const [savedNotification, setSavedNotification] = useState<boolean>(false);
  const [resetNotification, setResetNotification] = useState<boolean>(false);

  // حالة نموذج «إضافة مقياس جديد» الموجه نحو وحدة تعليمية محددة
  const [isAddModuleOpen, setIsAddModuleOpen] = useState<boolean>(false);
  const [newModUnitId, setNewModUnitId] = useState<string>('');
  const [newModName, setNewModName] = useState<string>('');
  const [newModCoef, setNewModCoef] = useState<number>(2);
  const [newModCredits, setNewModCredits] = useState<number>(4);
  const [newModEvalPreset, setNewModEvalPreset] = useState<'60_40' | '50_50' | '100_0' | 'custom'>('60_40');
  const [newModTdPct, setNewModTdPct] = useState<number>(40);

  // حالة نموذج «إضافة وحدة تعليمية جديدة»
  const [isAddUnitOpen, setIsAddUnitOpen] = useState<boolean>(false);
  const [newUnitCode, setNewUnitCode] = useState<UniversityUnitCode>('UEF');
  const [newUnitTitle, setNewUnitTitle] = useState<string>('');

  const l1MiCurriculum = UNIVERSITY_CURRICULA.find(c => c.id === 'univ_l1_mi');
  const l1StCurriculum = UNIVERSITY_CURRICULA.find(c => c.id === 'univ_l1_st');

  // حفظ تلقائي في localStorage عند أي تغيير
  useEffect(() => {
    try {
      const payload: PersistedUniversityState = {
        cycle,
        level,
        semester,
        domainId,
        specialtyId,
        isCustomMode,
        annualWeighting,
        semesterStore,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // تجاهل إذا كانت مساحة التخزين ممتلئة
    }
  }, [cycle, level, semester, domainId, specialtyId, isCustomMode, annualWeighting, semesterStore]);

  // إغلاق قائمة البحث عند النقر خارجها
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // JSON-LD SEO Schema
  useEffect(() => {
    const scriptId = 'university-lmd-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const jsonLdData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'حاسبة معدل الجامعة LMD الجزائر — جميع الأطوار L1-M2 والميادين الـ 14 (القرار 712)',
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          inLanguage: 'ar-DZ',
          url: window.location.origin + '/university',
          description:
            'حاسبة معدل الجامعة LMD الجزائر لجميع أطوار الليسانس والماستر (L1, L2, L3, M1, M2) والميادين الـ 14 المعتمدة (L1 MI، L1 ST، SEGC، DSP، SNV وغيرها) مع الوحدات التعليمية، التعويض السداسي والسنوي، والقالب الحر.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'DZD',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: UNIVERSITY_FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
      ],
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

  // التخصصات المتاحة للميدان والسنة المختارة (مع إظهار كافة تخصصات الميدان عند الحاجة)
  const availableSpecialties = useMemo(() => {
    const matchingLevel = LMD_SPECIALTIES.filter(
      s => s.domainId === domainId && s.levels.includes(level)
    );
    if (matchingLevel.length > 0) return matchingLevel;
    return LMD_SPECIALTIES.filter(s => s.domainId === domainId);
  }, [domainId, level]);

  const activeDomain = useMemo(
    () => LMD_DOMAINS.find(d => d.id === domainId) ?? LMD_DOMAINS[0],
    [domainId]
  );

  const activeSpecialty = useMemo(
    () => LMD_SPECIALTIES.find(s => s.id === specialtyId) ?? availableSpecialties[0] ?? LMD_SPECIALTIES[0],
    [specialtyId, availableSpecialties]
  );

  // استرجاع بيانات S1 و S2 للتخصص/الطور الحالي أو القالب الحر
  const s1Key = getStoreKey(isCustomMode, activeSpecialty.id, level, 'S1');
  const s2Key = getStoreKey(isCustomMode, activeSpecialty.id, level, 'S2');
  const activeKey = semester === 'S1' ? s1Key : s2Key;

  const s1State: StoredSemesterState = useMemo(() => {
    return semesterStore[s1Key] ?? getDefaultDataForKey(isCustomMode, activeSpecialty.id, level, 'S1');
  }, [semesterStore, s1Key, isCustomMode, activeSpecialty.id, level]);

  const s2State: StoredSemesterState = useMemo(() => {
    return semesterStore[s2Key] ?? getDefaultDataForKey(isCustomMode, activeSpecialty.id, level, 'S2');
  }, [semesterStore, s2Key, isCustomMode, activeSpecialty.id, level]);

  const currentSemesterState = semester === 'S1' ? s1State : s2State;
  const units = currentSemesterState.units;
  const modules = currentSemesterState.modules;

  // حساب نتائج السداسي الأول والثاني والسنوي
  const s1Results = useMemo(
    () => CalculationService.calculateUniversitySemester(s1State.modules, s1State.units),
    [s1State.modules, s1State.units]
  );

  const s2Results = useMemo(
    () => CalculationService.calculateUniversitySemester(s2State.modules, s2State.units),
    [s2State.modules, s2State.units]
  );

  const results = semester === 'S1' ? s1Results : s2Results;

  const annualResults = useMemo(
    () =>
      CalculationService.calculateUniversityAnnual({
        s1Average: s1Results.semesterAverage,
        s1Coef: s1Results.totalCoef,
        s1CreditsAcquired: s1Results.acquiredCredits,
        s1TotalCredits: s1Results.totalCredits,
        s2Average: s2Results.semesterAverage,
        s2Coef: s2Results.totalCoef,
        s2CreditsAcquired: s2Results.acquiredCredits,
        s2TotalCredits: s2Results.totalCredits,
        weightingMode: annualWeighting,
      }),
    [s1Results, s2Results, annualWeighting]
  );

  // دالة تحديث بيانات السداسي النشط في المخزن المحلي
  const updateActiveSemester = (updater: (prev: StoredSemesterState) => StoredSemesterState) => {
    setSemesterStore(prev => {
      const base = prev[activeKey] ?? getDefaultDataForKey(isCustomMode, activeSpecialty.id, level, semester);
      return {
        ...prev,
        [activeKey]: updater(base),
      };
    });
  };

  // تبديل الطور (ليسانس / ماستر)
  const handleCycleChange = (nextCycle: UniversityCycle) => {
    setCycle(nextCycle);
    const defaultLevel = LMD_LEVELS_BY_CYCLE[nextCycle][0].id;
    setLevel(defaultLevel);
    if (!isCustomMode) {
      const compatible = LMD_SPECIALTIES.filter(
        s => s.domainId === domainId && s.levels.includes(defaultLevel)
      );
      if (compatible.length > 0 && !compatible.some(s => s.id === specialtyId)) {
        setSpecialtyId(compatible[0].id);
      }
    }
  };

  // تبديل السنة (L1, L2, L3, M1, M2)
  const handleLevelChange = (nextLevel: UniversityLevel) => {
    setLevel(nextLevel);
    if (nextLevel === 'M1' || nextLevel === 'M2') {
      setCycle('master');
    } else {
      setCycle('licence');
    }
    if (!isCustomMode) {
      const compatible = LMD_SPECIALTIES.filter(
        s => s.domainId === domainId && s.levels.includes(nextLevel)
      );
      if (compatible.length > 0 && !compatible.some(s => s.id === specialtyId)) {
        setSpecialtyId(compatible[0].id);
      }
    }
  };

  // تبديل الميدان (14 ميداناً)
  const handleDomainChange = (nextDomainId: string) => {
    setIsCustomMode(false);
    setDomainId(nextDomainId);
    const compatible = LMD_SPECIALTIES.filter(
      s => s.domainId === nextDomainId && s.levels.includes(level)
    );
    if (compatible.length > 0) {
      setSpecialtyId(compatible[0].id);
    } else {
      const allInDomain = LMD_SPECIALTIES.filter(s => s.domainId === nextDomainId);
      if (allInDomain.length > 0) {
        setSpecialtyId(allInDomain[0].id);
        const fallbackLevel = allInDomain[0].levels[0];
        setLevel(fallbackLevel);
        setCycle(fallbackLevel === 'M1' || fallbackLevel === 'M2' ? 'master' : 'licence');
      }
    }
  };

  // نتائج البحث السريع
  const searchResults = useMemo(() => {
    return searchUniversitySpecialties(searchQuery).slice(0, 12);
  }, [searchQuery]);

  const handleSelectSearchMatch = (matchSpecId: string, matchDomainId: string, supportedLevels: UniversityLevel[]) => {
    setIsCustomMode(false);
    setDomainId(matchDomainId);
    setSpecialtyId(matchSpecId);
    if (!supportedLevels.includes(level)) {
      const nextLv = supportedLevels[0];
      setLevel(nextLv);
      setCycle(nextLv === 'M1' || nextLv === 'M2' ? 'master' : 'licence');
    }
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  // تعديل حقول المقياس
  const updateModuleField = (id: string, field: keyof UniversityModule, val: unknown) => {
    updateActiveSemester(prev => ({
      ...prev,
      modules: prev.modules.map(m => (m.id === id ? { ...m, [field]: val } : m)),
    }));
  };

  const handleModuleEvalPresetChange = (id: string, preset: '60_40' | '50_50' | '100_0' | 'custom') => {
    updateActiveSemester(prev => ({
      ...prev,
      modules: prev.modules.map(m => {
        if (m.id !== id) return m;
        if (preset === '100_0') {
          return { ...m, evalMode: 'exam_only', tdWeight: 0, examWeight: 1 };
        }
        if (preset === '50_50') {
          return { ...m, evalMode: 'exam_td', tdWeight: 0.5, examWeight: 0.5, td: m.td ?? 11 };
        }
        if (preset === '60_40') {
          return { ...m, evalMode: 'exam_td', tdWeight: 0.4, examWeight: 0.6, td: m.td ?? 11 };
        }
        return {
          ...m,
          evalMode: 'custom_ratio',
          tdWeight: m.tdWeight && m.tdWeight > 0 ? m.tdWeight : 0.3,
          examWeight: m.examWeight && m.examWeight < 1 ? m.examWeight : 0.7,
          td: m.td ?? 11,
        };
      }),
    }));
  };

  const getModulePresetKey = (m: UniversityModule): '60_40' | '50_50' | '100_0' | 'custom' => {
    if (m.evalMode === 'exam_only' || (m.tdWeight === 0 && m.examWeight === 1)) return '100_0';
    if (m.evalMode === 'custom_ratio') return 'custom';
    const tdW = m.tdWeight ?? 0.4;
    if (Math.abs(tdW - 0.5) < 0.01) return '50_50';
    if (Math.abs(tdW - 0.4) < 0.01) return '60_40';
    return 'custom';
  };

  // فتح نموذج إضافة مقياس داخل وحدة معينة
  const openAddModuleForUnit = (targetUnitId?: string) => {
    setNewModUnitId(targetUnitId || (units[0]?.id ?? 'uef_default'));
    setNewModName('');
    setNewModCoef(2);
    setNewModCredits(4);
    setNewModEvalPreset('60_40');
    setNewModTdPct(40);
    setIsAddModuleOpen(true);
  };

  const handleConfirmAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    const targetUnit = units.some(u => u.id === newModUnitId) ? newModUnitId : (units[0]?.id ?? 'uef_default');
    const cleanName = newModName.trim() || `مقياس جديد (${modules.length + 1})`;
    const safeCoef = Math.max(1, Math.min(15, Number(newModCoef) || 1));
    const safeCredits = Math.max(1, Math.min(30, Number(newModCredits) || 1));

    let evalMode: ModuleEvalMode = 'exam_td';
    let tdWeight = 0.4;
    let examWeight = 0.6;
    if (newModEvalPreset === '100_0') {
      evalMode = 'exam_only';
      tdWeight = 0;
      examWeight = 1;
    } else if (newModEvalPreset === '50_50') {
      evalMode = 'exam_td';
      tdWeight = 0.5;
      examWeight = 0.5;
    } else if (newModEvalPreset === 'custom') {
      evalMode = 'custom_ratio';
      const clampedTdPct = Math.max(0, Math.min(100, Number(newModTdPct) || 40));
      tdWeight = Math.round((clampedTdPct / 100) * 100) / 100;
      examWeight = Math.round(((100 - clampedTdPct) / 100) * 100) / 100;
    }

    const newMod: UniversityModule = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      unitId: targetUnit,
      name: cleanName,
      coef: safeCoef,
      credits: safeCredits,
      evalMode,
      tdWeight,
      examWeight,
      td: evalMode === 'exam_only' ? undefined : 11,
      exam: 10,
    };

    updateActiveSemester(prev => ({
      ...prev,
      modules: [...prev.modules, newMod],
    }));
    setIsAddModuleOpen(false);
  };

  const removeModule = (id: string) => {
    updateActiveSemester(prev => ({
      ...prev,
      modules: prev.modules.filter(m => m.id !== id),
    }));
  };

  // إدارة الوحدات التعليمية (UE)
  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `unit_${newUnitCode.toLowerCase()}_${Date.now()}`;
    const newUnit: UniversityUnit = {
      id: newId,
      code: newUnitCode,
      title: newUnitTitle.trim() || UNIT_DEFAULT_LABELS[newUnitCode],
    };
    updateActiveSemester(prev => ({
      ...prev,
      units: [...prev.units, newUnit],
    }));
    setNewUnitTitle('');
    setIsAddUnitOpen(false);
  };

  const updateUnitTitle = (unitId: string, nextTitle: string) => {
    updateActiveSemester(prev => ({
      ...prev,
      units: prev.units.map(u => (u.id === unitId ? { ...u, title: nextTitle } : u)),
    }));
  };

  const removeUnit = (unitId: string) => {
    if (units.length <= 1) return;
    updateActiveSemester(prev => {
      const remainingUnits = prev.units.filter(u => u.id !== unitId);
      const fallbackUnitId = remainingUnits[0].id;
      return {
        units: remainingUnits,
        modules: prev.modules.map(m => (m.unitId === unitId ? { ...m, unitId: fallbackUnitId } : m)),
      };
    });
  };

  // استعادة القالب الافتراضي للسداسي الحالي
  const handleResetActiveSemester = () => {
    setSemesterStore(prev => {
      const next = { ...prev };
      delete next[activeKey];
      return next;
    });
    setResetNotification(true);
    setTimeout(() => setResetNotification(false), 2500);
  };

  const currentLabel = isCustomMode
    ? `تخصص مخصص — قالب حر (${level} ${semester})`
    : `${level} — ${activeSpecialty.name} (${semester})`;

  // حفظ النتيجة في السجل المحلي العام للمنصة
  const handleSave = () => {
    const item: SavedResult = {
      id: 'univ_' + Date.now(),
      title: `${currentLabel} — المعدل الجامعي LMD`,
      date: new Date().toLocaleDateString('ar-DZ', { year: 'numeric', month: 'short', day: 'numeric' }),
      cycle: 'university',
      levelName: isCustomMode ? `قالب حر (${level})` : `${activeDomain.code} · ${activeSpecialty.name} (${level})`,
      average: results.semesterAverage,
      totalWeightedPoints: results.totalWeightedPoints,
      totalCoef: results.totalCoef,
      isPassed: results.isSemesterPassed,
      type: 'university',
      subjectsSnapshot: results.moduleResults.map(m => ({
        name: m.name,
        coef: modules.find(x => x.id === m.id)?.coef || 1,
        mark: m.average,
      })),
    };

    onSaveResult(item);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2500);
  };

  const handleCopy = () => {
    const text =
      `🎓 نتيجتي الجامعية في نظام LMD — عبر منصة «معدل DZ»:\n` +
      `المسار: ${currentLabel}\n` +
      `معدل السداسي (${semester}): ${results.semesterAverage} / 20\n` +
      `الأرصدة المكتسبة (${semester}): ${results.acquiredCredits} من ${results.totalCredits} رصيداً\n` +
      `المعدل السنوي (S1+S2): ${annualResults.annualAverage} / 20 (${annualResults.acquiredCredits} من ${annualResults.totalCredits} رصيداً)\n` +
      `الوضعية: ${
        annualResults.isAnnualPassed
          ? 'نجاح سنوي وانتقال كامل 🎉'
          : results.isSemesterPassed
          ? 'سداسي مكتسب بالتعويض التلقائي'
          : 'استدراك مطلوب للمقاييس غير المستوفاة'
      }\n` +
      `رابط الحاسبة: ${window.location.origin}/university`;

    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* الترويسة الأكاديمية بتدرج أخضر زمردي متناسق + الاختيار المتسلسل من 3 خطوات */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white p-6 md:p-8 rounded-3xl shadow-xl space-y-5 relative border border-emerald-700/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="bg-amber-400 text-slate-950 font-black px-3 py-1 rounded-full text-xs flex items-center gap-1.5 shadow-xs">
              <Award className="w-3.5 h-3.5 text-slate-950" />
              مرجع استرشادي لنظام التعليم العالي LMD (القرار 712)
            </span>

            <span className="bg-white/10 border border-white/20 text-emerald-100 text-[11px] font-bold px-3 py-1 rounded-full">
              {isCustomMode
                ? 'وضع القالب الحر (تعديل كامل)'
                : `الميدان: ${activeDomain.code} · ${activeDomain.name}`}
            </span>
          </div>

          <div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight mb-2">
              حاسبة معدل الجامعة LMD الجزائر — جميع الأطوار والميادين 2026/2027
            </h1>
            <p className="text-emerald-100/90 text-xs md:text-sm leading-relaxed max-w-3xl">
              احسب معدل السداسي والمعدل السنوي لطلبة الليسانس (L1، L2، L3) والماستر (M1، M2) في الميادين الـ 14 المعتمدة بالجزائر (بما فيها L1 MI وL1 ST)، مع حساب الوحدات التعليمية (UEF، UEM، UED، UET)، الأرصدة، التعويض السداسي والسنوي، ووضع التخصص المخصص القابل للتعديل الكامل.
            </p>
          </div>

          {/* شريط البحث السريع عن الميدان أو التخصص */}
          <div ref={searchBoxRef} className="relative">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-emerald-200 absolute right-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                placeholder="بحث سريع عن ميدان أو تخصص (مثال: ST، MI، إعلام آلي، هندسة مدنية، محاسبة، حقوق، بيولوجيا، SEGC...)"
                className="w-full pr-10 pl-10 py-3 rounded-2xl bg-white/15 hover:bg-white/20 focus:bg-slate-900/70 text-white placeholder:text-emerald-100/70 border border-white/25 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 text-emerald-200 hover:text-white p-1"
                  aria-label="مسح البحث"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {isSearchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute z-30 mt-2 w-full bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 max-h-72 overflow-y-auto divide-y divide-slate-100">
                {searchResults.length > 0 ? (
                  searchResults.map(({ specialty, domain }) => (
                    <button
                      key={specialty.id}
                      type="button"
                      onClick={() => handleSelectSearchMatch(specialty.id, domain.id, specialty.levels)}
                      className="w-full text-right px-4 py-3 hover:bg-emerald-50 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-900">{specialty.name}</div>
                        <div className="text-[11px] text-slate-500">
                          ميدان {domain.code} — {domain.name}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {specialty.levels.map(lv => (
                          <span
                            key={lv}
                            className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-black"
                          >
                            {lv}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500 space-y-2">
                    <p>لم يتم العثور على تخصص مطابق لـ «{searchQuery}».</p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomMode(true);
                        setIsSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 text-white font-bold text-xs"
                    >
                      استخدام «تخصص مخصص / قالب حر (Custom)»
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* الاختيار المتسلسل من 3 خطوات */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
            {/* الخطوة 1: الطور والسنة الجامعية */}
            <div className="lg:col-span-4 bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  1. الطور والسنة الجامعية
                </span>
                <div className="flex bg-slate-950/35 rounded-xl p-0.5 border border-white/15">
                  <button
                    type="button"
                    onClick={() => handleCycleChange('licence')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      cycle === 'licence' ? 'bg-amber-400 text-slate-950' : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    ليسانس
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCycleChange('master')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      cycle === 'master' ? 'bg-amber-400 text-slate-950' : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    ماستر
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {LMD_LEVELS_BY_CYCLE[cycle].map(lv => (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => handleLevelChange(lv.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-black transition-all border ${
                      level === lv.id
                        ? 'bg-white text-emerald-950 border-white shadow-sm'
                        : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {lv.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* الخطوة 2: السداسي (S1 / S2) */}
            <div className="lg:col-span-3 bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-3.5 space-y-2.5">
              <span className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                2. السداسي الدراسي
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['S1', 'S2'] as const).map(sem => {
                  const isActive = semester === sem;
                  const semAvg = sem === 'S1' ? s1Results.semesterAverage : s2Results.semesterAverage;
                  return (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setSemester(sem)}
                      className={`py-2 px-2.5 rounded-xl text-right transition-all border ${
                        isActive
                          ? 'bg-white text-emerald-950 border-white shadow-sm'
                          : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                      }`}
                    >
                      <div className="text-xs font-black">
                        {sem === 'S1' ? 'السداسي 1 (S1)' : 'السداسي 2 (S2)'}
                      </div>
                      <div className={`text-[10px] font-bold tabular-nums ${isActive ? 'text-emerald-700' : 'text-emerald-100/80'}`}>
                        المعدل: {semAvg}/20
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* الخطوة 3: الميدان والتخصص أو القالب الحر */}
            <div className="lg:col-span-5 bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  3. الميدان (14 ميداناً) والتخصص
                </span>
                <button
                  type="button"
                  onClick={() => setIsCustomMode(prev => !prev)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all flex items-center gap-1 border ${
                    isCustomMode
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                      : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
                  }`}
                >
                  <Sliders className="w-3 h-3" />
                  <span>{isCustomMode ? 'قالب حر مفعّل ✓' : 'تخصص مخصص / قالب حر'}</span>
                </button>
              </div>

              {isCustomMode ? (
                <div className="p-2.5 rounded-xl bg-slate-950/35 border border-amber-400/40 text-[11px] text-emerald-50 leading-relaxed">
                  أنت الآن في <strong>القالب الحر (Custom)</strong> للسنة <strong>{level}</strong> — يمكنك تعديل الوحدات التعليمية، أسماء المقاييس، المعاملات، الأرصدة، ونسب التقييم بحرية تامة مع حفظ تلقائي لـ S1 وS2.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    aria-label="اختر الميدان الجامعي"
                    value={domainId}
                    onChange={(e) => handleDomainChange(e.target.value)}
                    className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900/80 text-white border border-white/25 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {LMD_DOMAINS.map(d => (
                      <option key={d.id} value={d.id} className="bg-slate-900 text-white">
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="اختر التخصص أو الجذع المشترك"
                    value={activeSpecialty.id}
                    onChange={(e) => {
                      setIsCustomMode(false);
                      setSpecialtyId(e.target.value);
                    }}
                    className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900/80 text-white border border-white/25 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {availableSpecialties.map(s => (
                      <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* شريط الإجراءات السريعة */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openAddModuleForUnit(units[0]?.id)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة مقياس جديد</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddUnitOpen(prev => !prev)}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>إضافة وحدة تعليمية (UE)</span>
              </button>

              <button
                type="button"
                onClick={handleResetActiveSemester}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 border border-white/20 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{resetNotification ? 'تمت استعادة القالب!' : 'استعادة القالب الافتراضي'}</span>
              </button>

              {onOpenStandardCalc && (
                <button
                  type="button"
                  onClick={onOpenStandardCalc}
                  title="فتح الآلة الحاسبة المساعدة (عادية وعلمية)"
                  className="px-3.5 py-2 rounded-xl bg-amber-400/95 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>آلة حاسبة (عادية / علمية)</span>
                </button>
              )}
            </div>

            <span className="text-[11px] text-emerald-100/90 font-medium">
              الحفظ التلقائي مفعّل · جميع المعاملات والأرصدة قابلة للتعديل حسب كليتك
            </span>
          </div>
        </div>
      </div>

      {/* نموذج إضافة وحدة تعليمية جديدة (UE) */}
      {isAddUnitOpen && (
        <form
          onSubmit={handleAddUnit}
          className="bg-white rounded-2xl border-2 border-indigo-200 p-4 sm:p-5 shadow-md space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>إضافة وحدة تعليمية جديدة إلى {semester}</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAddUnitOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">رمز الوحدة (UE)</label>
              <select
                value={newUnitCode}
                onChange={(e) => setNewUnitCode(e.target.value as UniversityUnitCode)}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900"
              >
                <option value="UEF">UEF — وحدة أساسية</option>
                <option value="UEM">UEM — وحدة منهجية</option>
                <option value="UED">UED — وحدة استكشافية</option>
                <option value="UET">UET — وحدة أفقية</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">تسمية الوحدة (اختياري)</label>
              <input
                type="text"
                value={newUnitTitle}
                onChange={(e) => setNewUnitTitle(e.target.value)}
                placeholder={UNIT_DEFAULT_LABELS[newUnitCode]}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddUnitOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              تأكيد إضافة الوحدة
            </button>
          </div>
        </form>
      )}

      {/* نموذج «إضافة مقياس جديد» مع اختيار الوحدة ونظام التقييم */}
      {isAddModuleOpen && (
        <form
          onSubmit={handleConfirmAddModule}
          className="bg-white rounded-2xl border-2 border-amber-300 p-4 sm:p-5 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-600" />
              <span>إضافة مقياس جديد إلى {semester}</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAddModuleOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">اسم المقياس</label>
              <input
                type="text"
                value={newModName}
                onChange={(e) => setNewModName(e.target.value)}
                placeholder="مثال: قواعد البيانات المتقدمة"
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">الوحدة التعليمية (UE)</label>
              <select
                value={newModUnitId}
                onChange={(e) => setNewModUnitId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900"
              >
                {units.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.code} — {u.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">المعامل</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={newModCoef}
                  onChange={(e) => setNewModCoef(parseFloat(e.target.value) || 1)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-center text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">الأرصدة</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={newModCredits}
                  onChange={(e) => setNewModCredits(parseFloat(e.target.value) || 1)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-center text-indigo-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">نظام التقييم</label>
              <select
                value={newModEvalPreset}
                onChange={(e) => setNewModEvalPreset(e.target.value as '60_40' | '50_50' | '100_0' | 'custom')}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900"
              >
                <option value="60_40">60% امتحان / 40% TD</option>
                <option value="50_50">50% امتحان / 50% TD</option>
                <option value="100_0">100% امتحان فقط</option>
                <option value="custom">نسب مخصصة</option>
              </select>
            </div>
          </div>

          {newModEvalPreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="font-bold text-slate-700">تحديد النسب المئوية:</span>
              <label className="flex items-center gap-1.5 font-bold text-slate-800">
                <span>TD (%):</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={newModTdPct}
                  onChange={(e) => setNewModTdPct(Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0)))}
                  className="w-16 p-1.5 text-center border border-slate-300 rounded-lg bg-white"
                />
              </label>
              <span className="font-bold text-emerald-800">
                الامتحان (%): {100 - Math.max(0, Math.min(100, newModTdPct))}
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModuleOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
            >
              إدراج المقياس في الوحدة
            </button>
          </div>
        </form>
      )}

      {/* لوحة نتائج السداسي الجامعي */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">
            معدل {semester === 'S1' ? 'السداسي الأول (S1)' : 'السداسي الثاني (S2)'}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-800 tabular-nums">{results.semesterAverage}</span>
            <span className="text-xs text-slate-400">/ 20</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-2 block tabular-nums">
            مجموع النقاط: {results.totalWeightedPoints} | مجموع المعاملات: {results.totalCoef}
          </span>
        </div>

        <div
          className={`p-5 rounded-2xl border ${
            results.isSemesterPassed
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <span className="text-xs font-bold block mb-1">الأرصدة المكتسبة في {semester} (Crédits)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black tabular-nums">{results.acquiredCredits}</span>
            <span className="text-xs opacity-75">من {results.totalCredits} رصيداً</span>
          </div>
          <span className="text-[11px] block mt-2 font-medium">
            {results.compensationApplied
              ? `اكتساب كامل الأرصدة (${results.totalCredits}) بمبدأ التعويض السداسي`
              : results.isSemesterPassed
              ? 'سداسي ناجح ومستوفى بالكامل'
              : 'أرصدة الوحدات والمقاييس المستوفاة فقط (دون تعويض السداسي)'}
          </span>
        </div>

        <div
          className={`p-5 rounded-2xl border flex flex-col justify-between ${
            results.isSemesterPassed
              ? 'bg-indigo-900 text-white border-indigo-900'
              : 'bg-slate-800 text-white border-slate-800'
          }`}
        >
          <div>
            <span className="text-xs opacity-80 block mb-1">الوضعية الأكاديمية ({semester})</span>
            <span className="text-lg font-black block leading-tight">
              {results.isSemesterPassed ? 'سداسي ناجح ومكتسب بالتعويض' : 'سداسي غير مستوفى (استدراك / تعويض سنوي)'}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-white/20">
            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedNotification ? 'تم الحفظ!' : 'حفظ'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 border border-white/20 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedNotification ? 'تم النسخ!' : 'نسخ'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 border border-white/20 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة</span>
            </button>
          </div>
        </div>
      </div>

      {/* بطاقة المعدل السنوي والتعويض بين السداسيين (S1 + S2) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              <span>المعدل السنوي والتعويض بين السداسيين (S1 + S2)</span>
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              يُحسب تلقائياً انطلاقاً من علامات السداسي الأول (S1) والسداسي الثاني (S2) لنفس المسار ({level})
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setAnnualWeighting('weighted')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                annualWeighting === 'weighted' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              موزون بالمعاملات
            </button>
            <button
              type="button"
              onClick={() => setAnnualWeighting('equal')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                annualWeighting === 'equal' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              متوسط (S1 + S2) ÷ 2
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setSemester('S1')}
            className={`text-right p-3.5 rounded-2xl border transition-all ${
              semester === 'S1'
                ? 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-300'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
              <span>السداسي الأول (S1)</span>
              <span className={s1Results.isSemesterPassed ? 'text-emerald-700' : 'text-amber-700'}>
                {s1Results.acquiredCredits}/{s1Results.totalCredits} رصيد
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 tabular-nums">{s1Results.semesterAverage} / 20</div>
          </button>

          <button
            type="button"
            onClick={() => setSemester('S2')}
            className={`text-right p-3.5 rounded-2xl border transition-all ${
              semester === 'S2'
                ? 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-300'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
              <span>السداسي الثاني (S2)</span>
              <span className={s2Results.isSemesterPassed ? 'text-emerald-700' : 'text-amber-700'}>
                {s2Results.acquiredCredits}/{s2Results.totalCredits} رصيد
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 tabular-nums">{s2Results.semesterAverage} / 20</div>
          </button>

          <div
            className={`p-3.5 rounded-2xl border ${
              annualResults.isAnnualPassed
                ? 'bg-emerald-900 text-white border-emerald-900'
                : 'bg-slate-900 text-white border-slate-900'
            }`}
          >
            <div className="text-[11px] opacity-80 font-bold mb-1">المعدل السنوي العام</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black tabular-nums">{annualResults.annualAverage}</span>
              <span className="text-xs opacity-75">/ 20</span>
            </div>
            <div className="text-[11px] mt-1 font-bold text-amber-300 tabular-nums">
              الأرصدة السنوية: {annualResults.acquiredCredits} من {annualResults.totalCredits} رصيداً
            </div>
          </div>

          <div
            className={`p-3.5 rounded-2xl border flex flex-col justify-center ${
              annualResults.isAnnualPassed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : annualResults.debtCreditsEligible
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-red-50 border-red-200 text-red-950'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-black mb-1">
              {annualResults.isAnnualPassed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>
                {annualResults.annualCompensationApplied
                  ? 'نجاح بالتعويض السنوي!'
                  : annualResults.isAnnualPassed
                  ? 'انتقال مباشر بدون ديون'
                  : annualResults.debtCreditsEligible
                  ? 'قابل للانتقال بديون (حسب الشعبة)'
                  : 'استدراك / إعادة السنة'}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed opacity-85">
              {annualResults.annualCompensationApplied
                ? `رغم تعثر أحد السداسيين، حققت ${annualResults.annualAverage}/20 سنوياً وتُمنح 60 رصيداً بالتعويض.`
                : annualResults.isAnnualPassed
                ? 'تم استيفاء عتبة 10.00/20 في المعدل السنوي وكافة الأرصدة.'
                : annualResults.debtCreditsEligible
                ? `جمعت ${annualResults.acquiredCredits} رصيداً؛ يمكنك الاستفادة من الانتقال بديون وفق شروط جامعتك أو رفع النقاط في الاستدراك.`
                : 'يلزم رفع المعدل السنوي إلى 10.00/20 أو جمع الحد الأدنى من الأرصدة في الاستدراك.'}
            </p>
          </div>
        </div>
      </div>

      {/* جدول المقاييس الجامعية مجمّعاً حسب الوحدات التعليمية (UE) */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-xs sm:text-sm text-slate-800">
              جدول الوحدات التعليمية (UE) والمقاييس — {currentLabel}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              صيغة المقياس: (TD × نسبة TD) + (MAX[امتحان، استدراك] × نسبة الامتحان) · تدعم 100% امتحان و60/40 و50/50
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAddModuleForUnit(units[0]?.id)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة مقياس</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3 min-w-[200px]">المقياس (Module)</th>
                <th className="p-3 w-16 text-center">المعامل</th>
                <th className="p-3 w-16 text-center">الأرصدة</th>
                <th className="p-3 w-36 text-center">نظام التقييم</th>
                <th className="p-3 w-24 text-center">التقييم TD</th>
                <th className="p-3 w-24 text-center">الامتحان</th>
                <th className="p-3 w-24 text-center">الاستدراك</th>
                <th className="p-3 w-20 text-center">المعدل</th>
                <th className="p-3 w-28 text-center">الحالة</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.unitResults.map((unitRes) => (
                <React.Fragment key={unitRes.id}>
                  {/* صف ترويسة الوحدة التعليمية */}
                  <tr className="bg-slate-50/95 border-y border-slate-200">
                    <td colSpan={10} className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-black ${
                              UNIT_BADGE_STYLES[unitRes.code]
                            }`}
                          >
                            {unitRes.code}
                          </span>
                          <input
                            type="text"
                            value={unitRes.title}
                            onChange={(e) => updateUnitTitle(unitRes.id, e.target.value)}
                            className="bg-transparent border border-transparent hover:border-slate-300 focus:border-emerald-500 focus:bg-white rounded-lg px-2 py-0.5 font-black text-slate-800 text-xs focus:outline-none min-w-[200px]"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 tabular-nums">
                            معدل الوحدة:{' '}
                            <strong className={unitRes.average >= 10 ? 'text-emerald-700' : 'text-amber-700'}>
                              {unitRes.average} / 20
                            </strong>
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg border font-bold tabular-nums ${
                              unitRes.isPassed
                                ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                                : 'bg-amber-100 border-amber-300 text-amber-950'
                            }`}
                          >
                            الأرصدة: {unitRes.acquiredCredits} / {unitRes.totalCredits}
                            {unitRes.compensationApplied ? ' (تعويض داخلي)' : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => openAddModuleForUnit(unitRes.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>+ مقياس</span>
                          </button>
                          {units.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeUnit(unitRes.id)}
                              className="p-1 text-slate-400 hover:text-red-600 rounded"
                              title="حذف هذه الوحدة"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>

                  {unitRes.modules.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-4 text-center text-slate-400 text-xs">
                        لا توجد مقاييس في هذه الوحدة حالياً.{' '}
                        <button
                          type="button"
                          onClick={() => openAddModuleForUnit(unitRes.id)}
                          className="text-emerald-700 font-bold underline"
                        >
                          أضف مقياساً الآن
                        </button>
                      </td>
                    </tr>
                  ) : (
                    unitRes.modules.map((m) => {
                      const rawModule = modules.find(x => x.id === m.id);
                      if (!rawModule) return null;
                      const presetKey = getModulePresetKey(rawModule);
                      const isExamOnly = presetKey === '100_0';
                      const tdPct = Math.round((rawModule.tdWeight ?? 0.4) * 100);

                      return (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="p-2.5 font-bold text-slate-800">
                            <input
                              type="text"
                              value={rawModule.name}
                              onChange={(e) => updateModuleField(m.id, 'name', e.target.value)}
                              className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-emerald-500 font-bold text-slate-800 focus:outline-none focus:bg-white p-1.5 rounded-lg"
                            />
                          </td>
                          <td className="p-2.5 text-center">
                            <input
                              type="number"
                              min={1}
                              max={15}
                              value={rawModule.coef}
                              onChange={(e) => updateModuleField(m.id, 'coef', Math.max(1, parseFloat(e.target.value) || 1))}
                              className="w-12 p-1 text-center font-bold text-slate-900 border border-slate-300 rounded-lg bg-white tabular-nums"
                            />
                          </td>
                          <td className="p-2.5 text-center">
                            <input
                              type="number"
                              min={1}
                              max={30}
                              value={rawModule.credits}
                              onChange={(e) => updateModuleField(m.id, 'credits', Math.max(1, parseFloat(e.target.value) || 1))}
                              className="w-12 p-1 text-center font-black border border-slate-300 rounded-lg bg-white text-indigo-900 tabular-nums"
                            />
                          </td>
                          <td className="p-2.5 text-center">
                            <div className="space-y-1">
                              <select
                                value={presetKey}
                                onChange={(e) =>
                                  handleModuleEvalPresetChange(
                                    m.id,
                                    e.target.value as '60_40' | '50_50' | '100_0' | 'custom'
                                  )
                                }
                                className="w-full p-1 rounded-lg border border-slate-300 bg-slate-50 text-[11px] font-bold text-slate-800"
                              >
                                <option value="60_40">60% امتحان / 40% TD</option>
                                <option value="50_50">50% امتحان / 50% TD</option>
                                <option value="100_0">100% امتحان</option>
                                <option value="custom">مخصص ({tdPct}% TD)</option>
                              </select>
                              {presetKey === 'custom' && (
                                <div className="flex items-center justify-center gap-1 text-[10px]">
                                  <span>TD%:</span>
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={tdPct}
                                    onChange={(e) => {
                                      const pct = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
                                      updateActiveSemester(prev => ({
                                        ...prev,
                                        modules: prev.modules.map(mod =>
                                          mod.id === m.id
                                            ? {
                                                ...mod,
                                                evalMode: 'custom_ratio',
                                                tdWeight: pct / 100,
                                                examWeight: (100 - pct) / 100,
                                              }
                                            : mod
                                        ),
                                      }));
                                    }}
                                    className="w-11 p-0.5 text-center border border-slate-300 rounded bg-white font-bold"
                                  />
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-2.5 text-center">
                            {isExamOnly ? (
                              <span className="inline-block px-2 py-1 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-bold">
                                معفى (100% امتحان)
                              </span>
                            ) : (
                              <input
                                type="number"
                                min={0}
                                max={20}
                                step="0.25"
                                value={rawModule.td ?? ''}
                                onChange={(e) =>
                                  updateModuleField(
                                    m.id,
                                    'td',
                                    e.target.value !== '' ? parseFloat(e.target.value) : undefined
                                  )
                                }
                                className="w-16 p-1 text-center font-bold text-slate-900 border border-slate-300 rounded-lg bg-white tabular-nums"
                                placeholder="—"
                              />
                            )}
                          </td>
                          <td className="p-2.5 text-center">
                            <input
                              type="number"
                              min={0}
                              max={20}
                              step="0.25"
                              value={rawModule.exam ?? ''}
                              onChange={(e) =>
                                updateModuleField(
                                  m.id,
                                  'exam',
                                  e.target.value !== '' ? parseFloat(e.target.value) : undefined
                                )
                              }
                              className="w-16 p-1 text-center font-black text-slate-900 border border-slate-300 rounded-lg bg-white tabular-nums"
                              placeholder="—"
                            />
                          </td>
                          <td className="p-2.5 text-center">
                            <input
                              type="number"
                              min={0}
                              max={20}
                              step="0.25"
                              value={rawModule.rattrapage ?? ''}
                              onChange={(e) =>
                                updateModuleField(
                                  m.id,
                                  'rattrapage',
                                  e.target.value !== '' ? parseFloat(e.target.value) : undefined
                                )
                              }
                              className="w-16 p-1 text-center border border-indigo-300 rounded-lg bg-indigo-50/70 text-indigo-950 font-black tabular-nums"
                              placeholder="—"
                            />
                          </td>
                          <td className="p-2.5 text-center font-bold">
                            <span
                              className={`px-2 py-0.5 rounded font-black tabular-nums ${
                                m.average >= 10
                                  ? 'text-emerald-950 bg-emerald-100'
                                  : 'text-amber-950 bg-amber-100'
                              }`}
                            >
                              {m.average}
                            </span>
                          </td>
                          <td className="p-2.5 text-center">
                            {m.isPassed ? (
                              <span className="text-[10px] text-emerald-950 font-bold bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                                مستوفى ({m.credits} رصيد)
                              </span>
                            ) : unitRes.isPassed ? (
                              <span className="text-[10px] text-indigo-950 font-bold bg-indigo-100 border border-indigo-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                                معوّض بالوحدة
                              </span>
                            ) : (
                              <span className="text-[10px] text-amber-950 font-bold bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                                غير مستوفى
                              </span>
                            )}
                          </td>
                          <td className="p-2.5 text-center">
                            {modules.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeModule(m.id)}
                                className="text-slate-400 hover:text-red-500 p-1"
                                title="حذف المقياس"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* قسم المحتوى التعريفي والدليل الشامل لنظام LMD */}
      <section className="bg-white text-slate-800 rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-6 text-right">
        <div className="border-b border-slate-100 pb-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span>دليل الطالب الجامعي 2026/2027 — القرار 712</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-slate-900">
            كيف يُحسب معدل السداسي والمعدل السنوي في نظام LMD لجميع الميادين؟
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            توفر <strong>حاسبة معدل الجامعة LMD الجزائر</strong> في منصة «معدل DZ» أداة دقيقة لطلبة الليسانس (<strong>L1، L2، L3</strong>) والماستر (<strong>M1، M2</strong>) عبر <strong>الميادين الـ 14 المعتمدة</strong> في التعليم العالي بالجزائر، وفق القرار الوزاري رقم 712. يمر الحساب بأربع مراحل مترابطة:
          </p>
        </div>

        {/* شرح مبسط لمعدل المادة، الوحدة، السداسي، والمعدل السنوي */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              1. معدل المادة (Examen و CC / TD / TP والمعامل)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              يُحسب معدل كل مقياس بدمج علامة <strong>الامتحان النهائي (Examen)</strong> مع علامة <strong>المراقبة المستمرة (CC / TD / TP)</strong> وفق النسبة المعتمدة في الكلية (60%/40%، 50%/50%، أو 100% امتحان للمواد بدون TD)، ثم يُضرب معدل المادة في <strong>معاملها (Coefficient)</strong>.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              2. معدل الوحدة التعليمية (UEF، UEM، UED، UET)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              تُجمع المواد المتقاربة في وحدات تعليمية (أساسية UEF، منهجية UEM، استكشافية UED، أفقية UET). يُحسب معدل الوحدة بجمع جداء (معدل كل مادة × معاملها) داخل الوحدة وقسمته على مجموع معاملاتها؛ وعند بلوغ <strong>10.00 / 20</strong> تُكتسب الوحدة بأرصدتها كاملة بالتعويض الداخلي.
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
              4. المعدل السنوي والتعويض بين السداسيين (S1 و S2)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              يجمع المعدل السنوي بين نتيجتي السداسيين (S1 وS2) بالجمع الموزون بالمعاملات أو بالمتوسط <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-900">(معدل S1 + معدل S2) ÷ 2</span>، ويمنح الطالب انتقالاً كاملاً بـ <strong>60 رصيداً</strong> إذا بلغ <strong>10.00 / 20</strong>.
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

        {/* الميادين الـ 14 + مرجع L1 MI و L1 ST */}
        <div className="space-y-4 pt-2">
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            الميادين الجامعية الـ 14 المدعومة في نظام LMD الجزائر (L1 – M2)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {LMD_DOMAINS.map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleDomainChange(d.id)}
                className={`text-right p-3 rounded-2xl border transition-all ${
                  !isCustomMode && domainId === d.id
                    ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                    : 'bg-slate-50 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-black text-slate-900">{d.name}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-black">
                    {d.code}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">{d.description}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* بطاقة L1 MI */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  مرجع L1 MI (رياضيات وإعلام آلي)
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
                  مرجع L1 ST (علوم وتكنولوجيا 2026/2027)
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

      {/* قسم أسئلة شائعة للطلاب */}
      <section className="bg-white text-slate-800 rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs mb-24 space-y-5 text-right">
        <div className="border-b border-slate-100 pb-4 space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            أسئلة شائعة للطلاب حول المعدل الجامعي والأرصدة LMD
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            إجابات واضحة ومباشرة حول الوحدات التعليمية، دور الرصيد، محاكاة العلامات، وآلية الحساب المعتمدة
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
