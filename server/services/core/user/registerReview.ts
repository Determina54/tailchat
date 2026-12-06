import crypto from 'crypto';

/**
 * 注册审核凭证有效期
 */
export const REGISTER_REVIEW_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface RegisterReviewToken {
  /** 返回给客户端的明文凭证 */
  token: string;
  /** 存储到数据库的哈希 */
  hash: string;
  /** 过期时间 */
  expiresAt: Date;
}

/**
 * 生成注册审核凭证
 *
 * 使用高熵随机值而非 JWT，避免被 resolveToken 当作登录凭证；
 * 数据库仅保存哈希，泄露数据库也无法直接兑换。
 */
export function createRegisterReviewToken(
  now: number = Date.now()
): RegisterReviewToken {
  const token = crypto.randomBytes(32).toString('hex');

  return {
    token,
    hash: hashRegisterReviewToken(token),
    expiresAt: new Date(now + REGISTER_REVIEW_TTL_MS),
  };
}

export function hashRegisterReviewToken(token: string): string {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function isRegisterReviewExpired(
  expiresAt: Date | string | undefined | null,
  now: number = Date.now()
): boolean {
  if (!expiresAt) {
    return true;
  }

  const time = new Date(expiresAt).getTime();
  if (!Number.isFinite(time)) {
    return true;
  }

  return time <= now;
}
