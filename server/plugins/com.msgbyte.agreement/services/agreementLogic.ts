/**
 * 用户协议相关的纯逻辑
 *
 * 与数据库/服务解耦，便于单元测试。
 */

export interface AgreementLocaleContent {
  title: string;
  content: string;
}

export type AgreementLocales = Record<string, AgreementLocaleContent>;

const LANGUAGE_CODE_PATTERN = /^[a-zA-Z]{2,8}(?:[-_][a-zA-Z0-9]{1,8})*$/;

export const DEFAULT_MIN_READ_SECONDS = 15;
export const MAX_MIN_READ_SECONDS = 600;
export const MAX_TITLE_LENGTH = 120;
export const MAX_CONTENT_LENGTH = 100 * 1024;

/**
 * 归一化语言代码
 */
export function normalizeLanguageCode(code: unknown): string | null {
  if (typeof code !== 'string') {
    return null;
  }

  const trimmed = code.trim();
  if (!LANGUAGE_CODE_PATTERN.test(trimmed)) {
    return null;
  }

  return trimmed;
}

export function normalizeMinReadSeconds(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return DEFAULT_MIN_READ_SECONDS;
  }

  return Math.min(Math.floor(num), MAX_MIN_READ_SECONDS);
}

/**
 * 归一化协议内容，丢弃非法语言与空内容
 */
export function normalizeLocales(input: unknown): AgreementLocales {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }

  const result: AgreementLocales = {};
  for (const [rawCode, rawValue] of Object.entries(
    input as Record<string, unknown>
  )) {
    const code = normalizeLanguageCode(rawCode);
    if (!code || !rawValue || typeof rawValue !== 'object') {
      continue;
    }

    const { title, content } = rawValue as Record<string, unknown>;
    if (typeof content !== 'string') {
      continue;
    }

    result[code] = {
      title:
        typeof title === 'string' && title.trim()
          ? title.trim().slice(0, MAX_TITLE_LENGTH)
          : code,
      content: content.slice(0, MAX_CONTENT_LENGTH),
    };
  }

  return result;
}

/**
 * 判断两份语言配置是否一致
 */
export function isSameLocales(left: unknown, right: unknown): boolean {
  return (
    JSON.stringify(normalizeLocales(left)) ===
    JSON.stringify(normalizeLocales(right))
  );
}

/**
 * 内容发生变化时才递增版本号，避免无意义的重读
 */
export function shouldBumpVersion(
  previousLocales: unknown,
  nextLocales: unknown
): boolean {
  return !isSameLocales(previousLocales, nextLocales);
}

/**
 * 选择与当前语言最匹配的协议内容
 */
export function pickAgreementLocale(
  locales: AgreementLocales,
  language: string
): AgreementLocaleContent | undefined {
  const codes = Object.keys(locales);
  if (codes.length === 0) {
    return undefined;
  }

  const languageBase = language.split('-')[0];
  const candidates = [
    language,
    languageBase,
    ...codes.filter((code) => code.split('-')[0] === languageBase),
    'zh-CN',
    'zh',
    'en-US',
    'en',
    codes[0],
  ];

  for (const candidate of candidates) {
    if (candidate && locales[candidate]) {
      return locales[candidate];
    }
  }

  return undefined;
}
