/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * صفحة الأسئلة الشائعة المستقلة (/faq) لمنصة «معدل DZ»
 */

import React, { useEffect } from 'react';
import { HelpCircle, Calculator, Sparkles, Award, TrendingUp, ArrowLeft } from 'lucide-react';
import { FAQ_ITEMS } from '../data/articlesData';

interface FaqPageProps {
  navigate: (path: string) => void;
}

const EXTENDED_FAQ_ITEMS = [
  ...FAQ_ITEMS,
  {
    question: 'كيف يُحسب معدل السداسي الجامعي LMD ونظام الأرصدة (30 رصيداً)؟',
    answer:
      'يُحسب معدل كل مقياس في نظام LMD بدمج علامة التقييم المستمر (TD/TP بنسبة 40%) وعلامة الامتحان النهائي (بنسبة 60%). يُضرب معدل كل مقياس في معامله ويُقسم المجموع على إجمالي المعاملات، وعند بلوغ معدل السداسي 10.00/20 يكتسب الطالب الـ 30 رصيداً كاملة بالتعويض السداسي التلقائي.'
  },
  {
    question: 'ما الفرق بين التعويض السداسي والتعويض السنوي في الجامعة؟',
    answer:
      'التعويض السداسي يتحقق عندما يبلغ معدل السداسي الواحد 10.00/20 فأكثر فتُكتسب جميع وحداته وأرصدته (30 رصيداً). أما التعويض السنوي فيتحقق إذا كان أحد السداسيين أقل من 10 ولكن المتوسط العام للسداسيين (S1 + S2) ÷ 2 يساوي أو يفوق 10.00/20.'
  },
  {
    question: 'هل نتائج حاسبة معدل DZ تُغني عن كشف النقاط الرسمي؟',
    answer:
      'لا، جميع الحاسبات في منصة معدل DZ هي أدوات تعليمية استرشادية لمساعدة التلاميذ والطلبة وأولياء الأمور على التخطيط ومحاكاة النتائج، بينما تبقى المؤسسات التربوية والجامعية ومداولات مجالس الأقسام هي المرجع الرسمي الوحيد.'
  }
];

export const FaqPage: React.FC<FaqPageProps> = ({ navigate }) => {
  useEffect(() => {
    const scriptId = 'faq-page-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: EXTENDED_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer
        }
      }))
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 mb-24 text-right">
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white p-7 md:p-9 rounded-3xl shadow-xl space-y-3 border border-emerald-700/40">
        <span className="bg-amber-400 text-slate-950 font-black px-3 py-1 rounded-full text-xs inline-flex items-center gap-1.5 shadow-xs">
          <HelpCircle className="w-3.5 h-3.5 text-slate-950" />
          إجابات استرشادية موثقة
        </span>
        <h1 className="text-2xl md:text-4xl font-black tracking-tight">
          الأسئلة الشائعة حول حساب المعدلات والاستدراك في الجزائر
        </h1>
        <p className="text-emerald-100/90 text-xs md:text-sm leading-relaxed max-w-2xl">
          كل ما يحتاج التلميذ والطالب وولي الأمر معرفته حول طريقة حساب المعدل الفصلي والسنوي، قواعد الامتحان الاستدراكي، ونظام الأرصدة والتعويض الجامعي LMD.
        </p>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-100 pb-3">
          أهم الأسئلة وإجاباتها التفصيلية
        </h2>
        <div className="space-y-3">
          {EXTENDED_FAQ_ITEMS.map((item, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5"
            >
              <h3 className="text-sm sm:text-base font-bold text-slate-900">{item.question}</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs space-y-3">
        <h2 className="text-base font-black text-slate-900">انتقل مباشرة إلى الحاسبات والأدلة</h2>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/rattrapage"
            onClick={(e) => handleNavClick(e, '/rattrapage')}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>حاسبة الاستدراك</span>
          </a>
          <a
            href="/semestre"
            onClick={(e) => handleNavClick(e, '/semestre')}
            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-700" />
            <span>حاسبة المعدل الفصلي</span>
          </a>
          <a
            href="/university"
            onClick={(e) => handleNavClick(e, '/university')}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5 text-indigo-700" />
            <span>حاسبة الجامعة LMD</span>
          </a>
          <a
            href="/target-grade"
            onClick={(e) => handleNavClick(e, '/target-grade')}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
            <span>الحاسبة العكسية للنجاح</span>
          </a>
          <a
            href="/guide"
            onClick={(e) => handleNavClick(e, '/guide')}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>دليل المعدلات الكامل</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
};
