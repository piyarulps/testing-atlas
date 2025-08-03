import { TestBed } from '@angular/core/testing';
import { GlobalStateService } from './global-state.service';

describe('GlobalStateService', () => {
  let service: GlobalStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GlobalStateService]
    });
    service = TestBed.get(GlobalStateService);
  });

  it('setDeletedPaymentHandleIds method should store deleted payment handles ids', () => {
    const deletedPaymentHandleIds = ['one', 'two'];
    service.setDeletedPaymentHandleIds(deletedPaymentHandleIds);
    service.getDeletedPaymentHandleIds().forEach((value, index) => {
      expect(value).toEqual(deletedPaymentHandleIds[index]);
    });
  });

  it('getDeletedPaymentHandleIds method should return a new copy of deleted payment handles ids', () => {
    const deletedPaymentHandleIds = ['one', 'two'];
    service.setDeletedPaymentHandleIds(deletedPaymentHandleIds);
    expect(
      service.getDeletedPaymentHandleIds() !== deletedPaymentHandleIds
    ).toEqual(true);
  });
});
