import {
  REGISTER_REVIEW_STORAGE_KEY,
  clearPendingRegisterReview,
  getPendingRegisterReview,
  isRegisterReviewExpired,
  savePendingRegisterReview,
} from '../register-review';

describe('register-review storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('isRegisterReviewExpired', () => {
    expect(isRegisterReviewExpired(1000, 1000)).toBe(true);
    expect(isRegisterReviewExpired(1000, 999)).toBe(false);
    expect(isRegisterReviewExpired(Number.NaN, 0)).toBe(true);
  });

  test('saves and reads pending review', () => {
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    savePendingRegisterReview({
      pendingReview: true,
      reviewToken: 'abc',
      expiresAt,
      nickname: 'tester',
      _id: 'u1',
    });

    const pending = getPendingRegisterReview();
    expect(pending?.token).toBe('abc');
    expect(pending?.nickname).toBe('tester');
  });

  test('returns null for expired pending review', () => {
    window.localStorage.setItem(
      REGISTER_REVIEW_STORAGE_KEY,
      JSON.stringify({
        token: 'abc',
        expiresAt: Date.now() - 1000,
        nickname: 'tester',
      })
    );

    expect(getPendingRegisterReview()).toBeNull();
  });

  test('clears pending review', () => {
    savePendingRegisterReview({
      pendingReview: true,
      reviewToken: 'abc',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      nickname: 'tester',
      _id: 'u1',
    });
    clearPendingRegisterReview();

    expect(window.localStorage.getItem(REGISTER_REVIEW_STORAGE_KEY)).toBeNull();
  });
});
