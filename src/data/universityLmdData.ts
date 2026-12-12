/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * قاعدة بيانات الميادين الجامعية الـ 14 والتخصصات والأطوار (L1, L2, L3, M1, M2)
 * وفق نظام LMD والقرار الوزاري 712 في التعليم العالي بالجزائر
 */

import {
  UniversityCycle,
  UniversityLevel,
  UniversityModule,
  UniversityUnit,
  UniversityUnitCode,
  ModuleEvalMode,
} from '../types';

export interface LmdDomain {
  id: string;
  code: string;
  name: string;
  frenchName: string;
  description: string;
}

export interface LmdSpecialty {
  id: string;
  domainId: string;
  name: string;
  shortCode: string;
  levels: UniversityLevel[];
  keywords: string[];
}

export interface LmdSemesterBlueprint {
  units: UniversityUnit[];
  modules: UniversityModule[];
}

export const LMD_LEVELS_BY_CYCLE: Record<UniversityCycle, Array<{ id: UniversityLevel; label: string; shortLabel: string }>> = {
  licence: [
    { id: 'L1', label: 'السنة الأولى ليسانس (L1)', shortLabel: 'L1' },
    { id: 'L2', label: 'السنة الثانية ليسانس (L2)', shortLabel: 'L2' },
    { id: 'L3', label: 'السنة الثالثة ليسانس (L3)', shortLabel: 'L3' },
  ],
  master: [
    { id: 'M1', label: 'السنة الأولى ماستر (M1)', shortLabel: 'M1' },
    { id: 'M2', label: 'السنة الثانية ماستر (M2)', shortLabel: 'M2' },
  ],
};

export const LMD_DOMAINS: LmdDomain[] = [
  {
    id: 'ST',
    code: 'ST',
    name: 'علوم وتكنولوجيا',
    frenchName: 'Sciences et Technologies',
    description: 'الجذع المشترك علوم وتكنولوجيا وفروع الهندسة المدنية والكهربائية والميكانيكية وهندسة الطرائق.',
  },
  {
    id: 'MI',
    code: 'MI',
    name: 'رياضيات وإعلام آلي',
    frenchName: 'Mathématiques et Informatique',
    description: 'الجذع المشترك رياضيات وإعلام آلي وتخصصات أنظمة المعلومات، الذكاء الاصطناعي، والشبكات والرياضيات.',
  },
  {
    id: 'SM',
    code: 'SM',
    name: 'علوم المادة',
    frenchName: 'Sciences de la Matière',
    description: 'الجذع المشترك علوم المادة وتخصصات الفيزياء الأساسية والتطبيقية والكيمياء العضوية والتحليلية.',
  },
  {
    id: 'SNV',
    code: 'SNV',
    name: 'علوم الطبيعة والحياة',
    frenchName: 'Sciences de la Nature et de la Vie',
    description: 'الجذع المشترك بيولوجيا وفروع البيوتكنولوجيا، الميكروبيولوجيا، العلوم الفلاحية وعلوم الغذاء.',
  },
  {
    id: 'STU',
    code: 'STU',
    name: 'علوم الأرض والكون',
    frenchName: 'Sciences de la Terre et de l\'Univers',
    description: 'تخصصات الجيولوجيا التطبيقية، الهيدروجيولوجيا، والجغرافيا وتهيئة الإقليم.',
  },
  {
    id: 'SEGC',
    code: 'SEGC',
    name: 'العلوم الاقتصادية والتسيير والتجارية',
    frenchName: 'Sciences Économiques, de Gestion et Commerciales',
    description: 'الجذع المشترك اقتصاد وتسيير وتخصصات المالية والمحاسبة، إدارة الأعمال، التسويق، والاقتصاد النقدي.',
  },
  {
    id: 'DSP',
    code: 'DSP',
    name: 'الحقوق والعلوم السياسية',
    frenchName: 'Droit et Sciences Politiques',
    description: 'القانون العام، القانون الخاص، القانون الإداري والأعمال، والعلوم السياسية والعلاقات الدولية.',
  },
  {
    id: 'LLE',
    code: 'LLE',
    name: 'اللغات الأجنبية',
    frenchName: 'Langues et Littératures Étrangères',
    description: 'اللغة الإنجليزية، اللغة الفرنسية، الترجمة، اللغات التطبيقية، واللسانيات الأجنبية.',
  },
  {
    id: 'LLA',
    code: 'LLA',
    name: 'اللغة والأدب العربي',
    frenchName: 'Langue et Littérature Arabes',
    description: 'الدراسات الأدبية، الدراسات اللغوية، النقد ومناهجه، واللسانيات العربية.',
  },
  {
    id: 'SHS',
    code: 'SHS',
    name: 'العلوم الإنسانية والاجتماعية',
    frenchName: 'Sciences Humaines et Sociales',
    description: 'علم النفس، علم الاجتماع، علوم الإعلام والاتصال، التاريخ، والفلسفة وعلوم التربية.',
  },
  {
    id: 'SI',
    code: 'SI',
    name: 'العلوم الإسلامية',
    frenchName: 'Sciences Islamiques',
    description: 'الشريعة والقانون، الفقه وأصوله، العقيدة ومقارنة الأديان، والكتاب والسنة.',
  },
  {
    id: 'ARTS',
    code: 'ARTS',
    name: 'الفنون',
    frenchName: 'Arts',
    description: 'الفنون التشكيلية، الفنون الدرامية والمسرحية، السينما والسمعي البصري، والموسيقى.',
  },
  {
    id: 'STAPS',
    code: 'STAPS',
    name: 'علوم وتقنيات النشاطات البدنية والرياضية',
    frenchName: 'STAPS',
    description: 'التدريب الرياضي، التربية البدنية والمدرسية، التسيير الرياضي، والنشاط البدني المكيف.',
  },
  {
    id: 'AUMV',
    code: 'AUMV',
    name: 'الهندسة المعمارية والعمران ومهن المدينة',
    frenchName: 'Architecture, Urbanisme et Métiers de la Ville',
    description: 'الهندسة المعمارية، التعمير، تسيير التقنيات الحضرية ومهن المدينة.',
  },
];

