import { InputField } from 'hosted-utils';

class AccessibilityHelper {
  private ARIA_DESCRIBEDBY = 'aria-describedby';

  private accessibilityLabel: string;

  private accessibilityErrorMessage: string;

  private lastValidStatus = true;

  init(accessibilityLabel: string, accessibilityErrorMessage: string): void {
    this.accessibilityLabel = accessibilityLabel;
    this.accessibilityErrorMessage = accessibilityErrorMessage;
    this.addAccessibilityLabel();
  }

  toggleInvalidLabel(): void {
    if (this.accessibilityErrorMessage && this.lastValidStatus) {
      this.lastValidStatus = false;
      this.addErrorMessageContainer();
    }
  }

  toggleValidLabel(): void {
    if (!this.accessibilityErrorMessage || this.lastValidStatus) {
      return;
    }

    this.lastValidStatus = true;
    const ariaLabelledBySpan = document.getElementById(this.ARIA_DESCRIBEDBY);
    ariaLabelledBySpan.innerText = '';
    InputField.getFirstInputElement().removeAttribute(this.ARIA_DESCRIBEDBY);
  }

  private addAccessibilityLabel(): void {
    const ariaLabelledBySpan = document.getElementById('aria-labelledby');
    ariaLabelledBySpan.innerText = this.accessibilityLabel;

    if (InputField.isIE()) {
      InputField.getFirstInputElement().title = this.accessibilityLabel;
    }
  }

  private addErrorMessageContainer(): void {
    const ariaLabelledBySpan = document.getElementById(this.ARIA_DESCRIBEDBY);
    ariaLabelledBySpan.innerText = this.accessibilityErrorMessage;
    InputField.getFirstInputElement().setAttribute(this.ARIA_DESCRIBEDBY, this.ARIA_DESCRIBEDBY);
  }
}

const accessibilityHelper = new AccessibilityHelper();
export { accessibilityHelper, AccessibilityHelper };
