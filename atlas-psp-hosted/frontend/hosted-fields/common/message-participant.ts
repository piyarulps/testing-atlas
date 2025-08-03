import { FieldType } from 'common/field-type';

export enum MessageParticipant {
  CardNumber = 1,
  Cvv,
  ExpiryMonth,
  ExpiryYear,
  SDK,
  ExpiryDate,
}

const PARTICIPANT_TO_FIELD = new Array<FieldType>();
PARTICIPANT_TO_FIELD[MessageParticipant.CardNumber] = FieldType.CardNumber;
PARTICIPANT_TO_FIELD[MessageParticipant.Cvv] = FieldType.Cvv;
PARTICIPANT_TO_FIELD[MessageParticipant.ExpiryDate] = FieldType.ExpiryDate;
PARTICIPANT_TO_FIELD[MessageParticipant.ExpiryMonth] = FieldType.ExpiryMonth;
PARTICIPANT_TO_FIELD[MessageParticipant.ExpiryYear] = FieldType.ExpiryYear;

export class MessageParticipantUtils {
  public static toFieldType(participant: MessageParticipant): FieldType {
    return PARTICIPANT_TO_FIELD[participant];
  }

  public static fromFieldType(type: FieldType): MessageParticipant {
    for (const key in PARTICIPANT_TO_FIELD) {
      if (PARTICIPANT_TO_FIELD[key] === type) {
        return parseInt(key, 10);
      }
    }
  }
}
