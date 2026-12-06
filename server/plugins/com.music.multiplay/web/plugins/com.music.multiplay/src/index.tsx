import { regCustomPanel, regGroupPanel, Loadable } from '@capital/common';
import { useActiveMusicRoomStore } from './group/activeRoom';
import { Translate } from './translate';

const PLUGIN_ID = 'com.music.multiplay';

regGroupPanel({
  name: `${PLUGIN_ID}/musicroom`,
  label: 'Music Room',
  provider: PLUGIN_ID,
  render: Loadable(() => import('./group/MusicRoomPanel')),
});

/**
 * 是否展示“返回音乐房”导航栏入口
 */
function useMusicRoomIsActive(): boolean {
  return useActiveMusicRoomStore((state) => Boolean(state.cacheId));
}

regCustomPanel({
  position: 'navbar-more',
  icon: 'mdi:music',
  name: `${PLUGIN_ID}/return`,
  label: Translate.backToRoom,
  render: Loadable(() => import('./navbar/redirect'), {
    componentName: `${PLUGIN_ID}:MusicRoomRedirect`,
  }),
  useIsShow: useMusicRoomIsActive,
});
