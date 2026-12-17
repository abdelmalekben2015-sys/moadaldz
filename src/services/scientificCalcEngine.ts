/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * محرك تقييم التعابير الرياضية للوضع العلمي (Tokenizer + Recursive Descent Parser)
 * بدون أي استخدام لـ eval أو Function، مع معالجة دقيقة للمجال الرياضي والزوايا (DEG / RAD)
 */

export type AngleUnit = 'DEG' | 'RAD';

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' | '%' }
  | { type: 'lparen' }
  | { type: 'rparen' };

const FUNC_NAMES = new Set(['sin', 'cos', 'tan', 'sqrt', 'cbrt', 'log', 'ln', 'abs']);

export class CalcEvalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalcEvalError';
  }
}

export function formatSciNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new CalcEvalError('النتيجة خارج النطاق العددي المسموح');
  }
  const cleanZero = Math.abs(value) < 1e-12 ? 0 : value;
  const rounded = Number(cleanZero.toPrecision(12));
  const finalVal = Object.is(rounded, -0) ? 0 : rounded;
  const str = String(finalVal);
  if (str.length <= 16) return str;
  return finalVal.toExponential(6);
}

function normalizeExpressionText(raw: string): string {
  return raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/∛/g, 'cbrt')
    .replace(/,/g, '.')
    .trim();
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // أرقام (تشمل الصيغة العلمية مثل 1.5e-7 عند وجود رقم قبلها وبعدها)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') dotCount++;
        if (dotCount > 1) {
          throw new CalcEvalError('صيغة رقمية غير صحيحة (نقطة عشرية مكررة)');
        }
        numStr += expr[i];
        i++;
      }
      if (numStr === '.') {
        throw new CalcEvalError('صيغة رقمية غير صحيحة');
      }

      // دعم الأس العلمي في الأرقام الناتجة مثل 1.2e+20 أو 1.2e-5
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        const next1 = expr[i + 1];
        const next2 = expr[i + 2];
        const isSignedExp = (next1 === '+' || next1 === '-') && next2 !== undefined && /[0-9]/.test(next2);
        const isPlainExp = next1 !== undefined && /[0-9]/.test(next1);
        if (isSignedExp || isPlainExp) {
          numStr += expr[i++];
          if (expr[i] === '+' || expr[i] === '-') {
            numStr += expr[i++];
          }
          while (i < expr.length && /[0-9]/.test(expr[i])) {
            numStr += expr[i++];
          }
        }
      }

      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) {
        throw new CalcEvalError('صيغة رقمية غير صحيحة');
      }
      tokens.push({ type: 'number', value: parsed });
      continue;
    }

    if (ch === 'π') {
      tokens.push({ type: 'ident', value: 'pi' });
      i++;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        ident += expr[i].toLowerCase();
        i++;
      }
      tokens.push({ type: 'ident', value: ident });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '%') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    throw new CalcEvalError('رمز غير معروف في التعبير الرياضي');
  }

  return tokens;
}

function endsWithValue(t: Token): boolean {
  if (t.type === 'number' || t.type === 'rparen') return true;
  if (t.type === 'op' && t.value === '%') return true;
  if (t.type === 'ident' && (t.value === 'pi' || t.value === 'e')) return true;
  return false;
}

