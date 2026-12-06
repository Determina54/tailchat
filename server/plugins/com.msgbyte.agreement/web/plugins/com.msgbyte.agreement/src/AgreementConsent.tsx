import { Markdown } from '@capital/component';
import { getLanguage } from '@capital/common';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  computeRemainingSeconds,
  isConsentVisible,
  pickAgreementContent,
  setAcceptedVersion,
  setPendingAcceptance,
} from './logic';
import {
  ensureAgreementConfigLoaded,
  refreshAgreementChecked,
  setAgreementChecked,
  useAgreementConsentStore,
} from './consentStore';
import { Translate } from './translate';

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 100001,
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
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55)',
  overflow: 'hidden',
};

/**
 * 入口页协议勾选
 *
 * 未勾选时登录/注册/游客按钮会被登录守卫阻止。
 */
export const AgreementConsent: React.FC = React.memo(() => {
  const config = useAgreementConsentStore((state) => state.config);
  const checked = useAgreementConsentStore((state) => state.checked);
  const [open, setOpen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [accepting, setAccepting] = useState(false);
  const visibilityRef = useRef(
    typeof document === 'undefined' || document.visibilityState === 'visible'
  );

  useEffect(() => {
    void ensureAgreementConfigLoaded();
  }, []);

  const visible = isConsentVisible(config);

  const content = useMemo(() => {
    if (!config) {
      return undefined;
    }

    return pickAgreementContent(config.locales, getLanguage());
  }, [config]);

  useEffect(() => {
    if (!open || !visible) {
      return;
    }

    setElapsedSeconds(0);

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
  }, [open, visible]);

  const handleAccept = useCallback(() => {
    if (!config || accepting) {
      return;
    }

    setAccepting(true);
    try {
      setAcceptedVersion(config.version);
      setPendingAcceptance({
        version: config.version,
        locale: getLanguage(),
        acceptedAt: Date.now(),
      });
      setAgreementChecked(true);
      refreshAgreementChecked();
      setOpen(false);
    } finally {
      setAccepting(false);
    }
  }, [config, accepting]);

  if (!visible) {
    return null;
  }

  const remaining = computeRemainingSeconds(
    config.minReadSeconds,
    elapsedSeconds
  );

  return (
    <>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          margin: '4px 0 12px',
          cursor: 'pointer',
          fontSize: 13,
          color: '#e5e7eb',
          lineHeight: 1.4,
        }}
        onClick={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
      >
        <input
          type="checkbox"
          checked={checked}
          readOnly={true}
          style={{ cursor: 'pointer', flex: 'none' }}
        />
        <span>
          {Translate.iAgree}{' '}
          <span
            style={{
              color: '#a5b4fc',
              textDecoration: 'underline',
              textUnderlineOffset: 2,
            }}
          >
            {Translate.agreementLink}
          </span>
        </span>
      </label>

      {open && (
        <div style={overlayStyle} role="dialog" aria-modal="true">
          <div style={cardStyle}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
                fontSize: 18,
                fontWeight: 600,
                color: '#f9fafb',
              }}
            >
              <span>{content?.title || Translate.title}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                {Translate.close}
              </button>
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
                disabled={remaining > 0 || accepting}
                onClick={handleAccept}
                style={{
                  padding: '8px 20px',
                  borderRadius: 6,
                  border: 'none',
                  cursor:
                    remaining > 0 || accepting ? 'not-allowed' : 'pointer',
                  background:
                    remaining > 0 || accepting
                      ? 'rgba(99, 102, 241, 0.35)'
                      : '#4f46e5',
                  color: '#ffffff',
                  fontSize: 14,
                }}
              >
                {Translate.accept}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});
AgreementConsent.displayName = 'AgreementConsent';

export default AgreementConsent;
