import { CardValidationPatternsStorage } from 'sdk/card-validation-patterns-storage';
import { instanceContext } from 'common/instance-context';

let storage: CardValidationPatternsStorage;

export class StorageManager {
  public static instance(instanceId: string): CardValidationPatternsStorage {
    if (storage == null) {
      storage = new CardValidationPatternsStorage();
      StorageManager.invokeJSONP(instanceId);
    }
    return storage;
  }

  private static invokeJSONP(instanceId: string): void {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    (script as any).onreadystatechange = function onready(): void {
      if (this.readyState === 'loaded' || this.readyState === 'complete') {
        storage.handleCardValidationPatternsLoad(instanceId);
      }
    };
    script.onload = (): void =>
      storage.handleCardValidationPatternsLoad(instanceId);
    script.onerror = (): void =>
      storage.handleCardValidationPatternsLoad(instanceId);
    script.src = `${instanceContext.forInstanceId(instanceId).assetUrl}js/common/credit-cards.js`;
    document.getElementsByTagName('head')[0].appendChild(script);
  }
}
