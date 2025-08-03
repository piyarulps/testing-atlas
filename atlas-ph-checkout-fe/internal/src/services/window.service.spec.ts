import { WindowService } from './window.service';

describe('WindowService', () => {
  let service: WindowService = new WindowService();

  it('Should be defined', () => {
    expect(service).toBeDefined();
  });

  it('location getter should wrap window location', () => {
    expect(service.location).toBe(window.location);
  });
});
