/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * واجهات قسم المدونة التعليمية: صفحة قائمة المقالات وصفحة عرض المقال المفرد
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen, Search, ArrowRight, ArrowLeft, Calculator,
  Clock, Calendar, ChevronDown, ChevronLeft, User, List, X
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  BlogCategory,
  findBlogArticle,
  formatArabicDate,
} from '../data/blogData';
import { BlogSection } from '../data/blogTypes';

/**
 * تصيير آمن للنصوص مع تنسيق المقاطع المحاطة بعلامتي `...` كصيغ رياضية LTR
 * دون استخدام dangerouslySetInnerHTML مطلقاً
 */
const renderInlineText = (text: string): React.ReactNode => {
  const parts = text.split(/(`[^`]+`)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 border border-slate-200 text-slate-900 font-mono text-[0.9em] tabular-nums"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const renderSection = (section: BlogSection, idx: number, headingIndex?: number) => {
  switch (section.type) {
    case 'h2':
      return (
        <h2
          key={idx}
          id={headingIndex !== undefined ? `section-${headingIndex}` : undefined}
          className="text-lg sm:text-xl font-black text-slate-900 pt-5 pb-1 border-b border-slate-100 scroll-mt-24"
        >
          {section.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={idx} className="text-base font-bold text-emerald-900 pt-3">
          {section.text}
        </h3>
      );
    case 'p':
      return (
        <p key={idx} className="text-sm sm:text-[15px] text-slate-700 leading-[1.9] font-normal">
          {renderInlineText(section.text)}
        </p>
      );
    case 'ul':
      return (
        <ul key={idx} className="space-y-2.5 pr-5 list-disc marker:text-emerald-600 text-sm sm:text-[15px] text-slate-700 leading-[1.85]">
          {section.items.map((item, i) => (
            <li key={i}>{renderInlineText(item)}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={idx} className="space-y-2.5 pr-5 list-decimal marker:text-emerald-700 marker:font-bold text-sm sm:text-[15px] text-slate-700 leading-[1.85]">
          {section.items.map((item, i) => (
            <li key={i}>{renderInlineText(item)}</li>
          ))}
        </ol>
      );
    case 'callout': {
      const toneStyles =
        section.tone === 'amber'
          ? 'bg-amber-50 border-amber-300 text-amber-950'
          : section.tone === 'slate'
            ? 'bg-slate-50 border-slate-300 text-slate-900'
            : 'bg-emerald-50/80 border-emerald-300 text-emerald-950';
      return (
        <aside
          key={idx}
          className={`my-4 p-4 sm:p-5 rounded-2xl border-r-4 border ${toneStyles} space-y-1.5`}
        >
          <p className="text-xs sm:text-sm font-black">{section.title}</p>
          <p className="text-xs sm:text-sm leading-relaxed opacity-95">
            {renderInlineText(section.text)}
          </p>
        </aside>
      );
    }
    case 'table':
      return (
        <div key={idx} className="my-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {section.caption && (
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
              {section.caption}
            </div>
          )}
          <table className="w-full text-right text-xs sm:text-sm border-collapse min-w-[420px]">
            <thead className="bg-emerald-900 text-white">
              <tr>
                {section.headers.map((h, i) => (
                  <th key={i} className="py-2.5 px-3.5 font-bold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {section.rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-2.5 px-3.5 text-slate-800 leading-relaxed tabular-nums ${
                        cIdx === 0 ? 'font-bold text-slate-900' : 'font-medium'
                      }`}
                    >
                      {renderInlineText(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
};

interface BlogListViewProps {
  navigate: (path: string) => void;
}

export const BlogListView: React.FC<BlogListViewProps> = ({ navigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | 'الكل'>('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_ARTICLES.filter((art) => {
      const matchesCat = selectedCategory === 'الكل' || art.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.metaDescription.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-7 mb-20">
      {/* ترويسة المدونة */}
      <section className="bg-gradient-to-br from-[#065f46] via-[#044e3b] to-[#022c22] text-white p-7 md:p-10 rounded-3xl shadow-xl relative overflow-hidden border border-emerald-700/40 text-right">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 text-[#FEF08A] text-xs font-bold">
            <BookOpen className="w-4 h-4" />
            <span>مقالات تعليمية وأدلة عملية · الموسم الدراسي 2026/2027</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight">
            مدونة معدل DZ — مقالات وأدلة الطالب الجزائري
          </h1>
          <p className="text-emerald-100/95 text-xs sm:text-sm leading-relaxed">
            شروحات أصلية مبسّطة وأمثلة رقمية محلولة حول نظام LMD الجامعي، حساب المعدل والتعويض والاستدراك، معاملات البكالوريا، شهادة التعليم المتوسط BEM، واستراتيجيات المراجعة واستخدام الآلة الحاسبة العلمية.
          </p>
        </div>
      </section>

      {/* شريط التصنيفات والبحث */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="تصنيفات المدونة">
            {(['الكل', ...BLOG_CATEGORIES] as Array<BlogCategory | 'الكل'>).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المقالات..."
              aria-label="ابحث في مقالات المدونة"
              className="w-full pr-9 pl-8 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none text-xs sm:text-sm text-slate-800 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="p-1 text-slate-400 hover:text-slate-700 absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="text-[11px] font-semibold text-slate-500 text-right">
          عرض {filteredArticles.length} من أصل {BLOG_ARTICLES.length} مقالات
        </p>
      </section>

      {/* شبكة المقالات */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">لم يتم العثور على مقالات مطابقة لبحثك.</p>
          <p className="text-xs text-slate-500">جرّب كلمات مفتاحية أخرى أو أعِد عرض جميع التصنيفات.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('الكل');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer transition-colors"
          >
            عرض جميع المقالات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredArticles.map((art, idx) => (
            <article
              key={art.slug}
              className="group bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between text-right"
            >
              <div>
                {art.coverImage && (
                  <a
                    href={`/blog/${art.slug}`}
                    onClick={(e) => handleLinkClick(e, `/blog/${art.slug}`)}
                    className="block aspect-video w-full overflow-hidden bg-slate-100 rounded-t-2xl"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <img
                      src={art.coverImage}
                      alt={art.coverAlt || art.title}
                      width={1344}
                      height={756}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </a>
                )}

                <div className="p-5 sm:p-6 pb-0 space-y-3">
                  {/* بيانات المقال بدون شارات مكدسة */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 font-semibold">
                    <span className="text-emerald-700 font-bold">{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatArabicDate(art.publishedDate)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {art.readTime}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-black text-slate-900 leading-snug group-hover:text-emerald-800 transition-colors">
                    <a
                      href={`/blog/${art.slug}`}
                      onClick={(e) => handleLinkClick(e, `/blog/${art.slug}`)}
                      className="focus:outline-none"
                    >
                      {art.title}
                    </a>
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {art.excerpt}
                  </p>
                </div>
              </div>

              <div className="mx-5 sm:mx-6 mb-5 sm:mb-6 mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`/blog/${art.slug}`}
                  onClick={(e) => handleLinkClick(e, `/blog/${art.slug}`)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                >
                  <span>قراءة المقال كاملاً</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </a>

                <a
                  href={art.ctaRoute}
                  onClick={(e) => handleLinkClick(e, art.ctaRoute)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-emerald-800 transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                  <span>الحاسبة المرتبطة</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

interface BlogArticleViewProps {
  slug: string;
  navigate: (path: string) => void;
  openStandardCalc: () => void;
}

export const BlogArticleView: React.FC<BlogArticleViewProps> = ({
  slug,
  navigate,
  openStandardCalc,
}) => {
  const article = findBlogArticle(slug);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  // حقن البيانات المهيكلة JSON-LD (BlogPosting + FAQPage) بأمان عبر textContent
  useEffect(() => {
    const scriptId = 'blog-article-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (!article) return;

    const canonicalUrl = `${window.location.origin}/blog/${article.slug}`;
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.metaDescription,
        datePublished: article.publishedDate,
        dateModified: article.publishedDate,
        inLanguage: 'ar-DZ',
        author: {
          '@type': 'Organization',
          name: article.author,
        },
        publisher: {
          '@type': 'Organization',
          name: 'معدل DZ',
          url: window.location.origin,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        ...(article.coverImage
          ? { image: `${window.location.origin}${article.coverImage}` }
          : {}),
      },
    ];

    if (article.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [article]);

  if (!article) {
    return (
      <div className="max-w-xl mx-auto my-16 bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
        <h1 className="text-xl font-black text-slate-900">المقال المطلوب غير موجود</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          تأكد من صحة الرابط أو عد إلى صفحة المدونة لتصفح جميع المقالات التعليمية.
        </p>
        <a
          href="/blog"
          onClick={(e) => handleLinkClick(e, '/blog')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة إلى المدونة</span>
        </a>
      </div>
    );
  }

  const tocItems = article.sections
    .filter((s): s is Extract<BlogSection, { type: 'h2' }> => s.type === 'h2')
    .map((s, idx) => ({ id: `section-${idx}`, text: s.text }));

  const relatedArticles = BLOG_ARTICLES.filter((a) => a.slug !== article.slug)
    .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 3);

  let h2Counter = 0;

  return (
    <div className="max-w-4xl mx-auto space-y-7 mb-20 text-right">
      {/* مسار التنقل (Breadcrumb) */}
      <nav aria-label="مسار التنقل" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500">
        <a href="/" onClick={(e) => handleLinkClick(e, '/')} className="hover:text-emerald-700">
          الرئيسية
        </a>
        <ChevronLeft className="w-3.5 h-3.5" />
        <a href="/blog" onClick={(e) => handleLinkClick(e, '/blog')} className="hover:text-emerald-700">
          المدونة
        </a>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-emerald-800 font-bold">{article.category}</span>
      </nav>

      {/* البطاقة الرئيسية للمقال */}
      <article className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
        {article.coverImage && (
          <div className="aspect-video w-full overflow-hidden bg-slate-100">
            <img
              src={article.coverImage}
              alt={article.coverAlt || article.title}
              width={1344}
              height={756}
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8 md:p-10 space-y-5">
          <header className="space-y-4 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-500">
            <span className="text-emerald-700 font-bold">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatArabicDate(article.publishedDate)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              مدة القراءة: {article.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
            {article.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
            {article.excerpt}
          </p>

          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <User className="w-3.5 h-3.5 text-emerald-600" />
            <span>بقلم: {article.author}</span>
          </div>
        </header>

        {/* جدول محتويات مختصر */}
        {tocItems.length >= 3 && (
          <nav
            aria-label="محتويات المقال"
            className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-2.5"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-800">
              <List className="w-4 h-4 text-emerald-700" />
              <span>محتويات المقال</span>
            </div>
            <ul className="space-y-1.5 pr-4 list-decimal text-xs sm:text-sm text-emerald-800 font-semibold">
              {tocItems.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="hover:underline">
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* محتوى المقال المنظم */}
        <div className="space-y-4">
          {article.sections.map((section, idx) => {
            if (section.type === 'h2') {
              const currentH2 = h2Counter;
              h2Counter += 1;
              return renderSection(section, idx, currentH2);
            }
            return renderSection(section, idx);
          })}
        </div>

        {/* الأسئلة الشائعة في أسفل المقال */}
        {article.faqs.length > 0 && (
          <section className="pt-8 mt-8 border-t border-slate-200 space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              أسئلة شائعة حول هذا الموضوع
            </h2>
            <div className="space-y-2.5">
              {article.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/40"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 text-right flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-800 cursor-pointer transition-colors"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180 text-emerald-700' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-200/70 bg-white">
                        {renderInlineText(faq.answer)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* دعوة لإجراء (CTA) نحو الحاسبة المناسبة أو الآلة العلمية */}
        <section className="mt-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-l from-emerald-900 to-emerald-700 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-black">جرّب الحساب بنفسك الآن</p>
            <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
              {article.ctaDescription}
            </p>
          </div>
          {article.ctaAction === 'open_standard_calc' ? (
            <button
              type="button"
              onClick={openStandardCalc}
              className="shrink-0 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" />
              <span>{article.ctaLabel}</span>
            </button>
          ) : (
            <a
              href={article.ctaRoute}
              onClick={(e) => handleLinkClick(e, article.ctaRoute)}
              className="shrink-0 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" />
              <span>{article.ctaLabel}</span>
            </a>
          )}
        </section>
        </div>
      </article>

      {/* مقالات ذات صلة */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-slate-900">مقالات أخرى قد تهمّك</h2>
          <a
            href="/blog"
            onClick={(e) => handleLinkClick(e, '/blog')}
            className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
          >
            <span>جميع المقالات</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {relatedArticles.map((rel) => (
            <a
              key={rel.slug}
              href={`/blog/${rel.slug}`}
              onClick={(e) => handleLinkClick(e, `/blog/${rel.slug}`)}
              className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 shadow-xs transition-all space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-emerald-700">{rel.category}</span>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                  {rel.title}
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">{rel.readTime}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
