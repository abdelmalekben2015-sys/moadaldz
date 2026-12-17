/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * تطبيق «معدل DZ — حاسبة المعدلات والاستدراك في الجزائر»
 * الموسم الدراسي 2026/2027
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { RattrapageCalculator } from './components/RattrapageCalculator';
import { TrimesterCalculator } from './components/TrimesterCalculator';
import { TargetGradeCalculator } from './components/TargetGradeCalculator';
import { UniversityCalculator } from './components/UniversityCalculator';
import { BacCalculator } from './components/BacCalculator';
import { GuideListView, ArticleView } from './components/GuideViews';
import { FaqPage } from './components/FaqPage';
import { 
  PrivacyPolicyPage, TermsPage, DisclaimerPage, 
  AboutPage, ContactPage 
} from './components/LegalViews';
import { SavedResultsModal } from './components/SavedResultsModal';
import { EngineDiagnosticsModal } from './components/EngineDiagnosticsModal';
import { RuleRegistryModal } from './components/RuleRegistryModal';
import { AdminPreviewModal } from './components/AdminPreviewModal';
import { EducationalBankView } from './components/EducationalBankView';
import { ContributeModal } from './components/ContributeModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { StandardCalculatorModal } from './components/StandardCalculatorModal';
import { SavedResult, ResourceBankType } from './types';
import { ARTICLES_DB } from './data/articlesData';
import { resourcesRepository } from './services/resourcesRepository';
import { trackCalculatorEventOnce } from './services/analyticsService';
import { Sparkles, Calculator, TrendingUp, Award, BookOpen } from 'lucide-react';

