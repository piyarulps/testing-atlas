import { AccessibilityHelper } from 'internal/accessibility-helper';
import { InputField } from 'hosted-utils';

describe('[UNIT TEST] Accessibility helper.', () => {
  let accessibilityHelper: AccessibilityHelper;
  let inputFieldGetFirstInputElementSpy: jasmine.Spy;
  let input: HTMLInputElement;
  let spanElement: HTMLSpanElement;
  let errorSpanElement: HTMLSpanElement;

  const ARIA_LABELLEDBY = 'aria-labelledby';

  const ARIA_DESCRIBEDBY = 'aria-describedby';

  beforeEach(() => {
    accessibilityHelper = new AccessibilityHelper();
    $('body').append($('<input aria-labelledby="aria-labelledby"></input><span id="aria-labelledby"></span><span id="aria-describedby"></span>'));
    input = $('input').get(0) as HTMLInputElement;
    spanElement = $(`#${ARIA_LABELLEDBY}`).get(0) as HTMLSpanElement;
    errorSpanElement = $(`#${ARIA_DESCRIBEDBY}`).get(0) as HTMLSpanElement;
    inputFieldGetFirstInputElementSpy = spyOn(InputField, 'getFirstInputElement').and.callThrough();
    Object.defineProperty(document, 'documentMode', {
      value: undefined,
      writable: true,
    });
  });

  afterEach(() => {
    $('body').empty();
  });

  it('should create accessibilityLabel for field', () => {
    accessibilityHelper.init('accessibility-label', 'accisibility-error');

    expect(spanElement.getAttribute('id')).toBe(ARIA_LABELLEDBY);
    expect(input.getAttribute(ARIA_LABELLEDBY)).toBe(ARIA_LABELLEDBY);
    expect(spanElement.innerText).toBe('accessibility-label');
  });

  it('should set title as accessibilityLabel for IE', () => {
    (document as any).documentMode = 'something';
    accessibilityHelper.init('accessibility-label', 'accisibility-error');

    expect(spanElement.getAttribute('id')).toBe(ARIA_LABELLEDBY);
    expect(input.getAttribute(ARIA_LABELLEDBY)).toBe(ARIA_LABELLEDBY);
    expect(input.getAttribute('title')).toBe('accessibility-label');
    expect(spanElement.innerText).toBe('accessibility-label');
  });

  it('should not set invalid describedby when no accisibilityError is passed to init', () => {
    accessibilityHelper.init('accessibility-label', undefined);
    accessibilityHelper.toggleInvalidLabel();

    expect(spanElement.id).toBe(ARIA_LABELLEDBY);
    expect(errorSpanElement.innerText).toBe('');
    expect(input.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
  });

  it('should not try to remove describedby when no accisibilityError is passed to init', () => {
    accessibilityHelper.init('accessibility-label', undefined);

    accessibilityHelper.toggleValidLabel();

    expect(errorSpanElement.innerText).toBe('');
    expect(input.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
    expect(inputFieldGetFirstInputElementSpy).not.toHaveBeenCalled();
  });

  it('should set invalid describedby when accisibilityError is passed to init', () => {
    accessibilityHelper.init('accessibility-label', 'accessibility-error');
    accessibilityHelper.toggleInvalidLabel();

    expect(errorSpanElement.getAttribute('id')).toBe(ARIA_DESCRIBEDBY);
    expect(input.getAttribute(ARIA_DESCRIBEDBY)).toBe(ARIA_DESCRIBEDBY);
    expect(errorSpanElement.innerText).toBe('accessibility-error');
  });

  it('should remove invalid describedby when accisibilityError is passed to init', () => {
    accessibilityHelper.init('accessibility-label', 'accessibility-error');
    accessibilityHelper.toggleInvalidLabel();

    expect(errorSpanElement.getAttribute('id')).toBe(ARIA_DESCRIBEDBY);
    expect(input.getAttribute(ARIA_DESCRIBEDBY)).toBe(ARIA_DESCRIBEDBY);
    expect(errorSpanElement.innerText).toBe('accessibility-error');

    accessibilityHelper.toggleValidLabel();
    expect(errorSpanElement.innerText).toBe('');
    expect(input.getAttribute(ARIA_DESCRIBEDBY)).toBeNull();
  });

  it('should not set invalid describedby when already set', () => {
    accessibilityHelper.init('accessibility-label', 'accessibility-error');
    accessibilityHelper.toggleInvalidLabel();
    expect(errorSpanElement.innerText).toBe('accessibility-error');

    accessibilityHelper.toggleInvalidLabel();

    expect(inputFieldGetFirstInputElementSpy).toHaveBeenCalledTimes(1);
  });

  it('should not remove invalid describedby when already removed', () => {
    accessibilityHelper.init('accessibility-label', 'accessibility-error');
    accessibilityHelper.toggleInvalidLabel();
    expect(errorSpanElement.innerText).toBe('accessibility-error');
    accessibilityHelper.toggleValidLabel();
    expect(errorSpanElement.innerText).toBe('');

    accessibilityHelper.toggleValidLabel();

    expect(inputFieldGetFirstInputElementSpy).toHaveBeenCalledTimes(2);
  });

  it('should not remove invalid describedby when label not exists', () => {
    accessibilityHelper.init('accessibility-label', 'accessibility-error');
    expect(errorSpanElement.innerText).toBe('');

    accessibilityHelper.toggleValidLabel();

    expect(inputFieldGetFirstInputElementSpy).toHaveBeenCalledTimes(0);
  });
});
