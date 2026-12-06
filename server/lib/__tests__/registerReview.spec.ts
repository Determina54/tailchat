import {
  REGISTER_REVIEW_TTL_MS,
  createRegisterReviewToken,
  hashRegisterReviewToken,
  isRegisterReviewExpired,
} from '../../services/core/user/registerReview';

describe('registerReview', () => {
  test('creates high entropy token and stable hash', () => {
    const now = 1700000000000;
    const result = createRegisterReviewToken(now);

    expect(result.token).toHaveLength(64);
    expect(result.token).toMatch(/^[0-9a-f]+$/);
    expect(result.hash).toHaveLength(64);
    expect(result.hash).toBe(hashRegisterReviewToken(result.token));
    expect(result.expiresAt.getTime()).toBe(now + REGISTER_REVIEW_TTL_MS);
  });

  test('different tokens produce different hashes', () => {
    const a = createRegisterReviewToken();
    const b = createRegisterReviewToken();

    expect(a.token).not.toBe(b.token);
    expect(a.hash).not.toBe(b.hash);
  });

  test('expiry checks', () => {
    const now = Date.now();

    expect(isRegisterReviewExpired(undefined, now)).toBe(true);
    expect(isRegisterReviewExpired('not-a-date', now)).toBe(true);
    expect(isRegisterReviewExpired(new Date(now - 1), now)).toBe(true);
    expect(isRegisterReviewExpired(new Date(now + 1000), now)).toBe(false);
  });
});
