/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * عارض مقالات دليل حساب المعدلات والاستدراك في الجزائر
 */

import React from 'react';
import { 
  BookOpen, Calculator, ArrowRight, Calendar, 
  Clock, ShieldCheck, ChevronLeft, Sparkles, Building
} from 'lucide-react';
import { ARTICLES_DB, GuideArticle } from '../data/articlesData';

interface GuideListViewProps {
  navigate: (path: string) => void;
}

export const GuideListView: React.FC<GuideListViewProps> = ({ navigate }) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  return (
    <div className="space-y-8 mb-24">
      
      {/* الترويسة بتدرج أخضر زمردي متناسق */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white p-7 md:p-9 rounded-3xl shadow-xl space-y-3 relative overflow-hidden border border-emerald-700/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <span className="bg-amber-400 text-slate-950 font-black px-3 py-1 rounded-full text-xs inline-flex items-center gap-1.5 shadow-xs mb-3">
            <BookOpen className="w-3.5 h-3.5 text-slate-950" />
            أدلة وشروحات تعليمية استرشادية
          </span>
        <h1 className="text-2xl md:text-4xl font-black tracking-tight">
          أدلة حساب المعدلات والاستدراك ونظام LMD في الجزائر
        </h1>
        <p className="text-emerald-100/90 text-xs md:text-sm leading-relaxed max-w-2xl">
          مقالات وشروحات تعليمية مبسطة تساعد التلاميذ والطلبة وأولياء الأمور على فهم طرق حساب المعدلات، الامتحان الاستدراكي، ونظام الأرصدة الجامعي LMD في الجزائر.
        </p>
      </div>
    </div>

      {/* قائمة المقالات */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ARTICLES_DB.map((art) => (
          <div
            key={art.slug}
            className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-emerald-300 transition-all shadow-xs hover:shadow-md flex flex-col justify-between text-right"
          >
            <div>
              <div className="flex items-center gap-2 mb-3 text-[11px] text-slate-500">
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/70 font-bold px-2.5 py-0.5 rounded-full">
                  {art.category}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {art.readTime}
                </span>
              </div>

              <h2 className="text-base font-bold text-slate-900 mb-2 leading-snug">
                {art.title}
              </h2>

              <p className="text-xs text-slate-600 font-medium leading-relaxed mb-4">
                {art.metaDescription}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <a
                href={`/guide/${art.slug}`}
                onClick={(e) => handleLinkClick(e, `/guide/${art.slug}`)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
              >
                <span>قراءة المقال كاملاً</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <a
                href={art.relatedCalculatorRoute}
                onClick={(e) => handleLinkClick(e, art.relatedCalculatorRoute)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Calculator className="w-3 h-3 text-emerald-700" />
                <span>الحاسبة المرتبطة</span>
              </a>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

interface ArticleViewProps {
  slug: string;
  navigate: (path: string) => void;
}

export const ArticleView: React.FC<ArticleViewProps> = ({ slug, navigate }) => {
  const article = ARTICLES_DB.find(a => a.slug === slug);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  if (!article) {
    return (
      <div className="text-center py-16 space-y-4 mb-24">
        <h1 className="text-xl font-bold text-slate-800">المقال المطلوب غير موجود</h1>
        <a
          href="/guide"
          onClick={(e) => handleLinkClick(e, '/guide')}
          className="inline-block px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
        >
          العودة لدليل المقالات
        </a>
      </div>
    );
  }

  const relatedArticles = [
    ...ARTICLES_DB.filter(a => a.slug !== article.slug && a.category === article.category),
    ...ARTICLES_DB.filter(a => a.slug !== article.slug && a.category !== article.category)
  ].slice(0, 3);

  return (
    <article className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-6 mb-24 text-right">
      
      {/* الترويسة والمصادر */}
      <div className="border-b border-slate-100 pb-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <a
            href="/guide"
            onClick={(e) => handleLinkClick(e, '/guide')}
            className="hover:text-emerald-700 underline font-semibold cursor-pointer"
          >
            دليل المعدلات
          </a>
          <span>/</span>
          <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">{article.category}</span>
          <span>•</span>
          <span>مدة القراءة: {article.readTime}</span>
          <span>•</span>
          <span>آخر مراجعة: {article.lastUpdated}</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-snug">
          {article.title}
        </h1>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-900">
            <Building className="w-4 h-4 text-emerald-600" />
            <span>المرجع التربوي والمصدر:</span>
          </div>
          <p className="text-slate-600">{article.source}</p>
          {article.decreeNumber && (
            <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200 inline-block text-slate-700">
              {article.decreeNumber}
            </span>
          )}
        </div>
      </div>

      {/* نص المقال المحرر */}
      <div 
        className="max-w-none text-xs md:text-sm leading-relaxed text-slate-700"
        dangerouslySetInnerHTML={{ __html: article.contentHtml }}
      />

      {/* بطاقة الدعوة لاتخاذ إجراء (CTA) للحاسبة المرتبطة */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>تطبيق عملي مباشر</span>
            </span>
            <h2 className="text-base sm:text-lg font-black text-white">
              جرّب الحساب بنفسك عبر أداة معدل DZ
            </h2>
            <p className="text-xs text-emerald-100 leading-relaxed max-w-xl">
              {article.ctaDescription || 'انتقل مباشرة إلى الحاسبة المرتبطة بهذا الدليل لتطبيق الخطوات والأمثلة على نقاطك الفعلية مجاناً وبشكل استرشادي.'}
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <a
              href={article.relatedCalculatorRoute}
              onClick={(e) => handleLinkClick(e, article.relatedCalculatorRoute)}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" />
              <span>{article.ctaLabel || 'افتح الحاسبة المرتبطة الآن'}</span>
            </a>

            {article.secondaryGuideLink && (
              <a
                href={article.secondaryGuideLink.route}
                onClick={(e) => handleLinkClick(e, article.secondaryGuideLink!.route)}
                className="w-full sm:w-auto px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span>{article.secondaryGuideLink.label}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ربط داخلي بمقالات أخرى ذات صلة */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <h3 className="text-xs sm:text-sm font-black text-slate-900">أدلة ومقالات تعليمية أخرى في معدل DZ:</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {relatedArticles.map((rel) => (
            <a
              key={rel.slug}
              href={`/guide/${rel.slug}`}
              onClick={(e) => handleLinkClick(e, `/guide/${rel.slug}`)}
              className="block p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-right transition-colors cursor-pointer space-y-1"
            >
              <span className="text-[10px] font-bold text-emerald-700 block">{rel.category}</span>
              <span className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug block">{rel.title}</span>
            </a>
          ))}
        </div>
      </div>

      {/* العودة لقائمة الأدلة */}
      <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
        <a
          href="/guide"
          onClick={(e) => handleLinkClick(e, '/guide')}
          className="text-xs text-slate-600 hover:text-emerald-700 font-bold cursor-pointer"
        >
          ← العودة لجميع مقالات الدليل
        </a>
        <span className="text-[11px] text-slate-400">محتوى تعليمي استرشادي</span>
      </div>

    </article>
  );
};
