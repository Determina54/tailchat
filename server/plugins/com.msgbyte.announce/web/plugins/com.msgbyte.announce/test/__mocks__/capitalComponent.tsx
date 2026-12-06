import React from 'react';

/**
 * 公告插件测试用的 @capital/component 替身
 */

export const Markdown: React.FC<{ raw: string }> = ({ raw }) => (
  <div>{raw}</div>
);

export const PortalAdd = () => 0;

export const PortalRemove = () => undefined;

export const Loadable = () => () => null;
