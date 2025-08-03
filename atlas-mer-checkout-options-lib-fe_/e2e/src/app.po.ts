import { browser, by, element, ElementFinder } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get('/');
  }

  getParagraphText() {
    return element(by.css('app-root h1')).getText() as Promise<string>;
  }

  getInitializationButton() {
    return element(by.css('app-root #initialization .init-btn')) as ElementFinder;
  }

  getInitializationText() {
    return element(by.css('app-root #initialization .init-msg')) as ElementFinder;
  }
}
