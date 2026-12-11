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

const sentBacStreamsThisSession = new Set<string>();

/**
 * يسجل حدث حساب معدل البكالوريا في GA4 بأمان عند تفاعل المستخدم مع الحاسبة مع تمرير اسم الشعبة.
 */
export function trackBacCalculationEvent(streamId: string, streamName: string): void {
  if (sentBacStreamsThisSession.has(streamId)) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'calcul_bac_moyenne', {
      event_category: 'calculator_usage',
      stream_id: streamId,
      stream_name: streamName
    });
    sentBacStreamsThisSession.add(streamId);
  }
}

const sentOrientationActionsThisSession = new Set<string>();

/**
 * يسجل حدث استخدام مرشد التوجيه الجامعي بعد البكالوريا في GA4 بأمان.
 */
export function trackOrientationUsageEvent(
  actionType: string,
  streamName: string,
  domain?: string
): void {
  const dedupeKey = `${actionType}:${streamName}:${domain ?? 'all'}`;
  if (sentOrientationActionsThisSession.has(dedupeKey)) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'bac_orientation_guide_used', {
      event_category: 'orientation_guide',
      action_type: actionType,
      stream_name: streamName,
      desired_domain: domain || 'الكل'
    });
    sentOrientationActionsThisSession.add(dedupeKey);
  }
}

const sentOpenedProgramsThisSession = new Set<string>();

/**
 * يسجل حدث فتح قائمة الجامعات المتاحة لتخصص معين في GA4 بأمان.
 */
export function trackOrientationUniversitiesOpenEvent(
  programId: string,
  programName: string,
  streamName: string
): void {
  if (sentOpenedProgramsThisSession.has(programId)) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'bac_orientation_universities_opened', {
      event_category: 'orientation_guide',
      program_id: programId,
      program_name: programName,
      stream_name: streamName
    });
    sentOpenedProgramsThisSession.add(programId);
  }
}


