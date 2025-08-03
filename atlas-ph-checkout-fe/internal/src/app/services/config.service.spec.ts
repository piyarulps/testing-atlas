import { ConfigService } from './config.service';

describe('ConfigService', () => {
  let service: ConfigService;

  beforeEach(() => {
    service = new ConfigService();
  });

  it('setEnvironmentUrl method should modify urls by appending at the front', () => {
    const envUrlOne = 'http://test.com';
    service.setEnvironmentUrl(envUrlOne);
    Object.keys(service.URLS).forEach((url) => {
      expect(service.URLS[url].indexOf(envUrlOne)).toEqual(0);
    });
    const envUrlTwo = 'http://test-two.com';
    service.setEnvironmentUrl(envUrlTwo);
    Object.keys(service.URLS).forEach((url) => {
      expect(service.URLS[url].indexOf(envUrlTwo)).toEqual(0);
    });
  });

  it('getEnvironmentUrl method should return the url which was set earlier', () => {
    const envUrl = 'http://test.com';
    service.setEnvironmentUrl(envUrl);
    expect(service.getEnvironmentUrl()).toEqual(envUrl);
  });

  it('setApiKey method should set apiKey', () => {
    const apiKey = 'apiKey';
    service.setApiKey(apiKey);
    expect(service.getApiKey()).toEqual(apiKey);
  });

  it('getApiKey method should return apiKey which was set earlier', () => {
    const apiKey = 'apiKey';
    service.setApiKey(apiKey);
    expect(service.getApiKey()).toEqual(apiKey);
  });
});
