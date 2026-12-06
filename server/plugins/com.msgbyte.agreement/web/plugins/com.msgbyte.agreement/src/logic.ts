/**
 * 用户协议前端纯逻辑
 */

export interface AgreementLocaleContent {
  title: string;
  content: string;
}

export type AgreementLocales = Record<string, AgreementLocaleContent>;

export interface AgreementConfig {
  enabled: boolean;
  version: number;
  minReadSeconds: number;
  locales: AgreementLocales;
}

export interface AgreementStatus {
  enabled: boolean;
  version: number;
  acceptedVersion: number;
}

export const AGREEMENT_ACCEPTED_VERSION_KEY =
  'com.msgbyte.agreement:acceptedVersion';
export const AGREEMENT_PENDING_KEY = 'com.msgbyte.agreement:pending';
export const AGREEMENT_CACHED_CONFIG_KEY = 'com.msgbyte.agreement:config';

export function hasAgreementContent(locales: AgreementLocales): boolean {
  return Object.keys(locales).some((code) => {
    const item = locales[code];
    return Boolean(
      item && typeof item.content === 'string' && item.content.trim()
    );
  });
}

/**
 * 选择与当前语言最匹配的协议内容
 */
export function pickAgreementContent(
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
      const item = locales[candidate];
      if (item && typeof item.content === 'string' && item.content.trim()) {
        return item;
      }
    }
  }

  return undefined;
}

/**
 * 是否需要展示协议门禁
 */
export function needsAcceptance(options: {
  enabled: boolean;
  version: number;
  acceptedVersion: number;
}): boolean {
  if (!options.enabled) {
    return false;
  }

  return Number(options.acceptedVersion) !== Number(options.version);
}

export function computeRemainingSeconds(
  minReadSeconds: number,
  elapsedSeconds: number
): number {
  const total = Math.max(0, Math.floor(Number(minReadSeconds) || 0));
  const elapsed = Math.max(0, Math.floor(Number(elapsedSeconds) || 0));
  return Math.max(0, total - elapsed);
}

export function getAcceptedVersion(): number {
  try {
    const raw = window.localStorage.getItem(AGREEMENT_ACCEPTED_VERSION_KEY);
    return Number(raw) || 0;
  } catch {
    return 0;
  }
}

export function setAcceptedVersion(version: number): void {
  try {
    window.localStorage.setItem(
      AGREEMENT_ACCEPTED_VERSION_KEY,
      String(version)
    );
  } catch {
    // ignore
  }
}

export interface PendingAcceptance {
  version: number;
  locale: string;
  acceptedAt: number;
}

export function getPendingAcceptance(): PendingAcceptance | null {
  try {
    const raw = window.localStorage.getItem(AGREEMENT_PENDING_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.version !== 'number') {
      return null;
    }

    return {
      version: parsed.version,
      locale: typeof parsed.locale === 'string' ? parsed.locale : '',
      acceptedAt: Number(parsed.acceptedAt) || 0,
    };
  } catch {
    return null;
  }
}

export function setPendingAcceptance(pending: PendingAcceptance): void {
  try {
    window.localStorage.setItem(AGREEMENT_PENDING_KEY, JSON.stringify(pending));
  } catch {
    // ignore
  }
}

export function clearPendingAcceptance(): void {
  try {
    window.localStorage.removeItem(AGREEMENT_PENDING_KEY);
  } catch {
    // ignore
  }
}

export type AgreementRouteMode = 'entry' | 'main' | 'none';

export function getAgreementRouteMode(pathname: string): AgreementRouteMode {
  if (pathname.startsWith('/entry')) {
    return 'entry';
  }

  if (pathname.startsWith('/main')) {
    return 'main';
  }

  return 'none';
}

/**
 * 是否需要在入口页展示协议勾选
 */
export function isConsentVisible(
  config: AgreementConfig | null
): config is AgreementConfig {
  if (!config) {
    return false;
  }

  if (config.enabled !== true) {
    return false;
  }

  return hasAgreementContent(config.locales);
}

/**
 * 协议勾选是否已满足
 *
 * 需要同时满足: 已勾选 + 本地接受的版本与服务端版本一致
 */
export function isConsentSatisfied(
  config: AgreementConfig | null,
  checked: boolean,
  acceptedVersion: number
): boolean {
  if (!isConsentVisible(config)) {
    return true;
  }

  return checked === true && Number(acceptedVersion) === Number(config.version);
}

export function getCachedAgreementConfig(): AgreementConfig | null {
  try {
    const raw = window.localStorage.getItem(AGREEMENT_CACHED_CONFIG_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    return {
      enabled: parsed.enabled === true,
      version: Number(parsed.version) || 0,
      minReadSeconds: Number(parsed.minReadSeconds) || 0,
      locales:
        parsed.locales && typeof parsed.locales === 'object'
          ? parsed.locales
          : {},
    };
  } catch {
    return null;
  }
}

export function setCachedAgreementConfig(config: AgreementConfig): void {
  try {
    window.localStorage.setItem(
      AGREEMENT_CACHED_CONFIG_KEY,
      JSON.stringify(config)
    );
  } catch {
    // ignore
  }
}
