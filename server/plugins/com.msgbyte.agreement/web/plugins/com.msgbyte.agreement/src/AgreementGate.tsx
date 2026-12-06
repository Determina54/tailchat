import { Markdown } from '@capital/component';
import {
  getLanguage,
  sharedEvent,
  showToasts,
  useLocation,
} from '@capital/common';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  acceptAgreement,
  fetchAgreementConfig,
  fetchAgreementStatus,
} from './api';
import {
  AGREEMENT_ACCEPTED_VERSION_KEY,
  computeRemainingSeconds,
  getAcceptedVersion,
  getAgreementRouteMode,
  getPendingAcceptance,
  clearPendingAcceptance,
  needsAcceptance,
  pickAgreementContent,
  setAcceptedVersion,
} from './logic';
import type { AgreementConfig } from './logic';
import { Translate } from './translate';

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 100000,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(0, 0, 0, 0.55)',
  padding: 16,
};

const cardStyle: React.CSSProperties = {
  width: 'min(720px, 100%)',
  maxHeight: '86vh',
  display: 'flex',
  flexDirection: 'column',
  background: '#1f2937',
  color: '#f3f4f6',
  borderRadius: 12,
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.35)',
  overflow: 'hidden',
};

/**
 * 用户协议门禁(仅主界面)
 *
 * 入口页的协议勾选由 AgreementConsent 负责；
 * 主界面用于在协议版本升级后要求重新接受。
 */
