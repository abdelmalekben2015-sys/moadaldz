/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * طبقة مستودع الملفات التعليمية (Repository Pattern)
 * تعمل حالياً عبر التخزين المحلي localStorage مع التحقق من جلسة المشرف قبل الاعتماد أو الحذف
 */

import {
  CreateResourceInput,
  EducationalResource,
  ResourceAttachmentMeta,
  ResourceBankType,
  ResourceStatus,
} from '../types';
import { SEED_EDUCATIONAL_RESOURCES } from '../data/educationalResourcesData';
import { adminAuthService } from './adminAuthService';

export const RESOURCES_STORAGE_KEY = 'moadel_dz_educational_resources_v1';
const RESOURCES_INITIALIZED_KEY = 'moadel_dz_educational_resources_init_v1';
const MODERATION_SETTING_KEY = 'moadel_dz_requires_moderation_v1';

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_LOCAL_DATA_URL_BYTES = 1.5 * 1024 * 1024; // 1.5 MB لضمان عدم تجاوز حصة localStorage

export interface ResourceRepository {
  listResources(options?: {
    bankType?: ResourceBankType;
    includePending?: boolean;
  }): Promise<EducationalResource[]>;
  createResource(
    input: CreateResourceInput,
    onProgress?: (percent: number) => void
  ): Promise<EducationalResource>;
  incrementDownloads(id: string): Promise<void>;
  updateStatus(id: string, status: ResourceStatus): Promise<void>;
  deleteResource(id: string): Promise<void>;
  getModerationRequired(): boolean;
  setModerationRequired(required: boolean): Promise<void>;
}

