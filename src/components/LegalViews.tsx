/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * الصفحات القانونية والسياسات الخاصة بالمنصة
 */

import React, { useState } from 'react';
import { 
  Shield, FileText, AlertTriangle, Mail, Send, 
  CheckCircle2, Info, GraduationCap, Copy, Check
} from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => (
  <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-5 text-xs md:text-sm text-slate-700 leading-relaxed mb-24 text-right">
    <div className="border-b border-slate-100 pb-4">
      <div className="flex items-center gap-2 text-emerald-600 mb-1">
        <Shield className="w-5 h-5" />
        <span className="font-bold text-xs">حماية البيانات والخصوصية</span>
      </div>
      <h1 className="text-xl md:text-3xl font-black text-slate-900">سياسة الخصوصية وحماية البيانات في معدل DZ</h1>
      <p className="text-xs text-slate-500 mt-1">تاريخ السريان والتحديث: الموسم الدراسي 2026/2027</p>
    </div>

    <p>
      نحن في منصة <strong>«معدل DZ»</strong> (<code>moadaldz.pages.dev</code>) نولي أقصى درجات الاهتمام لخصوصية وأمان بيانات التلاميذ، الطلبة، وأولياء الأمور. توضح هذه الوثيقة التزامنا بحماية خصوصيتك أثناء استخدام حاسبات المعدلات.
    </p>

    <h2 className="text-base font-bold text-slate-900 pt-2">1. الحسابات المحلية (Client-Side Privacy)</h2>
    <p>
      تتم كافة العمليات الحسابية داخل متصفح جهازك مباشرة بواسطة لغة JavaScript. لا نقوم بنقل، تسجيل، أو إرسال علاماتك أو أسمائك أو درجاتك المدرسية إلى أي خوادم خارجية إطلاقاً.
    </p>

    <h2 className="text-base font-bold text-slate-900 pt-2">2. ميزة التخزين المحلي (LocalStorage)</h2>
    <p>
      عند استخدام زر «حفظ النتيجة»، يتم تخزين البيانات محلياً في ذاكرة متصفحك الخاصة (LocalStorage) لتمكينك من مراجعة كشف النقاط لاحقاً. هذه البيانات تبقى على جهازك فقط وتحت تصرفك الكامل، ويمكنك حذفها في أي وقت بمسح بيانات التصفح أو عبر زر الحذف المتاح داخل التطبيق.
    </p>

    <h2 className="text-base font-bold text-slate-900 pt-2">3. ملفات تعريف الارتباط (Cookies)، التحليلات، والإعلانات (Google AdSense)</h2>
    <p>
      يستخدم موقع «معدل DZ» ملفات تعريف الارتباط (Cookies) وتقنيات قياس مماثلة للأغراض التالية فقط:
    </p>
    <ul className="list-disc list-inside space-y-2 text-slate-700">
      <li>
        <strong>التحليلات وقياس الأداء (Google Analytics):</strong> لفهم عدد الزيارات والصفحات الأكثر فائدة للطلبة وتحسين سرعة وجودة التجربة دون ربط هذه الإحصائيات بعلاماتك الدراسية أو هويتك الشخصية.
      </li>
      <li>
        <strong>عرض الإعلانات (Google AdSense):</strong> قد يعرض الموقع إعلانات من خلال شبكة Google AdSense لتغطية تكاليف التشغيل والتطوير المجاني. قد تستخدم Google وشركاؤها ملفات تعريف الارتباط (مثل ملف تعريف الارتباط الإعلاني) لعرض إعلانات ملائمة بناءً على زيارات المستخدم السابقة للموقع أو لمواقع أخرى، دون جمع أي معلومات دراسية حساسة.
      </li>
    </ul>

    <h2 className="text-base font-bold text-slate-900 pt-2">4. كيفية تحكم المستخدم في إعدادات المتصفح والخصوصية</h2>
    <p>
      تملك الحق الكامل في إدارة ملفات تعريف الارتباط والتحكم فيها في أي وقت:
    </p>
    <ul className="list-disc list-inside space-y-2 text-slate-700">
      <li>
        <strong>عبر إعدادات المتصفح:</strong> يمكنك حظر أو تقييد أو حذف ملفات تعريف الارتباط من إعدادات الخصوصية والأمان في متصفحك (مثل Chrome أو Safari أو Firefox أو Edge). ولن يؤثر تعطيل ملفات تعريف الارتباط على عمل الحاسبات، لأنها تعمل محلياً بالكامل.
      </li>
      <li>
        <strong>تخصيص إعلانات Google:</strong> يمكنك تعطيل الإعلانات المخصصة وإدارة تفضيلاتك الإعلانية مباشرة عبر صفحة{' '}
        <a
          href="https://adssettings.google.com"
          rel="noopener noreferrer"
          className="text-emerald-700 font-bold underline hover:text-emerald-800"
        >
          إعدادات إعلانات Google
        </a>
        .
      </li>
    </ul>

    <h2 className="text-base font-bold text-slate-900 pt-2">5. التواصل حول الخصوصية</h2>
    <p>
      لأي استفسار يخص سياسة الخصوصية أو إدارة البيانات، يمكنكم التواصل معنا عبر البريد الإلكتروني:{' '}
      <a
        href="mailto:abdelmalekben2015@gmail.com"
        className="font-mono text-emerald-700 font-bold underline"
      >
        abdelmalekben2015@gmail.com
      </a>
      .
    </p>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-5 text-xs md:text-sm text-slate-700 leading-relaxed">
    <div className="border-b border-slate-100 pb-4">
      <div className="flex items-center gap-2 text-emerald-600 mb-1">
        <FileText className="w-5 h-5" />
        <span className="font-bold text-xs">الشروط التنظيمية</span>
      </div>
      <h1 className="text-xl md:text-3xl font-black text-slate-900">شروط استخدام منصة معدل DZ</h1>
    </div>

    <p>
      باستخدامك لموقع وحاسبات «معدل DZ»، فإنك توافق على الالتزام بالشروط والأحكام الآتية:
    </p>

    <ul className="list-disc list-inside space-y-2 text-slate-600">
      <li>تطبيق «معدل DZ» هو أداة تعليمية استرشادية مستقلة تهدف لمساعدة التلاميذ والطلبة على حساب ومحاكاة نتائجهم الدراسية بدقة.</li>
      <li>الحسابات والتقديرات الصادرة عن التطبيق لا تُعد وثيقة نجاح أو كشف نقاط رسمي، والجهة الوحيدة المخولة قانونياً بإصدار كشوف النقاط وقرارات الانتقال ومجالس الأقسام هي المؤسسات التربوية والجامعية التابعة للدولة الجزائرية.</li>
      <li>يبذل فريق التطوير عناية فائقة لضمان مطابقة المعاملات والمناهج لأحدث المذكرات الوزارية السارية لعام 2026/2027، ويبقى للمستخدم صلاحية تعديل المعاملات يدوياً لمراعاة أي خصوصية لمؤسسته التعليمية.</li>
    </ul>
  </div>
);

