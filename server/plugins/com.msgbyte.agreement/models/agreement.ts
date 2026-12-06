import { db } from 'tailchat-server-sdk';
import type { AgreementLocales } from '../services/agreementLogic';

const { getModelForClass, prop, modelOptions, TimeStamps, Severity, index } =
  db;

export const AGREEMENT_CONFIG_KEY = 'default';

/**
 * 用户协议配置（单例文档）
 *
 * 使用固定的 key 保证全局只有一份配置。
 */
@modelOptions({
  options: {
    customName: 'p_agreement_config',
    allowMixed: Severity.ALLOW,
  },
})
@index({ key: 1 }, { unique: true })
export class AgreementConfig extends TimeStamps implements db.Base {
  _id: db.Types.ObjectId;
  id: string;

  @prop({ default: AGREEMENT_CONFIG_KEY })
  key: string;

  /**
   * 是否启用登录协议门禁
   */
  @prop({ default: false })
  enabled: boolean;

  /**
   * 协议版本，内容变化时自动递增
   */
  @prop({ default: 0 })
  version: number;

  /**
   * 最短阅读时间（秒）
   */
  @prop({ default: 15 })
  minReadSeconds: number;

  /**
   * 各语言的协议内容，key 为语言代码
   */
  @prop()
  locales: AgreementLocales;
}

export type AgreementConfigDocument = db.DocumentType<AgreementConfig>;

const model = getModelForClass(AgreementConfig);

export type AgreementConfigModel = typeof model;

export default model;
