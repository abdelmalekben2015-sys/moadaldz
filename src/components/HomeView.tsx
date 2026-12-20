/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * الصفحة الرئيسية لمنصة «معدل DZ — حاسبة المعدلات والاستدراك في الجزائر»
 * تصميم متطابق 100% مع الهوية البصرية المعتمدة 2026/2027
 */

import React, { useState } from 'react';
import { 
  Sparkles, Calculator, TrendingUp, Award, ChevronDown, ArrowLeft, ShieldCheck, BookOpen
} from 'lucide-react';
import { BLOG_ARTICLES } from '../data/blogData';

interface HomeViewProps {
  navigate: (path: string) => void;
  openRulesModal: () => void;
  openDiagnosticsModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ 
  navigate, 
  openRulesModal,
  openDiagnosticsModal,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  const faqItems = [
    {
      question: 'كيف يُحسب معدل الاستدراك في التعليم المتوسط والثانوي؟',
      answer: 'تُحسب علامة الاستدراك بتعويض المعدل السنوي للمادة بعلامة امتحان الاستدراك إذا كانت أفضل منه، وفق قاعدة الأفضلية للتلميذ: MAX(العلامة الأصلية، علامة الاستدراك). فلا ينقص المعدل السنوي للتلميذ تحت أي ظرف، وتُعاد ضرب العلامات المحسنة في معاملاتها لحساب المعدل السنوي العام الجديد.'
    },
    {
      question: 'ما هي الطريقة الرسمية لحساب معدل المادة في المتوسط؟',
      answer: 'وفق المنشور الوزاري الساري، يُحسب معدل المادة كالتالي: (علامة التقويم المستمر + علامة الفرض المحروس + علامة الاختبار الفصلي × 2) ÷ 4. وفي حال وجود فرضين لمادة معينة، يُحسب: (التقويم + الفرض 1 + الفرض 2 + الاختبار × 2) ÷ 5.'
    },
    {
      question: 'هل تطبيق معدل DZ مجاني ولا يحتاج إلى اشتراك؟',
      answer: 'نعم، تطبيق معدل DZ مجاني 100% دون أي اشتراك أو تسجيل حساب. جميع العمليات الحسابية تتم محلياً وبشكل حتمي دون إرسال بياناتك أو درجاتك لأي خوادم خارجية.'
    },
    {
      question: 'كيف يعمل نظام التعويض في الجامعة LMD؟',
      answer: 'في نظام LMD الجامعي بالجزائر، يُحسب معدل السداسي بضرب كل مقياس في معامله وقسمته على مجموع المعاملات. يتحقق النجاح باكتساب 30 رصيداً إذا كان معدل السداسي ≥ 10/20 عن طريق التعويض بين الوحدات التعليمية، كما يمكن تعويض السداسيين خلال نفس السنة الجامعية (L1, L2, L3).'
    }
  ];