export const LMD_SPECIALTIES: LmdSpecialty[] = [
  // 1. ST
  { id: 'st_tronc', domainId: 'ST', name: 'جذع مشترك علوم وتكنولوجيا (ST)', shortCode: 'ST', levels: ['L1'], keywords: ['ST', 'علوم وتكنولوجيا', 'جذع مشترك', 'L1 ST'] },
  { id: 'st_gc', domainId: 'ST', name: 'هندسة مدنية (Génie Civil)', shortCode: 'GC', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['هندسة مدنية', 'Génie Civil', 'GC', 'بناء', 'منشآت'] },
  { id: 'st_ge', domainId: 'ST', name: 'هندسة كهربائية / إلكتروتقني وأوتوماتيك', shortCode: 'GE', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['هندسة كهربائية', 'إلكتروتقني', 'أوتوماتيك', 'إلكترونيك', 'اتصالات'] },
  { id: 'st_gm', domainId: 'ST', name: 'هندسة ميكانيكية وهندسة الطرائق', shortCode: 'GM/GP', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['هندسة ميكانيكية', 'هندسة الطرائق', 'طاقة', 'Génie Mécanique', 'GP'] },

  // 2. MI
  { id: 'mi_tronc', domainId: 'MI', name: 'جذع مشترك رياضيات وإعلام آلي (MI)', shortCode: 'MI', levels: ['L1'], keywords: ['MI', 'رياضيات وإعلام آلي', 'L1 MI', 'جذع مشترك'] },
  { id: 'mi_info', domainId: 'MI', name: 'إعلام آلي / أنظمة المعلومات والذكاء الاصطناعي', shortCode: 'INFO', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['إعلام آلي', 'برمجة', 'ذكاء اصطناعي', 'Informatique', 'ISIL', 'SI', 'IA', 'GL'] },
  { id: 'mi_math', domainId: 'MI', name: 'رياضيات (تحليل، جبر واحتمالات)', shortCode: 'MATH', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['رياضيات', 'Mathématiques', 'تحليل', 'جبر', 'احتمالات'] },

  // 3. SM
  { id: 'sm_tronc', domainId: 'SM', name: 'جذع مشترك علوم المادة (SM)', shortCode: 'SM', levels: ['L1'], keywords: ['SM', 'علوم المادة', 'L1 SM'] },
  { id: 'sm_phy', domainId: 'SM', name: 'فيزياء (أساسية، طاقوية ومواد)', shortCode: 'PHY', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['فيزياء', 'Physique', 'طاقوية', 'مواد'] },
  { id: 'sm_chim', domainId: 'SM', name: 'كيمياء (عضوية، تحليلية ومعدنية)', shortCode: 'CHIM', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['كيمياء', 'Chimie', 'عضوية', 'تحليلية'] },

  // 4. SNV
  { id: 'snv_tronc', domainId: 'SNV', name: 'جذع مشترك علوم الطبيعة والحياة (SNV)', shortCode: 'SNV', levels: ['L1'], keywords: ['SNV', 'بيولوجيا', 'علوم الطبيعة والحياة', 'L1 SNV'] },
  { id: 'snv_bio', domainId: 'SNV', name: 'علوم بيولوجية (ميكروبيولوجيا وبيوكيمياء)', shortCode: 'BIO', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['بيولوجيا', 'ميكروبيولوجيا', 'بيوكيمياء', 'بيوتكنولوجيا'] },
  { id: 'snv_agro', domainId: 'SNV', name: 'علوم فلاحية وعلوم الغذاء والتغذية', shortCode: 'AGRO', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['فلاحة', 'أغرونومي', 'علوم الغذاء', 'إيكولوجيا'] },

  // 5. STU
  { id: 'stu_tronc', domainId: 'STU', name: 'جذع مشترك علوم الأرض والكون (STU)', shortCode: 'STU', levels: ['L1'], keywords: ['STU', 'علوم الأرض', 'جيولوجيا', 'جغرافيا'] },
  { id: 'stu_geo', domainId: 'STU', name: 'جيولوجيا وتهيئة الإقليم', shortCode: 'GEO', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['جيولوجيا', 'هيدروجيولوجيا', 'تهيئة الإقليم', 'جغرافيا'] },

  // 6. SEGC
  { id: 'segc_tronc', domainId: 'SEGC', name: 'جذع مشترك علوم اقتصادية وتسيير وتجارية (SEGC)', shortCode: 'SEGC', levels: ['L1'], keywords: ['SEGC', 'اقتصاد', 'تسيير', 'تجارية', 'L1 SEGC'] },
  { id: 'segc_fin', domainId: 'SEGC', name: 'علوم مالية ومحاسبة (محاسبة وتدقيق)', shortCode: 'CF', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['محاسبة', 'مالية', 'تدقيق', 'بنوك', 'Comptabilité', 'Finance'] },
  { id: 'segc_gest', domainId: 'SEGC', name: 'علوم التسيير والعلوم التجارية (إدارة الأعمال والتسويق)', shortCode: 'GEST', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['تسيير', 'إدارة أعمال', 'تسويق', 'موارد بشرية', 'Management', 'Marketing'] },

  // 7. DSP
  { id: 'dsp_tronc', domainId: 'DSP', name: 'جذع مشترك حقوق (Droit)', shortCode: 'DROIT', levels: ['L1', 'L2'], keywords: ['حقوق', 'قانون', 'DSP', 'Droit', 'L1 الحقوق'] },
  { id: 'dsp_pub', domainId: 'DSP', name: 'قانون عام وإداري / علوم سياسية', shortCode: 'PUB', levels: ['L3', 'M1', 'M2'], keywords: ['قانون عام', 'قانون إداري', 'علوم سياسية', 'علاقات دولية'] },
  { id: 'dsp_priv', domainId: 'DSP', name: 'قانون خاص وقانون الأعمال', shortCode: 'PRIV', levels: ['L3', 'M1', 'M2'], keywords: ['قانون خاص', 'قانون الأعمال', 'قانون مدني', 'جنائي'] },

  // 8. LLE
  { id: 'lle_en', domainId: 'LLE', name: 'لغة إنجليزية (Anglais)', shortCode: 'EN', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['إنجليزية', 'Anglais', 'English', 'LLE', 'ترجمة'] },
  { id: 'lle_fr', domainId: 'LLE', name: 'لغة فرنسية (Français)', shortCode: 'FR', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['فرنسية', 'Français', 'French', 'LLE'] },

  // 9. LLA
  { id: 'lla_tronc', domainId: 'LLA', name: 'لغة وأدب عربي (دراسات أدبية ولغوية)', shortCode: 'LLA', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['أدب عربي', 'لغة عربية', 'لسانيات', 'LLA', 'نقد'] },

  // 10. SHS
  { id: 'shs_tronc', domainId: 'SHS', name: 'جذع مشترك علوم إنسانية واجتماعية (SHS)', shortCode: 'SHS', levels: ['L1'], keywords: ['SHS', 'علوم إنسانية', 'علوم اجتماعية', 'L1 SHS'] },
  { id: 'shs_psy_soc', domainId: 'SHS', name: 'علم النفس وعلم الاجتماع', shortCode: 'PSY/SOC', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['علم النفس', 'علم الاجتماع', 'تربية', 'Psychologie', 'Sociologie'] },
  { id: 'shs_comm', domainId: 'SHS', name: 'علوم الإعلام والاتصال / التاريخ', shortCode: 'COM/HIS', levels: ['L2', 'L3', 'M1', 'M2'], keywords: ['إعلام واتصال', 'صحافة', 'تاريخ', 'مكتبات'] },

  // 11. SI
  { id: 'si_tronc', domainId: 'SI', name: 'العلوم الإسلامية (شريعة وقانون / أصول الدين)', shortCode: 'SI', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['علوم إسلامية', 'شريعة', 'فقه', 'أصول الدين', 'SI'] },

  // 12. ARTS
  { id: 'arts_main', domainId: 'ARTS', name: 'الفنون (تشكيلية، درامية وسمعي بصري)', shortCode: 'ARTS', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['فنون', 'فنون تشكيلية', 'مسرح', 'سمعي بصري', 'موسيقى'] },

  // 13. STAPS
  { id: 'staps_main', domainId: 'STAPS', name: 'علوم وتقنيات النشاطات البدنية والرياضية (STAPS)', shortCode: 'STAPS', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['STAPS', 'تربية بدنية', 'تدريب رياضي', 'رياضة'] },

  // 14. AUMV
  { id: 'aumv_arch', domainId: 'AUMV', name: 'هندسة معمارية وعمران ومهن المدينة', shortCode: 'ARCH', levels: ['L1', 'L2', 'L3', 'M1', 'M2'], keywords: ['هندسة معمارية', 'عمران', 'مهن المدينة', 'Architecture', 'AUMV'] },
];

