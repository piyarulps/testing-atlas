import { CloseCallback, ModifySavedCardCallback, ResultCallback } from 'sdk/public-api';

export type CallbackWrapper = {
    resultCallback: ResultCallback;
    closeCallback?: CloseCallback;
    modifySavedCardCallback?: ModifySavedCardCallback;
  }
