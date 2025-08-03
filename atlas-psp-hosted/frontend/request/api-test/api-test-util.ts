export function matchError(error: any, expectedError: any): void {
  expect(error).toBeDefined();
  expect(error.code).toBe(expectedError.code);
  expect(error.displayMessage).toBe(expectedError.displayMessage);
  expect(error.detailedMessage).toEqual(expectedError.detailedMessage);
  expect(error.correlationId.length).toEqual(36);
  expect(error.fieldErrors).toEqual(expectedError.fieldErrors);
}

export function createError(
  code: string,
  detailedMessage: string,
  displayMessage?: string,
  fieldErrors?: any,
): Record<string, any> {
  return {
    code,
    detailedMessage,
    displayMessage: displayMessage || `There was an error (${code}), please contact our support.`,
    fieldErrors,
  };
}
