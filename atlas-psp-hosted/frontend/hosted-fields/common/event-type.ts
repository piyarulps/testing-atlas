/**
 * Holds all events used for internal communication/coordination between SDK and hosted fields
 */
export enum InternalEvent {
  FrameReady = 1,
  AllFramesReady,
  TokenizationRequest,
  CardPatternsLoaded,
  Log,
  LoadingLog,
  ThreeDSFinished,
  ThreeDSAuthenticationRequest,
  ThreeDSAuthenticationResponse,
  UpdateInvalidFieldState,
  TokenizationRequestThreeDsV2,
  ThreeDSv2AuthenticationRequest,
  Autofill,
  TriggerValidateFieldState,
  UnlockTokenizeFunction,
}

/**
 * Holds all events triggered by user interactions
 */
export enum InteractionEvent {
  Focus = 100,
  Blur,
  Valid,
  Invalid,
  FieldValueChange,
  CardBrandRecognition,
  InvalidCharacter,
  Submit,
}

export class InteractionEventUtils {
  private static readonly all = [
    InteractionEvent.Focus,
    InteractionEvent.Blur,
    InteractionEvent.Valid,
    InteractionEvent.Invalid,
    InteractionEvent.FieldValueChange,
    InteractionEvent.CardBrandRecognition,
    InteractionEvent.InvalidCharacter,
    InteractionEvent.Submit,
  ];

  public static fromString(value: string): InteractionEvent {
    value = value.toLowerCase().trim();
    for (const event of InteractionEventUtils.all) {
      if (InteractionEvent[event].toLowerCase() === value) {
        return event;
      }
    }
  }

  public static toPropertyName(interactionEvent: InteractionEvent): string {
    const name = InteractionEvent[interactionEvent];
    return name.charAt(0).toLowerCase() + name.substring(1);
  }
}
