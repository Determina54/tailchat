import { useNavigate } from '@capital/common';
import React, { useEffect } from 'react';
import { openAnnouncementPanel } from './panelManager';

/**
 * 导航栏公告入口
 *
 * 该组件由 /main/custom/... 路由渲染。
 * 点击导航栏图标后立即打开浮动面板，并返回上一页，
 * 使公告面板常驻的同时不打断当前浏览的页面。
 */
export const AnnounceNavbarEntry: React.FC = React.memo(() => {
  const navigate = useNavigate();

  useEffect(() => {
    openAnnouncementPanel();

    const historyState = window.history.state as { idx?: number } | null;
    if (typeof historyState?.idx === 'number' && historyState.idx > 0) {
      navigate(-1);
    } else {
      navigate('/main/personal/friends', { replace: true });
    }
  }, [navigate]);

  return null;
});
AnnounceNavbarEntry.displayName = 'AnnounceNavbarEntry';

export default AnnounceNavbarEntry;
