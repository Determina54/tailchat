import { useNavigate } from '@capital/common';
import React, { useEffect } from 'react';
import { activeMusicRoomStore } from '../group/activeRoom';

/**
 * 返回当前音乐房间
 *
 * 该组件由 /main/custom/... 路由渲染，挂载后立即跳转回音乐面板。
 */
export const MusicRoomRedirect: React.FC = React.memo(() => {
  const navigate = useNavigate();

  useEffect(() => {
    const { groupId, panelId } = activeMusicRoomStore.getState();
    if (groupId && panelId) {
      navigate(`/main/group/${groupId}/${panelId}`);
    } else {
      navigate('/main/personal/friends', { replace: true });
    }
  }, [navigate]);

  return null;
});
MusicRoomRedirect.displayName = 'MusicRoomRedirect';

export default MusicRoomRedirect;
