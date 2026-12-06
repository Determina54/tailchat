import { localTrans } from '@capital/common';

export const Translate = {
  title: localTrans({
    'zh-CN': '身份组颜色',
    'en-US': 'Role colors',
  }),
  tip: localTrans({
    'zh-CN':
      '为身份组设置颜色。成员的显示颜色按身份组先后顺序，取第一个设置了颜色的身份组。',
    'en-US':
      'Set a color for each role. A member uses the first colored role in role order.',
  }),
  save: localTrans({
    'zh-CN': '保存颜色',
    'en-US': 'Save colors',
  }),
  clear: localTrans({
    'zh-CN': '清除',
    'en-US': 'Clear',
  }),
  empty: localTrans({
    'zh-CN': '当前群组还没有身份组',
    'en-US': 'This group has no roles yet',
  }),
  saved: localTrans({
    'zh-CN': '身份组颜色已保存',
    'en-US': 'Role colors saved',
  }),
};
