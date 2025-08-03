import { constructLogDetails } from 'common/utilities';
import { SDKCommunication } from 'internal/sdk-communication';
import { FieldInfo, fieldInfo } from 'internal/field-info';
import { FieldType, FieldTypeUtils } from 'common/field-type';
import { Logger, LogMessage } from 'hosted-utils';
import { MessageParticipant, MessageParticipantUtils } from 'common/message-participant';

export function collectFrameReferences(message: string, frames: any): void {
  try {
    for (let i = 0; i < frames.length; i++) {
      try {
        const frame = frames[i];
        if (frame.location.href === window.location.href) {
          const hostedFieldInfo = frame.document.fieldInfo as FieldInfo;

          if (hostedFieldInfo.instanceId === fieldInfo.instanceId) {
            const recipientType = MessageParticipantUtils.fromFieldType(hostedFieldInfo.type);
            SDKCommunication.add(recipientType, frame);
          }
        }
      } catch (internalError) {
        // empty
      }
    }
  } catch (error) {
    // empty
  }
  validateFramesConfiguration(message);
}

function validateFramesConfiguration(allFieldsReadyMessage: string): void {
  const expectedFrames: Array<string> = [
    FieldTypeUtils.humanize(FieldType.CardNumber),
    FieldTypeUtils.humanize(FieldType.Cvv),
  ];

  const loadedFrames = new Array<string>();
  SDKCommunication.forEach((frame: MessageParticipant, reference: Window) => {
    if (frame !== MessageParticipant.SDK) {
      loadedFrames.push(FieldTypeUtils.humanize((reference.document as any).fieldInfo.type));
    }
  });

  if (allFieldsReadyMessage === 'ExpiryDateConfiguration') {
    expectedFrames.push(FieldTypeUtils.humanize(FieldType.ExpiryDate));
  } else if (allFieldsReadyMessage === 'ExpiryMonthConfiguration') {
    expectedFrames.push(FieldTypeUtils.humanize(FieldType.ExpiryMonth), FieldTypeUtils.humanize(FieldType.ExpiryYear));
  }

  validateExpectedFrames(loadedFrames, expectedFrames);
}

function validateExpectedFrames(loadedFrames: Array<string>, expectedFrames: Array<string>): void {
  if (loadedFrames.length !== expectedFrames.length) {
    const expectedFramesSet = expectedFrames.toString();
    const loadedFramesSet = loadedFrames.length > 0 ? loadedFrames.toString() : 'no fields';
    Logger.log(
      LogMessage.createUnexpectedFramesSetErrorMessage(expectedFramesSet, loadedFramesSet),
      constructLogDetails(fieldInfo.instanceId),
    );
  } else if (fieldInfo.type === FieldType.CardNumber) {
    Logger.log(LogMessage.createAllFieldsInitializedMessage(), constructLogDetails(fieldInfo.instanceId));
  }
}

SDKCommunication.add(MessageParticipant.SDK, window.parent);