export const DisclaimerPage: React.FC = () => (
  <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-5 text-xs md:text-sm text-slate-700 leading-relaxed">
    <div className="border-b border-slate-100 pb-4">
      <div className="flex items-center gap-2 text-amber-600 mb-1">
        <AlertTriangle className="w-5 h-5" />
        <span className="font-bold text-xs">بيان الشفافية القانونية</span>
      </div>
      <h1 className="text-xl md:text-3xl font-black text-slate-900">إخلاء المسؤولية والطبيعة الاسترشادية للحسابات</h1>
    </div>

    <div className="p-4 bg-amber-50 border-r-4 border-amber-500 rounded-2xl text-amber-950 font-medium text-xs leading-relaxed">
      <strong>تنبيه هام ومباشر:</strong> موقع «معدل DZ» هو مبادرة برمجية وتربوية مستقلة، وليس منصة رسمية تابعة لوزارة التربية الوطنية الجزائرية، ولا الديوان الوطني للامتحانات والمسابقات (ONEC)، ولا وزارة التعليم العالي والبحث العلمي.
    </div>

    <p>
      النتائج المعروضة هي نتائج حسابية مبنية على العلاقات الرياضية المنصوص عليها في المناهج الرسمية المتاحة. وتظل القرارات النهائية للانتقال والنجاح والإنقاذ خاضعة لمداولات مجالس الأساتذة والأقسام القانونية داخل المؤسسات التعليمية.
    </p>
  </div>
);

