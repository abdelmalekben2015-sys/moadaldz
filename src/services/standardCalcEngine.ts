/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * محرك الآلة الحاسبة العادية (Pure State Machine)
 * يدعم العمليات الأربع، النسبة المئوية، تبديل الإشارة، الفاصلة العشرية، والحماية من القسمة على صفر
 */

export type CalcOperator = '+' | '-' | '×' | '÷';

export interface StandardCalcState {
  display: string;
  expression: string;
  accumulator: number | null;
  pendingOperator: CalcOperator | null;
  waitingForNextOperand: boolean;
  justEvaluated: boolean;
  error: string | null;
}

export const INITIAL_CALC_STATE: StandardCalcState = {
  display: '0',
  expression: '',
  accumulator: null,
  pendingOperator: null,
  waitingForNextOperand: false,
  justEvaluated: false,
  error: null,
};

const MAX_DIGITS = 15;

export function formatCalcNumber(value: number): string {
  if (!Number.isFinite(value)) return 'خطأ رياضي';
  // التخلص من أخطاء الفاصلة العائمة مثل 0.1 + 0.2 = 0.30000000000000004
  const normalized = Object.is(value, -0) ? 0 : Number(value.toPrecision(12));
  const str = String(normalized);
  if (str.length <= MAX_DIGITS + 2) return str;
  return normalized.toExponential(6);
}

function executeBinaryOp(
  left: number,
  op: CalcOperator,
  right: number
): { ok: true; value: number } | { ok: false; error: string } {
  switch (op) {
    case '+':
      return { ok: true, value: left + right };
    case '-':
      return { ok: true, value: left - right };
    case '×':
      return { ok: true, value: left * right };
    case '÷':
      if (right === 0) {
        return { ok: false, error: 'لا يمكن القسمة على صفر' };
      }
      return { ok: true, value: left / right };
  }
}

export function inputDigit(state: StandardCalcState, digit: string): StandardCalcState {
  if (!/^[0-9]$/.test(digit)) return state;

  if (state.error) {
    return {
      ...INITIAL_CALC_STATE,
      display: digit,
    };
  }

  if (state.justEvaluated) {
    return {
      ...INITIAL_CALC_STATE,
      display: digit,
    };
  }

  if (state.waitingForNextOperand) {
    return {
      ...state,
      display: digit,
      waitingForNextOperand: false,
    };
  }

  if (state.display.replace('-', '').replace('.', '').length >= MAX_DIGITS) {
    return state;
  }

  return {
    ...state,
    display: state.display === '0' ? digit : state.display + digit,
  };
}

export function inputDecimal(state: StandardCalcState): StandardCalcState {
  if (state.error || state.justEvaluated) {
    return {
      ...INITIAL_CALC_STATE,
      display: '0.',
    };
  }

  if (state.waitingForNextOperand) {
    return {
      ...state,
      display: '0.',
      waitingForNextOperand: false,
    };
  }

  if (state.display.includes('.')) {
    return state;
  }

  return {
    ...state,
    display: state.display + '.',
  };
}

export function toggleSign(state: StandardCalcState): StandardCalcState {
  if (state.error) return INITIAL_CALC_STATE;

  const num = parseFloat(state.display);
  if (Number.isNaN(num) || num === 0) return state;

  const nextDisplay = state.display.startsWith('-')
    ? state.display.slice(1)
    : `-${state.display}`;

  return {
    ...state,
    display: nextDisplay,
    justEvaluated: false,
  };
}

export function applyPercent(state: StandardCalcState): StandardCalcState {
  if (state.error) return INITIAL_CALC_STATE;

  const current = parseFloat(state.display);
  if (Number.isNaN(current)) return state;

  let pctValue: number;
  if (
    state.accumulator !== null &&
    (state.pendingOperator === '+' || state.pendingOperator === '-')
  ) {
    pctValue = (state.accumulator * current) / 100;
  } else {
    pctValue = current / 100;
  }

  const formatted = formatCalcNumber(pctValue);
  return {
    ...state,
    display: formatted,
    waitingForNextOperand: false,
    justEvaluated: state.accumulator === null,
  };
}

export function applyBackspace(state: StandardCalcState): StandardCalcState {
  if (state.error) return INITIAL_CALC_STATE;
  if (state.justEvaluated) {
    return {
      ...state,
      expression: '',
      justEvaluated: false,
    };
  }
  if (state.waitingForNextOperand) return state;

  if (
    state.display.length <= 1 ||
    (state.display.length === 2 && state.display.startsWith('-'))
  ) {
    return {
      ...state,
      display: '0',
    };
  }

  return {
    ...state,
    display: state.display.slice(0, -1),
  };
}

export function clearAll(): StandardCalcState {
  return { ...INITIAL_CALC_STATE };
}

export function chooseOperator(
  state: StandardCalcState,
  nextOp: CalcOperator
): StandardCalcState {
  if (state.error) {
    return INITIAL_CALC_STATE;
  }

  const current = parseFloat(state.display);
  if (Number.isNaN(current)) return state;

  if (state.pendingOperator && state.waitingForNextOperand && !state.justEvaluated) {
    return {
      ...state,
      pendingOperator: nextOp,
      expression: `${formatCalcNumber(state.accumulator ?? current)} ${nextOp}`,
    };
  }

  if (state.accumulator === null || state.justEvaluated) {
    return {
      ...state,
      accumulator: current,
      pendingOperator: nextOp,
      expression: `${formatCalcNumber(current)} ${nextOp}`,
      waitingForNextOperand: true,
      justEvaluated: false,
    };
  }

  if (state.pendingOperator) {
    const res = executeBinaryOp(state.accumulator, state.pendingOperator, current);
    if (!res.ok) {
      return {
        ...INITIAL_CALC_STATE,
        display: '0',
        expression: `${formatCalcNumber(state.accumulator)} ${state.pendingOperator} ${formatCalcNumber(current)}`,
        error: res.error,
      };
    }
    const formatted = formatCalcNumber(res.value);
    return {
      ...state,
      display: formatted,
      accumulator: res.value,
      pendingOperator: nextOp,
      expression: `${formatted} ${nextOp}`,
      waitingForNextOperand: true,
      justEvaluated: false,
    };
  }

  return {
    ...state,
    accumulator: current,
    pendingOperator: nextOp,
    expression: `${formatCalcNumber(current)} ${nextOp}`,
    waitingForNextOperand: true,
    justEvaluated: false,
  };
}

export function evaluateResult(state: StandardCalcState): StandardCalcState {
  if (state.error) return state;

  if (state.accumulator === null || state.pendingOperator === null) {
    const val = parseFloat(state.display);
    if (Number.isNaN(val)) return state;
    const formatted = formatCalcNumber(val);
    return {
      ...state,
      display: formatted,
      expression: `${formatted} =`,
      justEvaluated: true,
    };
  }

  const right = parseFloat(state.display);
  if (Number.isNaN(right)) return state;

  const res = executeBinaryOp(state.accumulator, state.pendingOperator, right);
  const fullExpr = `${formatCalcNumber(state.accumulator)} ${state.pendingOperator} ${formatCalcNumber(right)} =`;

  if (!res.ok) {
    return {
      ...INITIAL_CALC_STATE,
      display: '0',
      expression: fullExpr,
      error: res.error,
    };
  }

  return {
    display: formatCalcNumber(res.value),
    expression: fullExpr,
    accumulator: null,
    pendingOperator: null,
    waitingForNextOperand: false,
    justEvaluated: true,
    error: null,
  };
}
