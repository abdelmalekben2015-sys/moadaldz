/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * خدمة مصادقة المشرف المحلية (Client-Side) المتوافقة مع الاستضافات الثابتة مثل GitHub Pages وCloudflare Pages
 * بدون أي طلبات fetch لمسارات /api/، مع حفظ بصمة مشفرة (Salted SHA-256) في localStorage وجلسة في الذاكرة فقط
 */

export interface AdminStatusResponse {
  requiresInitialSetup: boolean;
  configuredViaEnv: boolean;
  authenticated: boolean;
}

interface StoredLocalAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

const ADMIN_CRED_STORAGE_KEY = 'moadel_dz_admin_cred_v1';
const SESSION_TTL_MS = 1000 * 60 * 60 * 4; // 4 ساعات

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSaltHex(length = 16): string {
  const arr = new Uint8Array(length);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(arr);
}

// دالة تجزئة آمنة باستخدام Web Crypto SHA-256 مع بديل احتياطي عند غياب crypto.subtle
async function hashWithSalt(passcode: string, salt: string): Promise<string> {
  const input = `${salt}:${passcode}`;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return bytesToHex(new Uint8Array(digest));
  }
  // بديل متوافق مع البيئات غير المشفرة (HTTP محلي قديم)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((h1 >>> 0) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

class AdminAuthService {
  // تبقى الجلسة النشطة في الذاكرة فقط أثناء التصفح
  private sessionToken: string | null = null;
  private expiresAt: number | null = null;
  private failedAttempts = 0;
  private lockUntil = 0;

  private readStoredCredential(): StoredLocalAdminCredential | null {
    try {
      const raw = localStorage.getItem(ADMIN_CRED_STORAGE_KEY);
      if (!raw || raw.trim().startsWith('<')) return null;
      const parsed = JSON.parse(raw) as Partial<StoredLocalAdminCredential>;
      if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        return {
          salt: parsed.salt,
          hash: parsed.hash,
          createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private writeStoredCredential(cred: StoredLocalAdminCredential): void {
    try {
      localStorage.setItem(ADMIN_CRED_STORAGE_KEY, JSON.stringify(cred));
    } catch {
      throw new Error('تعذر حفظ بيانات المشرف في المتصفح (تحقق من صلاحيات التخزين المحلي).');
    }
  }

  getToken(): string | null {
    if (this.sessionToken && this.expiresAt && Date.now() > this.expiresAt) {
      this.sessionToken = null;
      this.expiresAt = null;
    }
    return this.sessionToken;
  }

  isAuthenticatedLocally(): boolean {
    return Boolean(this.getToken());
  }

  async getStatus(): Promise<AdminStatusResponse> {
    const stored = this.readStoredCredential();
    return {
      requiresInitialSetup: !stored,
      configuredViaEnv: false,
      authenticated: this.isAuthenticatedLocally(),
    };
  }

  async setupInitialPassword(passcode: string): Promise<void> {
    const clean = passcode.trim();
    if (clean.length < 6) {
      throw new Error('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
    }
    if (this.readStoredCredential()) {
      throw new Error('تم إعداد كلمة مرور المشرف مسبقاً في هذا المتصفح.');
    }

    const salt = generateSaltHex(16);
    const hash = await hashWithSalt(clean, salt);
    this.writeStoredCredential({
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });

    this.sessionToken = generateSaltHex(24);
    this.expiresAt = Date.now() + SESSION_TTL_MS;
    this.failedAttempts = 0;
  }

  async login(passcode: string): Promise<void> {
    if (Date.now() < this.lockUntil) {
      throw new Error('تم تجاوز عدد المحاولات المسموح. يرجى الانتظار 30 ثانية ثم إعادة المحاولة.');
    }

    const stored = this.readStoredCredential();
    if (!stored) {
      throw new Error('يرجى إعداد كلمة مرور المشرف أولاً.');
    }

    const candidateHash = await hashWithSalt(passcode.trim(), stored.salt);
    if (!timingSafeEqualStr(candidateHash, stored.hash)) {
      this.failedAttempts += 1;
      if (this.failedAttempts >= 5) {
        this.lockUntil = Date.now() + 30_000;
        this.failedAttempts = 0;
      }
      throw new Error('كلمة المرور غير صحيحة.');
    }

    this.failedAttempts = 0;
    this.lockUntil = 0;
    this.sessionToken = generateSaltHex(24);
    this.expiresAt = Date.now() + SESSION_TTL_MS;
  }

  async changePassword(newPasscode: string): Promise<void> {
    if (!this.isAuthenticatedLocally()) {
      throw new Error('يجب تفعيل وضع المشرف أولاً لتغيير كلمة المرور.');
    }
    const clean = newPasscode.trim();
    if (clean.length < 6) {
      throw new Error('يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.');
    }

    const salt = generateSaltHex(16);
    const hash = await hashWithSalt(clean, salt);
    this.writeStoredCredential({
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });
  }

  async verifySession(): Promise<boolean> {
    return this.isAuthenticatedLocally();
  }

  async logout(): Promise<void> {
    this.sessionToken = null;
    this.expiresAt = null;
  }
}

export const adminAuthService = new AdminAuthService();
