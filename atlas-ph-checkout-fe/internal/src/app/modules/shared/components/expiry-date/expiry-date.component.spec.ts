import { CommonModule } from '@angular/common';
import {
  async,
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick
} from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../../../services/event.service';
import { UtilService } from '../../../../services/util.service';
import { ExpiryDateComponent } from './expiry-date.component';

describe('ExpiryDateComponent', () => {
  let fixture: ComponentFixture<ExpiryDateComponent>;
  let comp: ExpiryDateComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExpiryDateComponent],
      imports: [FormsModule, CommonModule],
      providers: [UtilService, EventService]
    });
  });

  beforeEach(async(() => {
    TestBed.compileComponents().then(() => {
      fixture = TestBed.createComponent(ExpiryDateComponent);
      comp = fixture.componentInstance;
      fixture.detectChanges();
      comp.touchedFn = (val: string) => {};
    });
  }));

  it('should be defined', () => {
    expect(comp).toBeDefined();
  });

  it('should populate month and year fields on initialization', () => {
    expect(comp.filteredMonths.length).toEqual(12);
    expect(comp.filteredYears.length).toEqual(20);
  });

  it('should register click listener on body on initialization', fakeAsync(() => {
    comp.showMonthSuggestions = true;
    comp.showYearSuggestions = true;
    document.body.click();
    tick();
    expect(comp.showMonthSuggestions).toEqual(false);
    expect(comp.showYearSuggestions).toEqual(false);
  }));

  it("click events from inside the element shouldn't close the suggestion lists", fakeAsync(() => {
    comp.showMonthSuggestions = true;
    comp.showYearSuggestions = true;
    fixture.nativeElement.click();
    tick();
    expect(comp.showMonthSuggestions).toEqual(true);
    expect(comp.showYearSuggestions).toEqual(true);
  }));

  it('ngDestroy method should clean up click listener', fakeAsync(() => {
    comp.ngOnDestroy();
    comp.showMonthSuggestions = true;
    comp.showYearSuggestions = true;
    document.body.click();
    tick();
    expect(comp.showMonthSuggestions).toEqual(true);
    expect(comp.showYearSuggestions).toEqual(true);
  }));

  it('registerOnChange method should store change callback value into internal property', () => {
    comp.changeFn = null;
    const callback = () => {};
    comp.registerOnChange(callback);
    expect(comp.changeFn).toEqual(callback);
  });

  it('registerOnToched method should store change callback value into internal property', () => {
    comp.touchedFn = null;
    const callback = () => {};
    comp.registerOnTouched(callback);
    expect(comp.touchedFn).toEqual(callback);
  });

  it('writeValue method should accept valid values only', () => {
    comp.writeValue(undefined);
    expect(comp.data.month).toEqual(undefined);
    expect(comp.data.year).toEqual(undefined);
    comp.writeValue('');
    expect(comp.data.month).toEqual(undefined);
    expect(comp.data.year).toEqual(undefined);
    comp.writeValue('12 / ' + new Date().getFullYear().toString().substring(2));
    expect(comp.data.month).toEqual('12');
    expect(comp.data.year).toEqual(
      '20' + new Date().getFullYear().toString().substring(2)
    );
  });

  it('onValueChanged method should filter values properly', () => {
    comp.registerOnChange(() => {});
    spyOn(comp, 'changeFn');
    comp.data.month = '10';
    comp.data.year = '20' + new Date().getFullYear().toString().substring(2);
    comp.onValueChanged('12', 'month');
    expect(comp.filteredMonths.length).toEqual(1);
    expect(comp.filteredYears.length).toEqual(20);
    expect(comp.changeFn).toHaveBeenCalledWith(
      '10 / ' + new Date().getFullYear().toString().substring(2)
    );
  });

  it('selectItem should assign selected item value to the model', () => {
    comp.registerOnChange(() => {});
    spyOn(comp, 'changeFn');
    comp.data.month = '12';
    comp.data.year = '20' + new Date().getFullYear().toString().substring(2);
    comp.selectItem('10', 'month');
    expect(comp.changeFn).toHaveBeenCalledWith(
      '10 / ' + new Date().getFullYear().toString().substring(2)
    );
    expect(comp.showMonthSuggestions).toEqual(false);
    expect(comp.showYearSuggestions).toEqual(false);
    comp.selectItem('22', 'year');
  });

  it('showSuggestions method should show the suggestion list accordingly', () => {
    comp.showSuggestions('month');
    expect(comp.showMonthSuggestions).toEqual(true);
    expect(comp.showYearSuggestions).toEqual(false);
    comp.showSuggestions('year');
    expect(comp.showMonthSuggestions).toEqual(false);
    expect(comp.showYearSuggestions).toEqual(true);
    comp.showMonthSuggestions = false;
    comp.showYearSuggestions = false;
    comp.showSuggestions(undefined);
    expect(comp.showMonthSuggestions).toEqual(false);
    expect(comp.showYearSuggestions).toEqual(false);
  });

  it('onKeyDown method should accept numeric keys', () => {
    let event = {
      keyCode: 49,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    spyOn(event, 'stopPropagation').and.callThrough();
    spyOn(event, 'preventDefault').and.callThrough();
    comp.onKeyDown(event, 'month');
    expect(comp.showMonthSuggestions).toEqual(true);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    event = {
      keyCode: 55,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    spyOn(event, 'stopPropagation').and.callThrough();
    spyOn(event, 'preventDefault').and.callThrough();
    comp.onKeyDown(event, 'year');
    expect(comp.showYearSuggestions).toEqual(true);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    event = {
      keyCode: 38,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    spyOn(event, 'stopPropagation').and.callThrough();
    spyOn(event, 'preventDefault').and.callThrough();
    comp.onKeyDown(event, 'month');
  });
});
