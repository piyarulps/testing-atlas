import {
  Component,
  ElementRef,
  forwardRef,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { fromEvent, Subscription } from 'rxjs';

@Component({
  selector: 'app-expiry-date',
  templateUrl: 'expiry-date.component.html',
  styleUrls: ['expiry-date.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ExpiryDateComponent),
      multi: true
    }
  ]
})
export class ExpiryDateComponent
  implements OnInit, ControlValueAccessor, OnDestroy
{
  private value: string;

  private globalClickListener: Subscription;

  private months: string[] = [];

  private years: string[] = [];

  @ViewChild('year') year: ElementRef;

  data = {
    month: undefined as string,
    year: undefined as string
  };

  filteredMonths: string[] = [];

  filteredYears: string[] = [];

  showMonthSuggestions: boolean;

  showYearSuggestions: boolean;

  enbaleDropdowns: boolean;

  monthMask: Array<any> = this.prepareMask(2);
  yearMask: Array<any> = this.prepareMask(4);

  touchedFn: (val: any) => void;

  changeFn: (val: any) => void;

  constructor(private elementRef: ElementRef) {}

  ngOnInit() {
    this.populateYearsAndMonths();
    this.registerGlobalClickListener();
    this.enbaleDropdowns = false; // to display or hide the dropdown suggestions of month and year
  }

  ngOnDestroy() {
    if (this.globalClickListener) {
      this.globalClickListener.unsubscribe();
    }
  }

  private populateYearsAndMonths() {
    const date = new Date();
    this.months = this.populateArray(1, 1, 12);
    this.years = this.populateArray(date.getFullYear(), 1, 20);
    this.filteredMonths = this.months;
    this.filteredYears = this.years;
  }

  private registerGlobalClickListener() {
    this.globalClickListener = fromEvent(
      document.body,
      'click'
    ).subscribe((event: MouseEvent) => {
      if (!this.elementRef.nativeElement.contains(event.target)) {
        this.showMonthSuggestions = false;
        this.showYearSuggestions = false;
      }
    });
  }

  private populateArray(
    start: number,
    incrementBy: number,
    noOfItems: number
  ): string[] {
    const data = [];
    for (let i = 0; i < noOfItems; i++) {
      let item = (start + i * incrementBy).toString();
      item = item.length === 1 ? `0${item}` : item.toString();
      data.push(item);
    }
    return data;
  }

  private emitValue() {
    let month = this.data.month || '00';
    let year = this.data.year;
    month = (month || '').length === 2 ? month : `0${month}`;
    if (
      parseInt(year, 10) >= parseInt(this.years[0], 10) &&
      parseInt(year, 10) <= parseInt(this.years[this.years.length - 1], 10)
    ) {
      year = (year || '').length === 4 ? year.slice(2) : '';
    } else {
      year = '';
    }
    this.value = `${month} / ${year}`;
    this.changeFn(this.value);
  }

  registerOnChange(fn: (val: any) => void) {
    this.changeFn = fn;
  }

  registerOnTouched(fn: (val: any) => void) {
    this.touchedFn = fn;
  }

  writeValue(val: string) {
    if (val && val.split('/').length === 2) {
      this.value = val;
      this.data.month = this.value.split('/')[0].trim();
      this.data.year = `20${this.value.split('/')[1].trim()}`;
    }
  }

  onValueChanged(value: string, type: string) {
    if (type === 'month') {
      this.filteredMonths = this.months.filter((v) => v.indexOf(value) > -1);
      this.showMonthSuggestions = true;
      this.showYearSuggestions = false;
    } else if (type === 'year') {
      this.filteredYears = this.years.filter((v) => v.indexOf(value) > -1);
      this.showYearSuggestions = true;
      this.showMonthSuggestions = false;
    }
    this.emitValue();
  }

  onKeyDown(event: KeyboardEvent, source: string) {
    const keyCode = event.keyCode || event.charCode || event.which;
    if (keyCode === 9) {
      this.showMonthSuggestions = false;
      this.showYearSuggestions = false;
    } else if (source === 'month') {
      this.showMonthSuggestions = true;
    } else if (source === 'year') {
      this.showYearSuggestions = true;
    }
    if ([38, 40].indexOf(keyCode) > -1) {
      this.handleArrowNavigation(event);
    }
    if (keyCode === 13) {
      this.handleEnterKey(event);
    }
    this.touchedFn(this.value);
  }

  navigateToNextElement() {
    if (this.data.month.length > 1) {
      setTimeout(() => this.year.nativeElement.focus());
    }
  }

  private handleEnterKey(event: KeyboardEvent) {
    const focusedElement = document.querySelector('.focused') as HTMLDivElement;
    if (!focusedElement) {
      return;
    }
    if (this.showMonthSuggestions) {
      this.selectItem(focusedElement.textContent.trim(), 'month');
    } else if (this.showYearSuggestions) {
      this.selectItem(focusedElement.textContent.trim(), 'year');
    }
  }

  private handleArrowNavigation(event: KeyboardEvent) {
    const selector = '.suggestion';
    const allElementsLength = document.querySelectorAll(selector).length;
    if (allElementsLength === 0) {
      return;
    }
    const firstElement = document.querySelectorAll(selector).item(0);
    const lastElement = document
      .querySelectorAll(selector)
      .item(allElementsLength - 1);
    let currentFocusedElement = document.querySelector(
      `${selector}.focused`
    ) as HTMLDivElement;
    if (currentFocusedElement) {
      currentFocusedElement.classList.remove('focused');
      currentFocusedElement = (
        event.keyCode === 40
          ? currentFocusedElement.nextElementSibling
          : currentFocusedElement.previousElementSibling
      ) as HTMLDivElement;
    }
    currentFocusedElement = (currentFocusedElement ||
      (event.keyCode === 40 ? firstElement : lastElement)) as HTMLDivElement;
    if (currentFocusedElement) {
      currentFocusedElement.classList.add('focused');
      currentFocusedElement.scrollIntoView();
    }
  }

  selectItem(value: string, source: string) {
    if (source === 'month') {
      this.data.month = value;
    } else if (source === 'year') {
      this.data.year = value;
    }
    this.showYearSuggestions = false;
    this.showMonthSuggestions = false;
    this.emitValue();
  }

  showSuggestions(suggestionType: string) {
    if (suggestionType === 'month') {
      this.showMonthSuggestions = true;
      this.showYearSuggestions = false;
    } else if (suggestionType === 'year') {
      this.showMonthSuggestions = false;
      this.showYearSuggestions = true;
    }
  }
  monthMaxLength() {
    return parseFloat(this.data.month) > 9 ? 2 : 3;
  }

  private prepareMask(size: number): Array<any> {
    const mask = new Array<any>();
    for (let index = 0; index < size; ++index) {
      mask.push(/\d/);
    }
    return mask;
  }
}
