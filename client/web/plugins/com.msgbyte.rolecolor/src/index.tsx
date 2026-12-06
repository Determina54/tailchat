import {
  regPluginGroupConfigItem,
  regUserRoleColorResolver,
} from '@capital/common';
import { Loadable } from '@capital/component';
import { ROLE_COLOR_CONFIG_KEY, resolveRoleColor } from './color';
import { Translate } from './translate';

const PLUGIN_ID = 'com.msgbyte.rolecolor';

console.log(`Plugin ${PLUGIN_ID} is loaded`);

const RoleColorConfig = Loadable(
  () => import('./RoleColorConfig').then((module) => module.default),
  {
    componentName: `${PLUGIN_ID}:RoleColorConfig`,
  }
);

regPluginGroupConfigItem({
  name: `${PLUGIN_ID}/colors`,
  title: Translate.title,
  tip: Translate.tip,
  component: RoleColorConfig,
});

regUserRoleColorResolver((groupInfo, userId) => {
  return resolveRoleColor(
    {
      roles: groupInfo.roles,
      members: groupInfo.members,
      config: groupInfo.config as Record<string, unknown>,
    },
    userId
  );
});

export { ROLE_COLOR_CONFIG_KEY };
