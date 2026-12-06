import { localTrans } from '@capital/common';

export const Translate = {
  title: localTrans({
    'zh-CN': '用户协议',
    'en-US': 'User Agreement',
  }),
  loading: localTrans({
    'zh-CN': '正在加载用户协议...',
    'en-US': 'Loading user agreement...',
  }),
  tip: localTrans({
    'zh-CN': '请阅读以下协议内容，阅读完成后即可接受。',
    'en-US':
      'Please read the agreement below. You can accept it after reading.',
  }),
  readMore: localTrans({
    'zh-CN': '请阅读 {{seconds}} 秒后接受',
    'en-US': 'Please read for {{seconds}} more seconds',
  }),
  accept: localTrans({
    'zh-CN': '接受并继续',
    'en-US': 'Accept and continue',
  }),
  empty: localTrans({
    'zh-CN': '协议内容暂时不可用，你可以继续使用。',
    'en-US': 'Agreement content is temporarily unavailable.',
  }),
  acceptFailed: localTrans({
    'zh-CN': '接受协议失败，请重试',
    'en-US': 'Failed to accept the agreement, please try again',
  }),
  iAgree: localTrans({
    'zh-CN': '我已阅读并同意',
    'en-US': 'I have read and agree to',
  }),
  agreementLink: localTrans({
    'zh-CN': '用户协议',
    'en-US': 'the User Agreement',
  }),
  mustAgree: localTrans({
    'zh-CN': '请先阅读并同意用户协议',
    'en-US': 'Please read and accept the user agreement first',
  }),
  close: localTrans({
    'zh-CN': '关闭',
    'en-US': 'Close',
  }),
};
