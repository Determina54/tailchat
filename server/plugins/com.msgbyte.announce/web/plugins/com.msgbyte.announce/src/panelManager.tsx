import { PortalAdd, PortalRemove } from '@capital/component';
import React from 'react';
import { AnnouncementPanel } from './AnnouncementPanel';

let portalKey: number | null = null;

/**
 * 打开公告浮动面板
 */
export function openAnnouncementPanel(): void {
  if (portalKey !== null) {
    return;
  }

  const key = PortalAdd(
    <AnnouncementPanel
      onClose={() => {
        closeAnnouncementPanel();
      }}
      onUnmount={() => {
        // 宿主卸载(如退出登录)时同步重置，避免之后无法再次打开
        if (portalKey === key) {
          portalKey = null;
        }
      }}
    />
  );
  portalKey = key;
}

/**
 * 关闭公告浮动面板
 */
export function closeAnnouncementPanel(): void {
  if (portalKey === null) {
    return;
  }

  PortalRemove(portalKey);
  portalKey = null;
}
