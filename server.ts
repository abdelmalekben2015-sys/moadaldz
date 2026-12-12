/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * خادم Express للمنصة مع مسارات مصادقة المشرف الآمنة وميدلوير Vite في بيئة التطوير
 */

import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// سر التوقيع لجلسات المشرف (في الذاكرة عند غياب متغير البيئة)
const SESSION_SIGNING_KEY =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const ADMIN_CRED_FILE = path.resolve(__dirname, '.moadal_admin_claim.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 4; // 4 ساعات

interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

const activeSessions = new Map<string, { expiresAt: number }>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getConfiguredEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function readClaimedCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_CRED_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_CRED_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeClaimedCredentialAtomically(passcode: string): boolean {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  const payload: StoredAdminCredential = {
    salt,
    hash: derived,
    claimedAt: new Date().toISOString(),
  };

  try {
    // العلم wx يضمن عدم الكتابة فوق ملف موجود (ذرية عملية الإعداد الأولي)
    fs.writeFileSync(ADMIN_CRED_FILE, JSON.stringify(payload, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
      flag: 'wx',
    });
    return true;
  } catch {
    return false;
  }
}

function timingSafeMatchString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  const maxLen = Math.max(bufA.length, bufB.length, 1);
  const paddedA = Buffer.alloc(maxLen);
  const paddedB = Buffer.alloc(maxLen);
  bufA.copy(paddedA);
  bufB.copy(paddedB);
  return crypto.timingSafeEqual(paddedA, paddedB) && bufA.length === bufB.length;
}

function verifyPasscode(candidate: string): boolean {
  const envPass = getConfiguredEnvPasscode();
  if (envPass.length > 0) {
    return timingSafeMatchString(candidate, envPass);
  }

  const claimed = readClaimedCredential();
  if (!claimed) return false;

  const candidateHash = crypto.scryptSync(candidate, claimed.salt, 64);
  const storedHash = Buffer.from(claimed.hash, 'hex');
  if (candidateHash.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(candidateHash, storedHash);
}

function issueAdminToken(): { token: string; expiresAt: number } {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(`${sessionId}.${expiresAt}`)
    .digest('hex');
  const token = `${sessionId}.${expiresAt}.${sig}`;
  activeSessions.set(token, { expiresAt });
  return { token, expiresAt };
}

function verifyBearerToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  const session = activeSessions.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [sessionId, expStr, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(`${sessionId}.${expStr}`)
    .digest('hex');
  return timingSafeMatchString(sig, expectedSig);
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const existing = loginAttempts.get(clientKey);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (existing.count >= 8) {
    return false;
  }
  existing.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '128kb' }));

  // التحقق من حالة إعداد كلمة مرور المشرف وصلاحية الجلسة الحالية
  app.get('/api/admin/status', (req, res) => {
    const envConfigured = getConfiguredEnvPasscode().length > 0;
    const isClaimed = Boolean(readClaimedCredential());
    const authenticated = verifyBearerToken(req.headers.authorization);

    res.json({
      requiresInitialSetup: !envConfigured && !isClaimed,
      configuredViaEnv: envConfigured,
      authenticated,
    });
  });

  // الإعداد الأولي لمرة واحدة لكلمة مرور المشرف في حال عدم ضبط ADMIN_PASSCODE في البيئة
  app.post('/api/admin/setup', (req, res) => {
    if (getConfiguredEnvPasscode().length > 0 || readClaimedCredential()) {
      res.status(403).json({ error: 'تم إعداد كلمة مرور المشرف مسبقاً.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.' });
      return;
    }

    const saved = writeClaimedCredentialAtomically(passcode);
    if (!saved) {
      res.status(409).json({ error: 'تعذر إتمام الإعداد الأولي؛ تم تعيين كلمة مرور بالفعل.' });
      return;
    }

    const session = issueAdminToken();
    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // تسجيل دخول المشرف بكلمة المرور السرية
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'محاولات متكررة كثيرة. يرجى الانتظار دقيقة ثم إعادة المحاولة.' });
      return;
    }

    const envConfigured = getConfiguredEnvPasscode().length > 0;
    const isClaimed = Boolean(readClaimedCredential());
    if (!envConfigured && !isClaimed) {
      res.status(409).json({ error: 'يرجى تعيين كلمة مرور المشرف أولاً.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyPasscode(passcode)) {
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const session = issueAdminToken();
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // التحقق من صلاحية الرمز قبل تنفيذ إجراءات المشرف (اعتماد / حذف)
  app.post('/api/admin/verify', (req, res) => {
    if (!verifyBearerToken(req.headers.authorization)) {
      res.status(401).json({ authenticated: false, error: 'انتهت صلاحية جلسة المشرف أو الرمز غير صالح.' });
      return;
    }
    res.json({ authenticated: true });
  });

  // تسجيل الخروج وإلغاء الرمز من الذاكرة
  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      activeSessions.delete(token);
    }
    res.json({ ok: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
