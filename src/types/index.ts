/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * أنواع البيانات الموحدة لمنصة «معدل DZ — حاسبة المعدلات والاستدراك»
 */

export type EducationCycle = 'primary' | 'middle' | 'secondary' | 'university';

export interface SubjectRule {
  id: string;
  name: string;
  coef: number;
  hasAssessment: boolean;
  hasTest2?: boolean;
  assessmentLabel?: string; // مثلاً: التقويم المستمر
  testLabel?: string;       // مثلاً: الفرض الأول
  test2Label?: string;      // مثلاً: الفرض الثاني
  examLabel?: string;       // مثلاً: الاختبار الفصلي
  defaultAssessment?: number;
  defaultTest1?: number;
  defaultTest2?: number;
  defaultExam?: number;
  rattrapage?: number;
}

export interface LevelCurriculum {
  id: string;
  name: string;
  cycle: EducationCycle;
  streamName?: string; // الشعبة إن وجدت
  passingGrade: number; // عادة 10/20 أو 5/10 للابتدائي
  scaleMax: number;     // 20
  rattrapageThreshold: number; // عادة 10
  subjects: SubjectRule[];
  sourceReference: string;
  validationStatus: 'verified' | 'provisional' | 'review_needed';
  ruleDescription: string;
}

export type UniversityLevel = 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
export type UniversityCycle = 'licence' | 'master';
export type UniversityUnitCode = 'UEF' | 'UEM' | 'UED' | 'UET';
export type ModuleEvalMode = 'exam_td' | 'exam_only' | 'custom_ratio';

export interface UniversityUnit {
  id: string;
  code: UniversityUnitCode;
  title: string;
}

export interface UniversityModule {
  id: string;
  unitId?: string;
  name: string;
  code?: string;
  coef: number;
  credits: number;
  td?: number;
  exam?: number;
  rattrapage?: number;
  evalMode?: ModuleEvalMode;
  tdWeight?: number;   // الافتراضي 0.40 (أو 0 عند امتحان فقط)
  examWeight?: number; // الافتراضي 0.60 (أو 1 عند امتحان فقط)
}

export interface UniversityCurriculum {
  id: string;
  faculty: string;
  branch: string;
  level: string; // L1, L2, L3, M1, M2
  semester: 'S1' | 'S2';
  units?: UniversityUnit[];
  modules: UniversityModule[];
}

export interface ValidationRuleItem {
  id: string;
  cycle: EducationCycle;
  title: string;
  level: string;
  formulaDescription: string;
  status: 'verified' | 'provisional' | 'review_needed';
  officialSource: string;
  decreeNumber?: string;
  effectiveYear: string;
  lastAuditedDate: string;
  notes?: string;
}

export interface SavedResult {
  id: string;
  title: string;
  date: string;
  cycle: EducationCycle;
  levelName: string;
  average: number;
  totalWeightedPoints: number;
  totalCoef: number;
  isPassed: boolean;
  type: 'trimester' | 'annual' | 'rattrapage' | 'university' | 'bac';
  subjectsSnapshot: Array<{
    name: string;
    coef: number;
    mark: number;
    rattrapageMark?: number;
  }>;
}

export interface TestExecutionResult {
  testId: string;
  name: string;
  category: string;
  expected: number | boolean | string;
  actual: number | boolean | string;
  passed: boolean;
  details: string;
}

export type ResourceBankType = 'exams' | 'lessons';
export type ResourceContentType = 'lesson' | 'summary' | 'test' | 'exam';
export type ResourceStatus = 'published' | 'pending_review';
export type SchoolTrimester = 'الفصل الأول' | 'الفصل الثاني' | 'الفصل الثالث';

export interface StaticEducationalFile {
  id: string;
  title: string;
  bank: ResourceBankType;
  type: 'فرض' | 'اختبار' | 'درس' | 'ملخص';
  level: 'ابتدائي' | 'متوسط' | 'ثانوي' | 'جامعي';
  grade: string;
  subject: string;
  hasSolution: boolean;
  contributor: string;
  fileUrl: string;
}

export interface ResourceAttachmentMeta {
  fileName: string;
  mimeType: string;
  sizeBytes?: number;
  fileKind: 'pdf' | 'word' | 'image';
  /** المسار المباشر للملف (مثل /files/exams/example.pdf أو رابط محلي للجلسة) */
  fileUrl?: string;
  isSessionOnlyUrl?: boolean;
}

export interface EducationalResource {
  id: string;
  title: string;
  notes?: string;
  contributorName: string;
  bankType: ResourceBankType;
  contentType: ResourceContentType;
  hasSolution: boolean;
  cycle: EducationCycle;
  /** السنة المدرسية (مثل 4AM، 3AS) أو التخصص الجامعي (مثل L1 ST) */
  levelLabel: string;
  /** الشعبة للثانوي أو الميدان/التخصص للجامعة */
  branchOrSpecialty?: string;
  /** المادة المدرسية أو اسم المقياس الجامعي */
  subjectOrModule: string;
  /** الفصل الدراسي أو السداسي الجامعي */
  periodLabel?: string;
  attachment: ResourceAttachmentMeta;
  status: ResourceStatus;
  storageProvider: 'static' | 'local' | 'firebase' | 'supabase';
  createdAt: string;
}

export interface CreateResourceInput {
  title: string;
  notes?: string;
  contributorName: string;
  bankType: ResourceBankType;
  contentType: ResourceContentType;
  hasSolution: boolean;
  cycle: EducationCycle;
  levelLabel: string;
  branchOrSpecialty?: string;
  subjectOrModule: string;
  periodLabel: string;
  file: File;
}

