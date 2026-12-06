import {
  regAppOverlay,
  regEntryExtra,
  regLoginGuard,
  showToasts,
} from '@capital/common';
import {
  ensureAgreementConfigLoaded,
  getAgreementConsentState,
} from './consentStore';
import { getAcceptedVersion, isConsentSatisfied } from './logic';
import { AgreementConsent } from './AgreementConsent';
import { AgreementGate } from './AgreementGate';
import { Translate } from './translate';

console.log('Plugin com.msgbyte.agreement is loaded');

regAppOverlay({
  name: 'com.msgbyte.agreement/gate',
  render: AgreementGate,
});

regEntryExtra({
  name: 'com.msgbyte.agreement/consent',
  render: AgreementConsent,
});

regLoginGuard({
  name: 'com.msgbyte.agreement/guard',
  async check() {
    const config = await ensureAgreementConfigLoaded();

    // 配置不可用或未启用时不拦截(fail-open)
    if (!config || config.enabled !== true) {
      return true;
    }

    const state = getAgreementConsentState();
    if (isConsentSatisfied(config, state.checked, getAcceptedVersion())) {
      return true;
    }

    showToasts(Translate.mustAgree, 'warning');
    return false;
  },
});
