import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { checkRegisterReview, showToasts, t } from 'tailchat-shared';
import { setUserJWT } from '../../utils/jwt-helper';
import { setGlobalUserLoginInfo } from '../../utils/user-helper';
import {
  REGISTER_REVIEW_STORAGE_KEY,
  clearPendingRegisterReview,
  getPendingRegisterReview,
} from '../../utils/register-review';
import type { PendingRegisterReview } from '../../utils/register-review';

const POLL_INTERVAL_MS = 5000;

/**
 * 注册审核状态监听
 *
 * 注册后等待管理员审核，通过后自动登录。
 */
export const RegisterReviewWatcher: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const [pending, setPending] = useState<PendingRegisterReview | null>(() =>
    getPendingRegisterReview()
  );
  const pendingRef = useRef(pending);
  pendingRef.current = pending;

  useEffect(() => {
    const sync = () => {
      setPending(getPendingRegisterReview());
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === REGISTER_REVIEW_STORAGE_KEY) {
        sync();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!pending) {
      return;
    }

    let active = true;

    const poll = async () => {
      const current = pendingRef.current;
      if (!current) {
        return;
      }

      try {
        const result = await checkRegisterReview(current.token);

        if (!active || !pendingRef.current) {
          return;
        }

        if (result.status === 'approved') {
          setGlobalUserLoginInfo(result.user);
          await setUserJWT(result.user.token);
          clearPendingRegisterReview();
          setPending(null);
          showToasts(t('审核已通过，正在登录'), 'success');
          navigate('/main');
          return;
        }

        if (result.status === 'rejected') {
          clearPendingRegisterReview();
          setPending(null);
          showToasts(t('审核未通过'), 'error');
          return;
        }

        if (result.status === 'expired') {
          clearPendingRegisterReview();
          setPending(null);
          showToasts(t('审核凭证已过期，请重新注册或登录'), 'warning');
          return;
        }
      } catch {
        // 网络异常时继续轮询
      }
    };

    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [pending, navigate]);

  if (!pending) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100000,
        maxWidth: 520,
        width: 'calc(100% - 32px)',
        padding: '12px 16px',
        borderRadius: 8,
        background: '#1f2937',
        color: '#f3f4f6',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
        fontSize: 13,
        lineHeight: 1.5,
      }}
      role="status"
    >
      <div style={{ fontWeight: 600, marginBottom: 2 }}>
        {t('等待管理员审核')}
      </div>
      <div style={{ color: '#9ca3af' }}>
        {t('当前账户需要经过审核才可使用，审核通过后将自动登录')}
      </div>
    </div>
  );
});
RegisterReviewWatcher.displayName = 'RegisterReviewWatcher';

export default RegisterReviewWatcher;