type RawModuleSpec = {
  name: string;
  unit: UniversityUnitCode;
  coef: number;
  credits: number;
  evalMode?: ModuleEvalMode;
  tdWeight?: number;
  examWeight?: number;
  td?: number;
  exam?: number;
};

const UNIT_TITLES: Record<UniversityUnitCode, string> = {
  UEF: 'الوحدة التعليمية الأساسية (UEF)',
  UEM: 'الوحدة التعليمية المنهجية (UEM)',
  UED: 'الوحدة التعليمية الاستكشافية (UED)',
  UET: 'الوحدة التعليمية الأفقية (UET)',
};

function buildSemesterFromSpecs(prefix: string, specs: RawModuleSpec[]): LmdSemesterBlueprint {
  const presentCodes = (['UEF', 'UEM', 'UED', 'UET'] as UniversityUnitCode[]).filter(code =>
    specs.some(s => s.unit === code)
  );

  const units: UniversityUnit[] = presentCodes.map(code => ({
    id: `${prefix}_${code.toLowerCase()}`,
    code,
    title: UNIT_TITLES[code],
  }));

  const modules: UniversityModule[] = specs.map((s, idx) => {
    const evalMode: ModuleEvalMode = s.evalMode ?? 'exam_td';
    const tdWeight = evalMode === 'exam_only' ? 0 : (s.tdWeight ?? 0.40);
    const examWeight = evalMode === 'exam_only' ? 1 : (s.examWeight ?? 0.60);

    return {
      id: `${prefix}_m_${idx + 1}`,
      unitId: `${prefix}_${s.unit.toLowerCase()}`,
      name: s.name,
      coef: s.coef,
      credits: s.credits,
      evalMode,
      tdWeight,
      examWeight,
      td: evalMode === 'exam_only' ? undefined : (s.td ?? 11),
      exam: s.exam ?? 10,
    };
  });

  return { units, modules };
}

