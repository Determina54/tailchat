import { createPluginRequest } from '@capital/common';
import type { AgreementConfig, AgreementStatus } from './logic';

const request = createPluginRequest('com.msgbyte.agreement');

export function fetchAgreementConfig(): Promise<AgreementConfig> {
  return request.get('get').then((res) => res.data);
}

export function fetchAgreementStatus(): Promise<AgreementStatus> {
  return request.get('status').then((res) => res.data);
}

export function acceptAgreement(
  version: number,
  locale: string
): Promise<{ accepted: boolean; version: number }> {
  return request.post('accept', { version, locale }).then((res) => res.data);
}
