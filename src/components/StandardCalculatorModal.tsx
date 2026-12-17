/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * أداة الآلة الحاسبة المساعدة للطلبة (تدعم التبديل السريع بين الوضع العادي والوضع العلمي)
 * متناسقة مع هوية معدل DZ وتدعم اللغة العربية RTL ولوحة المفاتيح الكاملة واللمس
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Calculator,
  X,
  Delete,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  CalcOperator,
  INITIAL_CALC_STATE,
  StandardCalcState,
  applyBackspace,
  applyPercent,
  chooseOperator,
  clearAll,
  evaluateResult,
  inputDecimal,
  inputDigit,
  toggleSign,
} from '../services/standardCalcEngine';
import {
  AngleUnit,
  evaluateScientificExpression,
} from '../services/scientificCalcEngine';

type CalcMode = 'standard' | 'scientific';

interface StandardCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SCI_FUNCTION_TOKENS = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'abs(', '√(', '∛('];

export const StandardCalculatorModal: React.FC<StandardCalculatorModalProps> = ({
  isOpen,
  onClose,
}) => {
  // الوضع الافتراضي عند الفتح هو «عادية» للحفاظ على البساطة على الهاتف
  const [mode, setMode] = useState<CalcMode>('standard');

  // حالة الوضع العادي
  const [stdState, setStdState] = useState<StandardCalcState>(INITIAL_CALC_STATE);

  // حالة الوضع العلمي
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('DEG');
  const [sciExpr, setSciExpr] = useState<string>('');
  const [sciResult, setSciResult] = useState<string>('0');
  const [sciHistory, setSciHistory] = useState<string>('');
  const [sciError, setSciError] = useState<string | null>(null);
  const [sciJustEvaluated, setSciJustEvaluated] = useState<boolean>(false);

  const [copied, setCopied] = useState<boolean>(false);

  // التبديل بين الوضع العادي والوضع العلمي مع تمرير القيمة الحالية بسلاسة
  const handleModeSwitch = (nextMode: CalcMode) => {
    if (nextMode === mode) return;
    if (nextMode === 'scientific') {
      if (!stdState.error && stdState.display !== '0') {
        setSciExpr(stdState.display);
        setSciResult(stdState.display);
      } else {
        setSciExpr('');
        setSciResult('0');
      }
      setSciHistory('');
      setSciError(null);
      setSciJustEvaluated(false);
    } else {
      if (!sciError && sciResult && /^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(sciResult)) {
        setStdState({
          ...INITIAL_CALC_STATE,
          display: sciResult,
        });
      }
    }
    setMode(nextMode);
  };

  // معالجات الوضع العادي
  const onStdDigit = useCallback((d: string) => setStdState((p) => inputDigit(p, d)), []);
  const onStdOperator = useCallback((op: CalcOperator) => setStdState((p) => chooseOperator(p, op)), []);
  const onStdEquals = useCallback(() => setStdState((p) => evaluateResult(p)), []);
  const onStdClear = useCallback(() => setStdState(clearAll()), []);
  const onStdBackspace = useCallback(() => setStdState((p) => applyBackspace(p)), []);
  const onStdDecimal = useCallback(() => setStdState((p) => inputDecimal(p)), []);
  const onStdToggleSign = useCallback(() => setStdState((p) => toggleSign(p)), []);
  const onStdPercent = useCallback(() => setStdState((p) => applyPercent(p)), []);

  // معالجات الوضع العلمي
  const onSciClear = useCallback(() => {
    setSciExpr('');
    setSciResult('0');
    setSciHistory('');
    setSciError(null);
    setSciJustEvaluated(false);
  }, []);

  const onSciBackspace = useCallback(() => {
    setSciError(null);
    if (sciJustEvaluated) {
      setSciExpr('');
      setSciResult('0');
      setSciHistory('');
      setSciJustEvaluated(false);
      return;
    }
    setSciExpr((prev) => {
      if (!prev) return '';
      const matchedToken = SCI_FUNCTION_TOKENS.find((tok) => prev.endsWith(tok));
      if (matchedToken) {
        return prev.slice(0, -matchedToken.length);
      }
      return prev.slice(0, -1);
    });
  }, [sciJustEvaluated]);

  const appendSciValue = useCallback(
    (token: string) => {
      setSciError(null);
      if (sciJustEvaluated) {
        setSciExpr(token);
        setSciHistory('');
        setSciJustEvaluated(false);
        return;
      }
      setSciExpr((prev) => prev + token);
    },
    [sciJustEvaluated]
  );

  const appendSciDecimal = useCallback(() => {
    setSciError(null);
    if (sciJustEvaluated) {
      setSciExpr('0.');
      setSciHistory('');
      setSciJustEvaluated(false);
      return;
    }
    setSciExpr((prev) => {
      const lastSegment = prev.split(/[+\-×÷^()%]/).pop() || '';
      if (lastSegment.includes('.')) return prev;
      if (!prev || /[+\-×÷^(]$/.test(prev)) return prev + '0.';
      return prev + '.';
    });
  }, [sciJustEvaluated]);

  const appendSciOperator = useCallback(
    (op: '+' | '-' | '×' | '÷' | '^' | '%') => {
      setSciError(null);
      if (sciJustEvaluated) {
        setSciExpr(sciResult + op);
        setSciHistory('');
        setSciJustEvaluated(false);
        return;
      }
      setSciExpr((prev) => {
        if (!prev) {
          if (op === '-') return '-';
          return '0' + op;
        }
        if (op !== '%' && /[+\-×÷^]$/.test(prev)) {
          return prev.slice(0, -1) + op;
        }
        return prev + op;
      });
    },
    [sciJustEvaluated, sciResult]
  );

  const appendSciPower = useCallback(
    (exp: '2' | '3') => {
      setSciError(null);
      if (sciJustEvaluated) {
        const base = sciResult.startsWith('-') ? `(${sciResult})` : sciResult;
        setSciExpr(`${base}^${exp}`);
        setSciHistory('');
        setSciJustEvaluated(false);
        return;
      }
      setSciExpr((prev) => {
        if (!prev) return `0^${exp}`;
        if (/[+\-×÷^(]$/.test(prev)) return prev;
        return `${prev}^${exp}`;
      });
    },
    [sciJustEvaluated, sciResult]
  );

  const applySciReciprocal = useCallback(() => {
    setSciError(null);
    if (sciJustEvaluated) {
      setSciExpr(`1/(${sciResult})`);
      setSciHistory('');
      setSciJustEvaluated(false);
      return;
    }
    setSciExpr((prev) => {
      if (!prev || /[+\-×÷^(]$/.test(prev)) {
        return prev + '1/(';
      }
      return `1/(${prev})`;
    });
  }, [sciJustEvaluated, sciResult]);

  const applySciToggleSign = useCallback(() => {
    setSciError(null);
    if (sciJustEvaluated) {
      if (sciResult === '0') return;
      const toggled = sciResult.startsWith('-') ? sciResult.slice(1) : `-${sciResult}`;
      setSciExpr(toggled);
      setSciResult(toggled);
      setSciJustEvaluated(false);
      return;
    }
    setSciExpr((prev) => {
      if (!prev || prev === '0') return '-';
      if (prev === '-') return '';
      if (/^-?\d+(\.\d+)?$/.test(prev)) {
        return prev.startsWith('-') ? prev.slice(1) : `-${prev}`;
      }
      if (prev.startsWith('-(') && prev.endsWith(')')) {
        return prev.slice(2, -1);
      }
      return `-(${prev})`;
    });
  }, [sciJustEvaluated, sciResult]);

  const evaluateSci = useCallback(() => {
    const targetExpr = sciExpr || sciResult || '0';
    const res = evaluateScientificExpression(targetExpr, angleUnit);
    if (!res.ok) {
      setSciError(res.error);
      return;
    }
    setSciError(null);
    setSciHistory(`${targetExpr} =`);
    setSciResult(res.formatted);
    setSciJustEvaluated(true);
  }, [sciExpr, sciResult, angleUnit]);

  // دعم الإدخال الكامل من لوحة المفاتيح للوضعين العادي والعلمي
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key;

      if (mode === 'standard') {
        if (/^[0-9]$/.test(key)) {
          e.preventDefault();
          onStdDigit(key);
        } else if (key === '+') {
          e.preventDefault();
          onStdOperator('+');
        } else if (key === '-') {
          e.preventDefault();
          onStdOperator('-');
        } else if (key === '*') {
          e.preventDefault();
          onStdOperator('×');
        } else if (key === '/') {
          e.preventDefault();
          onStdOperator('÷');
        } else if (key === '%') {
          e.preventDefault();
          onStdPercent();
        } else if (key === '.' || key === ',') {
          e.preventDefault();
          onStdDecimal();
        } else if (key === 'Enter' || key === '=') {
          e.preventDefault();
          onStdEquals();
        } else if (key === 'Backspace') {
          e.preventDefault();
          onStdBackspace();
        } else if (key === 'Escape') {
          e.preventDefault();
          onStdClear();
        }
        return;
      }

      // اختصارات لوحة المفاتيح للوضع العلمي
      const lower = key.toLowerCase();
      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        appendSciValue(key);
      } else if (key === '+') {
        e.preventDefault();
        appendSciOperator('+');
      } else if (key === '-') {
        e.preventDefault();
        appendSciOperator('-');
      } else if (key === '*') {
        e.preventDefault();
        appendSciOperator('×');
      } else if (key === '/') {
        e.preventDefault();
        appendSciOperator('÷');
      } else if (key === '^') {
        e.preventDefault();
        appendSciOperator('^');
      } else if (key === '%') {
        e.preventDefault();
        appendSciOperator('%');
      } else if (key === '.' || key === ',') {
        e.preventDefault();
        appendSciDecimal();
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        appendSciValue(key);
      } else if (lower === 'p') {
        e.preventDefault();
        appendSciValue('π');
      } else if (lower === 'e') {
        e.preventDefault();
        appendSciValue('e');
      } else if (lower === 's') {
        e.preventDefault();
        appendSciValue('sin(');
      } else if (lower === 'c') {
        e.preventDefault();
        appendSciValue('cos(');
      } else if (lower === 't') {
        e.preventDefault();
        appendSciValue('tan(');
      } else if (lower === 'l') {
        e.preventDefault();
        appendSciValue('log(');
      } else if (lower === 'n') {
        e.preventDefault();
        appendSciValue('ln(');
      } else if (lower === 'r') {
        e.preventDefault();
        appendSciValue('√(');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        evaluateSci();
      } else if (key === 'Backspace') {
        e.preventDefault();
        onSciBackspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        onSciClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    mode,
    onStdDigit,
    onStdOperator,
    onStdPercent,
    onStdDecimal,
    onStdEquals,
    onStdBackspace,
    onStdClear,
    appendSciValue,
    appendSciOperator,
    appendSciDecimal,
    evaluateSci,
    onSciBackspace,
    onSciClear,
  ]);

  const activeError = mode === 'standard' ? stdState.error : sciError;
  const activeCopyValue = mode === 'standard' ? stdState.display : sciResult;

  const handleCopyResult = () => {
    if (activeError) return;
    navigator.clipboard?.writeText(activeCopyValue).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!isOpen) return null;

  const isScientific = mode === 'scientific';

  const stdNumBtn =
    'h-12 sm:h-13 rounded-2xl bg-slate-50 hover:bg-slate-100 active:scale-95 border border-slate-200 text-slate-900 font-black text-base sm:text-lg tabular-nums transition-transform cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500';
  const stdControlBtn =
    'h-12 sm:h-13 rounded-2xl bg-slate-200/80 hover:bg-slate-300/80 active:scale-95 border border-slate-300/70 text-slate-900 font-black text-sm sm:text-base transition-transform cursor-pointer select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500';
  const stdOperatorBtn = (op: CalcOperator) => {
    const isActive = stdState.pendingOperator === op && stdState.waitingForNextOperand;
    return `h-12 sm:h-13 rounded-2xl font-black text-lg transition-transform active:scale-95 cursor-pointer select-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
      isActive
        ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-xs'
        : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-900'
    }`;
  };

  const sciFnBtn =
    'h-11 rounded-xl bg-slate-100 hover:bg-emerald-50 active:scale-95 border border-slate-200 hover:border-emerald-300 text-slate-800 font-bold text-xs sm:text-sm transition-transform cursor-pointer select-none flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500';
  const sciNumBtn =
    'h-11 sm:h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:scale-95 border border-slate-200 text-slate-900 font-black text-sm sm:text-base tabular-nums transition-transform cursor-pointer select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500';
  const sciCtrlBtn =
    'h-11 sm:h-12 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 active:scale-95 border border-slate-300/70 text-slate-900 font-black text-xs sm:text-sm transition-transform cursor-pointer select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500';
  const sciOpBtn =
    'h-11 sm:h-12 rounded-xl bg-emerald-50 hover:bg-emerald-100 active:scale-95 border border-emerald-200 text-emerald-900 font-black text-base sm:text-lg transition-transform cursor-pointer select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      dir="rtl"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="standard-calc-title"
    >
      <div
        className={`bg-white w-full ${
          isScientific ? 'sm:max-w-lg' : 'sm:max-w-sm'
        } rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden transition-all`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ترويسة الآلة الحاسبة + زر التبديل السريع بين عادية / علمية */}
        <div className="bg-gradient-to-l from-emerald-900 via-emerald-800 to-emerald-700 text-white px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 id="standard-calc-title" className="text-sm font-black leading-tight truncate">
                {isScientific ? 'آلة حاسبة علمية' : 'آلة حاسبة عادية'}
              </h2>
              <p className="text-[10px] text-emerald-100/85 truncate">
                أداة مساعدة لطلبة الثانوي والجامعة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* زر التبديل السريع بين الوضع العادي والعلمي */}
            <div
              className="flex items-center gap-0.5 p-1 rounded-xl bg-slate-950/35 border border-white/15"
              role="group"
              aria-label="اختيار وضع الآلة الحاسبة"
            >
              <button
                type="button"
                onClick={() => handleModeSwitch('standard')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors whitespace-nowrap cursor-pointer ${
                  !isScientific
                    ? 'bg-amber-400 text-slate-950 shadow-2xs'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                عادية
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('scientific')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors whitespace-nowrap cursor-pointer ${
                  isScientific
                    ? 'bg-amber-400 text-slate-950 shadow-2xs'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                علمية
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="إغلاق الآلة الحاسبة"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3.5 sm:p-5 space-y-3.5">
          {/* شريط وحدة الزاوية في الوضع العلمي */}
          {isScientific && (
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                <span>وحدة الزوايا المثلثية:</span>
                <span className="text-emerald-800 font-black">
                  {angleUnit === 'DEG' ? 'درجات (DEG)' : 'راديان (RAD)'}
                </span>
              </div>

              <div
                className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 border border-slate-200"
                role="group"
                aria-label="تبديل وحدة الزاوية"
              >
                <button
                  type="button"
                  onClick={() => setAngleUnit('DEG')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${
                    angleUnit === 'DEG'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  DEG
                </button>
                <button
                  type="button"
                  onClick={() => setAngleUnit('RAD')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${
                    angleUnit === 'RAD'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  RAD
                </button>
              </div>
            </div>
          )}

          {/* شاشة العرض */}
          <div className="bg-slate-900 text-white rounded-2xl p-3.5 sm:p-4 border border-slate-800 shadow-inner space-y-1.5">
            <div className="flex items-center justify-between gap-2 min-h-[20px]">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyResult}
                  disabled={Boolean(activeError)}
                  className="text-[11px] font-bold text-slate-300 hover:text-amber-300 disabled:opacity-40 flex items-center gap-1 transition-colors cursor-pointer"
                  title="نسخ النتيجة الحالية"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>

                {isScientific && (
                  <span className="text-[10px] font-black text-amber-300">
                    {angleUnit}
                  </span>
                )}
              </div>

              <div
                dir="ltr"
                className="text-xs font-semibold text-slate-400 tabular-nums truncate text-right flex-1"
              >
                {isScientific
                  ? sciHistory || '\u00A0'
                  : stdState.expression || '\u00A0'}
              </div>
            </div>

            {activeError ? (
              <div className="flex items-center justify-end gap-2 py-1 text-amber-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-black">{activeError}</span>
              </div>
            ) : (
              <div
                dir="ltr"
                className="text-right text-2xl sm:text-3xl font-black tracking-tight tabular-nums text-white overflow-x-auto whitespace-nowrap"
                aria-live="polite"
              >
                {isScientific
                  ? sciJustEvaluated
                    ? sciResult
                    : sciExpr || '0'
                  : stdState.display}
              </div>
            )}

            {isScientific && sciJustEvaluated && !sciError && (
              <div className="text-[10px] text-emerald-300/80 text-left font-bold">
                يمكنك متابعة العملية أو بدء صيغة جديدة
              </div>
            )}
          </div>

          {/* شبكة الأزرار حسب الوضع المختار */}
          {isScientific ? (
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2" dir="ltr">
              {/* الصف 1: الدوال المثلثية واللوغاريتمات والقيمة المطلقة */}
              <button type="button" onClick={() => appendSciValue('sin(')} className={sciFnBtn} title="الجيب (اختصار: s)">
                sin
              </button>
              <button type="button" onClick={() => appendSciValue('cos(')} className={sciFnBtn} title="جيب التمام (اختصار: c)">
                cos
              </button>
              <button type="button" onClick={() => appendSciValue('tan(')} className={sciFnBtn} title="الظل (اختصار: t)">
                tan
              </button>
              <button type="button" onClick={() => appendSciValue('log(')} className={sciFnBtn} title="اللوغاريتم العشري (اختصار: l)">
                log
              </button>
              <button type="button" onClick={() => appendSciValue('ln(')} className={sciFnBtn} title="اللوغاريتم الطبيعي (اختصار: n)">
                ln
              </button>
              <button type="button" onClick={() => appendSciValue('abs(')} className={sciFnBtn} title="القيمة المطلقة">
                |x|
              </button>

              {/* الصف 2: الأسس والجذور + التحكم والعمليات */}
              <button type="button" onClick={() => appendSciPower('2')} className={sciFnBtn} title="التربيع">
                x²
              </button>
              <button type="button" onClick={() => appendSciValue('√(')} className={sciFnBtn} title="الجذر التربيعي (اختصار: r)">
                √x
              </button>
              <button
                type="button"
                onClick={onSciClear}
                className="h-11 sm:h-12 rounded-xl bg-red-50 hover:bg-red-100 active:scale-95 border border-red-200 text-red-800 font-black text-xs sm:text-sm transition-transform cursor-pointer select-none"
                title="مسح الكل (Esc)"
              >
                AC
              </button>
              <button
                type="button"
                onClick={onSciBackspace}
                className={sciCtrlBtn}
                aria-label="حذف آخر رمز"
                title="حذف (Backspace)"
              >
                <Delete className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => appendSciOperator('%')} className={sciCtrlBtn} aria-label="النسبة المئوية">
                %
              </button>
              <button type="button" onClick={() => appendSciOperator('÷')} className={sciOpBtn} aria-label="قسمة">
                ÷
              </button>

              {/* الصف 3 */}
              <button type="button" onClick={() => appendSciPower('3')} className={sciFnBtn} title="التكعيب">
                x³
              </button>
              <button type="button" onClick={() => appendSciValue('∛(')} className={sciFnBtn} title="الجذر التكعيبي">
                ∛x
              </button>
              <button type="button" onClick={() => appendSciValue('7')} className={sciNumBtn}>
                7
              </button>
              <button type="button" onClick={() => appendSciValue('8')} className={sciNumBtn}>
                8
              </button>
              <button type="button" onClick={() => appendSciValue('9')} className={sciNumBtn}>
                9
              </button>
              <button type="button" onClick={() => appendSciOperator('×')} className={sciOpBtn} aria-label="ضرب">
                ×
              </button>

              {/* الصف 4 */}
              <button type="button" onClick={() => appendSciOperator('^')} className={sciFnBtn} title="القوة العامة (x^y)">
                x^y
              </button>
              <button type="button" onClick={applySciReciprocal} className={sciFnBtn} title="المقلوب (1/x)">
                1/x
              </button>
              <button type="button" onClick={() => appendSciValue('4')} className={sciNumBtn}>
                4
              </button>
              <button type="button" onClick={() => appendSciValue('5')} className={sciNumBtn}>
                5
              </button>
              <button type="button" onClick={() => appendSciValue('6')} className={sciNumBtn}>
                6
              </button>
              <button type="button" onClick={() => appendSciOperator('-')} className={sciOpBtn} aria-label="طرح">
                −
              </button>

              {/* الصف 5 */}
              <button type="button" onClick={() => appendSciValue('(')} className={sciFnBtn} aria-label="فتح قوس">
                (
              </button>
              <button type="button" onClick={() => appendSciValue(')')} className={sciFnBtn} aria-label="إغلاق قوس">
                )
              </button>
              <button type="button" onClick={() => appendSciValue('1')} className={sciNumBtn}>
                1
              </button>
              <button type="button" onClick={() => appendSciValue('2')} className={sciNumBtn}>
                2
              </button>
              <button type="button" onClick={() => appendSciValue('3')} className={sciNumBtn}>
                3
              </button>
              <button type="button" onClick={() => appendSciOperator('+')} className={sciOpBtn} aria-label="جمع">
                +
              </button>

              {/* الصف 6 */}
              <button type="button" onClick={() => appendSciValue('π')} className={sciFnBtn} title="الثابت باي π (اختصار: p)">
                π
              </button>
              <button type="button" onClick={() => appendSciValue('e')} className={sciFnBtn} title="ثابت أويلر e (اختصار: e)">
                e
              </button>
              <button type="button" onClick={applySciToggleSign} className={sciCtrlBtn} aria-label="تبديل الإشارة">
                +/−
              </button>
              <button type="button" onClick={() => appendSciValue('0')} className={sciNumBtn}>
                0
              </button>
              <button type="button" onClick={appendSciDecimal} className={sciNumBtn} aria-label="الفاصلة العشرية">
                .
              </button>
              <button
                type="button"
                onClick={evaluateSci}
                className="h-11 sm:h-12 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-black text-lg shadow-sm transition-transform cursor-pointer select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                aria-label="النتيجة"
                title="حساب النتيجة (Enter)"
              >
                =
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2" dir="ltr">
              {/* الصف 1 */}
              <button
                type="button"
                onClick={onStdClear}
                className="h-12 sm:h-13 rounded-2xl bg-red-50 hover:bg-red-100 active:scale-95 border border-red-200 text-red-800 font-black text-sm sm:text-base transition-transform cursor-pointer select-none"
                title="مسح الكل (Esc)"
              >
                AC
              </button>
              <button
                type="button"
                onClick={onStdBackspace}
                className={stdControlBtn}
                aria-label="حذف آخر رقم"
                title="حذف آخر رقم (Backspace)"
              >
                <Delete className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onStdPercent}
                className={stdControlBtn}
                aria-label="النسبة المئوية"
              >
                %
              </button>
              <button
                type="button"
                onClick={() => onStdOperator('÷')}
                className={stdOperatorBtn('÷')}
                aria-label="قسمة"
              >
                ÷
              </button>

              {/* الصف 2 */}
              <button type="button" onClick={() => onStdDigit('7')} className={stdNumBtn}>
                7
              </button>
              <button type="button" onClick={() => onStdDigit('8')} className={stdNumBtn}>
                8
              </button>
              <button type="button" onClick={() => onStdDigit('9')} className={stdNumBtn}>
                9
              </button>
              <button
                type="button"
                onClick={() => onStdOperator('×')}
                className={stdOperatorBtn('×')}
                aria-label="ضرب"
              >
                ×
              </button>

              {/* الصف 3 */}
              <button type="button" onClick={() => onStdDigit('4')} className={stdNumBtn}>
                4
              </button>
              <button type="button" onClick={() => onStdDigit('5')} className={stdNumBtn}>
                5
              </button>
              <button type="button" onClick={() => onStdDigit('6')} className={stdNumBtn}>
                6
              </button>
              <button
                type="button"
                onClick={() => onStdOperator('-')}
                className={stdOperatorBtn('-')}
                aria-label="طرح"
              >
                −
              </button>

              {/* الصف 4 */}
              <button type="button" onClick={() => onStdDigit('1')} className={stdNumBtn}>
                1
              </button>
              <button type="button" onClick={() => onStdDigit('2')} className={stdNumBtn}>
                2
              </button>
              <button type="button" onClick={() => onStdDigit('3')} className={stdNumBtn}>
                3
              </button>
              <button
                type="button"
                onClick={() => onStdOperator('+')}
                className={stdOperatorBtn('+')}
                aria-label="جمع"
              >
                +
              </button>

              {/* الصف 5 */}
              <button
                type="button"
                onClick={onStdToggleSign}
                className={stdControlBtn}
                aria-label="تبديل الإشارة"
              >
                +/−
              </button>
              <button type="button" onClick={() => onStdDigit('0')} className={stdNumBtn}>
                0
              </button>
              <button
                type="button"
                onClick={onStdDecimal}
                className={stdNumBtn}
                aria-label="الفاصلة العشرية"
              >
                .
              </button>
              <button
                type="button"
                onClick={onStdEquals}
                className="h-12 sm:h-13 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-black text-xl shadow-sm transition-transform cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                aria-label="النتيجة"
                title="حساب النتيجة (Enter)"
              >
                =
              </button>
            </div>
          )}

          <div className="text-[11px] text-slate-500 text-center pt-0.5 leading-relaxed">
            {isScientific
              ? 'يدعم لوحة المفاتيح: الأرقام، العمليات (+ − * / ^ %)، الأقواس، s/c/t/l/n/r/p/e، Enter، Backspace، وEsc'
              : 'يدعم لوحة المفاتيح: الأرقام، العمليات (+ − * / %)، Enter للنتيجة، Backspace للحذف، وEsc للمسح'}
          </div>
        </div>
      </div>
    </div>
  );
};
