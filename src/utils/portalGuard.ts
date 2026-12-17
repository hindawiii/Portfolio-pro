import { useCallback, useEffect, useState } from 'react';
import { Language } from '../types';
import { ClientSession } from '../data/clientPortalData';

export const PORTAL_GUARD_STORAGE_KEY = 'eao_portal_guard_v1';
export const MAX_FAILED_ATTEMPTS = 5;

export interface PortalGuardState {
  failures: number;
  lockCount: number;
  lockUntil: number;
}

export const readPortalGuard = (): PortalGuardState => {
  try {
    const raw = window.sessionStorage.getItem(PORTAL_GUARD_STORAGE_KEY);
    if (!raw) return { failures: 0, lockCount: 0, lockUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<PortalGuardState>;
    return {
      failures: typeof parsed.failures === 'number' ? parsed.failures : 0,
      lockCount: typeof parsed.lockCount === 'number' ? parsed.lockCount : 0,
      lockUntil: typeof parsed.lockUntil === 'number' ? parsed.lockUntil : 0,
    };
  } catch {
    return { failures: 0, lockCount: 0, lockUntil: 0 };
  }
};

export const writePortalGuard = (next: PortalGuardState) => {
  try {
    window.sessionStorage.setItem(PORTAL_GUARD_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
};

export const isSessionExpired = (expiryDate: string | undefined): boolean => {
  if (!expiryDate) return false;
  const trimmed = expiryDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  const endOfDayMs = Date.parse(`${trimmed}T23:59:59`);
  return !Number.isNaN(endOfDayMs) && Date.now() > endOfDayMs;
};

export function usePortalCooldownGuard() {
  const [guardState, setGuardState] = useState<PortalGuardState>(() => readPortalGuard());
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(() => {
    const initial = readPortalGuard();
    return initial.lockUntil > Date.now()
      ? Math.ceil((initial.lockUntil - Date.now()) / 1000)
      : 0;
  });

  useEffect(() => {
    if (guardState.lockUntil <= Date.now()) {
      setCooldownSeconds(0);
      return;
    }
    const tick = () => {
      const remaining = Math.ceil((guardState.lockUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setCooldownSeconds(0);
        const cleared = { ...guardState, lockUntil: 0 };
        setGuardState(cleared);
        writePortalGuard(cleared);
      } else {
        setCooldownSeconds(remaining);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [guardState]);

  const recordFailedAttempt = useCallback(() => {
    const nextFailures = guardState.failures + 1;
    if (nextFailures >= MAX_FAILED_ATTEMPTS) {
      const nextLockCount = guardState.lockCount + 1;
      const lockSeconds = Math.min(120, 30 * nextLockCount);
      const next: PortalGuardState = {
        failures: 0,
        lockCount: nextLockCount,
        lockUntil: Date.now() + lockSeconds * 1000,
      };
      setGuardState(next);
      writePortalGuard(next);
      setCooldownSeconds(lockSeconds);
    } else {
      const next: PortalGuardState = {
        ...guardState,
        failures: nextFailures,
      };
      setGuardState(next);
      writePortalGuard(next);
    }
  }, [guardState]);

  const resetPortalGuard = useCallback(() => {
    const clean: PortalGuardState = { failures: 0, lockCount: 0, lockUntil: 0 };
    setGuardState(clean);
    writePortalGuard(clean);
    setCooldownSeconds(0);
  }, []);

  return {
    failedAttempts: guardState.failures,
    cooldownSeconds,
    recordFailedAttempt,
    resetPortalGuard,
  };
}

export function formatWhatsAppProofSummary(params: {
  session: ClientSession;
  currentLang: Language;
  brandName: string;
  favKeys: string[];
  extraRatedKeys: string[];
  notedKeys: string[];
  favorites: Record<string, boolean>;
  ratings: Record<string, number>;
  notes: Record<string, string>;
}): string {
  const {
    session,
    currentLang,
    brandName,
    favKeys,
    extraRatedKeys,
    notedKeys,
    favorites,
    ratings,
    notes,
  } = params;

  const isAr = currentLang === 'ar';
  const clientTitle = isAr ? session.clientNameAr : session.clientNameEn;
  const projectTitle = isAr ? session.projectTitleAr : session.projectTitleEn;

  let text = isAr
    ? `*اعتماد واختيار صور الجلسة الميدانية*\n` +
      `--------------------------------\n` +
      `🏢 *الجهة / العميل:* ${clientTitle}\n` +
      `📁 *المشروع:* ${projectTitle}\n` +
      `🔢 *رمز الجلسة:* #${session.pin}\n` +
      `❤️ *الصور المعتمدة (${favKeys.length} من إجمالي ${session.photos.length}):*\n`
    : `*Client Gallery Proof Selection*\n` +
      `--------------------------------\n` +
      `🏢 *Client:* ${clientTitle}\n` +
      `📁 *Project:* ${projectTitle}\n` +
      `🔢 *Session PIN:* #${session.pin}\n` +
      `❤️ *Approved Picks (${favKeys.length} of ${session.photos.length}):*\n`;

  if (favKeys.length === 0) {
    text += isAr
      ? `(لم يتم تحديد مفضلات — مرفق تقييمات/ملاحظات)\n`
      : `(No hearts marked — see ratings/notes below)\n`;
  } else {
    favKeys.forEach((k) => {
      const starTag = ratings[k] ? ` [★${ratings[k]}/5]` : '';
      const noteLabel = isAr ? 'ملاحظة' : 'Note';
      const userNote = notes[k] ? ` 💬 [${noteLabel}: ${notes[k]}]` : '';
      text += `• ${k}${starTag}${userNote}\n`;
    });
  }

  if (extraRatedKeys.length > 0) {
    text += isAr
      ? `\n⭐ *تقييمات عالية إضافية (4★+):*\n`
      : `\n⭐ *Additional Top Rated (4★+):*\n`;
    extraRatedKeys.forEach((k) => {
      const noteLabel = isAr ? 'ملاحظة' : 'Note';
      const userNote = notes[k] ? ` 💬 [${noteLabel}: ${notes[k]}]` : '';
      text += `• ${k} [★${ratings[k]}/5]${userNote}\n`;
    });
  }

  const orphanNotes = notedKeys.filter((k) => !favorites[k] && (ratings[k] || 0) < 4);
  if (orphanNotes.length > 0) {
    text += isAr ? `\n💬 *ملاحظات تعديل إضافية:*\n` : `\n💬 *Retouch Notes:*\n`;
    orphanNotes.forEach((k) => {
      text += `• ${k}: ${notes[k]}\n`;
    });
  }

  text += isAr
    ? `--------------------------------\n_مرسل عبر بوابة تسليم العملاء الخاصة - ${brandName}_`
    : `--------------------------------\n_Sent via Private Client Portal - ${brandName}_`;

  return text;
}