export const AgreementGate: React.FC = React.memo(() => {
  const location = useLocation();
  const mode = getAgreementRouteMode(location.pathname);
  const isMain = mode === 'main';

  const [config, setConfig] = useState<AgreementConfig | null>(null);
  const [acceptedVersion, setAcceptedVersionState] = useState<number>(
    getAcceptedVersion()
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [accepting, setAccepting] = useState(false);
  const visibilityRef = useRef(
    typeof document === 'undefined' || document.visibilityState === 'visible'
  );

  const content = useMemo(() => {
    if (!config) {
      return undefined;
    }

    return pickAgreementContent(config.locales, getLanguage());
  }, [config]);

  const visible = useMemo(() => {
    if (!config || !content) {
      return false;
    }

    return needsAcceptance({
      enabled: config.enabled,
      version: config.version,
      acceptedVersion,
    });
  }, [config, content, acceptedVersion]);

  const loadConfig = useCallback(async () => {
    try {
      const next = await fetchAgreementConfig();
      setConfig(next);
    } catch (err) {
      console.warn('[agreement] load config failed', err);
      setConfig(null);
    }
  }, []);

  const refreshStatus = useCallback(async (): Promise<boolean> => {
    try {
      const status = await fetchAgreementStatus();
      if (!status || !status.enabled) {
        return true;
      }

      // 版本不一致或尚未加载配置时先拉取，避免 acceptedVersion 与配置版本错位
      if (!config || status.version !== config.version) {
        await loadConfig();
      }

      setAcceptedVersionState(Number(status.acceptedVersion) || 0);
      return true;
    } catch (err) {
      console.warn('[agreement] load status failed', err);
      return false;
    }
  }, [config?.version, loadConfig]);

  /**
   * 登录成功后的 token 写入存在时序差，状态查询可能短暂 401，
   * 因此按固定间隔重试，避免主界面误判。
   */
  const refreshStatusWithRetry = useCallback(
    async (attempts = 5) => {
      for (let i = 0; i < attempts; i++) {
        const ok = await refreshStatus();
        if (ok) {
          return;
        }

        await new Promise((resolve) => window.setTimeout(resolve, 500));
      }
    },
    [refreshStatus]
  );

  const syncPendingAcceptance = useCallback(async () => {
    const pending = getPendingAcceptance();
    if (!pending) {
      return;
    }

    try {
      const res = await acceptAgreement(pending.version, pending.locale);
      if (res.accepted) {
        clearPendingAcceptance();
        setAcceptedVersion(res.version);
        setAcceptedVersionState(res.version);
      } else {
        // 版本已变化，清空过期暂存，等待重新接受
        clearPendingAcceptance();
      }
    } catch {
      // 保留 pending，下次登录继续同步
    }
  }, []);

  // 仅主界面加载协议配置（入口页由 AgreementConsent 处理）
  useEffect(() => {
    if (!isMain) {
      return;
    }

    void loadConfig();
  }, [isMain, loadConfig]);

  // 主界面：登录成功事件中同步暂存并校验服务端接受记录
  // 注意: 不在挂载时立即请求，避免自动登录尚未完成时触发 401 跳转
  useEffect(() => {
    if (!isMain) {
      return;
    }

    const handleLoginSuccess = async () => {
      await syncPendingAcceptance();
      await refreshStatusWithRetry();
    };

    sharedEvent.on('loginSuccess', handleLoginSuccess);
    return () => {
      sharedEvent.off('loginSuccess', handleLoginSuccess);
    };
  }, [isMain, refreshStatusWithRetry, syncPendingAcceptance]);

  // 进入主界面后(如已登录刷新)补一次带重试的状态校验
  useEffect(() => {
    if (!isMain) {
      return;
    }

    void (async () => {
      await syncPendingAcceptance();
      await refreshStatusWithRetry();
    })();
  }, [isMain, refreshStatusWithRetry, syncPendingAcceptance]);

  // 多标签页同步
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === AGREEMENT_ACCEPTED_VERSION_KEY) {
        setAcceptedVersionState(getAcceptedVersion());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // 版本变化时重置阅读计时
  useEffect(() => {
    setElapsedSeconds(0);
  }, [config?.version, visible]);

  // 仅在可见且门禁展示时计时
  useEffect(() => {
    if (!visible) {
      return;
    }

    const handleVisibility = () => {
      visibilityRef.current = document.visibilityState === 'visible';
    };

    document.addEventListener('visibilitychange', handleVisibility);

    const timer = window.setInterval(() => {
      if (visibilityRef.current) {
        setElapsedSeconds((value) => value + 1);
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [visible]);

  const remaining = computeRemainingSeconds(
    config?.minReadSeconds ?? 0,
    elapsedSeconds
  );

  const handleAccept = useCallback(async () => {
    if (!config || remaining > 0 || accepting) {
      return;
    }

    setAccepting(true);
    try {
      const res = await acceptAgreement(config.version, getLanguage());
      if (res.accepted) {
        setAcceptedVersion(res.version);
        setAcceptedVersionState(res.version);
        clearPendingAcceptance();
      } else {
        await loadConfig();
        await refreshStatusWithRetry();
      }
    } catch (err) {
      console.error('[agreement] accept failed', err);
      showToasts(Translate.acceptFailed, 'error');
    } finally {
      setAccepting(false);
    }
  }, [config, remaining, accepting, loadConfig, refreshStatusWithRetry]);

  if (!isMain) {
    return null;
  }

  if (!config) {
    return null;
  }

  if (!visible) {
    return null;
  }

  const canAccept = remaining <= 0 && !accepting;

  return (
    <div style={overlayStyle} role="dialog" aria-modal="true">
      <div style={cardStyle}>
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
            fontSize: 18,
            fontWeight: 600,
            color: '#f9fafb',
          }}
        >
          {content?.title || Translate.title}
        </div>
        <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
          <p style={{ color: '#9ca3af', marginTop: 0 }}>{Translate.tip}</p>
          <Markdown raw={content?.content ?? ''} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '14px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          }}
        >
          <span style={{ color: '#9ca3af', fontSize: 13 }}>
            {remaining > 0
              ? Translate.readMore.replace('{{seconds}}', String(remaining))
              : ''}
          </span>
          <button
            type="button"
            disabled={!canAccept}
            onClick={handleAccept}
            style={{
              padding: '8px 20px',
              borderRadius: 6,
              border: 'none',
              cursor: canAccept ? 'pointer' : 'not-allowed',
              background: canAccept ? '#4f46e5' : 'rgba(99, 102, 241, 0.35)',
              color: '#ffffff',
              fontSize: 14,
            }}
          >
            {Translate.accept}
          </button>
        </div>
      </div>
    </div>
  );
});
AgreementGate.displayName = 'AgreementGate';

export default AgreementGate;
