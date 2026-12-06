import React from 'react';

/**
 * 测试用的 @capital/component 替身
 */
export const GroupPanelContainer: React.FC<
  React.PropsWithChildren<{ groupId: string; panelId: string }>
> = ({ children }) => <div data-testid="panel">{children}</div>;

export const Button: React.FC<React.PropsWithChildren> = ({ children }) => (
  <button type="button">{children}</button>
);

export const Avatar: React.FC = () => null;

/**
 * 保持组件存活的高阶组件替身
 */
export function withKeepAliveOverlay<P>(
  Component: React.ComponentType<P>,
  config?: { cacheId: string | ((props: P) => string) }
): React.ComponentType<P> {
  void config;
  return Component;
}

export const unmountKeepAlive = () => undefined;
