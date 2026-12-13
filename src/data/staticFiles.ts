/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * كتالوج الملفات الحقيقية لبنك الفروض والاختبارات وبنك الدروس والملخصات
 *
 * لإضافة ملف جديد:
 * 1. ضع ملف PDF داخل مجلد: public/files/exams/ أو public/files/lessons/
 * 2. انسخ الكائن النموذجي أدناه داخل المصفوفة STATIC_FILES وعدّل بياناته ومسار fileUrl
 */

import { StaticEducationalFile } from '../types';

export const STATIC_FILES: StaticEducationalFile[] = [
  {
    id: 'exam-example-3as-math',
    title: 'نموذج اختبار الفصل في الرياضيات — السنة الثالثة ثانوي (مثال)',
    bank: 'exams',
    type: 'اختبار',
    level: 'ثانوي',
    grade: '3AS',
    subject: 'الرياضيات',
    hasSolution: true,
    contributor: 'إدارة موقع معدل DZ',
    fileUrl: '/files/exams/example.pdf',
  },
];
