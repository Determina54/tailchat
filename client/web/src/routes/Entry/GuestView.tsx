import { Spinner } from '@/components/Spinner';
import { useSearchParam } from '@/hooks/useSearchParam';
import { setUserJWT } from '@/utils/jwt-helper';
import { setGlobalUserLoginInfo } from '@/utils/user-helper';
import { Icon } from 'tailchat-design';
import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  createTemporaryUser,
  isRegisterReviewPending,
  isValidStr,
  showToasts,
  t,
  useAsyncRequest,
} from 'tailchat-shared';
import { string } from 'yup';
import { useNavToView } from './utils';
import { EntryInput } from './components/Input';
import { PrimaryBtn } from './components/PrimaryBtn';
import { SecondaryBtn } from './components/SecondaryBtn';
import { pluginEntryExtras, runLoginGuards } from '@/plugin/common';
import { savePendingRegisterReview } from '../../utils/register-review';

export const GuestView: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const navToView = useNavToView();
  const navRedirect = useSearchParam('redirect');
  const [nickname, setNickname] = useState('');

  const [{ loading }, handleCreateTemporaryUser] = useAsyncRequest(async () => {
    await string().required(t('昵称不能为空')).max(16).validate(nickname);

    if (!(await runLoginGuards())) {
      return;
    }

    const data = await createTemporaryUser(nickname);

    if (isRegisterReviewPending(data)) {
      // 待审核：保存审核凭证，由 RegisterReviewWatcher 轮询并自动登录
      savePendingRegisterReview(data);
      showToasts(
        t('当前账户需要经过审核才可使用，审核通过后将自动登录'),
        'info'
      );
      return;
    }

    setGlobalUserLoginInfo(data);
    await setUserJWT(data.token);

    if (isValidStr(navRedirect)) {
      navigate(decodeURIComponent(navRedirect));
    } else {
      navigate('/main');
    }
  }, [nickname, navigate, navRedirect]);

  return (
    <div className="w-96 text-white">
      <div className="mb-4 text-2xl">{t('创建访客')}</div>

      <div>
        <div className="mb-4">
          <div className="mb-2">{t('昵称')}</div>
          <EntryInput
            placeholder={t('想要让大家如何称呼你')}
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <PrimaryBtn loading={loading} onClick={handleCreateTemporaryUser}>
          {t('立即进入')}
        </PrimaryBtn>

        {pluginEntryExtras.map((item) => {
          const { name, render: Component } = item;

          return <Component key={name} />;
        })}

        <SecondaryBtn
          className="text-left"
          disabled={loading}
          onClick={() => navToView('/entry/login')}
        >
          <Icon icon="mdi:arrow-left" className="mr-1 inline" />
          {t('返回登录')}
        </SecondaryBtn>
      </div>
    </div>
  );
});
GuestView.displayName = 'GuestView';