const normalizePath = (pathname: string): string => {
  if (!pathname || pathname === '/') return '/';
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return normalizePath(window.location.pathname || '/');
  });

  // إدارة نتائج التخزين المحلي
  const [savedResults, setSavedResults] = useState<SavedResult[]>(() => {
    try {
      const stored = localStorage.getItem('moadel_dz_saved_results');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // حالات النوافذ المنبثقة
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  const [isDiagnosticsModalOpen, setIsDiagnosticsModalOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [isAdminPreviewModalOpen, setIsAdminPreviewModalOpen] = useState(false);
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isStandardCalcOpen, setIsStandardCalcOpen] = useState(false);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [contributeDefaultBank, setContributeDefaultBank] = useState<ResourceBankType>('exams');
  const [resourcesRefreshSignal, setResourcesRefreshSignal] = useState(0);
  const [bankCounts, setBankCounts] = useState<{ exams: number; lessons: number }>({
    exams: 0,
    lessons: 0,
  });

  useEffect(() => {
    Promise.all([
      resourcesRepository.listResources({ bankType: 'exams' }),
      resourcesRepository.listResources({ bankType: 'lessons' }),
    ])
      .then(([examsList, lessonsList]) => {
        setBankCounts({ exams: examsList.length, lessons: lessonsList.length });
      })
      .catch(() => {});
  }, [resourcesRefreshSignal]);

  const openContributeModal = (defaultBank: ResourceBankType = 'exams') => {
    setContributeDefaultBank(defaultBank);
    setIsContributeModalOpen(true);
  };

  // تحديث التخزين المحلي
  const handleSaveResult = (newResult: SavedResult) => {
    const updated = [newResult, ...savedResults.filter(r => r.id !== newResult.id)];
    setSavedResults(updated);
    try {
      localStorage.setItem('moadel_dz_saved_results', JSON.stringify(updated));
    } catch {
      // تجاهل إذا كانت الذاكرة ممتلئة
    }
  };

  const handleDeleteResult = (id: string) => {
    const updated = savedResults.filter(r => r.id !== id);
    setSavedResults(updated);
    try {
      localStorage.setItem('moadel_dz_saved_results', JSON.stringify(updated));
    } catch {}
  };

  const handleClearAllResults = () => {
    setSavedResults([]);
    try {
      localStorage.removeItem('moadel_dz_saved_results');
    } catch {}
  };

  // التحكم في التوجيه وسجل المتصفح
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname || '/'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    const normalized = normalizePath(path);
    if (normalized === '/rattrapage') {
      trackCalculatorEventOnce('visite_rattrapage', { trigger_source: 'navigation_click' });
    } else if (normalized === '/semestre') {
      trackCalculatorEventOnce('visite_semestre', { trigger_source: 'navigation_click' });
    } else if (normalized === '/target-grade') {
      trackCalculatorEventOnce('visite_target_grade', { trigger_source: 'navigation_click' });
    }
    window.history.pushState({}, '', normalized);
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(path);
  };

  // تحديث وسوم SEO وعنوان الصفحة ديناميكياً
  useEffect(() => {
    let title = "حساب المعدل الجزائر 2026/2027 | حاسبة الجامعة LMD والاستدراك";
    let desc = "احسب معدلك الفصلي والسنوي في الجزائر بدقة وفق نظام LMD 2026/2027. حاسبة مجانية لمعدل الجامعة، الاستدراك، ومعرفة النقطة المطلوبة للنجاح.";

    if (currentPath === '/rattrapage') {
      title = "حاسبة معدل الاستدراك للمتوسط والثانوي 2026/2027 | معدل DZ";
      desc = "أداة استرشادية لحساب معدل الاستدراك (Rattrapage) للمتوسط والثانوي في الجزائر ومحاكاة أثر تحسين المواد وفق قاعدة الاحتفاظ بالنقطة الأفضل.";
    } else if (currentPath === '/semestre') {
      title = "حاسبة المعدل الفصلي والسنوي بالمعاملات 2026/2027 | معدل DZ";
      desc = "حساب استرشادي لمعدل الفصل الأول والثاني والثالث والمعدل السنوي للابتدائي والمتوسط والثانوي بالمعاملات الدراسية ومجموع النقاط الموزونة.";
    } else if (currentPath === '/target-grade') {
      title = "حاسبة المعدل المستهدف: كم أحتاج في الاختبار للنجاح؟ | معدل DZ";
      desc = "أداة استرشادية لحساب النقطة المطلوبة في الاختبار للوصول إلى المعدل المستهدف اعتماداً على علامات التقويم المستمر والفروض وبقية المواد.";
    } else if (currentPath === '/university') {
      title = "حاسبة المعدل الجامعي LMD الجزائر 2026 (L1-M2 والميادين الـ 14) | معدل DZ";
      desc = "حاسبة معدل الجامعة LMD الجزائر لجميع أطوار الليسانس والماستر (L1 إلى M2) والميادين الـ 14 المعتمدة (L1 ST و L1 MI و SEGC والحقوق وغيرها) مع الوحدات، الأرصدة (30/60)، التعويض السنوي ومحاكاة الاستدراك.";
    } else if (currentPath === '/bac') {
      title = "حاسبة معدل البكالوريا 2026/2027 لجميع الشعب في الجزائر - معدل DZ";
      desc = "احسب معدل البكالوريا 2026/2027 في الجزائر بدقة لجميع الشعب السبع بالمعاملات الرسمية، مع دعم الإعفاء من التربية البدنية ونقاط اللغة الأمازيغية الاختيارية.";
    } else if (currentPath === '/exams-bank') {
      title = "بنك الفروض والاختبارات مع الحلول لجميع الأطوار في الجزائر | معدل DZ";
      desc = "تصفح وحمّل فروضاً محروسة واختبارات فصلية وامتحانات جامعية لجميع الأطوار (ابتدائي، متوسط، ثانوي، وجامعي LMD) مع الحلول النموذجية وبأسماء المساهمين.";
    } else if (currentPath === '/lessons-bank') {
      title = "بنك الدروس والملخصات التعليمية لجميع الأطوار في الجزائر | معدل DZ";
      desc = "مكتبة منظمة للدروس والملخصات ومطويات المراجعة للابتدائي والمتوسط والثانوي والجامعة LMD في الجزائر، منشورة باسم أصحابها.";
    } else if (currentPath === '/guide') {
      title = "أدلة حساب المعدلات والاستدراك ونظام LMD في الجزائر | معدل DZ";
      desc = "شروحات وأدلة تعليمية استرشادية حول طرق حساب المعدل الفصلي والسنوي، الامتحان الاستدراكي، ونظام الأرصدة والتعويض الجامعي LMD في الجزائر.";
    } else if (currentPath.startsWith('/guide/')) {
      const slug = currentPath.split('/')[2];
      const art = ARTICLES_DB.find(a => a.slug === slug);
      if (art) {
        title = `${art.title} | معدل DZ`;
        desc = art.metaDescription;
      }
    } else if (currentPath === '/faq') {
      title = "الأسئلة الشائعة حول حساب المعدلات والاستدراك في الجزائر | معدل DZ";
      desc = "إجابات واضحة ومباشرة على أكثر الأسئلة شيوعاً حول حساب المعدل الفصلي والسنوي، الامتحان الاستدراكي، ونظام الأرصدة والتعويض الجامعي LMD في الجزائر.";
    } else if (currentPath === '/privacy') {
      title = "سياسة الخصوصية وحماية البيانات | معدل DZ";
      desc = "سياسة الخصوصية وحماية بيانات المستخدمين والحساب المحلي في منصة معدل DZ.";
    } else if (currentPath === '/terms') {
      title = "شروط استخدام منصة معدل DZ | معدل DZ";
      desc = "شروط وأحكام استخدام منصة وحاسبات معدل DZ التعليمية الاسترشادية.";
    } else if (currentPath === '/disclaimer') {
      title = "إخلاء المسؤولية والطبيعة الاسترشادية للحسابات | معدل DZ";
      desc = "بيان توضيحي حول الطبيعة الاسترشادية لحسابات معدل DZ واستقلاليتها عن الهيئات الرسمية.";
    } else if (currentPath === '/about') {
      title = "من نحن — عن منصة معدل DZ | معدل DZ";
      desc = "تعرف على مشروع معدل DZ ورسالته في مساعدة التلاميذ والطلبة وأولياء الأمور في الجزائر.";
    } else if (currentPath === '/contact') {
      title = "اتصل بفريق معدل DZ — الدعم والملاحظات | معدل DZ";
      desc = "تواصل مع فريق موقع معدل DZ لتقديم الملاحظات والاقتراحات وتحديثات المعاملات.";
    }

    const isArticleKnown = currentPath.startsWith('/guide/')
      ? ARTICLES_DB.some(a => a.slug === currentPath.split('/')[2])
      : false;
    const isKnownRoute =
      currentPath === '/' ||
      currentPath === '/rattrapage' ||
      currentPath === '/semestre' ||
      currentPath === '/target-grade' ||
      currentPath === '/university' ||
      currentPath === '/bac' ||
      currentPath === '/exams-bank' ||
      currentPath === '/lessons-bank' ||
      currentPath === '/guide' ||
      isArticleKnown ||
      currentPath === '/faq' ||
      currentPath === '/privacy' ||
      currentPath === '/terms' ||
      currentPath === '/disclaimer' ||
      currentPath === '/about' ||
      currentPath === '/contact';

    if (!isKnownRoute) {
      title = "الصفحة غير موجودة (404) | معدل DZ";
      desc = "الصفحة المطلوبة غير متوفرة. تصفح حاسبات المعدل والاستدراك والجامعة LMD في موقع معدل DZ.";
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', desc);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', title);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', desc);

    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute(
        'content',
        currentPath === '/university'
          ? 'حساب معدل الجامعة ST 2026, حساب معدل L1 ST, حساب معدل L1 MI, حساب معدل السداسي الجامعي, حاسبة معدل الجامعة LMD الجزائر, نظام LMD, الأرصدة 30, التعويض الجامعي'
          : currentPath === '/bac'
            ? 'حاسبة معدل البكالوريا 2026, حساب معدل البكالوريا الجزائر, معاملات البكالوريا جميع الشعب, معدل البكالوريا علوم تجريبية, تقني رياضي, تسيير واقتصاد, آداب وفلسفة, لغات أجنبية, الفنون'
            : 'حساب معدل الاستدراك, معدل DZ, حساب المعدل الفصلي, حاسبة الاستدراك الجزائر, معدل البيام BEM, معدل البكالوريا BAC, حاسبة المعدل الجامعي LMD, حساب المعدل بالمعاملات'
      );
    }

    const canonicalUrl = `${window.location.origin}${currentPath}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', isKnownRoute ? 'index, follow' : 'noindex, nofollow');
  }, [currentPath]);

  // تصيير المحتوى حسب المسار الحالي
  const renderCurrentRoute = () => {
    if (currentPath === '/') {
      return (
        <HomeView 
          navigate={navigate}
          openRulesModal={() => setIsRulesModalOpen(true)}
          openDiagnosticsModal={() => setIsDiagnosticsModalOpen(true)}
          onOpenUpload={openContributeModal}
          examsCount={bankCounts.exams}
          lessonsCount={bankCounts.lessons}
        />
      );
    }
    if (currentPath === '/rattrapage') {
      return <RattrapageCalculator onSaveResult={handleSaveResult} />;
    }
    if (currentPath === '/semestre') {
      return <TrimesterCalculator onSaveResult={handleSaveResult} />;
    }
    if (currentPath === '/target-grade') {
      return <TargetGradeCalculator navigate={navigate} />;
    }
    if (currentPath === '/university') {
      return (
        <UniversityCalculator
          onSaveResult={handleSaveResult}
          navigate={navigate}
          onOpenStandardCalc={() => setIsStandardCalcOpen(true)}
        />
      );
    }
    if (currentPath === '/bac') {
      return <BacCalculator onSaveResult={handleSaveResult} navigate={navigate} />;
    }
    if (currentPath === '/exams-bank') {
      return (
        <EducationalBankView
          bankType="exams"
          navigate={navigate}
          onOpenUpload={openContributeModal}
          refreshSignal={resourcesRefreshSignal}
          isAdmin={isAdminAuthenticated}
          onOpenAdminAuth={() => setIsAdminAuthModalOpen(true)}
          onAdminSessionExpired={() => {
            setIsAdminAuthenticated(false);
            setIsAdminAuthModalOpen(true);
          }}
          onDataChanged={() => setResourcesRefreshSignal(prev => prev + 1)}
        />
      );
    }
    if (currentPath === '/lessons-bank') {
      return (
        <EducationalBankView
          bankType="lessons"
          navigate={navigate}
          onOpenUpload={openContributeModal}
          refreshSignal={resourcesRefreshSignal}
          isAdmin={isAdminAuthenticated}
          onOpenAdminAuth={() => setIsAdminAuthModalOpen(true)}
          onAdminSessionExpired={() => {
            setIsAdminAuthenticated(false);
            setIsAdminAuthModalOpen(true);
          }}
          onDataChanged={() => setResourcesRefreshSignal(prev => prev + 1)}
        />
      );
    }
    if (currentPath === '/guide') {
      return <GuideListView navigate={navigate} />;
    }
    if (currentPath.startsWith('/guide/')) {
      const slug = currentPath.split('/')[2];
      return <ArticleView slug={slug} navigate={navigate} />;
    }
    if (currentPath === '/faq') {
      return <FaqPage navigate={navigate} />;
    }
    if (currentPath === '/privacy') {
      return <PrivacyPolicyPage />;
    }
    if (currentPath === '/terms') {
      return <TermsPage />;
    }
    if (currentPath === '/disclaimer') {
      return <DisclaimerPage />;
    }
    if (currentPath === '/about') {
      return <AboutPage />;
    }
    if (currentPath === '/contact') {
      return <ContactPage />;
    }

    // صفحة 404
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="text-6xl font-black text-slate-300">404</h1>
        <h2 className="text-xl font-bold text-slate-800">الصفحة المطلوبة غير موجودة</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          ربما تم كتابة الرابط بشكل غير صحيح. يمكنك العودة إلى إحدى الحاسبات الرئيسية المتاحة.
        </p>
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="inline-block px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
        >
          العودة للرئيسية
        </a>
      </div>
    );
  };

  return (
    <div className="min-w-[320px] min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans" dir="rtl">
      
      {/* الترويسة الرئيسية */}
      <Header
        currentPath={currentPath}
        navigate={navigate}
        savedCount={savedResults.length}
        openSavedModal={() => setIsSavedModalOpen(true)}
        openDiagnosticsModal={() => setIsDiagnosticsModalOpen(true)}
        openStandardCalc={() => setIsStandardCalcOpen(true)}
      />

      {/* شريط الأدوات العائم في أسفل الشاشة للهواتف المحمولة */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-30 bg-slate-900/95 backdrop-blur text-white p-2 rounded-2xl shadow-xl flex items-center justify-around text-[10px] font-bold border border-slate-800">
        <a 
          href="/"
          onClick={(e) => handleLinkClick(e, '/')} 
          className={`flex flex-col items-center gap-0.5 p-1 ${currentPath === '/' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <span>الرئيسية</span>
        </a>
        <a 
          href="/rattrapage"
          onClick={(e) => handleLinkClick(e, '/rattrapage')} 
          className={`flex flex-col items-center gap-0.5 p-1 ${currentPath === '/rattrapage' ? 'text-amber-400 font-black' : 'text-slate-300'}`}
        >
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>الاستدراك</span>
          </span>
        </a>
        <a 
          href="/semestre"
          onClick={(e) => handleLinkClick(e, '/semestre')} 
          className={`flex flex-col items-center gap-0.5 p-1 ${currentPath === '/semestre' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <span>الفصلي</span>
        </a>
        <a 
          href="/target-grade"
          onClick={(e) => handleLinkClick(e, '/target-grade')} 
          className={`flex flex-col items-center gap-0.5 p-1 ${currentPath === '/target-grade' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <span>الهدف</span>
        </a>
        <a 
          href="/university"
          onClick={(e) => handleLinkClick(e, '/university')} 
          className={`flex flex-col items-center gap-0.5 p-1 ${currentPath === '/university' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <span>الجامعي</span>
        </a>
      </div>

      {/* المحتوى الرئيسي */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-10">
        {renderCurrentRoute()}
      </main>

      {/* التذييل العام */}
      <Footer
        navigate={navigate}
        openRulesModal={() => setIsRulesModalOpen(true)}
        openAdminPreviewModal={() => setIsAdminPreviewModalOpen(true)}
        openAdminAuthModal={() => setIsAdminAuthModalOpen(true)}
        isAdmin={isAdminAuthenticated}
      />

      {/* النوافذ المنبثقة (Modals) */}
      <SavedResultsModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
        savedResults={savedResults}
        onDeleteResult={handleDeleteResult}
        onClearAll={handleClearAllResults}
      />

      <EngineDiagnosticsModal
        isOpen={isDiagnosticsModalOpen}
        onClose={() => setIsDiagnosticsModalOpen(false)}
      />

      <RuleRegistryModal
        isOpen={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
      />

      <AdminPreviewModal
        isOpen={isAdminPreviewModalOpen}
        onClose={() => setIsAdminPreviewModalOpen(false)}
      />

      <AdminAuthModal
        isOpen={isAdminAuthModalOpen}
        onClose={() => setIsAdminAuthModalOpen(false)}
        isAdmin={isAdminAuthenticated}
        onAuthChange={setIsAdminAuthenticated}
      />

      <ContributeModal
        isOpen={isContributeModalOpen}
        onClose={() => setIsContributeModalOpen(false)}
        defaultBankType={contributeDefaultBank}
        navigate={navigate}
        onResourceCreated={() => setResourcesRefreshSignal(prev => prev + 1)}
      />

      <StandardCalculatorModal
        isOpen={isStandardCalcOpen}
        onClose={() => setIsStandardCalcOpen(false)}
      />

    </div>
  );
}
