/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * خدمة مصادقة المشرف — تحفظ الرمز في الذاكرة فقط وتتحقق عبر الخادم
 */

export interface AdminStatusResponse {
  requiresInitialSetup: boolean;
  configuredViaEnv: boolean;
  authenticated: boolean;
}

class AdminAuthService {
  // يُحفظ رمز الجلسة في الذاكرة فقط (وليس في localStorage أو sessionStorage)
  private bearerToken: string | null = null;
  private expiresAt: number | null = null;

  getToken(): string | null {
    if (this.bearerToken && this.expiresAt && Date.now() > this.expiresAt) {
      this.bearerToken = null;
      this.expiresAt = null;
    }
    return this.bearerToken;
  }

  isAuthenticatedLocally(): boolean {
    return Boolean(this.getToken());
  }

  private getAuthHeaders(): HeadersInit {
    const token = this.getToken();
    return token
      ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      : { 'Content-Type': 'application/json' };
  }

  async getStatus(): Promise<AdminStatusResponse> {
    const res = await fetch('/api/admin/status', {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('تعذر الاتصال بخادم التحقق الإداري.');
    }
    const data = (await res.json()) as AdminStatusResponse;
    if (!data.authenticated && this.bearerToken) {
      this.bearerToken = null;
      this.expiresAt = null;
    }
    return data;
  }

  async setupInitialPassword(passcode: string): Promise<void> {
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json()) as { token?: string; expiresAt?: number; error?: string };
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'تعذر تعيين كلمة مرور المشرف.');
    }
    this.bearerToken = data.token;
    this.expiresAt = data.expiresAt ?? Date.now() + 1000 * 60 * 60 * 4;
  }

  async login(passcode: string): Promise<void> {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json()) as { token?: string; expiresAt?: number; error?: string };
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'فشل تسجيل دخول المشرف.');
    }
    this.bearerToken = data.token;
    this.expiresAt = data.expiresAt ?? Date.now() + 1000 * 60 * 60 * 4;
  }

  async verifySession(): Promise<boolean> {
    const token = this.getToken();
    if (!token) return false;
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });
      if (!res.ok) {
        this.bearerToken = null;
        this.expiresAt = null;
        return false;
      }
      const data = (await res.json()) as { authenticated?: boolean };
      if (!data.authenticated) {
        this.bearerToken = null;
        this.expiresAt = null;
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  async logout(): Promise<void> {
    const token = this.getToken();
    this.bearerToken = null;
    this.expiresAt = null;
    if (!token) return;
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // تجاهل أخطاء الشبكة عند إغلاق الجلسة
    }
  }
}

export const adminAuthService = new AdminAuthService();
