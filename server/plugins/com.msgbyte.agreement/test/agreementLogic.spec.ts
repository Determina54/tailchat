import {
  DEFAULT_MIN_READ_SECONDS,
  MAX_MIN_READ_SECONDS,
  isSameLocales,
  normalizeLocales,
  normalizeMinReadSeconds,
  pickAgreementLocale,
  shouldBumpVersion,
} from '../services/agreementLogic';

describe('agreementLogic', () => {
  test('normalizeLocales keeps valid languages and trims title', () => {
    const locales = normalizeLocales({
      'zh-CN': { title: ' 用户协议 ', content: '# 协议内容' },
      en: { content: 'hello' },
      'bad code!': { content: 'ignored' },
      empty: { content: 123 },
    });

    expect(Object.keys(locales)).toEqual(['zh-CN', 'en']);
    expect(locales['zh-CN']).toEqual({
      title: '用户协议',
      content: '# 协议内容',
    });
    expect(locales['en'].title).toBe('en');
  });

  test('normalizeLocales tolerates non object input', () => {
    expect(normalizeLocales(undefined)).toEqual({});
    expect(normalizeLocales('x')).toEqual({});
    expect(normalizeLocales([])).toEqual({});
  });

  test('normalizeMinReadSeconds keeps range', () => {
    expect(normalizeMinReadSeconds(undefined)).toBe(DEFAULT_MIN_READ_SECONDS);
    expect(normalizeMinReadSeconds(-1)).toBe(DEFAULT_MIN_READ_SECONDS);
    expect(normalizeMinReadSeconds('30')).toBe(30);
    expect(normalizeMinReadSeconds(99999)).toBe(MAX_MIN_READ_SECONDS);
  });

  test('version only bumps when content changes', () => {
    const a = { 'zh-CN': { title: 'a', content: 'one' } };
    expect(shouldBumpVersion(a, a)).toBe(false);
    expect(
      shouldBumpVersion(a, { 'zh-CN': { title: 'a', content: 'one' } })
    ).toBe(false);
    expect(
      shouldBumpVersion(a, { 'zh-CN': { title: 'a', content: 'two' } })
    ).toBe(true);
    expect(isSameLocales(a, undefined)).toBe(false);
  });

  test('pickAgreementLocale falls back through language chain', () => {
    const locales = {
      'zh-CN': { title: '中文', content: 'zh' },
      'en-US': { title: 'English', content: 'en' },
    };

    expect(pickAgreementLocale(locales, 'zh-CN')?.content).toBe('zh');
    expect(pickAgreementLocale(locales, 'zh')?.content).toBe('zh');
    expect(pickAgreementLocale(locales, 'en-GB')?.content).toBe('en');
    expect(
      pickAgreementLocale({ ja: { title: 'ja', content: 'ja' } }, 'fr')?.content
    ).toBe('ja');
    expect(pickAgreementLocale({}, 'zh-CN')).toBeUndefined();
  });
});