export function validateUploadFile(file: File): {
  valid: boolean;
  fileKind?: 'pdf' | 'word' | 'image';
  error?: string;
} {
  const nameLower = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  let fileKind: 'pdf' | 'word' | 'image' | undefined;
  if (mime === 'application/pdf' || nameLower.endsWith('.pdf')) {
    fileKind = 'pdf';
  } else if (
    mime === 'application/msword' ||
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    nameLower.endsWith('.doc') ||
    nameLower.endsWith('.docx')
  ) {
    fileKind = 'word';
  } else if (
    mime.startsWith('image/') ||
    /\.(png|jpg|jpeg|webp)$/i.test(nameLower)
  ) {
    fileKind = 'image';
  }

  if (!fileKind) {
    return {
      valid: false,
      error: 'صيغة الملف غير مدعومة. الصيغ المسموح بها: PDF، Word (.doc / .docx)، أو الصور (PNG / JPG / WEBP).',
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (10 ميغابايت). يرجى ضغط الملف أو اختيار ملف أصغر.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'الملف المختار فارغ. يرجى التحقق من الملف وإعادة المحاولة.',
    };
  }

  return { valid: true, fileKind };
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} م.ب`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة الملف محلياً.'));
    reader.readAsDataURL(file);
  });
}

class LocalResourceRepository implements ResourceRepository {
  private readStore(): EducationalResource[] {
    try {
      const initialized = localStorage.getItem(RESOURCES_INITIALIZED_KEY) === '1';
      const raw = localStorage.getItem(RESOURCES_STORAGE_KEY);
      if (!raw || raw.trim().startsWith('<')) {
        if (!initialized) {
          localStorage.setItem(RESOURCES_INITIALIZED_KEY, '1');
          localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(SEED_EDUCATIONAL_RESOURCES));
          return SEED_EDUCATIONAL_RESOURCES;
        }
        return raw && raw.trim().startsWith('<') ? SEED_EDUCATIONAL_RESOURCES : [];
      }

      const parsed = JSON.parse(raw) as EducationalResource[];
      if (!Array.isArray(parsed)) {
        return SEED_EDUCATIONAL_RESOURCES;
      }

      // إضافة أي ملفات مرجعية جديدة مضافة في التحديثات فقط إذا لم تُسجل التهيئة للنسخة الحالية
      const existingIds = new Set(parsed.map((r) => r.id));
      const newPendingSeeds = SEED_EDUCATIONAL_RESOURCES.filter(
        (s) => s.id.includes('_pending_') && !existingIds.has(s.id) && !initialized
      );
      if (!initialized) {
        localStorage.setItem(RESOURCES_INITIALIZED_KEY, '1');
      }
      return newPendingSeeds.length > 0 ? [...newPendingSeeds, ...parsed] : parsed;
    } catch {
      return SEED_EDUCATIONAL_RESOURCES;
    }
  }

  private writeStore(items: EducationalResource[]): void {
    try {
      localStorage.setItem(RESOURCES_INITIALIZED_KEY, '1');
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(items));
    } catch {
      try {
        const trimmed = items.map((item, idx) =>
          idx > 6 && item.attachment.fileUrl?.startsWith('data:')
            ? { ...item, attachment: { ...item.attachment, fileUrl: undefined, isSessionOnlyUrl: true } }
            : item
        );
        localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(trimmed));
      } catch {
        // تجاهل بصمت دون تعطيل التطبيق
      }
    }
  }

  getModerationRequired(): boolean {
    try {
      return localStorage.getItem(MODERATION_SETTING_KEY) === '1';
    } catch {
      return false;
    }
  }

  async setModerationRequired(required: boolean): Promise<void> {
    const validAdmin = await adminAuthService.verifySession();
    if (!validAdmin) {
      throw new Error('غير مصرح: انتهت صلاحية جلسة المشرف.');
    }
    try {
      localStorage.setItem(MODERATION_SETTING_KEY, required ? '1' : '0');
    } catch {
      // تجاهل أخطاء التخزين
    }
  }

  async listResources(options?: {
    bankType?: ResourceBankType;
    includePending?: boolean;
  }): Promise<EducationalResource[]> {
    const all = this.readStore();
    return all
      .filter((item) => (options?.includePending ? true : item.status === 'published'))
      .filter((item) => (options?.bankType ? item.bankType === options.bankType : true))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createResource(
    input: CreateResourceInput,
    onProgress?: (percent: number) => void
  ): Promise<EducationalResource> {
    const check = validateUploadFile(input.file);
    if (!check.valid || !check.fileKind) {
      throw new Error(check.error || 'ملف غير صالح.');
    }

    onProgress?.(20);
    let fileUrl: string | undefined;
    let isSessionOnlyUrl = false;

    if (input.file.size <= MAX_LOCAL_DATA_URL_BYTES) {
      fileUrl = await readFileAsDataUrl(input.file);
    } else {
      fileUrl = URL.createObjectURL(input.file);
      isSessionOnlyUrl = true;
    }

    onProgress?.(65);
    await new Promise((resolve) => setTimeout(resolve, 220));
    onProgress?.(92);

    const attachment: ResourceAttachmentMeta = {
      fileName: input.file.name,
      mimeType: input.file.type || 'application/octet-stream',
      sizeBytes: input.file.size,
      fileKind: check.fileKind,
      fileUrl,
      isSessionOnlyUrl,
    };

    const requiresModeration = this.getModerationRequired();

    const newItem: EducationalResource = {
      id: 'res_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title: input.title.trim(),
      notes: input.notes?.trim() || undefined,
      contributorName: input.contributorName.trim(),
      bankType: input.bankType,
      contentType: input.contentType,
      hasSolution: input.hasSolution,
      cycle: input.cycle,
      levelLabel: input.levelLabel,
      branchOrSpecialty: input.branchOrSpecialty?.trim() || undefined,
      subjectOrModule: input.subjectOrModule.trim(),
      periodLabel: input.periodLabel,
      attachment,
      status: requiresModeration ? 'pending_review' : 'published',
      storageProvider: 'local',
      createdAt: new Date().toISOString(),
      downloadsCount: 0,
    };

    const current = this.readStore();
    this.writeStore([newItem, ...current]);
    onProgress?.(100);

    return newItem;
  }

  async incrementDownloads(id: string): Promise<void> {
    const current = this.readStore();
    const updated = current.map((item) =>
      item.id === id ? { ...item, downloadsCount: item.downloadsCount + 1 } : item
    );
    this.writeStore(updated);
  }

  async updateStatus(id: string, status: ResourceStatus): Promise<void> {
    const validAdmin = await adminAuthService.verifySession();
    if (!validAdmin) {
      throw new Error('انتهت صلاحية جلسة المشرف. يرجى تسجيل الدخول مجدداً.');
    }
    const current = this.readStore();
    const updated = current.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    this.writeStore(updated);
  }

  async deleteResource(id: string): Promise<void> {
    const validAdmin = await adminAuthService.verifySession();
    if (!validAdmin) {
      throw new Error('انتهت صلاحية جلسة المشرف. يرجى تسجيل الدخول مجدداً.');
    }
    const current = this.readStore();
    this.writeStore(current.filter((item) => item.id !== id));
  }
}

export const resourcesRepository: ResourceRepository = new LocalResourceRepository();
