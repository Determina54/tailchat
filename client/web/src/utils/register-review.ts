import type { RegisterReviewPending } from 'tailchat-shared';

export const REGISTER_REVIEW_STORAGE_KEY = 'com.msgbyte.registerReview';

export interface PendingRegisterReview {
  token: string;
  /** 过期时间戳(ms) */
  expiresAt: number;
  nickname: string;
}

export function isRegisterReviewExpired(
  expiresAt: number,
  now: number = Date.now()
): boolean {
  return !Number.isFinite(expiresAt) || expiresAt <= now;
}

export function savePendingRegisterReview(
  pending: RegisterReviewPending
): void {
  try {
    const expiresAt = new Date(pending.expiresAt).getTime();
    const value: PendingRegisterReview = {
      token: pending.reviewToken,
      expiresAt: Number.isFinite(expiresAt)
        ? expiresAt
        : Date.now() + 7 * 24 * 60 * 60 * 1000,
      nickname: pending.nickname,
    };
    window.localStorage.setItem(
      REGISTER_REVIEW_STORAGE_KEY,
      JSON.stringify(value)
    );
  } catch {
    // ignore
  }
}

export function getPendingRegisterReview(
  now: number = Date.now()
): PendingRegisterReview | null {
  try {
    const raw = window.localStorage.getItem(REGISTER_REVIEW_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.token) {
      return null;
    }

    const pending: PendingRegisterReview = {
      token: parsed.token,
      expiresAt: Number(parsed.expiresAt) || 0,
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
    };

    if (isRegisterReviewExpired(pending.expiresAt, now)) {
      return null;
    }

    return pending;
  } catch {
    return null;
  }
}

export function clearPendingRegisterReview(): void {
  try {
    window.localStorage.removeItem(REGISTER_REVIEW_STORAGE_KEY);
  } catch {
    // ignore
  }
}
