import { AppPage } from './app.po';

describe('workspace-project App', () => {
  let page: AppPage;

  beforeEach(() => {
    page = new AppPage();
  });

  it('should display welcome message', () => {
    page.navigateTo();
    expect(page.getParagraphText()).toEqual('Welcome to angular!');
  });

  it('should not display initialization message before the button click', () => {
    expect(page.getInitializationText().isPresent()).toBeFalsy();
  });

  it('should display initialization message after the button click', () => {
    page.getInitializationButton().click();
    expect(page.getInitializationText().isDisplayed()).toBeTruthy();
  });
});
