import { Style } from 'hosted-utils';

const WHITELISTED_PROPERTIES = [
  'color',
  'opacity',
  'letter-spacing',
  'text-align',
  'text-indent',
  'text-decoration',
  'text-shadow',
  'font',
  'font-style',
  'font-weight',
  'font-size',
  'line-height',
  'font-family',
  'transition',
  '-ms-filter',
];

const MS_FILTER_VALUE_REGEX = /^('|")alpha\(opacity=\d+\)('|")$/;
const EXPRESSION_REGEX = /expression\s*\(/;

const INVALID_CSS_PROPERTY_ERROR = 'Invalid css property: ';
const INVALID_MS_FILTER_VALUE_ERROR = "Invalid -ms-filter value. Accepted value is 'alpha(opacity=20)'";
const VALUE_CONTAINS_EXPRESSION_ERROR = "'expression' is not allowed in property value";

export function sanitize(style: Style): void {
  for (const selector in style) {
    const properties = style[selector];
    for (const property in properties) {
      const propertyValue: string = properties[property] as string;
      if (!isPropertyValid(property, propertyValue)) {
        delete properties[property];
      }
    }
  }
}

function isPropertyValid(property: string, value: string): boolean {
  let warnMessage = '';
  if (WHITELISTED_PROPERTIES.indexOf(property) > -1) {
    warnMessage = getWarnMessageForValue(property, value);
  } else {
    warnMessage = INVALID_CSS_PROPERTY_ERROR + property;
  }
  if (warnMessage.length > 0) {
    console.warn(warnMessage);
    return false;
  }
  return true;
}

function getWarnMessageForValue(property: string, value: string): string {
  let warnMessage = '';
  if (property === '-ms-filter') {
    value = value.replace(/\s+/g, '');
    warnMessage = MS_FILTER_VALUE_REGEX.test(value) ? '' : INVALID_MS_FILTER_VALUE_ERROR;
  } else {
    warnMessage = EXPRESSION_REGEX.test(value) ? VALUE_CONTAINS_EXPRESSION_ERROR : '';
  }
  return warnMessage;
}
