import { db } from 'tailchat-server-sdk';

const { getModelForClass, prop, modelOptions, TimeStamps, index } = db;

/**
 * 用户接受协议的记录
 *
 * 每个用户只保留最新一次接受的记录。
 */
@modelOptions({
  options: {
    customName: 'p_agreement_acceptance',
  },
})
@index({ userId: 1 }, { unique: true })
export class AgreementAcceptance extends TimeStamps implements db.Base {
  _id: db.Types.ObjectId;
  id: string;

  @prop()
  userId: string;

  @prop({ default: 0 })
  version: number;

  @prop({ default: '' })
  locale: string;

  @prop()
  acceptedAt: Date;
}

export type AgreementAcceptanceDocument = db.DocumentType<AgreementAcceptance>;

const model = getModelForClass(AgreementAcceptance);

export type AgreementAcceptanceModel = typeof model;

export default model;
