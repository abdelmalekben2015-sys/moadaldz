/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * أنواع البيانات الخاصة بقسم المدونة التعليمية في منصة معدل DZ
 */

export type BlogCategory =
  | 'الجامعي LMD'
  | 'البكالوريا والثانوي'
  | 'المتوسط'
  | 'نصائح دراسية';

export const BLOG_CATEGORIES: BlogCategory[] = [
  'الجامعي LMD',
  'البكالوريا والثانوي',
  'المتوسط',
  'نصائح دراسية',
];

export type BlogSection =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; title: string; text: string; tone?: 'emerald' | 'amber' | 'slate' }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] };

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  metaDescription: string;
  excerpt: string;
  category: BlogCategory;
  publishedDate: string;
  readTime: string;
  author: string;
  coverImage?: string;
  coverAlt?: string;
  sections: BlogSection[];
  faqs: BlogFaqItem[];
  ctaRoute: string;
  ctaLabel: string;
  ctaDescription: string;
  /** عند التفعيل يفتح زر الدعوة لإجراء الآلة الحاسبة العلمية مباشرة */
  ctaAction?: 'open_standard_calc';
}
