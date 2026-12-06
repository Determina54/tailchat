import {
  computeRemainingSeconds,
  getAgreementRouteMode,
  needsAcceptance,
  pickAgreementContent,
} from '../src/logic';

describe('agreement web logic', () => {
  test('needsAcceptance only when enabled and version mismatch', () => {
    expect(
      needsAcceptance({ enabled: false, version: 3, acceptedVersion: 3 })
    ).toBe(false);
    expect(
      needsAcceptance({ enabled: true, version: 3, acceptedVersion: 3 })
    ).toBe(false);
    expect(
      needsAcceptance({ enabled: true, version: 3, acceptedVersion: 2 })
    ).toBe(true);
    expect(
      needsAcceptance({ enabled: true, version: 3, acceptedVersion: 0 })
    ).toBe(true);
  });

  test('computeRemainingSeconds never goes negative', () => {
    expect(computeRemainingSeconds(15, 0)).toBe(15);
    expect(computeRemainingSeconds(15, 10)).toBe(5);
    expect(computeRemainingSeconds(15, 30)).toBe(0);
    expect(computeRemainingSeconds(0, 0)).toBe(0);
  });

  test('pickAgreementContent falls back to available locale', () => {
    const locales = {
      'zh-CN': { title: '中文', content: 'zh' },
      'en-US': { title: 'English', content: 'en' },
    };

    expect(pickAgreementContent(locales, 'zh-CN')?.content).toBe('zh');
    expect(pickAgreementContent(locales, 'en-GB')?.content).toBe('en');
    expect(
      pickAgreementContent({ ja: { title: 'ja', content: 'ja' } }, 'fr')
        ?.content
    ).toBe('ja');
    expect(pickAgreementContent({}, 'zh-CN')).toBeUndefined();
  });

  test('route mode only gates entry and main', () => {
    expect(getAgreementRouteMode('/entry/login')).toBe('entry');
    expect(getAgreementRouteMode('/main/personal')).toBe('main');
    expect(getAgreementRouteMode('/invite/abc')).toBe('none');
    expect(getAgreementRouteMode('/panel/group/a/b')).toBe('none');
  });
});
