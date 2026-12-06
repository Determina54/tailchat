import React, { useMemo } from 'react';
import {
  isValidStr,
  useCachedUserInfo,
  useFriendNickname,
  getUserRoleColor,
  useGroupInfo,
} from 'tailchat-shared';
import { useGroupIdContext } from '@/context/GroupIdContext';

interface UserNameProps {
  userId: string;
  className?: string;
  style?: React.CSSProperties;
  showDiscriminator?: boolean;
  fallbackName?: string;
}

/**
 * 获取用户在当前群组中的身份组颜色
 *
 * NOTICE: 依赖 Redux 中的群组信息，只能在群组上下文(主界面)中使用。
 * 没有群组上下文时返回 undefined。
 */
export function useUserRoleColor(
  userId: string,
  groupId?: string
): string | undefined {
  const contextGroupId = useGroupIdContext();
  const targetGroupId = groupId ?? contextGroupId;
  const groupInfo = useGroupInfo(targetGroupId);

  return useMemo(() => {
    if (!groupInfo) {
      return undefined;
    }

    return getUserRoleColor(groupInfo, userId);
  }, [groupInfo, userId]);
}

const UserNameDiscriminator: React.FC<{ discriminator: string }> = React.memo(
  ({ discriminator }) => {
    return (
      <span className="text-gray-500 dark:text-gray-300 opacity-0 group-hover:opacity-100">
        #{discriminator}
      </span>
    );
  }
);
UserNameDiscriminator.displayName = 'UserNameDiscriminator';

/**
 * 纯净版的 UserName, 无需redux上下文
 */
export const UserNamePure: React.FC<UserNameProps> = React.memo((props) => {
  const { userId, showDiscriminator, className, style, fallbackName } = props;
  const cachedUserInfo = useCachedUserInfo(userId);

  return (
    <span className={className} style={style}>
      {cachedUserInfo.nickname ??
        (isValidStr(fallbackName) ? fallbackName : <span>&nbsp;</span>)}

      {showDiscriminator && (
        <UserNameDiscriminator discriminator={cachedUserInfo.discriminator} />
      )}
    </span>
  );
});
UserNamePure.displayName = 'UserNamePure';

/**
 * 增加好友名称patch的 UserName
 */
export const UserName: React.FC<UserNameProps> = React.memo((props) => {
  const { userId, showDiscriminator, className, style, fallbackName } = props;
  const cachedUserInfo = useCachedUserInfo(userId);
  const friendNickname = useFriendNickname(userId);
  const groupId = useGroupIdContext();

  if (!groupId) {
    return (
      <span className={className} style={style}>
        {friendsAwareName(
          friendNickname,
          cachedUserInfo.nickname,
          fallbackName
        )}

        {showDiscriminator && (
          <UserNameDiscriminator discriminator={cachedUserInfo.discriminator} />
        )}
      </span>
    );
  }

  return (
    <UserNameWithRoleColor
      {...props}
      friendNickname={friendNickname}
      nickname={cachedUserInfo.nickname}
      discriminator={cachedUserInfo.discriminator}
    />
  );
});
UserName.displayName = 'UserName';

interface UserNameWithRoleColorProps extends UserNameProps {
  friendNickname?: string | null;
  nickname?: string | null;
  discriminator?: string;
}

const UserNameWithRoleColor: React.FC<UserNameWithRoleColorProps> = React.memo(
  (props) => {
    const { userId, showDiscriminator, className, style, fallbackName } = props;
    const groupId = useGroupIdContext();
    const color = useUserRoleColor(userId, groupId);

    return (
      <span className={className} style={color ? { ...style, color } : style}>
        {friendsAwareName(props.friendNickname, props.nickname, fallbackName)}

        {showDiscriminator && (
          <UserNameDiscriminator discriminator={props.discriminator ?? ''} />
        )}
      </span>
    );
  }
);
UserNameWithRoleColor.displayName = 'UserNameWithRoleColor';

function friendsAwareName(
  friendNickname: string | null | undefined,
  nickname: string | null | undefined,
  fallbackName?: string
): React.ReactNode {
  if (friendNickname) {
    return (
      <>
        {friendNickname}
        <span className="opacity-60">({nickname})</span>
      </>
    );
  }

  return (
    nickname ?? (isValidStr(fallbackName) ? fallbackName : <span>&nbsp;</span>)
  );
}
