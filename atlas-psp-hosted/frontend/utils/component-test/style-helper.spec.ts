import { getElementStyle } from 'component-test/test-utilities';
import { Style, StyleHelper } from 'component-lib/style-helper';

describe('applyStyle', () => {
  const EXPECTED_FONT_WEIGHTS = ['bold', 700, '700'];
  const style: Style = {
    input: {
      'font-size': '15px',
      'font-weight': 'bold',
      'letter-spacing': '2px',
    },
  };

  beforeAll(() => {
    const input = document.createElement('input');
    document.body.appendChild(input);
  });

  afterAll(() => {
    document.body.innerHTML = '';
  });

  it('should apply style to document', () => {
    StyleHelper.applyStyle(style);

    const input = document.getElementsByTagName('input')[0];
    const inputStyles = getElementStyle(input);
    expect(EXPECTED_FONT_WEIGHTS).toContain(inputStyles.fontWeight);
    expect(inputStyles.fontSize).toBe('15px');
    expect(inputStyles.letterSpacing).toBe('2px');
  });
});
