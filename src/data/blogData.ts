/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * التجميع المركزي لجميع مقالات المدونة التعليمية (10 مقالات أصلية)
 */

import { BlogArticle, BlogCategory, BLOG_CATEGORIES } from './blogTypes';
import { BLOG_ARTICLES_PART_1 } from './blogArticlesPart1';
import { BLOG_ARTICLES_PART_2 } from './blogArticlesPart2';

export type { BlogArticle, BlogCategory };
export { BLOG_CATEGORIES };

export const BLOG_ARTICLES: BlogArticle[] = [
  ...BLOG_ARTICLES_PART_1,
  ...BLOG_ARTICLES_PART_2,
];

export function findBlogArticle(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}

export function formatArabicDate(isoDate: string): string {
  try {
    return new Date(isoDate + 'T00:00:00Z').toLocaleDateString('ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return isoDate;
  }
}
