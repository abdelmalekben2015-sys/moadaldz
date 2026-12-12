/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * التصنيفات التعليمية والملفات المرجعية لبنكي الفروض والاختبارات والدروس والملخصات
 */

import { EducationCycle, EducationalResource, ResourceContentType } from '../types';
import { LMD_DOMAINS } from './universityLmdData';

export const CYCLE_LABELS: Record<EducationCycle, string> = {
  primary: 'التعليم الابتدائي',
  middle: 'التعليم المتوسط',
  secondary: 'التعليم الثانوي',
  university: 'التعليم الجامعي (LMD)',
};

export const CONTENT_TYPE_LABELS: Record<ResourceContentType, string> = {
  lesson: 'درس',
  summary: 'ملخص',
  test: 'فرض محروس',
  exam: 'اختبار فصلي / امتحان',
};

export const SCHOOL_YEARS_BY_CYCLE: Record<Exclude<EducationCycle, 'university'>, string[]> = {
  primary: [
    'السنة الأولى ابتدائي (1AP)',
    'السنة الثانية ابتدائي (2AP)',
    'السنة الثالثة ابتدائي (3AP)',
    'السنة الرابعة ابتدائي (4AP)',
    'السنة الخامسة ابتدائي (5AP)',
  ],
  middle: [
    'السنة الأولى متوسط (1AM)',
    'السنة الثانية متوسط (2AM)',
    'السنة الثالثة متوسط (3AM)',
    'السنة الرابعة متوسط (4AM / BEM)',
  ],
  secondary: [
    'السنة الأولى ثانوي (1AS)',
    'السنة الثانية ثانوي (2AS)',
    'السنة الثالثة ثانوي (3AS / BAC)',
  ],
};

export const UNIVERSITY_LEVEL_OPTIONS: string[] = [
  'ليسانس — السنة الأولى (L1)',
  'ليسانس — السنة الثانية (L2)',
  'ليسانس — السنة الثالثة (L3)',
  'ماستر — السنة الأولى (M1)',
  'ماستر — السنة الثانية (M2)',
];

export const SECONDARY_STREAMS: string[] = [
  'جذع مشترك علوم وتكنولوجيا',
  'جذع مشترك آداب',
  'علوم تجريبية',
  'رياضيات',
  'تقني رياضي',
  'تسيير واقتصاد',
  'آداب وفلسفة',
  'لغات أجنبية',
  'شعبة الفنون',
];

export const UNIVERSITY_DOMAIN_BRANCHES: string[] = LMD_DOMAINS.map(
  (d) => `${d.code} — ${d.name}`
);

export const SUBJECTS_BY_CYCLE: Record<EducationCycle, string[]> = {
  primary: [
    'اللغة العربية',
    'الرياضيات',
    'اللغة الفرنسية',
    'اللغة الإنجليزية',
    'التربية الإسلامية',
    'التربية المدنية',
    'التربية العلمية والتكنولوجية',
    'التاريخ والجغرافيا',
  ],
  middle: [
    'الرياضيات',
    'اللغة العربية',
    'العلوم الفيزيائية والتكنولوجيا',
    'علوم الطبيعة والحياة',
    'اللغة الفرنسية',
    'اللغة الإنجليزية',
    'التاريخ والجغرافيا',
    'التربية الإسلامية',
    'التربية المدنية',
    'الإعلام الآلي',
  ],
  secondary: [
    'الرياضيات',
    'العلوم الفيزيائية',
    'علوم الطبيعة والحياة',
    'اللغة العربية وآدابها',
    'الفلسفة',
    'التاريخ والجغرافيا',
    'اللغة الفرنسية',
    'اللغة الإنجليزية',
    'العلوم الإسلامية',
    'التسيير المحاسبي والمالي',
    'الاقتصاد والمناجمنت',
    'القانون',
    'الهندسة المدنية / الكهربائية / الميكانيكية / الطرائق',
    'اللغة الأمازيغية',
  ],
  university: [
    'تحليل رياضي (Analyse)',
    'جبر (Algèbre)',
    'خوارزميات وهياكل بيانات (Algo)',
    'فيزياء (ميكانيك / كهرباء)',
    'كيمياء عامة وعضوية',
    'بيولوجيا خلوية وجزيئية',
    'محاسبة مالية واقتصاد',
    'مدخل للعلوم القانونية / الدستوري',
    'قواعد البيانات وأنظمة التشغيل',
    'مقياس التخصص',
  ],
};

