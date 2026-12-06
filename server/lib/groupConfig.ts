/**
 * 群组配置合并工具
 *
 * NOTICE: 不能使用 `config.${configName}` 作为 MongoDB 的 $set 路径，
 * 因为 Mongoose 会把路径中的点号解析为嵌套字段。
 * 插件配置键(如 `plugin:com.msgbyte.rolecolor/colors`)本身包含点号，
 * 会被拆成嵌套对象，导致读取平铺键时拿不到值。
 *
 * 因此这里始终把 configName 当作平铺键，整体替换 config 字段。
 */
export function mergeGroupConfig(
  current: unknown,
  configName: string,
  configValue: unknown
): Record<string, unknown> {
  const base =
    current && typeof current === 'object' && !Array.isArray(current)
      ? (current as Record<string, unknown>)
      : {};

  return {
    ...base,
    [configName]: configValue,
  };
}
