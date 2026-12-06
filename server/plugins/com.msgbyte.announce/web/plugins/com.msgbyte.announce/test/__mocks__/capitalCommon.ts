/**
 * 公告插件测试用的 @capital/common 替身
 */

export const localTrans = (trans: { 'zh-CN': string; 'en-US': string }) =>
  trans['zh-CN'] || trans['en-US'] || '';

export const Loadable = () => () => null;

export const regCustomPanel = () => undefined;

export const regSocketEventListener = () => undefined;

export const showNotification = () => () => undefined;

export const showToasts = () => undefined;

export const createPluginRequest = () => ({
  get: async () => ({ data: undefined }),
  post: async () => ({ data: undefined }),
});

export const useNavigate = () => () => undefined;
