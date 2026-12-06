import { useSyncExternalStore } from 'react';
import { fetchAgreementConfig } from './api';
import {
  getAcceptedVersion,
  getCachedAgreementConfig,
  isConsentVisible,
  setCachedAgreementConfig,
} from './logic';
import type { AgreementConfig } from './logic';

interface AgreementConsentState {
  config: AgreementConfig | null;
  checked: boolean;
  loading: boolean;
}

const initialConfig = getCachedAgreementConfig();

let state: AgreementConsentState = {
  config: initialConfig,
  checked:
    initialConfig !== null &&
    isConsentVisible(initialConfig) &&
    getAcceptedVersion() === Number(initialConfig.version),
  loading: false,
};

let loadPromise: Promise<AgreementConfig | null> | null = null;

const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function applyConfig(config: AgreementConfig | null): void {
  state = {
    ...state,
    config,
    checked:
      config !== null &&
      isConsentVisible(config) &&
      getAcceptedVersion() === Number(config.version),
    loading: false,
  };
  emit();
}

export function getAgreementConsentState(): AgreementConsentState {
  return state;
}

export function setAgreementChecked(checked: boolean): void {
  state = { ...state, checked };
  emit();
}

export function refreshAgreementChecked(): void {
  state = {
    ...state,
    checked:
      state.config !== null &&
      isConsentVisible(state.config) &&
      getAcceptedVersion() === Number(state.config.version),
  };
  emit();
}

/**
 * 确保协议配置已加载
 *
 * 优先使用网络配置，失败时回退到本地缓存；超时则使用当前缓存结果，
 * 避免登录守卫被网络问题永久阻塞。
 */
export function ensureAgreementConfigLoaded(
  timeoutMs = 3000
): Promise<AgreementConfig | null> {
  if (!loadPromise) {
    state = { ...state, loading: true };
    emit();

    loadPromise = fetchAgreementConfig()
      .then((config) => {
        setCachedAgreementConfig(config);
        applyConfig(config);
        return config;
      })
      .catch((err) => {
        console.warn('[agreement] load config failed, fallback to cache', err);
        const cached = getCachedAgreementConfig();
        applyConfig(cached);
        return cached;
      });
  }

  return Promise.race([
    loadPromise,
    new Promise<AgreementConfig | null>((resolve) =>
      window.setTimeout(() => resolve(state.config), timeoutMs)
    ),
  ]);
}

export function useAgreementConsentStore<T>(
  selector: (state: AgreementConsentState) => T
): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state)
  );
}