export const AboutPage: React.FC = () => (
  <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-5 text-xs md:text-sm text-slate-700 leading-relaxed">
    <div className="border-b border-slate-100 pb-4">
      <div className="flex items-center gap-2 text-emerald-600 mb-1">
        <GraduationCap className="w-5 h-5" />
        <span className="font-bold text-xs">فريق العمل والرؤية</span>
      </div>
      <h1 className="text-xl md:text-3xl font-black text-slate-900">من نحن — عن منصة معدل DZ</h1>
    </div>

    <p>
      مشروع <strong>«معدل DZ»</strong> وُلد من واقع الحاجة الماسة لدى التلاميذ وأولياء الأمور في الجزائر إلى منصة رقمية عربية سريعة، دقيقة وخالية من التعقيدات والإعلانات المزعجة، تُساعدهم على معرفة أين يقفون في تحصيلهم الدراسي ومحاكاة فرص النجاح في الامتحان الاستدراكي.
    </p>

    <h2 className="text-base font-bold text-slate-900 pt-2">قيمنا ومبادئ عمل المنصة:</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <h3 className="font-bold text-slate-900 text-xs mb-1">1. الدقة الحسابية الصارمة</h3>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">لا نعتمد على التخمين، بل على صيغ برمجية حتمية خاضعة لاختبارات دورية آلية.</p>
      </div>

      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <h3 className="font-bold text-slate-900 text-xs mb-1">2. أولوية الاستدراك الذكي</h3>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">ابتكار أدوات تفاعلية مثل «خطتي للنجاح في الاستدراك» لتوجيه جهود التلميذ نحو المواد المؤثرة.</p>
      </div>

      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <h3 className="font-bold text-slate-900 text-xs mb-1">3. المجانية والسهولة التامة</h3>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">تجربة سهلة على الهاتف والحاسوب دون اشتراط أي تسجيل حساب.</p>
      </div>

      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <h3 className="font-bold text-slate-900 text-xs mb-1">4. التوثيق والشفافية</h3>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">عرض مصادر القواعد والمناشير الوزارية وتاريخ تدقيقها لكل سنة دراسية.</p>
      </div>
    </div>
  </div>
);

const PROJECT_CONTACT_EMAIL = 'abdelmalekben2015@gmail.com';

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(PROJECT_CONTACT_EMAIL);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`رسالة من موقع معدل DZ — ${name}`);
    const body = encodeURIComponent(
      `الاسم: ${name}\nالبريد الإلكتروني للمرسل: ${email}\n\nالرسالة:\n${message}`
    );
    window.location.href = `mailto:${PROJECT_CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setName('');
      setEmail('');
      setMessage('');
    }, 5000);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-6 mb-24 text-right">
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 text-emerald-600 mb-1">
          <Mail className="w-5 h-5" />
          <span className="font-bold text-xs">التواصل والدعم البيداغوجي</span>
        </div>
        <h1 className="text-xl md:text-3xl font-black text-slate-900">اتصل بفريق «معدل DZ»</h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
          يسعدنا استقبال ملاحظاتكم، اقتراحاتكم، أو الإبلاغ عن أي تعديل وزاري جديد في معاملات المواد.
        </p>
      </div>

      {/* آلية التواصل المباشر بالبريد الإلكتروني */}
      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <h2 className="font-bold text-slate-900">آلية التواصل المباشر مع فريق الموقع:</h2>
            <p>
              يتم التواصل مباشرة مع إدارة ومطور منصة «معدل DZ» عبر البريد الإلكتروني الرسمي للمشروع. عند إرسال النموذج أدناه سيُفتح تطبيق البريد الإلكتروني لديك برسالة جاهزة للإرسال، أو يمكنك مراسلتنا مباشرة عبر العنوان التالي:
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-xl border border-emerald-200/80">
          <a
            href={`mailto:${PROJECT_CONTACT_EMAIL}`}
            className="font-mono text-xs sm:text-sm text-emerald-800 font-bold underline hover:text-emerald-900"
          >
            {PROJECT_CONTACT_EMAIL}
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedEmail ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ البريد</span>
              </>
            )}
          </button>
        </div>
      </div>

      {sent ? (
        <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h3 className="font-bold text-sm">تم تجهيز رسالتك للإرسال!</h3>
          <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
            إذا لم يُفتح تطبيق البريد تلقائياً على جهازك، يمكنك إرسال رسالتك مباشرة إلى العنوان{' '}
            <span className="font-mono font-bold">{PROJECT_CONTACT_EMAIL}</span>.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-bold text-slate-800 mb-1">الاسم الكامل</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثلاً: محمد الجزائري"
              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">بريدك الإلكتروني للرد</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">الرسالة أو الملاحظة البيداغوجية</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب استفسارك أو اقترح مادة أو معامل لتحديثه..."
              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>فتح رسالة عبر البريد الإلكتروني</span>
          </button>
        </form>
      )}
    </div>
  );
};