export const SCHOOL_PERIODS = ['الفصل الأول', 'الفصل الثاني', 'الفصل الثالث'];
export const UNIVERSITY_PERIODS = ['السداسي الأول (S1)', 'السداسي الثاني (S2)'];

export const SEED_EDUCATIONAL_RESOURCES: EducationalResource[] = [
  // === بنك الفروض والاختبارات ===
  {
    id: 'seed_exam_bac_sci_math',
    title: 'اختبار الفصل الثاني في الرياضيات مع الحل المفصل — الدوال العددية والمتتاليات',
    notes: 'موضوع مقترح بصيغة البكالوريا يتضمن سلم التنقيط الرسمي وخطوات الحل المنهجية.',
    contributorName: 'الأستاذ كريم منصوري',
    bankType: 'exams',
    contentType: 'exam',
    hasSolution: true,
    cycle: 'secondary',
    levelLabel: 'السنة الثالثة ثانوي (3AS / BAC)',
    branchOrSpecialty: 'علوم تجريبية',
    subjectOrModule: 'الرياضيات',
    periodLabel: 'الفصل الثاني',
    attachment: {
      fileName: 'exam_math_3as_sci_t2_solution.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 428000,
      fileKind: 'pdf',
    },
    previewOutline:
      'التمرين الأول: دراسة متتالية عددية والتقارب (4 نقاط)\nالتمرين الثاني: الاحتمالات الشرطية والمتغير العشوائي (4 نقاط)\nالتمرين الثالث: دراسة دالة أسية شاملة وحساب المساحات (7 نقاط)\nالتمرين الرابع: الأعداد المركبة والتحويلات النقطية (5 نقاط)\n+ مرفق بالتصحيح النموذجي وسلم التنقيط الكامل.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-11-18T10:30:00.000Z',
    downloadsCount: 184,
  },
  {
    id: 'seed_exam_bem_phy',
    title: 'الفرض المحروس الأول في العلوم الفيزيائية — الظواهر الكهربائية (4AM)',
    notes: 'مراجعة ممتازة لتحضير شهادة التعليم المتوسط حول التكهرب والتيار المتناوب والأمن الكهربائي.',
    contributorName: 'الأستاذة سارة بوعلام',
    bankType: 'exams',
    contentType: 'test',
    hasSolution: true,
    cycle: 'middle',
    levelLabel: 'السنة الرابعة متوسط (4AM / BEM)',
    subjectOrModule: 'العلوم الفيزيائية والتكنولوجيا',
    periodLabel: 'الفصل الأول',
    attachment: {
      fileName: 'devoir_physique_4am_t1.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 312000,
      fileKind: 'pdf',
    },
    previewOutline:
      'الوضعية الأولى: التكهرب بالدلك واللمس وتفسير انتقال الشحنات.\nالوضعية الثانية: قياس التوتر الأعظمي والتواتر عبر راسم الاهتزاز المهبطي.\nالوضعية الإدماجية: تشخيص أخطار الشبكة الكهربائية المنزلية واقتراح الحلول.\n+ مرفق بالإجابة النموذجية.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-11-22T14:15:00.000Z',
    downloadsCount: 142,
  },
  {
    id: 'seed_exam_univ_mi_algo',
    title: 'امتحان السداسي الأول مع التصحيح في الخوارزميات وهياكل بيانات (L1 MI)',
    notes: 'موضوع جامعة باب الزوار (USTHB) يتضمن الحلقات، الجداول، والإجراءات بلغة C.',
    contributorName: 'أمين قاسمي (طالب ماستر MI)',
    bankType: 'exams',
    contentType: 'exam',
    hasSolution: true,
    cycle: 'university',
    levelLabel: 'ليسانس — السنة الأولى (L1)',
    branchOrSpecialty: 'MI — رياضيات وإعلام آلي',
    subjectOrModule: 'خوارزميات وهياكل بيانات (Algo)',
    periodLabel: 'السداسي الأول (S1)',
    attachment: {
      fileName: 'examen_algo1_l1_mi_s1_corrige.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 515000,
      fileKind: 'pdf',
    },
    previewOutline:
      'Exercice 1: Trace d\'algorithme et boucles imbriquées (5 pts)\nExercice 2: Manipulation des tableaux 1D/2D et recherche dichotomique (7 pts)\nExercice 3: Procédures et fonctions récursives sur les chaînes (8 pts)\n+ الحل النموذجي الكامل مرفق.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-12-01T09:00:00.000Z',
    downloadsCount: 219,
  },
  {
    id: 'seed_exam_5ap_math',
    title: 'اختبار الفصل الأول في مادة الرياضيات للسنة الخامسة ابتدائي (5AP)',
    notes: 'يتناول الكسور العشرية، المحيط والمساحة، والوضعية الإدماجية في التناسبية.',
    contributorName: 'المعلمة نوال حمداني',
    bankType: 'exams',
    contentType: 'exam',
    hasSolution: false,
    cycle: 'primary',
    levelLabel: 'السنة الخامسة ابتدائي (5AP)',
    subjectOrModule: 'الرياضيات',
    periodLabel: 'الفصل الأول',
    attachment: {
      fileName: 'exam_math_5ap_t1.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 245000,
      fileKind: 'pdf',
    },
    previewOutline:
      'التمرين 1: تفكيك ومقارنة الأعداد الكبيرة والكسور.\nالتمرين 2: تحويل وحدات الأطوال والكتل.\nالتمرين 3: إنشاء مستقيمات متوازية ومتعامدة.\nالوضعية الإدماجية: حساب ثمن المشتريات والمساحة المتبقية.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-11-28T16:45:00.000Z',
    downloadsCount: 97,
  },

  // === بنك الدروس والملخصات ===
  {
    id: 'seed_lesson_bac_svt',
    title: 'ملخص شامل لوحدة تركيب البروتين والإنزيمات — علوم الطبيعة والحياة (3AS)',
    notes: 'مخططات واضحة للمقارنة بين الاستنساخ والترجمة مع أهم الكلمات المفتاحية للبكالوريا.',
    contributorName: 'الأستاذ ياسين بلحاج',
    bankType: 'lessons',
    contentType: 'summary',
    hasSolution: true,
    cycle: 'secondary',
    levelLabel: 'السنة الثالثة ثانوي (3AS / BAC)',
    branchOrSpecialty: 'علوم تجريبية',
    subjectOrModule: 'علوم الطبيعة والحياة',
    periodLabel: 'الفصل الأول',
    attachment: {
      fileName: 'resume_synthese_proteines_3as.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 680000,
      fileKind: 'pdf',
    },
    previewOutline:
      '1. آلية الاستنساخ ومقرها داخل النواة ودور ARN بوليميراز.\n2. الشفرة الوراثية ومراحل الترجمة (البداية، الاستطالة، النهاية).\n3. العلاقة بين البنية ثلاثية الأبعاد للبروتين وتخصصه الوظيفي.\n4. تمارين تطبيقية قصيرة مرفقة بالحل المنهجي.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-11-20T11:20:00.000Z',
    downloadsCount: 312,
  },
  {
    id: 'seed_lesson_univ_st_math',
    title: 'ملخص دروس التحليل والرياضيات 1 (Analyse 1 / Math 1) — النهايات والاستمرارية',
    notes: 'يشمل المبرهنات الأساسية (TVI, Rolle, TAF) مع أمثلة تطبيقية محلولة لطلبة L1 ST و L1 MI.',
    contributorName: 'د. عبد النور بن علي',
    bankType: 'lessons',
    contentType: 'lesson',
    hasSolution: true,
    cycle: 'university',
    levelLabel: 'ليسانس — السنة الأولى (L1)',
    branchOrSpecialty: 'ST — علوم وتكنولوجيا',
    subjectOrModule: 'تحليل رياضي (Analyse)',
    periodLabel: 'السداسي الأول (S1)',
    attachment: {
      fileName: 'cours_analyse1_l1_st_mi.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 540000,
      fileKind: 'pdf',
    },
    previewOutline:
      'الفصل الأول: الأعداد الحقيقية والحدود العليا والسفلى (Sup / Inf).\nالفصل الثاني: المتتاليات العددية ومعايير التقارب.\nالفصل الثالث: الدوال الحقيقية، النهايات، الاستمرارية ومبرهنة القيم المتوسطة.\n+ سلاسل تمارين TD محلولة.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-11-25T08:40:00.000Z',
    downloadsCount: 265,
  },
  {
    id: 'seed_lesson_4am_ar',
    title: 'ملخص قواعد اللغة العربية والإعراب — الجمل التي لها محل والتي لا محل لها (4AM)',
    notes: 'جدول تلخيصي سهل الحفظ للتلاميذ المقبلين على امتحان شهادة التعليم المتوسط.',
    contributorName: 'الأستاذة مريم زيدان',
    bankType: 'lessons',
    contentType: 'summary',
    hasSolution: false,
    cycle: 'middle',
    levelLabel: 'السنة الرابعة متوسط (4AM / BEM)',
    subjectOrModule: 'اللغة العربية',
    periodLabel: 'الفصل الثاني',
    attachment: {
      fileName: 'resume_grammaire_4am_bem.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 290000,
      fileKind: 'pdf',
    },
    previewOutline:
      'أولاً: الجمل الواقعة مفعولاً به، نعتاً، حالاً، مضافاً إليه، وخبرية.\nثانياً: الجمل التي لا محل لها من الإعراب (الابتدائية، صلة الموصول، الاعتراضية...).\nثالثاً: عطف النسق والبدل والتوكيد مع أمثلة إعرابية.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-11-29T13:10:00.000Z',
    downloadsCount: 178,
  },
  {
    id: 'seed_lesson_5ap_fr',
    title: 'ملخص أساسيات اللغة الفرنسية وتصريف الأفعال للسنة الخامسة ابتدائي (5AP)',
    notes: 'تبسيط زمن الحاضر (Présent) والماضي المركب (Passé composé) وإنتاج وضعية إدماجية قصيرة.',
    contributorName: 'المعلم رضا لعريبي',
    bankType: 'lessons',
    contentType: 'lesson',
    hasSolution: true,
    cycle: 'primary',
    levelLabel: 'السنة الخامسة ابتدائي (5AP)',
    subjectOrModule: 'اللغة الفرنسية',
    periodLabel: 'الفصل الأول',
    attachment: {
      fileName: 'lecon_francais_5ap.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      sizeBytes: 185000,
      fileKind: 'word',
    },
    previewOutline:
      '1. Les verbes du 1er et 2ème groupe au présent de l\'indicatif.\n2. L\'accord de l\'adjectif qualificatif.\n3. نماذج فقرات جاهزة حول المهن والحيوانات مع تمارين تطبيقية بالحل.',
    status: 'published',
    storageProvider: 'local',
    createdAt: '2026-12-03T15:00:00.000Z',
    downloadsCount: 121,
  },
];
