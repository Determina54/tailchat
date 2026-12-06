import { useKeepAliveStore } from './store';

export { KeepAliveOverlayHost } from './KeepAliveOverlayHost';
export { withKeepAliveOverlay } from './withKeepAliveOverlay';

/**
 * 卸载指定 cacheId 的缓存组件
 *
 * 用于需要显式结束缓存组件的场景，例如退出音乐房间。
 */
export function unmountKeepAlive(cacheId: string): void {
  useKeepAliveStore.getState().unmount(cacheId);
}
