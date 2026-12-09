/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * خدمة تتبع أحداث استخدام الحاسبات في Google Analytics 4 بشكل آمن ودون تكرار
 */

export type CalculatorAnalyticsEvent =
  | 'visite_rattrapage'
  | 'visite_semestre'
  | 'visite_target_grade';

// تخزين الأحداث المرسلة في الذاكرة لمنع التكرار المفرط خلال نفس الجلسة
const sentEventsThisSession = new Set<CalculatorAnalyticsEvent>();

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * يرسل حدث GA4 مرة واحدة فقط لكل جلسة عند أول تفاعل أو تنقل فعلي من المستخدم.
 * يتحقق من وجود دالة gtag قبل التنفيذ لتفادي أي أخطاء عند تفعيل مانع الإعلانات.
 */
export function trackCalculatorEventOnce(
  eventName: CalculatorAnalyticsEvent,
  params?: Record<string, string>
): void {
  if (sentEventsThisSession.has(eventName)) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, {
      event_category: 'calculator_usage',
      ...params
    });
    sentEventsThisSession.add(eventName);
  }
}
