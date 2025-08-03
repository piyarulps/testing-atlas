import * as CssSanitizer from 'internal/css-sanitizer';
import { Style } from 'hosted-utils';

describe('[UNIT TEST] Css sanitizer.', () => {
  beforeEach(() => {
    console.warn = jasmine.createSpy('warn');
  });

  it('strip not whitelisted css property', () => {
    const style: Style = {
      body: {
        '-ms-filter': "'alpha(opacity=50)'",
        'background-image': 'paysafe.com/image.jpg',
      },
    };
    CssSanitizer.sanitize(style);
    expect(style).toEqual({
      body: {
        '-ms-filter': "'alpha(opacity=50)'",
      },
    });
    expect(console.warn).toHaveBeenCalledWith('Invalid css property: background-image');
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('strip -ms-filter with invalid value', () => {
    const style: Style = {
      body: {
        color: 'red',
      },
      input: {
        '-ms-filter': 'alpha(opacity=50)', // the value is missing surrounding quotes
      },
    };
    CssSanitizer.sanitize(style);
    expect(style).toEqual({
      body: {
        color: 'red',
      },
      input: {},
    });
    expect(console.warn).toHaveBeenCalledWith("Invalid -ms-filter value. Accepted value is 'alpha(opacity=20)'");
  });

  it("strip property with value containing 'expression'", () => {
    const style: Style = {
      body: {
        color: 'red',
      },
      input: {
        opacity: 'expression(5/10)',
      },
    };
    CssSanitizer.sanitize(style);
    expect(style).toEqual({
      body: {
        color: 'red',
      },
      input: {},
    });
    expect(console.warn).toHaveBeenCalledWith("'expression' is not allowed in property value");
  });
});
