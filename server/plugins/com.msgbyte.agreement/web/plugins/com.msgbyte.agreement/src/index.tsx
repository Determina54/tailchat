import { regAppOverlay } from '@capital/common';
import { AgreementGate } from './AgreementGate';

console.log('Plugin com.msgbyte.agreement is loaded');

regAppOverlay({
  name: 'com.msgbyte.agreement/gate',
  render: AgreementGate,
});
