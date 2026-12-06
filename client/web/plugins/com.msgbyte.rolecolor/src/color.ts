/**
 * 身份组颜色解析
 *
 * 颜色存储于群组配置的插件命名空间下: { [roleId]: '#RRGGBB' }
 * 优先级按 groupInfo.roles 数组先后判定，取第一个命中且颜色合法的身份组。
 */

export const ROLE_COLOR_CONFIG_KEY = 'plugin:com.msgbyte.rolecolor/colors';

export interface RoleDraft {
  _id: string;
  name: string;
  color?: string;
}

export interface RoleColorGroupInfo {
  roles: RoleDraft[];
  members: {
    userId: string;
    roles?: string[];
  }[];
  config?: Record<string, unknown>;
}

export type RoleColorMap = Record<string, string>;

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function isValidRoleColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value);
}

/**
 * 从群组配置中读取颜色映射，过滤非法值
 */
export function readRoleColorMap(
  groupInfo: Pick<RoleColorGroupInfo, 'config'>
): RoleColorMap {
  const raw = groupInfo.config?.[ROLE_COLOR_CONFIG_KEY];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const result: RoleColorMap = {};
  for (const [roleId, color] of Object.entries(
    raw as Record<string, unknown>
  )) {
    if (isValidRoleColor(color)) {
      result[roleId] = color;
    }
  }

  return result;
}

/**
 * 清理颜色映射：仅保留仍然存在的身份组
 */
export function sanitizeRoleColorMap(
  roles: RoleDraft[],
  map: RoleColorMap
): RoleColorMap {
  const validIds = new Set(roles.map((role) => role._id));
  const result: RoleColorMap = {};

  for (const [roleId, color] of Object.entries(map)) {
    if (validIds.has(roleId) && isValidRoleColor(color)) {
      result[roleId] = color;
    }
  }

  return result;
}

/**
 * 解析用户在群组中的身份组颜色
 *
 * 按身份组存在先后顺序取第一个带颜色的身份组。
 */
export function resolveRoleColor(
  groupInfo: RoleColorGroupInfo,
  userId: string
): string | undefined {
  const member = groupInfo.members?.find((item) => item.userId === userId);
  if (!member) {
    return undefined;
  }

  const userRoleIds = new Set(member.roles ?? []);
  const colorMap = readRoleColorMap(groupInfo);

  for (const role of groupInfo.roles ?? []) {
    if (userRoleIds.has(role._id) && isValidRoleColor(colorMap[role._id])) {
      return colorMap[role._id];
    }
  }

  return undefined;
}