function startsValue(t: Token): boolean {
  return (
    t.type === 'number' ||
    t.type === 'lparen' ||
    t.type === 'ident'
  );
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const curr = tokens[i];
    if (out.length > 0) {
      const prev = out[out.length - 1];
      if (endsWithValue(prev) && startsValue(curr)) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

function autoBalanceParentheses(tokens: Token[]): Token[] {
  let openCount = 0;
  for (const t of tokens) {
    if (t.type === 'lparen') openCount++;
    else if (t.type === 'rparen') {
      openCount--;
      if (openCount < 0) {
        throw new CalcEvalError('أقواس الإغلاق غير متطابقة');
      }
    }
  }
  const balanced = [...tokens];
  for (let i = 0; i < openCount; i++) {
    balanced.push({ type: 'rparen' });
  }
  return balanced;
}

class RecursiveExpressionParser {
  private pos = 0;

  constructor(private readonly tokens: Token[], private readonly angleUnit: AngleUnit) {}

  parse(): number {
    if (this.tokens.length === 0) {
      throw new CalcEvalError('أدخل تعبيراً رياضياً للحساب');
    }
    const result = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new CalcEvalError('صيغة رياضية غير صحيحة');
    }
    return result;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      const t = this.peek();
      if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = t.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (true) {
      const t = this.peek();
      if (t?.type === 'op' && (t.value === '*' || t.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        if (t.value === '/') {
          if (right === 0) {
            throw new CalcEvalError('لا يمكن القسمة على صفر');
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const t = this.peek();
    if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
      this.consume();
      const val = this.parseUnary();
      return t.value === '-' ? -val : val;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePostfix();
    const t = this.peek();
    if (t?.type === 'op' && t.value === '^') {
      this.consume();
      const exp = this.parseUnary();
      if (base === 0 && exp < 0) {
        throw new CalcEvalError('لا يمكن القسمة على صفر');
      }
      const powered = Math.pow(base, exp);
      if (Number.isNaN(powered)) {
        throw new CalcEvalError('العملية غير معرّفة في الأعداد الحقيقية');
      }
      if (!Number.isFinite(powered)) {
        throw new CalcEvalError('النتيجة خارج النطاق العددي المسموح');
      }
      return powered;
    }
    return base;
  }

  private parsePostfix(): number {
    let val = this.parsePrimary();
    while (true) {
      const t = this.peek();
      if (t?.type === 'op' && t.value === '%') {
        this.consume();
        val = val / 100;
      } else {
        break;
      }
    }
    return val;
  }

  private parsePrimary(): number {
    const t = this.peek();
    if (!t) {
      throw new CalcEvalError('صيغة رياضية غير مكتملة');
    }

    if (t.type === 'number') {
      this.consume();
      return t.value;
    }

    if (t.type === 'lparen') {
      this.consume();
      if (this.peek()?.type === 'rparen') {
        throw new CalcEvalError('الأقواس فارغة بدون قيمة');
      }
      const val = this.parseAddSub();
      const close = this.peek();
      if (close?.type !== 'rparen') {
        throw new CalcEvalError('أقواس غير متطابقة');
      }
      this.consume();
      return val;
    }

    if (t.type === 'ident') {
      this.consume();
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;

      if (FUNC_NAMES.has(t.value)) {
        const next = this.peek();
        let arg: number;
        if (next?.type === 'lparen') {
          this.consume();
          if (this.peek()?.type === 'rparen') {
            throw new CalcEvalError(`الدالة ${t.value} تحتاج إلى قيمة داخل القوسين`);
          }
          arg = this.parseAddSub();
          if (this.peek()?.type !== 'rparen') {
            throw new CalcEvalError('أقواس غير متطابقة');
          }
          this.consume();
        } else {
          // دعم صيغة مختصرة مثل √9 أو sin30 بدون أقواس عند اللزوم
          arg = this.parseUnary();
        }
        return this.applyFunction(t.value, arg);
      }

      throw new CalcEvalError(`الدالة أو الرمز "${t.value}" غير مدعوم`);
    }

    throw new CalcEvalError('صيغة رياضية غير صحيحة');
  }

  private applyFunction(fn: string, arg: number): number {
    const toRad = (x: number) => (this.angleUnit === 'DEG' ? (x * Math.PI) / 180 : x);

    switch (fn) {
      case 'sin': {
        const rad = toRad(arg);
        const val = Math.sin(rad);
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'cos': {
        const rad = toRad(arg);
        const val = Math.cos(rad);
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'tan': {
        const rad = toRad(arg);
        const cosVal = Math.cos(rad);
        if (Math.abs(cosVal) < 1e-12) {
          throw new CalcEvalError('القيمة خارج مجال الدالة tan (غير معرّف)');
        }
        const val = Math.tan(rad);
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'sqrt': {
        if (arg < 0) {
          throw new CalcEvalError('لا يمكن حساب الجذر التربيعي لعدد سالب');
        }
        return Math.sqrt(arg);
      }
      case 'cbrt': {
        return Math.cbrt(arg);
      }
      case 'log': {
        if (arg <= 0) {
          throw new CalcEvalError('اللوغاريتم غير معرّف للأعداد السالبة أو الصفر');
        }
        return Math.log10(arg);
      }
      case 'ln': {
        if (arg <= 0) {
          throw new CalcEvalError('اللوغاريتم الطبيعي غير معرّف للأعداد السالبة أو الصفر');
        }
        return Math.log(arg);
      }
      case 'abs': {
        return Math.abs(arg);
      }
      default:
        throw new CalcEvalError('دالة غير معروفة');
    }
  }
}

export function evaluateScientificExpression(
  rawExpr: string,
  angleUnit: AngleUnit
): { ok: true; value: number; formatted: string } | { ok: false; error: string } {
  try {
    const normalized = normalizeExpressionText(rawExpr);
    if (!normalized) {
      return { ok: true, value: 0, formatted: '0' };
    }
    const rawTokens = tokenize(normalized);
    const withMul = insertImplicitMultiplication(rawTokens);
    const balanced = autoBalanceParentheses(withMul);
    const parser = new RecursiveExpressionParser(balanced, angleUnit);
    const value = parser.parse();
    const formatted = formatSciNumber(value);
    return { ok: true, value, formatted };
  } catch (err) {
    if (err instanceof CalcEvalError) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: 'صيغة رياضية غير صحيحة' };
  }
}