  return (
    <div className="space-y-6 md:space-y-8">
      
      {/* 1. القسم الرئيسي Hero Section - متطابق تماماً مع الصورة */}
      <section className="relative text-center pt-8 pb-7 px-5 sm:px-8 rounded-3xl bg-gradient-to-b from-[#065f46] via-[#044e3b] to-[#022c22] text-[#FFFFFF] shadow-xl overflow-hidden border border-emerald-700/50">
        
        {/* شارة أعلى القسم الرئيسي */}
        <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-400/30 text-[#FEF08A] text-xs font-bold shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#FEF08A]" />
          <span>منصة استرشادية لحساب المعدلات لموسم 2026/2027</span>
        </div>

        {/* العنوان الرئيسي */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight md:leading-snug mb-3">
          حساب المعدل في الجزائر 2026/2027 – حاسبة LMD والجامعة
        </h1>

        {/* الفقرة الوصفية */}
        <p className="text-[#FFFFFF]/95 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto mb-7">
          معدل DZ هي المنصة الرقمية الأكثر دقة لمساعدة التلاميذ في الأطوار المتوسطة، الثانوية والجامعية على محاكاة معدلات الفصول، حساب علامات الاستدراك (Rattrapage)، وتحديد النقاط الضرورية للنجاح.
        </p>

        {/* بطاقات الخدمات المدمجة في أسفل قسم Hero */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5 max-w-5xl mx-auto">
          
          {/* 1. حاسبة الاستدراك - البطاقة الذهبية النشطة والبارزة */}
          <a
            href="/rattrapage"
            onClick={(e) => handleLinkClick(e, '/rattrapage')}
            className="p-3.5 sm:p-4 rounded-2xl bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 flex flex-col items-center justify-center text-center shadow-lg transition-transform hover:scale-102 active:scale-98 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-slate-950 mb-1.5" />
            <span className="font-bold text-xs sm:text-sm">حاسبة الاستدراك</span>
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-900/80">الأكثر طلباً</span>
          </a>

          {/* 2. حاسبة معدل البكالوريا */}
          <a
            href="/bac"
            onClick={(e) => handleLinkClick(e, '/bac')}
            className="p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FFFFFF] flex flex-col items-center justify-center text-center backdrop-blur-xs transition-transform hover:scale-102 active:scale-98 cursor-pointer"
          >
            <Award className="w-5 h-5 text-[#FEF08A] mb-1.5" />
            <span className="font-bold text-xs sm:text-sm text-[#FFFFFF]">حاسبة البكالوريا</span>
            <span className="text-[10px] sm:text-[11px] font-medium text-[#FEF08A]">الشعب السبع 2026/2027</span>
          </a>

          {/* 3. المعدل الفصلي */}
          <a
            href="/semestre"
            onClick={(e) => handleLinkClick(e, '/semestre')}
            className="p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FFFFFF] flex flex-col items-center justify-center text-center backdrop-blur-xs transition-transform hover:scale-102 active:scale-98 cursor-pointer"
          >
            <Calculator className="w-5 h-5 text-[#FEF08A] mb-1.5" />
            <span className="font-bold text-xs sm:text-sm text-[#FFFFFF]">المعدل الفصلي</span>
            <span className="text-[10px] sm:text-[11px] font-medium text-[#FEF08A]">متوسط وثانوي</span>
          </a>

          {/* 4. كم أحتاج للنجاح؟ */}
          <a
            href="/target-grade"
            onClick={(e) => handleLinkClick(e, '/target-grade')}
            className="p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FFFFFF] flex flex-col items-center justify-center text-center backdrop-blur-xs transition-transform hover:scale-102 active:scale-98 cursor-pointer"
          >
            <TrendingUp className="w-5 h-5 text-[#FEF08A] mb-1.5" />
            <span className="font-bold text-xs sm:text-sm text-[#FFFFFF]">كم أحتاج للنجاح؟</span>
            <span className="text-[10px] sm:text-[11px] font-medium text-[#FEF08A]">حاسبة الأهداف</span>
          </a>

          {/* 5. الحاسبة الجامعية */}
          <a
            href="/university"
            onClick={(e) => handleLinkClick(e, '/university')}
            className="col-span-2 sm:col-span-1 p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FFFFFF] flex flex-col items-center justify-center text-center backdrop-blur-xs transition-transform hover:scale-102 active:scale-98 cursor-pointer"
          >
            <Award className="w-5 h-5 text-[#FEF08A] mb-1.5" />
            <span className="font-bold text-xs sm:text-sm text-[#FFFFFF]">الحاسبة الجامعية</span>
            <span className="text-[10px] sm:text-[11px] font-medium text-[#FEF08A]">نظام LMD</span>
          </a>

        </div>
      </section>

      {/* 2. قسم بطاقة الاستدراك المميزة - متطابق مع بطاقة الصورة */}
      <section className="bg-[#fffdf0] border border-[#fde68a] rounded-2xl p-5 sm:p-6 md:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 text-right">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] text-[10px] font-bold border border-amber-200">
              <Sparkles className="w-3 h-3 text-amber-700" />
              <span>خاص ومميز في معدل DZ</span>
            </div>
            
            <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900">
              حاسبة الاستدراك 2026/2027: خطتك لرفع المعدل والنجاح
            </h2>
            
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              هل اقترب موعد الامتحان الاستدراكي؟ لا تترك نتيجتك للصدفة! حدد فوراً المواد التي تحتاج لمضاعفة الجهد فيها، واكتشف العلامة الدقيقة في كل مادة لتحقيق معدل 10.00 والانتقال بنجاح.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/rattrapage"
              onClick={(e) => handleLinkClick(e, '/rattrapage')}
              className="w-full md:w-auto px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-sm transition-all hover:scale-102 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>ابدأ محاكاة الاستدراك الآن</span>
              <ArrowLeft className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* أحدث مقالات المدونة التعليمية */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 shadow-xs space-y-5 text-right">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>المدونة التعليمية · جديد</span>
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              أحدث المقالات والأدلة للطالب الجزائري
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              شروحات مفصلة وأمثلة محلولة حول نظام LMD، الاستدراك، معاملات البكالوريا، BEM، وطرق المراجعة.
            </p>
          </div>
          <a
            href="/blog"
            onClick={(e) => handleLinkClick(e, '/blog')}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-colors"
          >
            <span>تصفح جميع المقالات (10)</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[BLOG_ARTICLES[0], BLOG_ARTICLES[5], BLOG_ARTICLES[9]].map((art) => (
            <a
              key={art.slug}
              href={`/blog/${art.slug}`}
              onClick={(e) => handleLinkClick(e, `/blog/${art.slug}`)}
              className="group p-4 rounded-2xl bg-slate-50/70 hover:bg-emerald-50/50 border border-slate-200/80 hover:border-emerald-300 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-slate-500">
                  <span className="text-emerald-700 font-bold">{art.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{art.readTime}</span>
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 leading-snug group-hover:text-emerald-800 line-clamp-2">
                  {art.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {art.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <span>قراءة المقال</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 3. قسم دليل التلميذ الجزائري - متطابق تماماً مع الصورة المرفقة */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 md:p-8 shadow-xs space-y-5">
        <div className="space-y-1.5 text-right">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0] text-[10px] font-bold">
            دليل التلميذ الجزائري
          </span>
          <h2 className="text-base sm:text-lg md:text-xl font-black text-slate-900">
            كيف يُحسب المعدل الفصلي والسنوي في النظام التربوي الجزائري؟
          </h2>
          <p className="text-xs text-slate-600 font-medium leading-relaxed max-w-4xl">
            تعتمد وزارة التربية الوطنية الجزائرية نظام المراقبة المستمرة والاختبارات الموقعية لتقييم كفاءة التلميذ. يتكون المعدل الفصلي للمادة من مزيج متوازن بين أداء التلميذ في القسم (التقويم المستمر)، الفروض المحروسة، والاختبارات الفصلية التي تأخذ النصيب الأكبر (ضعف وزن الفرض).
          </p>
        </div>

        {/* 3 بطاقات مرقمة 1 و 2 و 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
          
          {/* بطاقة 1: التقويم والفروض */}
          <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-4 space-y-2 text-right">
            <span className="w-5 h-5 rounded bg-emerald-100 text-emerald-800 text-xs font-black flex items-center justify-center">
              1
            </span>
            <h3 className="font-bold text-xs sm:text-sm text-slate-900">التقويم والفروض</h3>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              علامة التقويم تشمل النشاط الصفي، الواجبات والسلوك، مع فرض كتابي رسمي واحد لمعظم المواد، أو فرضين لبعض المواد الأساسية في الثانوي.
            </p>
          </div>

          {/* بطاقة 2: الاختبار الفصلي */}
          <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-4 space-y-2 text-right">
            <span className="w-5 h-5 rounded bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center">
              2
            </span>
            <h3 className="font-bold text-xs sm:text-sm text-slate-900">الاختبار الفصلي</h3>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              يُجرى في نهاية كل فصل وتُضرب علامته في 2، ليُحسب معدل المادة بقسمة المجموع على 4 (أو 5 في حال وجود فرضين).
            </p>
          </div>

          {/* بطاقة 3: المعاملات المعتمدة */}
          <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-4 space-y-2 text-right">
            <span className="w-5 h-5 rounded bg-amber-100 text-amber-800 text-xs font-black flex items-center justify-center">
              3
            </span>
            <h3 className="font-bold text-xs sm:text-sm text-slate-900">المعاملات الدراسية</h3>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              يُضرب معدل كل مادة في معاملها المحدد لشعبتك أو مستواك، ثم تُقسم النتيجة على مجموع المعاملات لاستخراج المعدل العام.
            </p>
          </div>

        </div>

        {/* روابط حاسبات المتوسط والثانوي والبكالوريا */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold text-slate-700 ml-1">حاسبات المتوسط والثانوي:</span>
          <a
            href="/bac"
            onClick={(e) => handleLinkClick(e, '/bac')}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-colors inline-flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5 text-amber-300" />
            <span>حاسبة معدل البكالوريا (جميع الشعب)</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </a>
          <a
            href="/semestre"
            onClick={(e) => handleLinkClick(e, '/semestre')}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold text-xs transition-colors inline-flex items-center gap-1.5"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-700" />
            <span>المعدل الفصلي بالمعاملات</span>
          </a>
          <a
            href="/target-grade"
            onClick={(e) => handleLinkClick(e, '/target-grade')}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors inline-flex items-center gap-1.5"
          >
            <TrendingUp className="w-3.5 h-3.5 text-slate-700" />
            <span>كم أحتاج للنجاح؟</span>
          </a>
        </div>
      </section>

      {/* 4. قسم الأسئلة الشائعة - متطابق مع تصميم Accordion في الصورة */}
      <section className="bg-white/80 border border-slate-200/70 rounded-2xl p-5 sm:p-7 md:p-8 shadow-xs space-y-4">
        <div className="text-center space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            الأسئلة الشائعة حول حساب المعدلات والاستدراك في الجزائر
          </h2>
          <p className="text-xs text-slate-600 font-medium">
            إجابات استرشادية واضحة استناداً إلى القواعد التربوية المعمول بها
          </p>
        </div>

        <div className="space-y-2.5 max-w-4xl mx-auto pt-2">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div 
                key={idx}
                className="bg-white border border-slate-200/80 rounded-xl overflow-hidden transition-all shadow-2xs"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 text-right flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  <span className="flex-1">{item.question}</span>
                  <div className={`w-5 h-5 rounded flex items-center justify-center transition-transform text-slate-400 ${isOpen ? 'rotate-180 text-emerald-600' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-700 font-medium leading-relaxed border-t border-slate-100 bg-slate-50/40">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-1">
          <a
            href="/faq"
            onClick={(e) => handleLinkClick(e, '/faq')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline"
          >
            تصفح جميع الأسئلة الشائعة ←
          </a>
        </div>
      </section>

      {/* روابط الشفافية وفحص المحرك في أسفل الصفحة */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2 pb-4 text-xs text-slate-600 font-semibold">
        <button
          onClick={openRulesModal}
          className="hover:text-emerald-700 flex items-center gap-1 font-semibold"
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
          <span>سجل القواعد والمناشير الرسمية</span>
        </button>
        <span>•</span>
        <button
          onClick={openDiagnosticsModal}
          className="hover:text-emerald-700 flex items-center gap-1 font-semibold"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>تشغيل فاحص المحرك الحسابي</span>
        </button>
      </div>

      {/* 5. قسم SEO مخصص لتخصص ST 2026 فوق التذييل مباشرة */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-7 md:p-8 shadow-xs space-y-4 text-right mb-16 md:mb-0">
        <div className="space-y-2">
          <h2 className="text-base sm:text-lg md:text-xl font-black text-slate-900">
            حساب معدل الجامعة ST 2026/2027 (علوم وتكنولوجيا LMD)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-4xl">
            توفّر منصتنا أداة متكاملة لحساب المعدل في الجزائر لطلبة التعليم العالي، بما في ذلك حساب معدل الجامعة ST 2026/2027 لتخصص علوم وتكنولوجيا للسنة الأولى والثانية وفق نظام LMD. يمكنك حساب المعدل الفصلي والسنوي عبر دمج نقاط الأعمال الموجهة والتطبيقية (TD/TP) مع علامة الامتحان حسب معاملات كل مقياس وأرصدته.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="/university"
            onClick={(e) => handleLinkClick(e, '/university')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-all inline-flex items-center gap-2"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>الانتقال إلى حاسبة الجامعة LMD</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </a>
          <a
            href="/semestre"
            onClick={(e) => handleLinkClick(e, '/semestre')}
            className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold text-xs transition-colors inline-flex items-center gap-2"
          >
            <Calculator className="w-4 h-4 text-emerald-700" />
            <span>الحساب الفصلي بالمعاملات</span>
          </a>
        </div>
      </section>

    </div>
  );
};