// قوالب مفصلة معتمدة للميادين والأطوار (مجموع الأرصدة لكل سداسي = 30 رصيداً بدقة)
const TEMPLATE_BLUEPRINTS: Record<string, { S1: RawModuleSpec[]; S2: RawModuleSpec[] }> = {
  // === MI L1 (يتطابق مع المعاملات والأرصدة المعتمدة في curriculumData.ts لـ L1 MI) ===
  'mi_tronc:L1': {
    S1: [
      { name: 'تحليل رياضي 1 (Analyse 1)', unit: 'UEF', coef: 4, credits: 6, td: 11, exam: 9 },
      { name: 'جبر 1 (Algèbre 1)', unit: 'UEF', coef: 3, credits: 5, td: 12, exam: 9 },
      { name: 'خوارزميات وهياكل بيانات 1 (Algo 1)', unit: 'UEF', coef: 4, credits: 6, td: 13, exam: 10 },
      { name: 'بنية الآلة 1 (Structure Machine 1)', unit: 'UEF', coef: 2, credits: 4, td: 10, exam: 9 },
      { name: 'فيزياء 1 - ميكانيك النقطة المادية', unit: 'UED', coef: 2, credits: 4, td: 11, exam: 9 },
      { name: 'تاريخ العلوم / مدخل للويب وتكنولوجيا المعلومات', unit: 'UEM', coef: 1, credits: 3, td: 13, exam: 12 },
      { name: 'لغة إنجليزية تقنية 1', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'تحليل رياضي 2 (Analyse 2)', unit: 'UEF', coef: 4, credits: 6, td: 11, exam: 10 },
      { name: 'جبر 2 (Algèbre 2)', unit: 'UEF', coef: 3, credits: 5, td: 12, exam: 10 },
      { name: 'خوارزميات وهياكل بيانات 2 (Algo 2)', unit: 'UEF', coef: 4, credits: 6, td: 13, exam: 11 },
      { name: 'بنية الآلة 2 (Structure Machine 2)', unit: 'UEF', coef: 2, credits: 4, td: 11, exam: 9 },
      { name: 'فيزياء 2 - كهرباء ومغناطيسية', unit: 'UED', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'مدخل إلى الاحتمالات والإحصاء الوصفي', unit: 'UEM', coef: 1, credits: 3, td: 12, exam: 11 },
      { name: 'لغة إنجليزية تقنية ومصطلحات 2', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === ST L1 (يتطابق مع المعاملات والأرصدة المعتمدة في curriculumData.ts لـ L1 ST) ===
  'st_tronc:L1': {
    S1: [
      { name: 'رياضيات 1 (Math 1)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 9 },
      { name: 'فيزياء 1 (Physique 1)', unit: 'UEF', coef: 3, credits: 6, td: 10, exam: 9 },
      { name: 'كيمياء 1 (Chimie 1)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'إعلام آلي 1 (Informatique 1)', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 11 },
      { name: 'منهجية العمل والتحرير الجامعي', unit: 'UEM', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'علوم وتكنولوجيا المجتمع / مهن الهندسة', unit: 'UED', coef: 1, credits: 4, evalMode: 'exam_only', exam: 12 },
      { name: 'لغة أجنبية (فرنسية / إنجليزية)', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'رياضيات 2 (Math 2)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'فيزياء 2 (Physique 2)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 9 },
      { name: 'كيمياء 2 (Chimie 2)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'إعلام آلي 2 (Informatique 2)', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 11 },
      { name: 'منهجية العرض والبحث العلمي', unit: 'UEM', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'اكتشاف تخصصات العلوم والتكنولوجيا', unit: 'UED', coef: 1, credits: 4, evalMode: 'exam_only', exam: 13 },
      { name: 'لغة أجنبية تقنية 2', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === ST L2-M2 ===
  'st_gc:L2': {
    S1: [
      { name: 'رياضيات 3 (Mathématiques 3)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 9 },
      { name: 'ميكانيك الموائع (Mécanique des Fluides)', unit: 'UEF', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'مقاومة المواد 1 (RDM 1)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'طرق عددية وإعلام آلي', unit: 'UEM', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'جيولوجيا الهندسة ومواد البناء', unit: 'UED', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'الرسم التقني وبرامج التصميم (AutoCAD)', unit: 'UEM', coef: 1, credits: 2, td: 13, exam: 12 },
      { name: 'لغة أجنبية تقنية وأخلاقيات المهنة', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'مقاومة المواد 2 (RDM 2)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'ميكانيك التربة (Mécanique des Sols)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'هيدروليك عامة (Hydraulique)', unit: 'UEF', coef: 2, credits: 5, td: 11, exam: 10 },
      { name: 'طوبوغرافيا ومسح الأراضي', unit: 'UEM', coef: 2, credits: 5, td: 13, exam: 12 },
      { name: 'خرسانة أولية ومبادئ الإنشاء', unit: 'UED', coef: 2, credits: 4, td: 12, exam: 11 },
      { name: 'التسيير والمحيط الاقتصادي للبناء', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'لغة إنجليزية تقنية 4', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },
  'st_gc:L3': {
    S1: [
      { name: 'خرسانة مسلحة 1 (Béton Armé 1)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'إنشاءات معدنية (Charpente Métallique)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'طرق الحساب بالعناصر المنتهية (EF)', unit: 'UEM', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'طرق وجسور ومنشآت فنية', unit: 'UED', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'الأساسات والجيو تقنية المطبقة', unit: 'UEF', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'قانون الصفقات وتسيير الورشات', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
      { name: 'تقنيات التحرير والبحث', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'خرسانة مسلحة 2 وتصميم المنشآت', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'ديناميك المنشآت والزلازل (RPA)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'مشروع نهاية الطور (PFE / تربص)', unit: 'UEM', coef: 3, credits: 8, td: 14, exam: 14 },
      { name: 'نمذجة المنشآت (Robot / SAP2000)', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'صيانة وتأهيل المباني', unit: 'UED', coef: 2, credits: 4, evalMode: 'exam_only', exam: 12 },
      { name: 'مقاولاتية وسلامة الورشات', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === MI L2-M2 ===
  'mi_info:L2': {
    S1: [
      { name: 'خوارزميات وهياكل بيانات 3 (ASD 3)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'معمارية الحاسوب 2 (Architecture Ordinateur)', unit: 'UEF', coef: 3, credits: 5, td: 11, exam: 10 },
      { name: 'أنظمة المعلومات وقواعد البيانات الأولية (SI)', unit: 'UEF', coef: 3, credits: 5, td: 12, exam: 11 },
      { name: 'نظرية البيانات والرسوم البيانية (Théorie des Graphes)', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'منطق رياضي (Logique Mathématique)', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'طرق عددية (Méthodes Numériques)', unit: 'UED', coef: 2, credits: 4, td: 12, exam: 11 },
      { name: 'لغة إنجليزية تقنية 3', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'أنظمة التشغيل 1 (Systèmes d\'Exploitation)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'قواعد البيانات (Bases de Données)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'شبكات الحاسوب (Réseaux)', unit: 'UEF', coef: 3, credits: 5, td: 12, exam: 10 },
      { name: 'هندسة البرمجيات (Génie Logiciel)', unit: 'UEM', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'برمجة كائنية التوجه (POO Java/C++)', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'تطوير الويب (Développement Web)', unit: 'UED', coef: 2, credits: 4, td: 13, exam: 12 },
    ],
  },
  'mi_info:L3': {
    S1: [
      { name: 'مترجمات اللغات (Compilation)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'هندسة البرمجيات المتقدمة (GL 2)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'أنظمة التشغيل المتقدمة والبرمجة المتوازية', unit: 'UEF', coef: 3, credits: 5, td: 11, exam: 10 },
      { name: 'تفاعل الإنسان والآلة (IHM)', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'احتمالات وإحصاء تطبيقي / بحوث العمليات', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'الذكاء الاصطناعي التمهيدي', unit: 'UED', coef: 2, credits: 3, td: 12, exam: 11 },
      { name: 'مقاولاتية وأخلاقيات الرقمنة', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'أمن المعلومات والشبكات', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'تطبيقات الويب والموبايل المتقدمة', unit: 'UEF', coef: 3, credits: 6, td: 13, exam: 12 },
      { name: 'مشروع نهاية الليسانس (PFE / مذكرة)', unit: 'UEM', coef: 4, credits: 10, td: 14, exam: 14 },
      { name: 'قواعد البيانات الموزعة و NoSQL', unit: 'UED', coef: 2, credits: 4, td: 12, exam: 11 },
      { name: 'إدارة المشاريع المعلوماتية', unit: 'UEM', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
      { name: 'كتابة التقارير العلمية بالإنجليزية', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === SM L1 ===
  'sm_tronc:L1': {
    S1: [
      { name: 'فيزياء 1 (ميكانيك النقطة المادية)', unit: 'UEF', coef: 4, credits: 7, td: 11, exam: 9 },
      { name: 'كيمياء 1 (بنية المادة والروابط)', unit: 'UEF', coef: 4, credits: 7, td: 11, exam: 10 },
      { name: 'رياضيات 1 (تحليل وجبر)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 9 },
      { name: 'الأعمال التطبيقية في الفيزياء والكيمياء 1', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'إعلام آلي 1 ومنهجية', unit: 'UEM', coef: 1, credits: 2, td: 12, exam: 11 },
      { name: 'تاريخ العلوم ومجالات علوم المادة', unit: 'UED', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'لغة أجنبية 1', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'فيزياء 2 (كهرباء ومغناطيسية)', unit: 'UEF', coef: 4, credits: 7, td: 11, exam: 10 },
      { name: 'كيمياء 2 (الديناميكا الحرارية الكيميائية)', unit: 'UEF', coef: 4, credits: 7, td: 11, exam: 10 },
      { name: 'رياضيات 2 (تكامل ومعادلات تفاضلية)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 9 },
      { name: 'الأعمال التطبيقية في الفيزياء والكيمياء 2', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'إعلام آلي 2', unit: 'UEM', coef: 1, credits: 2, td: 12, exam: 11 },
      { name: 'تطبيقات الكيمياء والفيزياء المعاصرة', unit: 'UED', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'لغة أجنبية 2', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === SNV L1 ===
  'snv_tronc:L1': {
    S1: [
      { name: 'علم الخلية (Biologie Cellulaire)', unit: 'UEF', coef: 4, credits: 8, td: 12, exam: 10 },
      { name: 'كيمياء عامة وعضوية (Chimie)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 9 },
      { name: 'رياضيات وإحصاء حيوي (Biostatistiques)', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'تقنيات الاتصال والتعبير 1', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'جيولوجيا (Géologie)', unit: 'UED', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'تاريخ العلوم البيولوجية', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'إعلام آلي ومنهجية العمل الجامعي', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'بيولوجيا نباتية وحيوانية (Biologie Végétale & Animale)', unit: 'UEF', coef: 4, credits: 8, td: 12, exam: 10 },
      { name: 'كيمياء حيوية ومحاليل (Thermodynamique & Solutions)', unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
      { name: 'فيزياء حيوية (Biophysique)', unit: 'UEF', coef: 2, credits: 4, td: 11, exam: 9 },
      { name: 'تقنيات العمل المخبري والمنهجية', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'مدخل لعلم البيئة والمحيط (Écologie)', unit: 'UED', coef: 2, credits: 4, td: 12, exam: 11 },
      { name: 'لغة إنجليزية علمية', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
      { name: 'علوم الحياة والمجتمع', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
    ],
  },

  // === SEGC L1 ===
  'segc_tronc:L1': {
    S1: [
      { name: 'مدخل للاقتصاد (Introduction à l\'Économie)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'محاسبة مالية 1 (Comptabilité Financière 1)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'اقتصاد جزئي 1 (Microéconomie 1)', unit: 'UEF', coef: 2, credits: 5, td: 11, exam: 10 },
      { name: 'رياضيات 1 (Mathématiques 1)', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 9 },
      { name: 'إحصاء وصفي 1 (Statistique 1)', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'مدخل للقانون / قانون تجاري', unit: 'UED', coef: 1, credits: 3, evalMode: 'exam_only', exam: 12 },
      { name: 'لغة أجنبية (فرنسية / إنجليزية اقتصادية)', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'اقتصاد المؤسسة وتسيير (Économie d\'Entreprise)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'محاسبة مالية 2 (Comptabilité Financière 2)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'اقتصاد كلي 1 (Macroéconomie 1)', unit: 'UEF', coef: 2, credits: 5, td: 11, exam: 10 },
      { name: 'رياضيات مالية واحتمالات', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'إحصاء استدلالي 2', unit: 'UEM', coef: 2, credits: 4, td: 11, exam: 10 },
      { name: 'تاريخ الوقائع الاقتصادية ومنهجية البحث', unit: 'UED', coef: 1, credits: 3, evalMode: 'exam_only', exam: 12 },
      { name: 'إعلام آلي تطبيقي للتسيير', unit: 'UET', coef: 1, credits: 2, td: 13, exam: 12 },
    ],
  },

  // === DSP L1 ===
  'dsp_tronc:L1': {
    S1: [
      { name: 'المدخل للعلوم القانونية (نظرية القانون)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'القانون الدستوري 1 (النظرية العامة)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'المجتمع الدولي والمنظمات الدولية', unit: 'UEF', coef: 2, credits: 5, td: 11, exam: 10 },
      { name: 'منهجية العلوم القانونية 1', unit: 'UEM', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'تاريخ النظم القانونية', unit: 'UED', coef: 2, credits: 4, evalMode: 'exam_only', exam: 11 },
      { name: 'مصطلحات قانونية بلغة أجنبية', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'إعلام آلي قانوني', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'نظرية الحق (المدخل للعلوم القانونية 2)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'القانون الدستوري الجزائري 2', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'القانون الإداري 1 (التنظيم الإداري)', unit: 'UEF', coef: 2, credits: 5, td: 11, exam: 10 },
      { name: 'منهجية التعليق على النصوص والأحكام', unit: 'UEM', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'القانون الاقتصادي والمدخل للشريعة', unit: 'UED', coef: 2, credits: 4, evalMode: 'exam_only', exam: 12 },
      { name: 'مصطلحات قانونية 2', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'حقوق الإنسان والحريات العامة', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === LLE English L1 ===
  'lle_en:L1': {
    S1: [
      { name: 'فهم وتعبير كتابي 1 (Written Expression)', unit: 'UEF', coef: 3, credits: 6, td: 13, exam: 11 },
      { name: 'فهم وتعبير شفوي 1 (Oral Expression)', unit: 'UEF', coef: 3, credits: 6, td: 13, exam: 12 },
      { name: 'قواعد اللغة الإنجليزية 1 (Grammar)', unit: 'UEF', coef: 2, credits: 4, td: 12, exam: 10 },
      { name: 'الصوتيات والنطق (Phonetics)', unit: 'UEF', coef: 2, credits: 4, td: 12, exam: 10 },
      { name: 'مدخل إلى اللسانيات والأدب الإنجليزي', unit: 'UED', coef: 2, credits: 4, evalMode: 'exam_only', exam: 11 },
      { name: 'تقنيات العمل الجامعي (Study Skills)', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'لغة أجنبية ثانية وعلوم إنسانية', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
    S2: [
      { name: 'تعبير كتابي 2 (Written Expression 2)', unit: 'UEF', coef: 3, credits: 6, td: 13, exam: 11 },
      { name: 'تعبير شفوي 2 (Oral Expression 2)', unit: 'UEF', coef: 3, credits: 6, td: 13, exam: 12 },
      { name: 'قواعد اللغة الإنجليزية 2 (Grammar 2)', unit: 'UEF', coef: 2, credits: 4, td: 12, exam: 11 },
      { name: 'الصوتيات والتدقيق الصوتي 2', unit: 'UEF', coef: 2, credits: 4, td: 12, exam: 11 },
      { name: 'ثقافة وحضارة الدول الناطقة بالإنجليزية', unit: 'UED', coef: 2, credits: 4, evalMode: 'exam_only', exam: 12 },
      { name: 'منهجية البحث والتحرير الأكاديمي', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'تكنولوجيا الإعلام والاتصال في اللغات', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },

  // === LLA L1 ===
  'lla_tronc:L1': {
    S1: [
      { name: 'النحو والصرف 1', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'الأدب العربي القديم (الجاهلي والإسلامي)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'البلاغة العربية والعروض', unit: 'UEF', coef: 2, credits: 5, td: 12, exam: 10 },
      { name: 'مدخل إلى اللسانيات العامة', unit: 'UED', coef: 2, credits: 5, td: 11, exam: 10 },
      { name: 'تقنيات البحث والمكتبة', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'تحليل النصوص الأدبية 1', unit: 'UEM', coef: 1, credits: 2, td: 12, exam: 11 },
      { name: 'لغة أجنبية 1', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
    ],
    S2: [
      { name: 'النحو والصرف 2', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
      { name: 'الأدب العربي (الأموي والعباسي)', unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 11 },
      { name: 'الأدب الجزائري والمغاربي', unit: 'UEF', coef: 2, credits: 5, td: 12, exam: 11 },
      { name: 'النقد الأدبي القديم', unit: 'UED', coef: 2, credits: 5, evalMode: 'exam_only', exam: 11 },
      { name: 'منهجية إعداد البحوث الجامعية', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 12 },
      { name: 'مدارس علم الدلالة والمعجمية', unit: 'UEM', coef: 1, credits: 2, evalMode: 'exam_only', exam: 12 },
      { name: 'لغة أجنبية 2 وإعلام آلي', unit: 'UET', coef: 1, credits: 2, evalMode: 'exam_only', exam: 13 },
    ],
  },
};

// مولد ذكي لقوالب باقي التخصصات والأطوار (L1..M2) يضمن تغطية الميادين الـ 14 كاملة ومجموع 30 رصيداً بدقة
function generateAdaptiveDomainTemplate(
  specialty: LmdSpecialty,
  domain: LmdDomain,
  level: UniversityLevel,
  semester: 'S1' | 'S2'
): RawModuleSpec[] {
  const isSem1 = semester === 'S1';
  const semNum = isSem1 ? '1' : '2';

  // حالة خاصة لـ Master 2 السداسي الثاني (S4): يحتوي على مذكرة الماستر (Mémoire) + مقاييس ختامية
  if (level === 'M2' && semester === 'S2') {
    return [
      { name: `مذكرة التخرج والبحث الميداني — ${specialty.name}`, unit: 'UEF', coef: 6, credits: 20, evalMode: 'exam_only', exam: 14 },
      { name: 'ملتقى التخصص وإعداد المقال العلمي', unit: 'UEM', coef: 2, credits: 4, td: 13, exam: 13 },
      { name: 'المقاولاتية وريادة الأعمال', unit: 'UET', coef: 1, credits: 3, evalMode: 'exam_only', exam: 13 },
      { name: 'أخلاقيات المهنة والبحث العلمي', unit: 'UET', coef: 1, credits: 3, evalMode: 'exam_only', exam: 14 },
    ];
  }

  const levelPrefix =
    level === 'L1' ? 'مبادئ' :
    level === 'L2' ? 'تطبيقات' :
    level === 'L3' ? 'تعمق في' :
    level === 'M1' ? 'دراسات متقدمة في' : 'ندوات بحثية في';

  const domainSubjectBank: Record<string, { f1: string; f2: string; f3: string; m1: string; d1: string; t1: string }> = {
    ST: {
      f1: `${levelPrefix} المقاومة والميكانيك الهندسي ${semNum}`,
      f2: `${levelPrefix} الأنظمة والعمليات في ${specialty.name} ${semNum}`,
      f3: `النمذجة الرياضية والفيزيائية التطبيقية ${semNum}`,
      m1: `الأعمال التطبيقية والمحاكاة الرقمية ${semNum}`,
      d1: `التكنولوجيات الحديثة والطاقات ${semNum}`,
      t1: `لغة إنجليزية تقنية ومقاولاتية ${semNum}`,
    },
    MI: {
      f1: `${levelPrefix} الخوارزميات وهياكل البيانات / التحليل ${semNum}`,
      f2: `${levelPrefix} الأنظمة المعلوماتية والذكاء الاصطناعي ${semNum}`,
      f3: `${levelPrefix} الرياضيات التطبيقية والمنطق ${semNum}`,
      m1: `المشاريع التطبيقية والبرمجة المتقدمة ${semNum}`,
      d1: `أمن المعلومات والشبكات الحديثة ${semNum}`,
      t1: `لغة إنجليزية تقنية وأخلاقيات الرقمنة ${semNum}`,
    },
    SM: {
      f1: `${levelPrefix} الفيزياء الكمية والإحصائية / البنيوية ${semNum}`,
      f2: `${levelPrefix} الكيمياء العضوية والتحليلية ${semNum}`,
      f3: `${levelPrefix} الديناميكا الحرارية والمواد ${semNum}`,
      m1: `الأعمال المخبرية والتحليل الآلي ${semNum}`,
      d1: `علم البلورات والمواد النانوية ${semNum}`,
      t1: `لغة أجنبية ومنهجية البحث العلمي ${semNum}`,
    },
    SNV: {
      f1: `${levelPrefix} الميكروبيولوجيا والبيولوجيا الجزيئية ${semNum}`,
      f2: `${levelPrefix} الكيمياء الحيوية والفيزيولوجيا ${semNum}`,
      f3: `${levelPrefix} علم الوراثة والبيوتكنولوجيا ${semNum}`,
      m1: `الإحصاء الحيوي وتقنيات التحليل المخبري ${semNum}`,
      d1: `علم البيئة والتنمية المستدامة ${semNum}`,
      t1: `لغة إنجليزية علمية ومقاولاتية حيوية ${semNum}`,
    },
    STU: {
      f1: `${levelPrefix} الجيولوجيا البنيوية والرسوبية ${semNum}`,
      f2: `${levelPrefix} الهيدروجيولوجيا والموارد المعدنية ${semNum}`,
      f3: `${levelPrefix} الخرائطية والاستشعار عن بعد (GIS) ${semNum}`,
      m1: `التربصات الميدانية وتحليل العينات ${semNum}`,
      d1: `المخاطر الطبيعية وتهيئة الإقليم ${semNum}`,
      t1: `لغة أجنبية وتشريع الموارد الطبيعية ${semNum}`,
    },
    SEGC: {
      f1: `${levelPrefix} المحاسبة المالية والمراجعة ${semNum}`,
      f2: `${levelPrefix} التسيير المالي والاقتصاد الكلي ${semNum}`,
      f3: `${levelPrefix} إدارة الأعمال والتسويق الاستراتيجي ${semNum}`,
      m1: `التقنيات الكمية وبحوث العمليات ${semNum}`,
      d1: `الجباية وقانون الأعمال والمصارف ${semNum}`,
      t1: `لغة أجنبية للأعمال ومقاولاتية ${semNum}`,
    },
    DSP: {
      f1: `${levelPrefix} القانون المدني والتجاري / العام ${semNum}`,
      f2: `${levelPrefix} القانون الإداري والدستوري والمؤسسات ${semNum}`,
      f3: `${levelPrefix} الإجراءات القضائية والقانون الجنائي ${semNum}`,
      m1: `منهجية البحث القانوني وتحليل القرارات ${semNum}`,
      d1: `القانون الدولي وحقوق الإنسان والعلاقات الدولية ${semNum}`,
      t1: `مصطلحات قانونية بلغة أجنبية وأخلاقيات المهنة ${semNum}`,
    },
    LLE: {
      f1: `${levelPrefix} اللسانيات التطبيقية والترجمة ${semNum}`,
      f2: `${levelPrefix} الأدب الأجنبي وتحليل الخطاب ${semNum}`,
      f3: `${levelPrefix} التعبير الكتابي والشفوي المتقدم ${semNum}`,
      m1: `منهجية البحث الأكاديمي وتعليمية اللغات ${semNum}`,
      d1: `الحضارة والدراسات الثقافية المقارنة ${semNum}`,
      t1: `تكنولوجيا الإعلام والاتصال في اللغات ${semNum}`,
    },
    LLA: {
      f1: `${levelPrefix} اللسانيات العربية والنحو المعمق ${semNum}`,
      f2: `${levelPrefix} الأدب العربي الحديث والمعاصر / القديم ${semNum}`,
      f3: `${levelPrefix} مناهج النقد الأدبي وتحليل الخطاب ${semNum}`,
      m1: `منهجية إعداد الرسائل الجامعية وتحقيق النصوص ${semNum}`,
      d1: `الأدب المقارن والأدب الجزائري ${semNum}`,
      t1: `لغة أجنبية ومهارات الرقمنة اللغوية ${semNum}`,
    },
    SHS: {
      f1: `${levelPrefix} النظريات السوسيولوجية والسيكولوجية ${semNum}`,
      f2: `${levelPrefix} علوم الإعلام والاتصال / التاريخ المعاصر ${semNum}`,
      f3: `${levelPrefix} علم النفس الاجتماعي والتنظيم والعمل ${semNum}`,
      m1: `مناهج البحث الكمي والكيفي والإحصاء الاجتماعي ${semNum}`,
      d1: `التنشئة الاجتماعية والتشريعات المعاصرة ${semNum}`,
      t1: `لغة أجنبية وإعلام آلي للعلوم الإنسانية ${semNum}`,
    },
    SI: {
      f1: `${levelPrefix} الفقه المقارن وأصول الفقه ${semNum}`,
      f2: `${levelPrefix} علوم القرآن والتفسير وعلوم الحديث ${semNum}`,
      f3: `${levelPrefix} العقيدة والفكر الإسلامي المعاصر ${semNum}`,
      m1: `منهجية البحث الشرعي وتخريج الأحاديث ${semNum}`,
      d1: `القانون الوضعي والمالية الإسلامية ${semNum}`,
      t1: `لغة أجنبية وتقنيات التواصل والخطابة ${semNum}`,
    },
    ARTS: {
      f1: `${levelPrefix} الورشات الفنية والإبداع التطبيقي ${semNum}`,
      f2: `${levelPrefix} تاريخ الفنون والجماليات المعاصرة ${semNum}`,
      f3: `${levelPrefix} تقنيات الإنتاج والتصميم والسمعي البصري ${semNum}`,
      m1: `منهجية التحليل الفني وإدارة المشاريع الثقافية ${semNum}`,
      d1: `سيميولوجيا الصورة والنقد الفني ${semNum}`,
      t1: `لغة أجنبية وتشريع الملكية الفكرية والفنية ${semNum}`,
    },
    STAPS: {
      f1: `${levelPrefix} فيزيولوجيا الجهد والتشريح الرياضي ${semNum}`,
      f2: `${levelPrefix} نظرية ومنهجية التدريب الرياضي ${semNum}`,
      f3: `${levelPrefix} الميكانيك الحيوية وعلم النفس الرياضي ${semNum}`,
      m1: `التطبيقات الميدانية والتخصصات الرياضية ${semNum}`,
      d1: `التسيير الرياضي والوقاية من الإصابات ${semNum}`,
      t1: `لغة أجنبية والإسعافات الأولية الرياضية ${semNum}`,
    },
    AUMV: {
      f1: `${levelPrefix} ورشة التصميم المعماري والعمران (Atelier) ${semNum}`,
      f2: `${levelPrefix} هياكل البناء والبيئة والتقنيات الحضرية ${semNum}`,
      f3: `${levelPrefix} تاريخ ونظريات العمارة والمدينة ${semNum}`,
      m1: `البرامج المعمارية والنمذجة BIM/CAD ${semNum}`,
      d1: `قانون العمران والتراث المعماري ${semNum}`,
      t1: `لغة أجنبية ومقاولاتية المكاتب الهندسية ${semNum}`,
    },
  };

  const bank = domainSubjectBank[domain.id] ?? domainSubjectBank['ST'];

  // مجموع الأرصدة = 7 + 6 + 5 + 5 + 4 + 3 = 30 رصيداً بالضبط
  return [
    { name: bank.f1, unit: 'UEF', coef: 3, credits: 7, td: 12, exam: 10 },
    { name: bank.f2, unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
    { name: bank.f3, unit: 'UEF', coef: 2, credits: 5, td: 12, exam: 10 },
    { name: bank.m1, unit: 'UEM', coef: 2, credits: 5, td: 13, exam: 11 },
    { name: bank.d1, unit: 'UED', coef: 2, credits: 4, evalMode: 'exam_only', exam: 12 },
    { name: bank.t1, unit: 'UET', coef: 1, credits: 3, evalMode: 'exam_only', exam: 13 },
  ];
}

export function getUniversityTemplate(
  specialtyId: string,
  level: UniversityLevel,
  semester: 'S1' | 'S2'
): {
  units: UniversityUnit[];
  modules: UniversityModule[];
  specialty: LmdSpecialty;
  domain: LmdDomain;
  isExactPreset: boolean;
} {
  const specialty = LMD_SPECIALTIES.find(s => s.id === specialtyId) ?? LMD_SPECIALTIES[0];
  const domain = LMD_DOMAINS.find(d => d.id === specialty.domainId) ?? LMD_DOMAINS[0];
  const key = `${specialty.id}:${level}`;
  const exact = TEMPLATE_BLUEPRINTS[key];
  const prefix = `${specialty.id}_${level}_${semester}`.toLowerCase();

  if (exact) {
    const built = buildSemesterFromSpecs(prefix, exact[semester]);
    return { ...built, specialty, domain, isExactPreset: true };
  }

  const generatedSpecs = generateAdaptiveDomainTemplate(specialty, domain, level, semester);
  const built = buildSemesterFromSpecs(prefix, generatedSpecs);
  return { ...built, specialty, domain, isExactPreset: false };
}

export function createCustomStarterTemplate(semester: 'S1' | 'S2'): LmdSemesterBlueprint {
  const prefix = `custom_${semester.toLowerCase()}`;
  const specs: RawModuleSpec[] = [
    { name: `مقياس أساسي 1 (${semester})`, unit: 'UEF', coef: 3, credits: 6, td: 12, exam: 10 },
    { name: `مقياس أساسي 2 (${semester})`, unit: 'UEF', coef: 3, credits: 6, td: 11, exam: 10 },
    { name: `مقياس أساسي 3 (${semester})`, unit: 'UEF', coef: 2, credits: 5, td: 12, exam: 11 },
    { name: `مقياس منهجي (أعمال موجهة/تطبيقية)`, unit: 'UEM', coef: 2, credits: 5, td: 13, exam: 12 },
    { name: `مقياس استكشافي (${semester})`, unit: 'UED', coef: 2, credits: 5, evalMode: 'exam_only', exam: 12 },
    { name: `مقياس أفقي (لغة أجنبية / أخلاقيات)`, unit: 'UET', coef: 1, credits: 3, evalMode: 'exam_only', exam: 13 },
  ];
  return buildSemesterFromSpecs(prefix, specs);
}

export function searchUniversitySpecialties(
  query: string,
  levelFilter?: UniversityLevel
): Array<{ specialty: LmdSpecialty; domain: LmdDomain }> {
  const q = query.trim().toLowerCase();
  return LMD_SPECIALTIES.filter(spec => {
    if (levelFilter && !spec.levels.includes(levelFilter)) {
      return false;
    }
    if (!q) return true;
    const dom = LMD_DOMAINS.find(d => d.id === spec.domainId);
    const haystack = [
      spec.name,
      spec.shortCode,
      ...spec.keywords,
      dom?.name ?? '',
      dom?.code ?? '',
      dom?.frenchName ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).map(spec => ({
    specialty: spec,
    domain: LMD_DOMAINS.find(d => d.id === spec.domainId)!,
  }));
}
