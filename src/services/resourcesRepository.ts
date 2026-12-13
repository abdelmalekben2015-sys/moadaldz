/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * مستودع الملفات التعليمية (Repository Pattern)
 * يقرأ الملفات الحقيقية من الكتالوج الثابت (src/data/staticFiles.ts -> public/files/)
 * ويدمج معها المساهمات المحلية المرفوعة حديثاً عبر المتصفح مع صلاحيات المشرف
 */

import {
  CreateResourceInput,
  EducationCycle,
  EducationalResource,
  ResourceAttachmentMeta,
  ResourceBankType,
  ResourceContentType,
  ResourceStatus,
  StaticEducationalFile,
} from '../types';
import { STATIC_FILES } from '../data/staticFiles';
import { adminAuthService } from './adminAuthService';

const LEGACY_RESOURCES_KEY = 'moadel_dz_educational_resources_v1';
const LEGACY_INIT_KEY = 'moadel_dz_educational_resources_init_v1';
export const RESOURCES_STORAGE_KEY = 'moadel_dz_user_contributions_v2';
const STATIC_OVERRIDES_KEY = 'moadel_dz_static_overrides_v1';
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
  updateStatus(id: string, status: ResourceStatus): Promise<void>;
  deleteResource(id: string): Promise<void>;
  getModerationRequired(): boolean;
  setModerationRequired(required: boolean): Promise<void>;
}

interface StaticOverrideMap {
  [id: string]: {
    deleted?: boolean;
    status?: ResourceStatus;
  };
}

function mapArabicLevelToCycle(level: StaticEducationalFile['level']): EducationCycle {
  switch (level) {
    case 'ابتدائي':
      return 'primary';
    case 'متوسط':
      return 'middle';
    case 'ثانوي':
      return 'secondary';
    case 'جامعي':
      return 'university';
  }
}

function mapArabicTypeToContentType(type: StaticEducationalFile['type']): ResourceContentType {
  switch (type) {
    case 'فرض':
      return 'test';
    case 'اختبار':
      return 'exam';
    case 'درس':
      return 'lesson';
    case 'ملخص':
      return 'summary';
  }
}

function inferFileKindFromUrl(url: string): 'pdf' | 'word' | 'image' {
  const lower = url.toLowerCase();
  if (lower.endsWith('.doc') || lower.endsWith('.docx')) return 'word';
  if (/\.(png|jpg|jpeg|webp)$/i.test(lower)) return 'image';
  return 'pdf';
}

function mapStaticFileToResource(
  item: StaticEducationalFile,
  index: number,
  overrideStatus?: ResourceStatus
): EducationalResource {
  const fileName = item.fileUrl.split('/').pop() || `${item.id}.pdf`;
  const fileKind = inferFileKindFromUrl(item.fileUrl);

  return {
    id: item.id,
    title: item.title,
    contributorName: item.contributor,
    bankType: item.bank,
    contentType: mapArabicTypeToContentType(item.type),
    hasSolution: item.hasSolution,
    cycle: mapArabicLevelToCycle(item.level),
    levelLabel: item.grade,
    subjectOrModule: item.subject,
    attachment: {
      fileName,
      mimeType: fileKind === 'pdf' ? 'application/pdf' : 'application/octet-stream',
      fileKind,
      fileUrl: item.fileUrl,
    },
    status: overrideStatus || 'published',
    storageProvider: 'static',
    createdAt: new Date(Date.UTC(2026, 11, 1) - index * 1000).toISOString(),
  };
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

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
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

class StaticAndLocalResourceRepository implements ResourceRepository {
  private clearLegacyDummyStorage(): void {
    try {
      localStorage.removeItem(LEGACY_RESOURCES_KEY);
      localStorage.removeItem(LEGACY_INIT_KEY);
    } catch {
      // تجاهل بصمت
    }
  }

  private readUserContributions(): EducationalResource[] {
    this.clearLegacyDummyStorage();
    try {
      const raw = localStorage.getItem(RESOURCES_STORAGE_KEY);
      if (!raw || raw.trim().startsWith('<')) return [];
      const parsed = JSON.parse(raw) as EducationalResource[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeUserContributions(items: EducationalResource[]): void {
    try {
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
        // تجاهل بصمت
      }
    }
  }

  private readStaticOverrides(): StaticOverrideMap {
    try {
      const raw = localStorage.getItem(STATIC_OVERRIDES_KEY);
      if (!raw || raw.trim().startsWith('<')) return {};
      const parsed = JSON.parse(raw) as StaticOverrideMap;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  private writeStaticOverrides(map: StaticOverrideMap): void {
    try {
      localStorage.setItem(STATIC_OVERRIDES_KEY, JSON.stringify(map));
    } catch {
      // تجاهل بصمت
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
    const overrides = this.readStaticOverrides();

    const staticItems: EducationalResource[] = STATIC_FILES.filter(
      (item) => !overrides[item.id]?.deleted
    ).map((item, idx) => mapStaticFileToResource(item, idx, overrides[item.id]?.status));

    const userItems = this.readUserContributions();

    const merged = [...userItems, ...staticItems];

    return merged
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
    };

    const current = this.readUserContributions();
    this.writeUserContributions([newItem, ...current]);
    onProgress?.(100);

    return newItem;
  }

  async updateStatus(id: string, status: ResourceStatus): Promise<void> {
    const validAdmin = await adminAuthService.verifySession();
    if (!validAdmin) {
      throw new Error('انتهت صلاحية جلسة المشرف. يرجى تسجيل الدخول مجدداً.');
    }

    const isStatic = STATIC_FILES.some((s) => s.id === id);
    if (isStatic) {
      const overrides = this.readStaticOverrides();
      overrides[id] = { ...overrides[id], status };
      this.writeStaticOverrides(overrides);
      return;
    }

    const current = this.readUserContributions();
    const updated = current.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    this.writeUserContributions(updated);
  }

  async deleteResource(id: string): Promise<void> {
    const validAdmin = await adminAuthService.verifySession();
    if (!validAdmin) {
      throw new Error('انتهت صلاحية جلسة المشرف. يرجى تسجيل الدخول مجدداً.');
    }

    const isStatic = STATIC_FILES.some((s) => s.id === id);
    if (isStatic) {
      const overrides = this.readStaticOverrides();
      overrides[id] = { ...overrides[id], deleted: true };
      this.writeStaticOverrides(overrides);
      return;
    }

    const current = this.readUserContributions();
    this.writeUserContributions(current.filter((item) => item.id !== id));
  }
}

export const resourcesRepository: ResourceRepository = new StaticAndLocalResourceRepository();
