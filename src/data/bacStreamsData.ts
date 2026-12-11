/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * بيانات الشعب السبع المعتمدة ومعاملات البكالوريا في الجزائر 2026/2027
 */

export type BacStreamId =
  | 'sciences_exp'
  | 'math'
  | 'tech_math'
  | 'gestion'
  | 'lettres_philo'
  | 'langues'
  | 'arts';

export interface BacSubjectDef {
  id: string;
  name: string;
  coef: number;
  isPE?: boolean;
  isSubOptionTarget?: boolean;
}

export interface BacStreamSubOption {
  id: string;
  label: string;
}

export interface BacStreamDef {
  id: BacStreamId;
  name: string;
  shortName: string;
  description: string;
  subOptionLabel?: string;
  subOptions?: BacStreamSubOption[];
  subjects: BacSubjectDef[];
}

export const BAC_STREAMS: BacStreamDef[] = [
  {
    id: 'sciences_exp',
    name: 'شعبة علوم تجريبية',
    shortName: 'علوم تجريبية',
    description: 'تعتمد بشكل أساسي على علوم الطبيعة والحياة والعلوم الفيزيائية والرياضيات.',
    subjects: [
      { id: 'snv', name: 'علوم الطبيعة والحياة', coef: 6 },
      { id: 'phys', name: 'العلوم الفيزيائية', coef: 5 },
      { id: 'math', name: 'الرياضيات', coef: 5 },
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 3 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'philo', name: 'الفلسفة', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  },
  {
    id: 'math',
    name: 'شعبة رياضيات',
    shortName: 'رياضيات',
    description: 'تتميز بأعلى معامل للرياضيات (7) والعلوم الفيزيائية (6).',
    subjects: [
      { id: 'math', name: 'الرياضيات', coef: 7 },
      { id: 'phys', name: 'العلوم الفيزيائية', coef: 6 },
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 3 },
      { id: 'snv', name: 'علوم الطبيعة والحياة', coef: 2 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'philo', name: 'الفلسفة', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  },
  {
    id: 'tech_math',
    name: 'شعبة تقني رياضي',
    shortName: 'تقني رياضي',
    description: 'تشمل التخصصات الهندسية الأربعة بمعامل 7 للتكنولوجيا و6 للرياضيات والفيزياء.',
    subOptionLabel: 'اختر التخصص التقني:',
    subOptions: [
      { id: 'civil', label: 'هندسة مدنية' },
      { id: 'meca', label: 'هندسة ميكانيكية' },
      { id: 'elec', label: 'هندسة كهربائية' },
      { id: 'proc', label: 'هندسة الطرائق' }
    ],
    subjects: [
      { id: 'tech', name: 'التكنولوجيا', coef: 7, isSubOptionTarget: true },
      { id: 'math', name: 'الرياضيات', coef: 6 },
      { id: 'phys', name: 'العلوم الفيزيائية', coef: 6 },
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 3 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'philo', name: 'الفلسفة', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  },
  {
    id: 'gestion',
    name: 'شعبة تسيير واقتصاد',
    shortName: 'تسيير واقتصاد',
    description: 'تركّز على التسيير المحاسبي والمالي والاقتصاد والرياضيات والتاريخ والجغرافيا.',
    subjects: [
      { id: 'compta', name: 'التسيير المحاسبي والمالي', coef: 6 },
      { id: 'eco', name: 'الاقتصاد والمناجمنت', coef: 5 },
      { id: 'math', name: 'الرياضيات', coef: 5 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 4 },
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 3 },
      { id: 'droit', name: 'القانون', coef: 2 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'philo', name: 'الفلسفة', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  },
  {
    id: 'lettres_philo',
    name: 'شعبة آداب وفلسفة',
    shortName: 'آداب وفلسفة',
    description: 'تعتمد أساساً على اللغة العربية والفلسفة بمعامل 6 لكل منهما والتاريخ والجغرافيا (4).',
    subjects: [
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 6 },
      { id: 'philo', name: 'الفلسفة', coef: 6 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 4 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 3 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 3 },
      { id: 'math', name: 'الرياضيات', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  },
  {
    id: 'langues',
    name: 'شعبة لغات أجنبية',
    shortName: 'لغات أجنبية',
    description: 'تتمحور حول اللغات الأساسية الثلاث (5) واللغة الأجنبية الثالثة (4).',
    subOptionLabel: 'اختر اللغة الأجنبية الثالثة:',
    subOptions: [
      { id: 'es', label: 'إسبانية' },
      { id: 'de', label: 'ألمانية' },
      { id: 'it', label: 'إيطالية' }
    ],
    subjects: [
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 5 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 5 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 5 },
      { id: 'lang3', name: 'اللغة الأجنبية الثالثة', coef: 4, isSubOptionTarget: true },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'philo', name: 'الفلسفة', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'math', name: 'الرياضيات', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  },
  {
    id: 'arts',
    name: 'شعبة الفنون',
    shortName: 'الفنون',
    description: 'تشمل مادة الاختصاص الفني بمعامل 6 واللغة العربية (5) واللغات الأجنبية (3).',
    subjects: [
      { id: 'art_spec', name: 'الاختصاص الفني', coef: 6 },
      { id: 'arab', name: 'اللغة العربية وآدابها', coef: 5 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 3 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 3 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'philo', name: 'الفلسفة', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'math', name: 'الرياضيات', coef: 2 },
      { id: 'pe', name: 'التربية البدنية', coef: 1, isPE: true }
    ]
  }
];

export interface BacMentionInfo {
  label: string;
  isPassed: boolean;
  tone: 'excellent' | 'very_good' | 'good' | 'fairly_good' | 'pass' | 'fail';
}

export function getBacMention(average: number): BacMentionInfo {
  if (average >= 18) {
    return { label: 'ممتاز', isPassed: true, tone: 'excellent' };
  }
  if (average >= 16) {
    return { label: 'جيد جداً', isPassed: true, tone: 'very_good' };
  }
  if (average >= 14) {
    return { label: 'جيد', isPassed: true, tone: 'good' };
  }
  if (average >= 12) {
    return { label: 'قريب من الجيد', isPassed: true, tone: 'fairly_good' };
  }
  if (average >= 10) {
    return { label: 'مقبول', isPassed: true, tone: 'pass' };
  }
  return { label: 'دون المعدل', isPassed: false, tone: 'fail' };
}
