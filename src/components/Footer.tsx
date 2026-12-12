/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Calculator, Shield, ShieldCheck, Mail, BookOpen, 
  Sparkles, CheckCircle2, Award, Heart, Lock, Unlock
} from 'lucide-react';
import { ARTICLES_DB } from '../data/articlesData';

interface FooterProps {
  navigate: (path: string) => void;
  openRulesModal: () => void;
  openAdminPreviewModal: () => void;
  openAdminAuthModal: () => void;
  isAdmin: boolean;
}

export const Footer: React.FC<FooterProps> = ({ 
  navigate, 
  openRulesModal,
  openAdminPreviewModal,
  openAdminAuthModal,
  isAdmin,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="bg-slate-900 text-slate-300 mt-20 border-t border-slate-800 text-right">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          
          {/* العمود 1: الهوية والرسالة */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold">
                <Calculator className="w-4 h-4" />
              </div>
              <span className="text-white font-black text-lg tracking-tight">معدل DZ</span>
              <span className="text-[10px] bg-slate-800 text-emerald-400 font-semibold px-2 py-0.5 rounded border border-slate-700">
                الموسم 2026/2027
              </span>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              «معدل DZ — احسب معدلك، اعرف فرصتك، واستعد للنجاح».
              المنصة الجزائرية المستقلة المتخصصة في حساب المعدلات الفصلية والسنوية ومعدلات الاستدراك بجميع الأطوار وفق معاملات وقواعد المناهج الدراسية في الجزائر.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <button 
                onClick={openRulesModal}
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-750 text-emerald-400 px-2.5 py-1 rounded border border-slate-700 font-medium"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>سجل القواعد والمناشير الوزارية</span>
              </button>
              
              <button 
                onClick={openAdminPreviewModal}
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-750 text-slate-300 px-2.5 py-1 rounded border border-slate-700 font-medium"
              >
                <span>إدارة القواعد (المشرف)</span>
              </button>

              <button
                type="button"
                onClick={openAdminAuthModal}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-bold cursor-pointer ${
                  isAdmin
                    ? 'bg-emerald-900/60 border-emerald-500 text-emerald-300'
                    : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-amber-300'
                }`}
              >
                {isAdmin ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                <span>{isAdmin ? 'وضع المشرف مفعّل' : 'وضع المشرف (بنوك الملفات)'}</span>
              </button>
            </div>
          </div>

          {/* العمود 2: الحاسبات المدرسية */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">الحاسبات السريعة</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/rattrapage"
                  onClick={(e) => handleLinkClick(e, '/rattrapage')}
                  className="hover:text-emerald-400 flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>حاسبة الاستدراك 2026/2027</span>
                </a>
              </li>
              <li>
                <a
                  href="/bac"
                  onClick={(e) => handleLinkClick(e, '/bac')}
                  className="hover:text-emerald-400"
                >
                  حاسبة معدل البكالوريا 2026/2027
                </a>
              </li>
              <li>
                <a
                  href="/semestre"
                  onClick={(e) => handleLinkClick(e, '/semestre')}
                  className="hover:text-emerald-400"
                >
                  حساب المعدل الفصلي بالمعاملات
                </a>
              </li>
              <li>
                <a
                  href="/target-grade"
                  onClick={(e) => handleLinkClick(e, '/target-grade')}
                  className="hover:text-emerald-400"
                >
                  ما العلامة التي أحتاجها للنجاح؟
                </a>
              </li>
              <li>
                <a
                  href="/university"
                  onClick={(e) => handleLinkClick(e, '/university')}
                  className="hover:text-emerald-400"
                >
                  حاسبة المعدل الجامعي LMD
                </a>
              </li>
              <li>
                <a
                  href="/exams-bank"
                  onClick={(e) => handleLinkClick(e, '/exams-bank')}
                  className="hover:text-emerald-400"
                >
                  بنك الفروض والاختبارات
                </a>
              </li>
              <li>
                <a
                  href="/lessons-bank"
                  onClick={(e) => handleLinkClick(e, '/lessons-bank')}
                  className="hover:text-emerald-400"
                >
                  بنك الدروس والملخصات
                </a>
              </li>
            </ul>
          </div>

          {/* العمود 3: مقالات ودليل المعدلات */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">أدلة وشروحات تعليمية</h4>
            <ul className="space-y-2 text-xs">
              {ARTICLES_DB.slice(0, 4).map((art) => (
                <li key={art.slug}>
                  <a 
                    href={`/guide/${art.slug}`}
                    onClick={(e) => handleLinkClick(e, `/guide/${art.slug}`)} 
                    className="hover:text-emerald-400 line-clamp-1 text-slate-400 hover:underline"
                  >
                    {art.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/guide"
                  onClick={(e) => handleLinkClick(e, '/guide')}
                  className="text-emerald-400 font-bold hover:underline"
                >
                  جميع الأدلة التعليمية ←
                </a>
              </li>
            </ul>
          </div>

          {/* العمود 4: السياسات والشروط */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">السياسات والمعلومات</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/faq" onClick={(e) => handleLinkClick(e, '/faq')} className="hover:text-emerald-400">الأسئلة الشائعة</a></li>
              <li><a href="/about" onClick={(e) => handleLinkClick(e, '/about')} className="hover:text-emerald-400">من نحن</a></li>
              <li><a href="/contact" onClick={(e) => handleLinkClick(e, '/contact')} className="hover:text-emerald-400">اتصل بنا</a></li>
              <li><a href="/privacy" onClick={(e) => handleLinkClick(e, '/privacy')} className="hover:text-emerald-400">سياسة الخصوصية</a></li>
              <li><a href="/terms" onClick={(e) => handleLinkClick(e, '/terms')} className="hover:text-emerald-400">شروط الاستخدام</a></li>
              <li><a href="/disclaimer" onClick={(e) => handleLinkClick(e, '/disclaimer')} className="hover:text-emerald-400">إخلاء المسؤولية المنهجي</a></li>
            </ul>
          </div>

        </div>

        {/* الشريط السفلي وحقوق الملكية والتنبيه المنهجي */}
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} معدل DZ — جميع الحقوق محفوظة. تطبيق مستقل لخدمة تلاميذ وطلبة الجزائر.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> محرك حسابي حتمي بدون تقديرات عشوائية
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
