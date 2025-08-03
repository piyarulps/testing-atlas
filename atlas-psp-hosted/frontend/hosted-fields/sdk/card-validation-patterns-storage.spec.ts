import * as Logger from 'sdk/logger';
import { CardValidationPatternsStorage } from 'sdk/card-validation-patterns-storage';
import { instanceContext } from 'common/instance-context';
import { StorageManager } from 'sdk/card-validation-patterns-storage-manager';
import { CardValidationPatterns, LogType } from 'hosted-utils';

describe('[UNIT TEST] card validation patterns storage.', () => {
  let loggerSpy: jasmine.Spy;
  const expectedPatterns: CardValidationPatterns = {
    VISA: {
      name: 'Visa',
      pattern: '/^4\\d*$/',
      lengths: [16],
      codeLength: 3,
    },
  };

  beforeEach(() => {
    loggerSpy = spyOn(Logger, 'log').and.stub();
  });

  it('should log error if credit cards json is not present in global space', () => {
    (window as any).paysafe = {};
    const storage = new CardValidationPatternsStorage();

    storage.handleCardValidationPatternsLoad('instanceId');

    expect(loggerSpy).toHaveBeenCalled();
    const errorMessage = getLoggerMessageFor(0);
    expect(errorMessage.type).toEqual(LogType.ERROR);
    expect(errorMessage.message).toEqual('Card validation patterns not found!');
  });

  it('should notify any waiting consumers registered before successful credit cards json load', (done: DoneFn) => {
    (window as any).paysafe = { cardValidationPatterns: expectedPatterns };
    const storage = new CardValidationPatternsStorage();

    storage.obtain((patterns: CardValidationPatterns) => {
      expect(patterns).toEqual(expectedPatterns);
      done();
    });

    storage.handleCardValidationPatternsLoad('instanceId');
  });

  it('should notify any consumers registered after successful credit cards json load', (done: DoneFn) => {
    (window as any).paysafe = { cardValidationPatterns: expectedPatterns };
    const storage = new CardValidationPatternsStorage();

    storage.handleCardValidationPatternsLoad('instanceId');

    storage.obtain((patterns: CardValidationPatterns) => {
      expect(patterns).toEqual(expectedPatterns);
      done();
    });
  });

  it('should initiate JSONP retrival of card validation patterns when manager instance is initially called', () => {
    const scriptElement = document.createElement('script');
    const headElement = document.getElementsByTagName('head')[0];
    const headAppendChildSpy = spyOn(headElement, 'appendChild').and.stub();
    spyOn(document, 'createElement').and.returnValue(scriptElement);
    spyOn(document, 'getElementsByTagName').and.returnValue([headElement] as any);
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      apiKey: 'apiKey',
      environmentUrl: 'https://example.com/',
      assetUrl: 'https://example.com/',
      hasExpiryDate: false,
    });

    const instance = StorageManager.instance('instanceId');

    expect(instance).toBeDefined();

    expect(scriptElement.type).toEqual('text/javascript');
    expect(scriptElement.src).toEqual('https://example.com/js/common/credit-cards.js');
    expect(headAppendChildSpy).toHaveBeenCalledWith(scriptElement);
  });

  function getLoggerMessageFor(callNumber: number): any {
    return loggerSpy.calls.argsFor(callNumber)[0];
  }
});
