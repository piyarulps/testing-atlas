import * as Logger from 'sdk/logger';
import { CardValidationPatterns, LogMessage } from 'hosted-utils';

declare let paysafe: any;

interface Consumer {
  (patterns: CardValidationPatterns): void;
}

class CardValidationPatternsStorage {
  private cardValidationPatterns: CardValidationPatterns;

  private waitingConsumers = new Array<Consumer>();

  private areLoaded = false;

  obtain(consumer: Consumer): void {
    if (this.cardValidationPatterns != null || this.areLoaded) {
      consumer(this.cardValidationPatterns);
    } else {
      this.waitingConsumers.push(consumer);
    }
  }

  handleCardValidationPatternsLoad(instanceId: string): void {
    this.areLoaded = true;
    if (!paysafe.cardValidationPatterns) {
      Logger.log(LogMessage.createCardValidationPatternsNotFoundMessage(), instanceId);
    } else {
      this.cardValidationPatterns = paysafe.cardValidationPatterns as CardValidationPatterns;
      this.notifyWaitingConsumers();
    }
  }

  private notifyWaitingConsumers(): void {
    for (const waitingConsumer of this.waitingConsumers) {
      waitingConsumer(this.cardValidationPatterns);
    }
    this.waitingConsumers.length = 0;
  }
}

export { CardValidationPatternsStorage, Consumer };
